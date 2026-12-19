<script lang="ts">
  import {
    HeroSection,
    MediaTextSection,
    Comparison,
    Sections,
    Section,
    Actions
  } from '@page-sections/svelte';
  import ContentPage from '#lib/WebsitePage.svelte';
  import { base } from '#lib/paths.js';
  import { clip, rows, detail } from '#lib/mediaExamples.js';
</script>

<ContentPage page={{ title: 'From desk to detail and back' }}>
  <HeroSection
    section={{
      id: 'desk',
      title: 'From desk to detail and back',
      headingLevel: 1,
      eyebrow: 'In context',
      introduction:
        'Find the mouse on a familiar desk. Follow it into its own page and return to the same room.',
      video: clip('desk'),
      size: 'l',
      actions: [
        { label: 'Explore the zoom', href: '#orientation', variant: 'primary' },
        { label: 'Compare two views', href: '#slider' }
      ]
    }}
  />
  <Sections sections={rows} />
  <MediaTextSection
    section={{
      id: 'toggle',
      title: 'Full scene and detail',
      eyebrow: 'A closer look',
      headline: 'Follow a drop of water.',
      introduction: 'Switch between the whole frame and a crop of the same photograph.',
      mediaWidth: 40,
      mediaSide: 'right',
      spacing: 'loose',
      background: { color: 'muted', size: 'full' }
    }}
  >
    {#snippet media()}<Comparison comparison={detail} />{/snippet}
  </MediaTextSection>
  <Section
    section={{
      id: 'related',
      title: 'More examples',
      headline: 'Explore the components',
      spacing: 'loose'
    }}
  >
    <Actions
      actions={[
        { label: 'Player with captions', href: base + '/sections/video/#playground' },
        { label: 'Image hero', href: base + '/sections/hero/#playground' },
        { label: 'Artwork video', href: base + '/sections/media-text/#artwork' },
        { label: 'Document preview', href: base + '/docs/components/document-preview/' },
        { label: 'Page from data', href: base + '/showcase/portfolio/' },
        { label: 'Ten loops', href: base + '/examples/media/loops/' }
      ]}
    />
  </Section>
</ContentPage>
