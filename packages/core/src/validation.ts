import { models } from './validation.generated.js';
import { isSectionId } from './SectionRegistry.js';
import { parseTimelineDate } from './calendar.js';
import { safeHref } from './theme.js';
import { contentGridSizes } from './responsiveLayout.js';

export interface ValidationIssue {
  path: (string | number)[];
  code: string;
}
export interface ValidationOptions {
  /** Custom section types still require the shared heading, ID and layout contract.
   * Return issues relative to the custom section. */
  extensions?: Record<
    string,
    (section: Readonly<Record<string, unknown>>) => readonly ValidationIssue[]
  >;
}
type Path = ValidationIssue['path'];
type Rule =
  | string
  | { fields: Record<string, Rule> }
  | { values: readonly (number | string)[] }
  | { list: Rule }
  | { all: readonly Rule[] }
  | { any: readonly Rule[] };
const rules: Record<string, Rule> = models;
const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const positive = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v > 0;
const date = (v: unknown) => (typeof v === 'string' ? parseTimelineDate(v) : undefined);

function matches(rule: Rule, value: Record<string, unknown>): boolean {
  if (typeof rule === 'string') return Object.hasOwn(rules, rule) && matches(rules[rule], value);
  if ('all' in rule) return rule.all.every((part) => matches(part, value));
  if (!('fields' in rule)) return true;
  return Object.entries(rule.fields).every(([key, field]) => {
    if (key.endsWith('?')) return field !== 'never' || !Object.hasOwn(value, key.slice(0, -1));
    if (typeof field === 'object' && 'values' in field && Object.hasOwn(value, key))
      return field.values.some((v) => v === value[key]);
    return true;
  });
}

/** Validate a deserialized PageData value. The validator never edits or supplies defaults. */
export function validatePage(value: unknown, options?: ValidationOptions): ValidationIssue[] {
  return inspect(value, 'PageData', [], options);
}

/** Paths start with the array index. Nested grids share the same anchor namespace. */
export function validateSections(value: unknown, options?: ValidationOptions): ValidationIssue[] {
  return inspect(value, { list: 'SectionData' }, [], options);
}

function inspect(value: unknown, root: Rule, start: Path, options: ValidationOptions = {}) {
  const anchors = new Set<string>();
  const issues: ValidationIssue[] = [];
  function report(path: Path, code: string) {
    issues.push({ path, code });
  }

  function section(v: unknown, path: Path): void {
    if (!object(v)) return report(path, 'expected-object');
    const { id, type } = v;
    if (typeof id === 'string') {
      if (!isSectionId(id)) report([...path, 'id'], 'invalid-section-id');
      else if (anchors.has(id)) report([...path, 'id'], 'duplicate-section-id');
      else anchors.add(id);
    }
    const types: Record<string, string> = models.SectionTypeMap.fields;
    if (typeof type === 'string' && Object.hasOwn(types, type)) return visit(types[type], v, path);
    visit('SectionDefinition', v, path);
    if (typeof type === 'string' && options.extensions && Object.hasOwn(options.extensions, type)) {
      for (const issue of options.extensions[type](v)) report([...path, ...issue.path], issue.code);
    } else report([...path, 'type'], 'unknown-section-type');
  }

  function constraints(name: string, v: Record<string, unknown>, path: Path) {
    if (name === 'SectionMedia') {
      for (const kind of ['image', 'video', 'document']) {
        if (Object.hasOwn(v, kind) && v.kind !== kind) report([...path, kind], 'conflicting-media');
      }
    }
    if (
      name === 'DocumentPreviewData' &&
      (v.download === true || typeof v.download === 'string') &&
      !v.href
    )
      report([...path, 'href'], 'download-requires-link');
    if (name === 'VideoChaptersSectionData' && Array.isArray(v.chapters)) {
      let last = -1;
      if (!v.chapters.length) report([...path, 'chapters'], 'missing-chapters');
      v.chapters.forEach((item, index) => {
        if (!object(item) || typeof item.start !== 'number') return;
        if (index === 0 ? item.start !== 0 : item.start <= last)
          report([...path, 'chapters', index, 'start'], 'invalid-chapter-start');
        last = item.start;
      });
    }
    if (name === 'TimelinePeriodEvent' || name === 'TimelineSectionData') {
      const first = date(v.start),
        end = date(v.end);
      if (first !== undefined && end !== undefined && end <= first)
        report([...path, 'end'], 'invalid-date-range');
    }
    if (name === 'RichTextContentData' && 'body' in v && 'blocks' in v)
      report([...path, 'blocks'], 'conflicting-content');
    if (name === 'HeroSectionData' && 'image' in v && 'video' in v)
      report([...path, 'video'], 'conflicting-media');
    if (
      name === 'VideoChaptersSectionData' &&
      object(v.video) &&
      (v.video.mode === 'loop' || v.video.provider === 'youtube')
    )
      report([...path, 'video'], 'invalid-chapter-video');
  }

  function visit(rule: Rule, v: unknown, path: Path): void {
    if (path.length > 128) return report(path, 'too-deep');
    if (typeof rule === 'string') {
      if (rule === 'SectionData') return section(v, path);
      if (rule === 'ContentSpan') {
        if (object(v)) {
          for (const [k, size] of Object.entries(v))
            if (!contentGridSizes.some((s) => s === k) || !positive(size))
              report([...path, k], 'invalid-span');
        } else if (!positive(v)) report(path, 'invalid-span');
        return;
      }
      if (rule === 'TimelineDate' && date(v) === undefined) return report(path, 'invalid-date');
      if (Object.hasOwn(rules, rule)) {
        if (object(v)) constraints(rule, v, path);
        visit(rules[rule], v, path);
      } else if (rule === 'never') report(path, 'incompatible-field');
      else if (typeof v !== rule || (rule === 'number' && !Number.isFinite(v)))
        report(path, 'expected-' + rule);
      return;
    }
    if ('values' in rule) {
      if (!rule.values.some((x) => x === v)) report(path, 'invalid-value');
    } else if ('list' in rule) {
      if (!Array.isArray(v)) return report(path, 'expected-array');
      const ids = new Set<string>();
      v.forEach((item, i) => {
        if (rule.list !== 'SectionData' && object(item) && typeof item.id === 'string') {
          const key = rule.list === 'CardItem' || rule.list === 'FeatureItem' ? 'itemKey' : 'id';
          const id = typeof item[key] === 'string' ? item[key] : item.id;
          if (ids.has(id)) report([...path, i, key in item ? key : 'id'], 'duplicate-item-id');
          ids.add(id);
        }
        visit(rule.list, item, [...path, i]);
      });
    } else if ('all' in rule) {
      if (!object(v)) return report(path, 'expected-object');
      for (const field of rule.all) visit(field, v, path);
    } else if ('any' in rule) {
      // Prefer the matching discriminator even if its payload has several missing fields.
      const candidates = object(v) ? rule.any.filter((r) => matches(r, v)) : rule.any;
      const offset = issues.length;
      let best: ValidationIssue[] | undefined;
      for (const choice of candidates.length ? candidates : rule.any) {
        visit(choice, v, path);
        const errors = issues.splice(offset);
        if (!errors.length) return;
        if (!best || errors.length < best.length) best = errors;
      }
      if (best) issues.push(...best);
    } else {
      if (!object(v)) return report(path, 'expected-object');
      for (const [prop, field] of Object.entries(rule.fields)) {
        const optional = prop.endsWith('?'),
          key = optional ? prop.slice(0, -1) : prop;
        const child = [...path, key];
        if (!Object.hasOwn(v, key)) {
          if (!optional) report(child, key === 'alt' ? 'missing-image-description' : 'required');
          continue;
        }
        const item = v[key];
        if (typeof item === 'string') {
          if (
            ['href', 'src', 'srcDark', 'poster'].includes(key) &&
            (!item.trim() || !safeHref(item))
          )
            report(child, 'invalid-link');
          else if (['title', 'label', 'id', 'language'].includes(key) && !item.trim())
            report(child, 'empty-text');
        }
        if (field === 'number' && (key === 'width' || key === 'height') && !positive(item))
          report(child, 'invalid-dimension');
        visit(field, item, child);
      }
    }
  }
  visit(root, value, start);
  const unique = new Map(issues.map((issue) => [JSON.stringify([issue.code, issue.path]), issue]));
  return [...unique.values()];
}
