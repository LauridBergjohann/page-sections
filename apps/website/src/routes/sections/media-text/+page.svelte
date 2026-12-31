<script module lang="ts">
  export const examples = [
    {
      language: 'svelte',
      code: `<script>
  import { MediaTextSection } from '@page-sections/svelte';
  const image = {src: '/photos/plane-960.webp', alt: 'Oak shavings curling from a plane', width: 960, height: 640};
<\/script>

<MediaTextSection section={{
  id:'grain', title:'Woodwork', headline:'Read the grain',
  media:{kind:'image', image}, mediaSide:'right', mediaWidth:40,
  content:{body:'A thin shaving catches the **light**.'},
  actions:[{label:'Study the grain',href:'/photos/plane-1536.webp'}]
}}/>`
    },
    {
      language: 'svelte',
      code: `<script>
  import { Video } from '@page-sections/svelte';
  const film = {
    provider: 'html5', mode: 'loop', src: '/media/desk.webm',
    poster: '/media/desk.webp', width: 1440, height: 900,
    label: 'Zoom from the desk to the mouse and back',
    controls: {play: 'Play clip', pause: 'Pause clip', open: 'Open clip', error: 'Video unavailable.'}
  };
<\/script>

<Video video={film}/>`
    },
    {
      language: 'svelte',
      code: `<script>
  import { HeroSection } from '@page-sections/svelte';
  const film = {
    provider: 'html5', mode: 'loop', src: '/media/desk.webm',
    poster: '/media/desk.webp', width: 1440, height: 900,
    label: 'Zoom from the desk to the mouse and back',
    controls: {play: 'Play clip', pause: 'Pause clip', open: 'Open clip', error: 'Video unavailable.'}
  };
<\/script>

<HeroSection section={{id:'intro', title:'A closer look', headingLevel:1,
  video:film, composition:'artwork', imageSide:'left'}} />`
    },
    {
      language: 'svelte',
      code: `<script>
  import { Sections } from '@page-sections/svelte';
  const film = {
    provider: 'html5', mode: 'loop', src: '/media/desk.webm',
    poster: '/media/desk.webp', width: 1440, height: 900,
    label: 'Zoom from the desk to the mouse and back',
    controls: {play: 'Play clip', pause: 'Pause clip', open: 'Open clip', error: 'Video unavailable.'}
  };
  const sections = [
    {type:'hero', id:'hero', title:'At the desk', headingLevel:1, video:film},
    {type:'mediaText', id:'tool', title:'Tool', headline:'Follow the zoom',
      mediaWidth:60, media:{kind:'video',video:{...film, src:'/media/ratchet.webm',
        poster:'/media/ratchet.webp', height:1000, label:'Zoom into the ratchet head'}}},
    {type:'mediaText', id:'wood', title:'Wood', headline:'Read the grain',
      mediaSide:'right', bleed:true, media:{kind:'image',
        image:{src:'/photos/plane-960.webp',alt:'Wood shavings on the bench'}}}
  ];
<\/script>

<Sections {sections}/>`
    },
    {
      language: 'svelte',
      code: `<script>
  import { Sections } from '@page-sections/svelte';
  const issue = {
    label: 'Open Raster magazine (PDF)',
    href: '/documents/raster.pdf',
    pages: [1, 2, 3, 4, 5].map(n => ({
      src: '/documents/raster' + n + '.webp', width: 720, height: 1018
    }))
  };
<\/script>

<Sections sections={[{
  type: 'mediaText', id: 'issue', title: 'Magazine', headline: 'Light in the model',
  mediaSide: 'right', media: { kind: 'document', document: issue },
  actions: [{label: 'Read the magazine', href: issue.href}]
}]}/>`
    },
    {
      language: 'svelte',
      code: `<script lang="ts">
  import { Sections, type SectionData } from '@page-sections/svelte';
  const sections: SectionData[] = [
    { type:'richText', id:'start', title:'Start', headline:'Tools', reading:true,
      introductionContent: {blocks:[{type:'paragraph',text:[{type:'text',text:'See the '},{type:'link',text:'detail',href:'#detail'}]}]},
      body:'Choose a size before cutting.' },
    { type:'mediaText', id:'detail', title:'Detail', headline:'Cutting', reading:true, stackOrder:'text-first',
      align:'top', content:{body:'Mark the grain first.'},
      media:{kind:'image',image:{src:'/grain.webp',alt:'Cut parallel to the grain'}} }
  ];
<\/script>

<div style="--ps-reading-width: 38rem; --ps-reading-gap: 2rem">
  <Sections {sections} />
</div>`
    }
  ];
</script>

<script lang="ts">
  import {
    HeadingSection,
    Section,
    CodeBlock,
    HeroSection,
    MediaTextSection
  } from '@page-sections/svelte';
  import { clip, magazine } from '#lib/mediaExamples.js';
  import { photo } from '#lib/photos.js';
  import { base } from '#lib/paths.js';
  import ContentPage from '#lib/WebsitePage.svelte';
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
</script>

<ContentPage page={{ title: 'MediaText' }} showContentMenu>
  <HeadingSection
    section={{
      id: 'page-heading',
      title: 'MediaText',
      headingLevel: 1,
      introduction:
        'Give a photograph, film or document its own column alongside a heading, rich text and a set of links.'
    }}
  />
  <MediaTextSection
    section={{
      id: 'example',
      title: 'At the bench',
      headline: 'Along the grain',
      introduction: 'A sharp blade lifts a ribbon of oak with every pass.',
      media: { kind: 'image', image: photo('plane') },
      mediaWidth: 60,
      actions: [
        { label: 'Study the shavings', href: base + '/photos/plane-1536.webp' },
        { label: 'See the full page', href: base + '/examples/media/' }
      ]
    }}
  />
  <Section section={{ id: 'layout', title: 'Layout', headline: 'Choose a layout' }}>
    <div class="prose">
      <p>
        Keep ImageSection or VideoSection for a single medium with an optional description and
        children. All existing defaults still work. Use MediaTextSection for a heading in the text
        column and FeatureSection for a compact grid of benefits. Use <a
          href={base + '/sections/comparison/'}
        >
          ComparisonSection
        </a> to inspect two images.
      </p>
      <CodeBlock {...examples[0]} highlighted={data.highlights[0]} />
      <p>
        Set mediaSide to left (default) or right. The mediaWidth values 40, 50 (default) and 60
        select the nearest grid spans. Set align to top, center (default) or bottom. Below 840px the
        medium comes first. Choose <code>stackOrder: 'text-first'</code> to put the copy first instead.
        This setting also applies to artwork heroes, images and videos. It sets the source order for screen
        readers and keyboard navigation. The media side controls wide layouts independently. Set bleed
        to true on a full page without sidebars to extend the medium to the outer edge. The text stays
        on the grid.
      </p>
      <p>
        Choose image, video or document with the kind field. A media snippet can replace the data
        field for custom compositions. Children follow the introduction and rich content, before
        actions. The heading uses the usual section level and anchor.
      </p>
    </div>
  </Section>
  <MediaTextSection
    section={{
      id: 'document',
      title: 'Document preview',
      eyebrow: 'Raster · Issue 08',
      headline: 'Light in the model',
      introduction:
        'Follow the changing reflections on a lakeside pavilion from daylight to blue hour. This sample magazine is in German.',
      mediaSide: 'right',
      media: { kind: 'document', document: { ...magazine, pages: magazine.pages.slice(0, 5) } },
      spacing: 'loose',
      background: { color: 'muted', size: 'standard' },
      actions: [{ label: 'Read the magazine (PDF)', href: magazine.href! }]
    }}
  />
  <Section
    section={{
      id: 'document-data',
      title: 'Document data',
      headline: 'Add a publication from data'
    }}
  >
    <div class="prose">
      <p>
        Use <code>kind: 'document'</code> to render a
        <a href={base + '/docs/components/document-preview/'}>DocumentPreview</a>. Keep the text
        link and preview destination in sync. For two independent actions, omit the preview href.
      </p>
      <CodeBlock {...examples[4]} highlighted={data.highlights[4]} />
    </div>
  </Section>
  <Section section={{ id: 'playback', title: 'Video', headline: 'Short silent loops' }}>
    <div class="prose">
      <CodeBlock {...examples[1]} highlighted={data.highlights[1]} />
      <p>
        The default player uses native controls, inline playback and metadata preload. Give
        standalone Video a label. For audio or selectable captions, use the <a
          href={base + '/sections/video/'}
        >
          full player
        </a>. Only HTML video supports loop mode. A loop needs a descriptive label, poster and
        translated controls. The first supplied WebVTT caption track is enabled by default. Write a
        visible caption separately in a figure or accompanying text.
      </p>
      <p>
        Provide width and height to reserve the frame (otherwise 16:9). Use contain to preserve
        every corner. Use cover and a CSS objectPosition such as 75% 50% to crop around a subject.
        Set corner to top-left, top-right, bottom-left or bottom-right. The default is bottom-right,
        or top-right with captions.
      </p>
      <p>
        Server HTML shows the poster and a direct link. After hydration, muted loops start in view,
        pause offscreen or in hidden tabs and respect manual pauses. Reduced motion or missing
        observation support requires a deliberate start. A rejected play request leaves the play
        button available.
      </p>
    </div>
  </Section>
  <HeroSection
    section={{
      id: 'artwork',
      title: 'Artwork video',
      introduction: 'Let the full desk share the frame with the text.',
      composition: 'artwork',
      video: clip('desk')
    }}
  />
  <Section
    section={{ id: 'composition', title: 'Hero and rows', headline: 'Compose a page from data' }}
  >
    <div class="prose">
      <p>
        Give HeroSection either an image or a loop. If untyped data supplies both, the image wins.
        Overlay fills the frame and stacks below 840px. Keep the text panel for contrast. Artwork
        keeps the medium alongside the text and respects imageSide. Keep the hero poster small for
        the initial request.
      </p>
      <CodeBlock {...examples[2]} highlighted={data.highlights[2]} />
      <p>
        The same models work with Sections and JSON. Replace the sample paths with files served by
        your application.
      </p>
      <CodeBlock {...examples[3]} highlighted={data.highlights[3]} />
      <a href={base + '/examples/media/'}>Explore the combined page</a>
    </div>
  </Section>
  <Section
    section={{
      id: 'reading-columns',
      title: 'Aligning article text',
      headline: 'Aligning article text',
      variant: 'content',
      background: { color: 'standard' }
    }}
  >
    <div class="prose">
      <p>
        Use <code>reading: true</code> on adjoining rich text and media rows. Headings and prose use
        the same measure. Media defaults to the right, and <code>mediaSide: 'left'</code> mirrors
        the layout. Below 840px the medium comes first by default. To preserve the pre-0.15 reading
        layout, set <code>stackOrder</code> to <code>text-first</code>. The reading grid replaces
        the usual media width ratios. Use an ordinary row for an independent split.
      </p>
      <p>
        Set <code>introductionContent</code> to a
        <a href={base + '/docs/reference/types/#rich-text-content-data'}>RichTextContentData</a>
        value to replace the plain introduction. The same link and emphasis runs work in a hero and a
        media grid. See
        <a href={base + '/docs/reference/tokens/#reading-and-motion'}>reading and motion tokens</a>.
      </p>
      <CodeBlock {...examples[5]} highlighted={data.highlights[5]} />
    </div>
  </Section>
</ContentPage>
