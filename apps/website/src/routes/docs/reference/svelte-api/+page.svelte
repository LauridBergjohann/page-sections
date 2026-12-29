<script module lang="ts">
  // Executable examples are owned by this page and checked by check:docs.
  export const examples: { language: string; code: string; filename?: string; group?: string }[] = [
    {
      language: 'svelte',
      code: `<script lang="ts">
  import { PageSectionsProvider, ContentPage, type PageSectionsMessages } from '@page-sections/svelte';
  const messages: PageSectionsMessages = {
    navigation: { breadcrumb: 'Pfad', home: 'Start', mobilePages: 'Seiten',
      showPagesIn: 'Seiten in {title} anzeigen' },
    popup: { close: 'Schließen' },
    timeline: { tags: 'Schlagwörter' }
  };
<\/script>

<PageSectionsProvider {messages}>
  <ContentPage page={{title:'Garten', breadcrumbs:[{label:'Garten'}]}}>
    <h1>Garten</h1>
  </ContentPage>
</PageSectionsProvider>`
    }
  ];
</script>

<script lang="ts">
  import { HeadingSection, Section, CodeBlock } from '@page-sections/svelte';

  import { base } from '#lib/paths.js';
  import ContentPage from '#lib/WebsitePage.svelte';

  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
</script>

<ContentPage
  page={{ title: 'Svelte API', pageTitle: 'Svelte API · Page Sections' }}
  showContentMenu
>
  <HeadingSection
    section={{
      id: 'page-heading',
      title: 'Svelte API',
      headingLevel: 1,
      headingSize: 'l',
      background: { color: 'standard', size: 'standard' }
    }}
  />
  <Section
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'overview',
      title: 'Overview',
      spacing: 'tight'
    }}
  >
    <div class="prose">
      <p>
        Import components from <code>@page-sections/svelte</code>. The public components are listed
        below. Component props are documented on the linked pages; this index shows where to start,
        without duplicating the full reference.
      </p>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex (Overflowing reference tables need keyboard scrolling.) -->
      <div class="table-scroll" tabindex="0" role="region" aria-label="Reference table">
        <table>
          <thead>
            <tr>
              <th>Export</th>
              <th>Purpose / required props</th>
              <th>Reference</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>Chip</code></td><td>
                Native selection chip; label, selected, color, icon, trailingIcon, title and button
                attributes
              </td><td><a href={base + '/docs/components/chip/'}>Chip</a></td>
            </tr>
            <tr>
              <td><code>TimelineSection</code></td><td>
                Horizontal shared tracks, anchored zoom and cluster lists; section plus optional
                icon and eventIcon snippets.
              </td><td><a href={base + '/sections/timeline/'}>Timeline</a></td>
            </tr>
            <tr>
              <td><code>PrimaryButton</code></td><td>
                Action atom; <a href={base + '/docs/components/buttons/#props'}>ButtonProps</a>.
              </td><td><a href={base + '/docs/components/buttons/'}>Buttons</a></td>
            </tr><tr>
              <td><code>SecondaryButton</code></td><td>
                Action atom; <a href={base + '/docs/components/buttons/#props'}>ButtonProps</a>.
              </td><td><a href={base + '/docs/components/buttons/'}>Buttons</a></td>
            </tr><tr>
              <td><code>IconButton</code></td><td>
                Action atom; <a href={base + '/docs/components/buttons/#props'}>IconButtonProps</a>.
              </td><td><a href={base + '/docs/components/buttons/'}>Buttons</a></td>
            </tr><tr>
              <td><code>Tooltip</code></td><td>
                Text hint with one focusable child; text, children. The tooltip action enhances
                native controls.
              </td><td><a href={base + '/docs/components/tooltip/'}>Tooltip</a></td>
            </tr><tr>
              <td><code>Popup</code></td><td>
                Shared floating panel; optional title, bindable open.
              </td><td><a href={base + '/docs/components/popup/'}>Popup</a></td>
            </tr><tr>
              <td><code>Dialog</code></td><td>
                Modal with bindable open, title, message, optional media and actions.
              </td><td><a href={base + '/docs/components/dialog/'}>Dialog</a></td>
            </tr>
            <tr>
              <td><code>ContentPage</code></td>
              <td>Main content; page, breadcrumbLabel, breadcrumbHomeHref, breadcrumbHomeLabel</td>
              <td><a href={base + '/docs/page-layout/content-page/'}>Pages</a></td>
            </tr>
            <tr>
              <td><code>Footer</code></td>
              <td>
                Site footer; footnote, links. Social entries use <a
                  href={base + '/docs/reference/types/#footer-social-link'}
                >
                  FooterSocialLink
                </a> with an icon snippet.
              </td>
              <td><a href={base + '/docs/page-layout/footer/'}>Footer</a></td>
            </tr>
            <tr>
              <td><code>PageShell</code></td>
              <td>Shared theme/mode; none</td>
              <td><a href={base + '/docs/page-layout/content-page/'}>Pages</a></td>
            </tr>
            <tr>
              <td><code>Section</code></td>
              <td>General content region; section</td>
              <td><a href={base + '/docs/components/section/'}>Section</a></td>
            </tr>
            <tr>
              <td><code>ContentGrid</code></td>
              <td>Responsive block grid; none</td>
              <td><a href={base + '/docs/components/grids/'}>Content grids</a></td>
            </tr>
            <tr>
              <td><code>ContentBlock</code></td>
              <td>Explicit grid span; none</td>
              <td><a href={base + '/docs/components/grids/'}>Content grids</a></td>
            </tr>
            <tr>
              <td><code>SectionSurfaceGroup</code></td>
              <td>Adjacent background corners; none</td>
              <td><a href={base + '/docs/design-system/backgrounds/'}>Surface groups</a></td>
            </tr>
            <tr>
              <td><code>HeroSection</code></td>
              <td>Prominent copy/image/actions; section</td>
              <td><a href={base + '/sections/hero/'}>HeroSection</a></td>
            </tr>
            <tr>
              <td><code>RichTextSection</code></td>
              <td>Markdown, plain text or blocks; section</td>
              <td><a href={base + '/sections/rich-text/'}>RichTextSection</a></td>
            </tr>
            <tr>
              <td><code>ItemList</code></td>
              <td>Rows with optional quantities and descriptions. Requires items.</td>
              <td><a href={base + '/docs/components/item-list/'}>ItemList</a></td>
            </tr>
            <tr>
              <td><code>RichTextContent</code></td>
              <td>Text without a section wrapper; content</td>
              <td><a href={base + '/sections/rich-text/'}>RichTextSection</a></td>
            </tr>
            <tr>
              <td><code>InlineTextContent</code></td>
              <td>Escaped inline runs; text</td>
              <td><a href={base + '/sections/rich-text/'}>RichTextSection</a></td>
            </tr>
            <tr>
              <td><code>Actions</code></td>
              <td>Native action links; optional actions</td>
              <td><a href={base + '/sections/panel/'}>Panels</a></td>
            </tr>
            <tr>
              <td><code>ContentPanel</code></td>
              <td>Reusable inset panel; no required props</td>
              <td><a href={base + '/sections/panel/'}>Panels</a></td>
            </tr>
            <tr>
              <td><code>PanelSection</code></td>
              <td>Panel with section metadata; section</td>
              <td><a href={base + '/sections/panel/'}>Panels</a></td>
            </tr>
            <tr>
              <td><code>ImageSection</code></td>
              <td>Image with optional text; section</td>
              <td><a href={base + '/sections/image/'}>ImageSection</a></td>
            </tr>
            <tr>
              <td><code>Video</code></td><td>
                Single video, accessible label and native or loop playback
              </td><td><a href={base + '/sections/media-text/'}>Video</a></td>
            </tr><tr>
              <td><code>Comparison</code></td><td>
                Standalone image pair with slider or toggle
              </td><td><a href={base + '/sections/comparison/'}>Comparison</a></td>
            </tr><tr>
              <td><code>DocumentPreview</code></td><td>
                Page images and a shared label, optional href, download, mode, variant and caption
                snippet
              </td><td>
                <a href={base + '/docs/components/document-preview/'}>DocumentPreview</a>
              </td>
            </tr><tr>
              <td><code>MediaGridSection</code></td>
              <td>Editorial entries in a responsive grid. Requires section with items.</td>
              <td><a href={base + '/sections/media-grid/'}>MediaGridSection</a></td>
            </tr><tr>
              <td><code>MediaTextSection</code></td><td>
                Section with a medium, copy, children and actions
              </td><td><a href={base + '/sections/media-text/'}>MediaTextSection</a></td>
            </tr><tr>
              <td><code>ComparisonSection</code></td><td>
                Section with two labeled images and actions
              </td><td><a href={base + '/sections/comparison/'}>ComparisonSection</a></td>
            </tr><tr>
              <td><code>VideoSection</code></td>
              <td>HTML5/YouTube with optional text; section</td>
              <td><a href={base + '/sections/video/'}>VideoSection</a></td>
            </tr>
            <tr>
              <td><code>VideoChaptersSection</code></td>
              <td>Native video with chapter navigation and progress</td>
              <td><a href={base + '/sections/video/#chapters'}>Video chapters</a></td>
            </tr>
            <tr>
              <td><code>FeatureSection</code></td><td>
                Centered icon features; section, list, featureSize, iconTone and optional icon
                snippet
              </td><td><a href={base + '/sections/features/'}>FeatureSection</a></td>
            </tr><tr>
              <td><code>CardGridSection</code></td>
              <td>Responsive card collection; section, list</td>
              <td><a href={base + '/sections/card-grid/'}>CardGridSection</a></td>
            </tr>
            <tr>
              <td><code>CarouselSection</code></td>
              <td>Horizontal card collection; section, list</td>
              <td><a href={base + '/sections/carousel/'}>CarouselSection</a></td>
            </tr>
            <tr>
              <td><code>Card</code></td>
              <td>Standalone article; item</td>
              <td><a href={base + '/docs/components/card/'}>Card</a></td>
            </tr>
            <tr>
              <td><code>Image</code></td>
              <td>Shared picture/img renderer; image</td>
              <td><a href={base + '/docs/components/image/'}>Image</a></td>
            </tr>
            <tr>
              <td><code>Header</code></td>
              <td>Independent menu and satellites; none</td>
              <td><a href={base + '/docs/page-layout/header/'}>Header</a></td>
            </tr>
            <tr>
              <td><code>Navigation</code></td>
              <td>
                Deprecated compatibility export of Header; remove any surrounding header element
                when migrating.
              </td>
              <td><a href={base + '/docs/page-layout/header/'}>Header</a></td>
            </tr>
            <tr>
              <td><code>MainMenu</code></td>
              <td>Recursive native menu; items</td>
              <td><a href={base + '/docs/page-layout/header/'}>Header</a></td>
            </tr>
            <tr>
              <td><code>ButtonGroup</code></td>
              <td>
                Labelled controls/links with animated selection; items, label, onselect, icon,
                iconOnly
              </td>
              <td><a href={base + '/docs/page-layout/header/'}>Header</a></td>
            </tr>
            <tr>
              <td><code>Breadcrumbs</code></td>
              <td>Site ancestry with automatic Home icon; items, label, homeHref, homeLabel</td>
              <td><a href={base + '/docs/page-layout/breadcrumbs/'}>Breadcrumbs</a></td>
            </tr>
            <tr>
              <td><code>SectionNavigation</code></td>
              <td>Explicit anchor list; items</td>
              <td>
                <a href={base + '/docs/page-layout/headings-and-anchors/'}>Headings and anchors</a>
              </td>
            </tr>
            <tr>
              <td><code>Sections</code></td>
              <td>Data-driven dispatcher; sections</td>
              <td><a href={base + '/docs/advanced/data-and-custom-sections/'}>Data models</a></td>
            </tr>
            <tr>
              <td><code>CodeBlock</code></td><td>Standalone source presentation; code</td><td>
                <a href={base + '/sections/code/'}>Code</a>
              </td>
            </tr>
            <tr>
              <td><code>CodeSection</code></td><td>Source with section metadata; section</td><td>
                <a href={base + '/sections/code/'}>Code</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </Section>
  <Section
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'props-and-snippets',
      title: 'Props and snippets',
      headline: 'Props and snippets',
      variant: 'content'
    }}
  >
    <div class="prose">
      <p>
        Svelte 5 snippets are used instead of named legacy slots. Header has
        menu/brand/left/right/tools/settingsIcon/menuIcon snippets. Card has
        media(item)/surface(item)/children(item); the collections have
        media(item)/itemContent(item). CardGridSection also has surface(item) and a complete
        card(item, configuration) replacement. Generic item subtypes are preserved. MediaGridSection
        calls media(item) for entries without a supplied medium. Section, ContentPage, PageShell,
        ContentGrid, ContentBlock, SectionSurfaceGroup, HeroSection, ImageSection, MediaTextSection
        and VideoSection accept ordinary children snippets.
      </p>
      <p>
        RichTextSection and Sections have no children prop. Section forwards ordinary HTMLElement
        attributes except id/children; ContentGrid and ContentBlock forward div attributes.
        ContentPage forwards main attributes (including id, lang and ARIA attributes), except style;
        use theme and class for styling. Card also forwards HTMLElement attributes, including class
        and event callbacks. Chip forwards native button attributes. Header and Footer forward HTML
        attributes, including class, style and ARIA attributes, to their header/footer root. Other
        components do not accept general class/style or arbitrary HTML attributes. Configure them
        through documented props, section metadata and CSS variables.
      </p>
      <p>
        Most predefined components accept <code>
          section: Omit&lt;TheirSectionData, 'type'&gt;
        </code>. CardGridSection and CarouselSection instead take shared
        <a href={base + '/docs/reference/types/#section-definition'}>SectionDefinition</a>
        plus separate list/configuration props. <code>type</code> belongs to serialized sections rendered
        by Sections, not to a required declarative prop.
      </p>
    </div>
  </Section>
  <Section
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'types-and-styles',
      title: 'Types and styles',
      headline: 'Types and styles',
      variant: 'content'
    }}
  >
    <div class="prose">
      <p>
        The root export includes <code>export type * from '@page-sections/core'</code> and the
        Svelte-specific
        <code>
          <a href={base + '/docs/reference/types/#card-elements'}>CardElements</a>&lt;T&gt;
        </code> type (item, root, surface, media, copy, title). It does not re-export core runtime classes/functions/constants.
        Component prop interfaces are not separately named exports; use Svelte's ComponentProps where
        applicable or the shared data interfaces.
      </p>
      <p>
        Shared styles are exported through <code>@page-sections/svelte/styles.css</code>. The
        optional <code>@page-sections/svelte/highlight</code> entry exports
        <code>highlightCode</code>; install its Shiki peer to use it, preferably at build/server
        time. No internal component file, context symbol or generated CSS path is a supported deep
        import. See <a href={base + '/docs/foundations/installation/'}>Installation</a> for which components
        load shared CSS themselves.
      </p>
    </div>
  </Section>
  <Section
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'rendering-contract',
      title: 'Rendering contract',
      headline: 'Rendering contract',
      variant: 'content'
    }}
  >
    <div class="prose">
      <p>
        These are Svelte source components compiled by the consuming toolchain. SSR requires host
        support. Text, native links and responsive layouts do not require hydration; button
        callbacks and reactive updates do. There are no routing, fetching, CMS, image-processing or
        automatic SSR configuration APIs.
      </p>
      <p>
        Related: <a href={base + '/docs/reference/core-api/'}>Core API</a>,
        <a href={base + '/docs/advanced/ssr/'}>SSR and Progressive Enhancement</a>.
      </p>
    </div>
  </Section>
  <Section
    section={{
      background: { color: 'standard', size: 'standard' },
      id: 'sidebar-navigation',
      title: 'SidebarNavigation',
      headline: 'SidebarNavigation'
    }}
  >
    <div class="prose">
      <p>
        <code>SidebarNavigation</code> renders a recursive site tree with current-page markers and expandable
        ancestors. Pass it as ContentPage's leftSidebar snippet. ContentPage's showContentMenu flag supplies
        the separate automatic right menu; pageEnd provides a snippet for reading-order links inside main.
        The deprecated footer snippet remains a fallback; pageEnd takes precedence when both are supplied.
        Header's itemIcon snippet supplies application-owned icons.
      </p>
    </div>
  </Section>
  <Section
    section={{
      id: 'heading-components',
      title: 'Heading components',
      headline: 'Heading components',
      background: { color: 'standard', size: 'standard' },
      variant: 'content'
    }}
  >
    <p>
      <code>Heading</code> accepts text, level (<a
        href={base + '/docs/reference/types/#heading-level'}
      >
        HeadingLevel
      </a>, default 2), size (<a href={base + '/docs/reference/types/#heading-size'}>
        HeadingSize
      </a>, default m), align (left, center or right; default left), id, eyebrow and introduction.
      It renders typography only. Sections pass their shared headingAlign setting to Heading;
      HeroSection keeps its own composition.
      <code>HeadingSection</code>
      accepts section: Omit&lt;<a href={base + '/docs/reference/types/#heading-section-data'}>
        HeadingSectionData
      </a>, 'type'&gt; and adds section layout, surface and registration. See
      <a href={base + '/sections/headings/'}>Headings</a>.
    </p>
    <p>
      ContentPage renders the sections supplied as children. Place HeadingSection or HeroSection
      directly in that content and set headingLevel: 1 for the page title. SidebarNavigation accepts
      a disclosureIcon snippet for its disclosure chevron; the website supplies Lucide.
    </p>
  </Section>
  <Section
    section={{
      id: 'local-labels',
      title: 'Translating controls',
      headline: 'Translating controls',
      variant: 'content',
      background: { color: 'standard' }
    }}
  >
    <div class="prose">
      <p>
        Wrap the shell in <code>PageSectionsProvider</code> from the root Svelte entry. Set the same messages
        during server rendering and hydration. Changing them later updates descendants without replacing
        the page. A local prop wins over the nearest provider, then parent providers, then English. There
        is no global locale or extra wrapper element.
      </p>
      <p>
        The keys of <a href={base + '/docs/reference/types/#page-sections-messages'}>
          PageSectionsMessages
        </a>
        are optional. Navigation supports main, menu, settings, pages, mobilePages, showPagesIn, contents,
        breadcrumb and home. Keep the
        <code>&#123;title&#125;</code> placeholder in showPagesIn. Timeline supports categories, events,
        tags, zoom, present, empty and close. Supply the date locale separately. Other groups cover popup.close,
        dialog.close, media.missing, code (label, copy, copied, error), footer (social, menu, links) and
        carousel (previous, next).
      </p>
      <p>
        For a single override, use <code>breadcrumbLabel</code> on ContentPage,
        <code>mobilePagesLabel</code>
        and <code>showPagesIn</code> on Header or MainMenu, <code>showPagesIn</code> on
        SidebarNavigation, or <code>tagsLabel</code> on a timeline section.
      </p>
      <CodeBlock {...examples[0]} highlighted={data.highlights[0]} />
    </div>
  </Section>
</ContentPage>
