<script module lang="ts">
  export const examples = [
    {
      language: 'svelte',
      code: `<script lang="ts">
  import { MediaGridSection } from '@page-sections/svelte/organisms';
<\/script>

<MediaGridSection section={{
  id: 'weekend', title: 'Weekend', headline: 'Choose a route',
  items: [
    { id: 'shore', headline: 'Along the shore',
      media: { kind: 'image', image: { src: '/shore.webp', alt: 'Pebble beach' } },
      content: { body: 'Start at the old pier.' } },
    { id: 'hill', headline: 'Up the hill', content: { body: 'Follow the blue markers.' } }
  ]
}}>
  {#snippet media(item)}
    {#if item.id === 'hill'}
      <img src="/map.svg" alt="Trail from the pier to the summit" width="600" height="400" style="width:100%;height:auto" />
    {/if}
  {/snippet}
</MediaGridSection>`
    },
    {
      language: 'svelte',
      code: `<script lang="ts">
  import { Sections } from '@page-sections/svelte';
  import type { MediaGridSectionData } from '@page-sections/core';

  const routes: MediaGridSectionData = {
    type: 'mediaGrid', id: 'routes', title: 'Routes', headline: 'On the coast',
    mediaAspect: '3/2', mediaFit: 'cover',
    items: [
      { id: 'lake', headline: 'Paddle at dawn',
        media: { kind: 'image', image: { src: '/lake.webp', alt: 'Kayak on still water' } },
        content: { body: 'Launch from the east bank.' },
        actions: [{ label: 'See the route', href: '/lake/' }] },
      { id: 'hills', headline: 'Ride the ridge',
        media: { kind: 'video', video: { provider: 'html5', src: '/ride.mp4' } },
        content: { blocks: [{ type: 'itemList', items: [
          { id: 'helmet', quantity: 1, title: 'Helmet' }
        ] }] } }
    ]
  };
<\/script>

<Sections sections={[routes]} />`
    }
  ];
</script>

<script lang="ts">
  import {
    ButtonGroup,
    CodeBlock,
    HeadingSection,
    MediaGridSection,
    Section,
    Sections,
    type MediaGridItem
  } from '@page-sections/svelte';
  import { base } from '#lib/paths.js';
  import WebsitePage from '#lib/WebsitePage.svelte';
  import { photo, stories } from '#lib/photos.js';
  import { manual } from '#lib/mediaExamples.js';
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
  const background = { color: 'standard' } as const;
  const items: MediaGridItem[] = stories.slice(0, 4).map(({ id, title, description, image }) => ({
    id,
    headline: title,
    media: image && { kind: 'image', image },
    content: description ? { body: description } : undefined
  }));
  let three = $state(false);
</script>

<WebsitePage page={{ title: 'MediaGrid', pageTitle: 'MediaGrid · Page Sections' }} showContentMenu>
  <HeadingSection
    section={{
      id: 'page-heading',
      title: 'MediaGrid',
      headingLevel: 1,
      background,
      introduction:
        'Present several stories under one heading. Readers can watch a film, open a document or follow a link within each story.'
    }}
  />
  <Section section={{ id: 'columns', title: 'Columns', background, spacing: 'tight' }}>
    <ButtonGroup
      label="Columns in large containers"
      items={[
        { id: 'two', label: 'Two columns', selected: !three },
        { id: 'three', label: 'Three columns', selected: three }
      ]}
      onselect={(item) => (three = item.id === 'three')}
    />
    <p>At 1200 px of available width, switch between two and three columns.</p>
  </Section>
  <MediaGridSection
    section={{
      id: 'preview',
      title: 'Preview',
      headline: 'From the field',
      background,
      items,
      itemSpan: three ? { m: 4, l: 4 } : undefined
    }}
  />
  <Section section={{ id: 'layout', title: 'Layout', headline: 'Choose a layout', background }}>
    <div class="prose">
      <p>
        Choose MediaGrid for equal stories with media above the copy. Use
        <a href={base + '/sections/card-grid/'}>CardGrid</a> for a collection of linked cards,
        <a href={base + '/sections/media-text/'}>MediaText</a> to place one medium beside its story, or
        a free grid with ContentGrid and ContentBlock for different spans and nested sections.
      </p>
      <p>
        The default <code>itemSpan</code> is <code>{'{ m: 4, l: 6 }'}</code>. Entries stack below
        840 px of container width and form two columns from 840 px. Set
        <code>{'{ m: 4, l: 4 }'}</code>
        for three columns from 1200 px. The final row starts at the left. See
        <a href={base + '/docs/reference/types/#content-span'}>ContentSpan</a>.
      </p>
    </div>
  </Section>
  <Section
    section={{
      id: 'direct',
      title: 'Direct use',
      headline: 'Use MediaGridSection in Svelte',
      background
    }}
  >
    <div class="prose">
      <p>
        Pass <code>section</code> with the fields of
        <a href={base + '/docs/reference/types/#media-grid-section-data'}>MediaGridSectionData</a>
        and omit <code>type</code>. Each
        <a href={base + '/docs/reference/types/#media-grid-item'}>MediaGridItem</a>
        needs a unique id. Add media, eyebrow, headline, introduction, content or actions as needed. Only
        the section heading appears in page navigation. Entry headings sit one level below it or use its
        level when the section has no headline.
      </p>
      <p>
        The optional <code>media(item)</code> snippet supplies custom markup for entries without media
        data. Size that markup to fit the column. Keep snippets outside your JSON.
      </p>
    </div>
    <CodeBlock {...examples[0]} highlighted={data.highlights[0]} />
  </Section>
  <Section
    section={{
      id: 'data',
      title: 'Section data',
      headline: 'Render from section data',
      background
    }}
  >
    <div class="prose">
      <p>
        Use <code>type: 'mediaGrid'</code> with Sections. The required <code>items</code> array
        accepts <a href={base + '/docs/reference/types/#section-media'}>SectionMedia</a>,
        <a href={base + '/docs/reference/types/#rich-text-content-data'}>rich text</a> and
        <a href={base + '/docs/reference/types/#content-action'}>actions</a> on each entry.
      </p>
      <p>
        Choose a shared <code>mediaAspect</code> of
        <a href={base + '/docs/reference/types/#card-media-aspect'}>3/2 (default), 4/3 or 1/1</a>.
        Set <code>mediaFit</code> to
        <a href={base + '/docs/reference/types/#card-media-fit'}>cover or contain</a>
        to override individual image settings. Images default to cover. Use contain to show the entire
        product. Videos and documents keep their own proportions and controls.
      </p>
    </div>
    <CodeBlock {...examples[1]} highlighted={data.highlights[1]} />
  </Section>
  <Sections
    sections={[
      {
        type: 'mediaGrid',
        id: 'mixed',
        title: 'Mixed media',
        headline: 'At the workbench',
        background,
        itemSpan: { m: 4, l: 4 },
        mediaAspect: '4/3',
        mediaFit: 'contain',
        items: [
          {
            id: 'plane',
            headline: 'Prepare the timber',
            media: { kind: 'image', image: photo('plane') },
            content: { body: 'Run the plane with the grain to leave a smooth surface.' }
          },
          {
            id: 'ratchet',
            headline: 'Inspect the tool',
            media: {
              kind: 'video',
              video: {
                provider: 'html5',
                label: 'Close-up of the ratchet head',
                src: base + '/media/ratchet.webm',
                poster: base + '/media/ratchet.webp',
                width: 1440,
                height: 1000
              }
            },
            actions: [{ label: 'Open the film', href: base + '/media/ratchet.webm' }]
          },
          {
            id: 'manual',
            headline: 'Assemble the parts',
            media: { kind: 'document', document: manual },
            content: { body: 'Open the three-page guide for the assembly sequence.' }
          }
        ]
      }
    ]}
  />
</WebsitePage>
