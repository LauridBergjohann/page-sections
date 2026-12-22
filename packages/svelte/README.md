<img src="https://raw.githubusercontent.com/LauridBergjohann/page-sections/main/assets/page-sections-logo.svg" alt="Page Sections logo" width="48" height="48" />

# @page-sections/svelte

Composable Svelte 5 components for content-driven websites, from portfolios and product pages to documentation. Works with plain Svelte and SvelteKit.

- **Consistent layouts:** pages, sections, grids and cards share responsive sizing and spacing.
- **Reusable sections:** compose heroes, text, panels, media, card grids, feature lists, carousels, timelines and code examples.
- **Flexible content:** use Svelte snippets and HTML, or render serializable content from JSON or a CMS.
- **Connected navigation:** menus, sidebars, breadcrumbs and automatic page contents work together.
- **Adaptable styling:** light and dark themes, surface options and CSS variables support your visual identity.
- **HTML first:** supports SSR and prerendering, with optional syntax highlighting through a separate entry point.

## Installation

```sh
npm install @page-sections/svelte
```

Requires Svelte `^5.56.4` and Node `>=22.12.0`. No SvelteKit, CSS framework, icon library or rendering engine is required. The core package is installed automatically and its types are re-exported.

## Documentation and examples

**[Visit the Page Sections website — documentation, interactive examples and showcase](https://page-sections.bergjohann.com/)**

Start with [Getting started](https://page-sections.bergjohann.com/getting-started/), explore the [documentation](https://page-sections.bergjohann.com/docs/), or look up components in the [Svelte API reference](https://page-sections.bergjohann.com/docs/reference/svelte-api/).

## Components and atomic design

Use atoms (PrimaryButton, SecondaryButton, IconButton, Chip, Tooltip, Heading, Image, Video), molecules (ButtonGroup, Card, Comparison, DocumentPreview, Popup, Dialog), and organisms (Header, Footer, TimelineSection, MediaTextSection, ComparisonSection, VideoChaptersSection, Sections) independently or compose them. PageShell, ContentPage and the grid helpers provide page composition. The optional `/atoms`, `/molecules`, `/organisms` and `/layouts` subpaths group the same components.

Bind [Dialog](https://page-sections.bergjohann.com/docs/components/dialog/) with `bind:open` and provide a title, message and at least one action. Each action closes the modal and can run an `onclick` callback. For multiple choices, mark the main action with `variant: 'primary'` so Enter selects it on opening. Use the optional `media` snippet for an image or video. Set `closable={false}` to require an action instead of allowing the close button, Escape or an outside click.

Use [DocumentPreview](https://page-sections.bergjohann.com/docs/components/document-preview/) to show a cover and selected page images with a single optional link. [MediaTextSection](https://page-sections.bergjohann.com/sections/media-text/#document) accepts the same data alongside text and actions.

See the [atomic design guide](https://page-sections.bergjohann.com/docs/design-system/atomic-design/) and [complete component catalog](https://page-sections.bergjohann.com/docs/components/) for live examples, data types and customization.

TimelineSection renders a proportional horizontal calendar with one shared, priority-ordered track pool, anchored zoom, category filters and compact clusters that open accessible event lists. Optional event `label` values shorten overview text while details retain the full title. `axisPosition` defaults to bottom; `stageWidth` defaults to contained. Choosing full also sets `background.size` to full while preserving its color; full width is recommended only without side navigation. Use the `timeline` discriminator in Sections, or pass `TimelineSectionData` directly. Set `referenceDate` for reproducible ongoing intervals. Points and periods accept one optional `media: SectionMedia` (image, video or document). Valid media take precedence over the existing `image` shorthand. Players mount only in the selected detail. Native disclosures keep optional content and links available without JavaScript. See the [Timeline guide](https://page-sections.bergjohann.com/sections/timeline/).

## License

[Mozilla Public License 2.0](LICENSE). Attribution is retained in [NOTICE](NOTICE).

FeatureSection presents centered icons, titles and descriptions using the CardGrid S/M/L spans. Every incomplete row is centered. Set iconTone to standard, muted (default) or primary using existing theme colors; optional href links the entire feature. Use type: features for JSON-driven Sections. See the [Features guide](https://page-sections.bergjohann.com/sections/features/).

## Video chapters

`VideoChaptersSection` combines a native HTML video with a chapter list. Supply start times in seconds, beginning at zero and increasing with each chapter. Each label links to its time fragment without JavaScript. After hydration, activating a chapter seeks and plays in place. Optional `description` and `actions` move beside the video on wide layouts. The optional `icon(chapter, index)` snippet adds a decorative icon and `children` renders below the list.

```svelte
<script lang="ts">
  import { VideoChaptersSection } from '@page-sections/svelte';
</script>

<VideoChaptersSection section={{
  id: 'tour', title: 'Product tour', headline: 'Explore the collection',
  video: { src: '/tour.mp4', poster: '/tour.webp', label: 'A tour of the workshop', width: 1440, height: 720 },
  chapters: [{ label: 'Workshop', start: 0 }, { label: 'Tools', start: 6.5 }],
  autoplay: true, loop: true
}} />
```

Autoplay and looping are opt-in. Automatic playback starts muted when the video is visible and pauses outside the viewport or in a hidden tab. Visitors who prefer reduced motion can start playback using the native controls or a chapter. For data-driven pages, use `type: 'videoChapters'` with `Sections`.
