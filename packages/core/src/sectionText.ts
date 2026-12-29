import type {
  ContentAction,
  InlineText,
  RichTextBlock,
  RichTextContentData,
  SectionData,
  SectionDefinition,
  SectionMedia,
  VideoSource
} from './types.js';

type Extension = SectionDefinition & { type: string };
export interface SectionTextOptions<T extends Extension = SectionData> {
  headings?: boolean;
  descriptions?: boolean;
  captions?: boolean;
  actions?: boolean;
  metadata?: boolean;
  code?: boolean;
  /** Supply a Markdown parser when the source itself should not be indexed. */
  markdown?: (body: string) => string;
  /** A custom renderer can replace the entire contribution of its section. */
  extractors?: { [K in T['type']]?: (section: Extract<T, { type: K }>) => string };
}

/** Read visible content in document order without crawling URLs, CSS or arbitrary CMS fields. */
export function extractSectionText<T extends Extension = SectionData>(
  sections: readonly T[],
  options: SectionTextOptions<T> = {}
): string {
  const {
    headings = true,
    descriptions = true,
    captions = true,
    metadata = false,
    actions = false,
    code = false
  } = options;
  const lines: string[] = [];
  function add(text?: InlineText) {
    // Whitespace between runs belongs to the author, including inside a word.
    const value =
      typeof text === 'string'
        ? text
        : text?.map((run) => (run.type === 'break' ? '\n' : run.text)).join('');
    if (value?.trim()) lines.push(value.trim());
  }
  function links(list?: ContentAction[]) {
    if (actions) list?.forEach((action) => add(action.label));
  }
  function blocks(items: RichTextBlock[]) {
    for (const block of items) {
      switch (block.type) {
        case 'paragraph':
          add(block.text);
          break;
        case 'address':
          add(block.name);
          block.lines.forEach(add);
          break;
        case 'list':
          block.items.forEach(add);
          break;
        case 'itemList':
          for (const item of block.items) {
            add(item.quantity === undefined ? item.title : item.quantity + '× ' + item.title);
            if (descriptions) add(item.description);
          }
          break;
        case 'panel':
          if (headings) add(block.title);
          blocks(block.blocks);
          links(block.actions);
          break;
      }
    }
  }
  function rich(content?: RichTextContentData) {
    if (!content) return;
    if (content.blocks) blocks(content.blocks);
    else
      add(
        content.format === 'text'
          ? content.body
          : (options.markdown?.(content.body) ?? content.body)
      );
  }
  function video(source?: VideoSource) {
    if (captions) add(source?.label);
  }
  function media(item?: SectionMedia) {
    if (!captions || !item) return;
    if (item.kind === 'image') add(item.image.alt);
    else if (item.kind === 'document') add(item.document.label);
    else video(item.video);
  }
  function visit(section: Extension) {
    const custom = options.extractors;
    if (custom && Object.hasOwn(custom, section.type)) {
      const extract = custom[section.type as T['type']];
      if (extract) {
        add(extract(section as Extract<T, { type: T['type'] }>));
        return;
      }
    }
    const s = section as SectionData;
    if (metadata) add(s.eyebrow);
    if (headings) add(s.headline ?? s.title);
    if (descriptions) {
      if (s.introductionContent) rich(s.introductionContent);
      else add(s.introduction);
    }
    switch (s.type) {
      case 'heading':
        break;
      case 'hero':
        if (captions) add(s.image?.alt);
        video(s.video);
        break;
      case 'richText':
        rich(s);
        break;
      case 'panel':
        blocks(s.blocks);
        break;
      case 'grid':
        s.blocks.forEach((block) => block.sections.forEach(visit));
        break;
      case 'image':
        if (captions) {
          add(s.image.alt);
          add(s.description);
        }
        break;
      case 'video':
        video(s.video);
        if (captions) add(s.description);
        break;
      case 'videoChapters':
        video(s.video);
        if (descriptions) add(s.description);
        if (captions) s.chapters.forEach((chapter) => add(chapter.label));
        break;
      case 'mediaText':
        media(s.media);
        rich(s.content);
        break;
      case 'mediaGrid':
        for (const item of s.items) {
          if (metadata) add(item.eyebrow);
          if (headings) add(item.headline);
          if (descriptions) {
            if (item.introductionContent) rich(item.introductionContent);
            else add(item.introduction);
          }
          media(item.media);
          rich(item.content);
          links(item.actions);
        }
        break;
      case 'comparison':
        if (descriptions) add(s.comparison.description);
        if (captions) {
          for (const view of [s.comparison.a, s.comparison.b]) {
            add(view.label);
            add(view.image.alt);
          }
          add(s.comparison.caption);
        }
        break;
      case 'features':
        for (const item of s.list) {
          if (headings) add(item.title);
          if (descriptions) add(item.description);
        }
        break;
      case 'cardGrid':
      case 'carousel':
        for (const item of s.list) {
          if (metadata) add(item.eyebrow);
          if (headings) {
            add(item.title);
            add(item.subtitle);
          }
          if (descriptions) add(item.description);
          if (captions) add(item.image?.alt);
          add(item.footer);
          links(item.actions);
        }
        break;
      case 'code':
        if (metadata) add(s.filename);
        if (code) add(s.code);
        break;
      case 'timeline':
        for (const category of s.categories) {
          if (headings) add(category.title);
          for (const event of category.events) {
            if (headings) add(event.title);
            if (descriptions) {
              if (typeof event.description === 'string') add(event.description);
              else rich(event.description);
            }
            if (event.media) media(event.media);
            else if (captions) add(event.image?.alt);
            if (metadata) event.tags?.forEach(add);
            if (actions) add(event.action?.label);
          }
        }
        break;
    }
    if ('actions' in s) links(s.actions);
  }
  sections.forEach(visit);
  return lines.join('\n');
}
