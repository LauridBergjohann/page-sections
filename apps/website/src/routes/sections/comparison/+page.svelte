<script module lang="ts">
  export const examples = [
    {
      language: 'svelte',
      code: `<script>
  import { ComparisonSection } from '@page-sections/svelte';
  const pair = {
    a: { label: 'Daylight', image: {src: '/photos/pavilion-960.webp', alt: 'Glass reflecting trees', width: 960, height: 640} },
    b: { label: 'Blue hour', image: {src: '/photos/blue-960.webp', alt: 'Lit interior above dark water'} },
    description: 'Interior lights reveal the chairs as daylight fades.',
    unavailable: 'Image unavailable'
  };
<\/script>

<ComparisonSection section={{id:'light', title:'Window light', headline:'Window light', comparison:pair}} />`
    },
    {
      language: 'svelte',
      code: `<script>
  import { ComparisonSection } from '@page-sections/svelte';
  const pair = {
    a: { label: 'Daylight', image: {src: '/photos/pavilion-960.webp', alt: 'Glass reflecting trees', width: 960, height: 640} },
    b: { label: 'Blue hour', image: {src: '/photos/blue-960.webp', alt: 'Lit interior above dark water'} },
    description: 'Interior lights reveal the chairs as daylight fades.',
    unavailable: 'Image unavailable'
  };
<\/script>

<ComparisonSection section={{id:'views', title:'Views', comparison:{...pair, mode:'toggle'}}} />`
    },
    {
      language: 'svelte',
      code: `<script>
  import { MediaTextSection, Comparison } from '@page-sections/svelte';
  const pair = {
    a: { label: 'Daylight', image: {src: '/photos/pavilion-960.webp', alt: 'Glass reflecting trees', width: 960, height: 640} },
    b: { label: 'Blue hour', image: {src: '/photos/blue-960.webp', alt: 'Lit interior above dark water'} },
    description: 'Interior lights reveal the chairs as daylight fades.',
    unavailable: 'Image unavailable'
  };
<\/script>

<MediaTextSection section={{id:'study', title:'Study', headline:'Look at the reflections'}}>
  {#snippet media()}<Comparison comparison={pair} />{/snippet}
</MediaTextSection>`
    }
  ];
</script>

<script lang="ts">
  import { HeadingSection, Section, CodeBlock, ComparisonSection } from '@page-sections/svelte';
  import { daylight, detail } from '#lib/mediaExamples.js';
  import { base } from '#lib/paths.js';
  import ContentPage from '#lib/WebsitePage.svelte';
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
</script>

<ContentPage page={{ title: 'Comparison' }} showContentMenu>
  <HeadingSection
    section={{
      id: 'page-heading',
      title: 'Comparison',
      headingLevel: 1,
      introduction:
        'Let readers inspect a change in light, framing or perspective. Describe what changed so the story also works without interaction.'
    }}
  />
  <ComparisonSection
    section={{
      id: 'slider',
      title: 'Slider',
      headline: 'Daylight and blue hour',
      comparison: daylight
    }}
  />
  <Section
    section={{
      id: 'alignment',
      title: 'Aligning the images',
      headline: 'Start with the same frame'
    }}
  >
    <div class="prose">
      <p>
        Use a slider for two images with matching camera position, crop and dimensions. Register the
        originals before export and use matching widths in each responsive source set. Both layers
        share the first image’s width-to-height ratio (3:2 by default), objectFit (contain) and
        objectPosition (center). Cover crops both images. Choose a toggle when their shapes or
        perspectives differ.
      </p>
      <p>
        Set position in percent. It starts at 50 and is limited to 0–100. The left label gives the
        share of the first image. Home shows B, End shows A and each arrow step moves one point.
        Drag or tap anywhere on the image.
      </p>
      <CodeBlock {...examples[0]} highlighted={data.highlights[0]} />
    </div>
  </Section>
  <ComparisonSection
    section={{
      id: 'toggle',
      title: 'Toggle',
      headline: 'Full scene and detail',
      layout: 'narrow',
      comparison: detail
    }}
  />
  <Section
    section={{
      id: 'alternatives',
      title: 'Toggle and inline comparison',
      headline: 'Show the whole view'
    }}
  >
    <div class="prose">
      <p>
        Toggle starts on A and fits each complete view in the same space. Labels select images only.
        For example, two screenshots could illustrate a visual interface and an HTML alternative.
        Switching screenshots leaves browser settings alone.
      </p>
      <CodeBlock {...examples[1]} highlighted={data.highlights[1]} />
      <p>
        Give each view its own label and alt text. Supply the shared description, a localized
        unavailable message and an optional caption. Without JavaScript both labeled images appear
        in the document. If an image fails, the working view remains and controls disappear. Use
        layout wide for a large comparison and actions for related links.
      </p>
      <p>
        For a comparison beside text, pass the standalone surface as a snippet. Keep snippets
        outside JSON.
      </p>
      <CodeBlock {...examples[2]} highlighted={data.highlights[2]} />
      <a href={base + '/examples/media/'}>Explore the full editorial example</a>
    </div>
  </Section>
</ContentPage>
