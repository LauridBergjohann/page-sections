<script module lang="ts">
  export const examples = [
    {
      language: 'svelte',
      code: `<script>
  import { DocumentPreview } from '@page-sections/svelte/molecules';
  const pages = [1, 2, 3, 4, 5].map(n => ({
    src: '/documents/raster' + n + '.webp', width: 720, height: 1018
  }));
<\/script>

<DocumentPreview {pages} label="Open Raster magazine (PDF)" href="/documents/raster.pdf" />`
    },
    {
      language: 'svelte',
      code: `<script>
  import { DocumentPreview } from '@page-sections/svelte';
  const pages = [1, 2, 3].map(n => ({
    src: '/documents/l01-' + n + '.webp', width: 720, height: 1018
  }));
<\/script>

<div style="max-width:320px">
  <DocumentPreview {pages} mode="enter" href="/documents/montage.pdf" download="manual.pdf"
    label="Download assembly instructions (PDF, 3 pages)">
    <strong>Download assembly instructions</strong>
    <small>PDF · 3 pages</small>
  </DocumentPreview>
</div>`
    },
    {
      language: 'svelte',
      code: `<script>
  import { DocumentPreview, MediaTextSection } from '@page-sections/svelte';
  const pages = [1, 2].map(n => ({
    src: '/documents/raster' + n + '.webp', width: 720, height: 1018
  }));
<\/script>

<MediaTextSection section={{id:'study', title:'Study', headline:'A change of light'}}>
  {#snippet media()}
    <DocumentPreview {pages} label="Magazine cover and opening spread" mode="none" />
  {/snippet}
</MediaTextSection>`
    }
  ];
</script>

<script lang="ts">
  import {
    HeadingSection,
    Section,
    CodeBlock,
    DocumentPreview,
    SecondaryButton,
    type DocumentPreviewData
  } from '@page-sections/svelte';
  import WebsitePage from '#lib/WebsitePage.svelte';
  import { base } from '#lib/paths.js';
  import { magazine, manual } from '#lib/mediaExamples.js';
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
  let width = $state(680);
  let measured = $state(0);
  let variant = $state<DocumentPreviewData['variant']>('auto');
  let linked = $state(true);
  let replay = $state(0);
</script>

<WebsitePage
  page={{ title: 'DocumentPreview', pageTitle: 'DocumentPreview · Page Sections' }}
  showContentMenu
>
  <HeadingSection
    section={{
      id: 'page-heading',
      title: 'DocumentPreview',
      headingLevel: 1,
      introduction:
        'Give readers a glimpse inside a publication or instruction manual. Each sheet is a complete image. The document opens only when the reader follows its link.'
    }}
  />
  <Section
    section={{
      id: 'publication',
      title: 'Publication',
      headline: 'Preview a magazine',
      background: { color: 'standard' }
    }}
  >
    <div class="prose">
      <p>
        Resize the preview to see how many pages fit. Move the pointer over the cover or tab to the
        link. Turn off the link to use the same composition as an illustration.
      </p>
    </div>
    <div class="controls">
      <label>
        Width <input type="range" min="200" max="850" bind:value={width} />
        {Math.round(measured || width)} px
      </label>
      <label>
        Variant <select bind:value={variant}>
          <option value="auto">Auto</option><option value="compact">Compact</option><option
            value="standard"
          >
            Standard
          </option><option value="wide">Wide</option>
        </select>
      </label>
      <label><input type="checkbox" bind:checked={linked} /> Link to PDF</label>
    </div>
    <div class="issue" style:max-width={width + 'px'} bind:clientWidth={measured}>
      <DocumentPreview
        pages={magazine.pages}
        {variant}
        href={linked ? magazine.href : undefined}
        label={linked
          ? magazine.label
          : 'Raster cover and article pages about light and architecture'}
      />
    </div>
    <div class="prose">
      <p>
        This sample issue is in German. Supply your own page images in reading order, starting with
        the cover. Export them in advance and include their original width and height. Each image
        keeps its proportions, even when a landscape sheet follows a portrait cover.
      </p>
      <CodeBlock {...examples[0]} highlighted={data.highlights[0]} />
    </div>
  </Section>
  <Section
    section={{
      id: 'manual',
      title: 'Compact panel',
      headline: 'One link for a manual',
      background: { color: 'muted' }
    }}
  >
    <div class="assembly">
      <img
        src={base + '/documents/lamp.svg'}
        alt="Exploded view of a desk lamp with its base, stem and shade"
        width="520"
        height="420"
        loading="lazy"
      />
      <div class="manual">
        {#key replay}
          <DocumentPreview {...manual}>
            <strong>Open assembly instructions ↗</strong>
            <small>PDF · 3 pages · German</small>
          </DocumentPreview>
        {/key}
        <SecondaryButton class="replay" onclick={() => replay++}>Replay entrance</SecondaryButton>
      </div>
    </div>
    <div class="prose">
      <p>
        Use enter for a newly mounted panel. The sheets open once when the preview becomes visible.
        Remount it when reopening the panel to replay the entrance. Include the visible link text in
        the accessible label. Keep controls and other links outside the caption.
      </p>
      <CodeBlock {...examples[1]} highlighted={data.highlights[1]} />
    </div>
  </Section>
  <Section
    section={{ id: 'behavior', title: 'Options', headline: 'Pages, motion and accessibility' }}
  >
    <div class="prose">
      <p>
        Pass the fields of <code>
          <a href={base + '/docs/reference/types/#document-preview-data'}>DocumentPreviewData</a>
        </code> as individual props. Use the root package or its molecules entry point.
      </p>
      <ul>
        <li>
          <code>pages</code> takes an array of
          <code>
            <a href={base + '/docs/reference/types/#document-preview-page'}>DocumentPreviewPage</a>
          </code> objects. Each needs src, width and height. Add srcset and sizes for responsive files.
          Empty lists render nothing.
        </li>
        <li>
          <code>label</code> names the whole preview. A safe <code>href</code> makes it one link.
          Add <code>download</code> or <code>download="manual.pdf"</code> to suggest a download. The browser
          decides how to handle links to other origins. Keep any caption inside the same link. Omit it
          for a static illustration without a tab stop. Pass optional non-interactive caption markup as
          children.
        </li>
        <li>
          <code>variant</code> defaults to auto. Below 370 px it shows up to three sheets, from 370 px
          five and from 600 px seven. Force compact, standard or wide for those same limits. Longer lists
          are sampled evenly from cover to last page.
        </li>
        <li>
          <code>mode</code> defaults to scroll. The fan opens over the first 75% of entry and stays open
          above the viewport. Enter runs for 500 ms. None keeps the resting pose. Linked previews still
          lift on hover and keyboard focus.
        </li>
      </ul>
      <p>
        The stationary frame reserves 16:9. The outer sheets rotate from 2° to 7° and reach 10° on
        emphasis. The preview grows by 4% and lifts 4 px. Reduced motion keeps the sheets open and
        removes the zoom. Without JavaScript, the server supplies a readable stack and a native
        link. Auto starts with at most three sheets. Browsers without view timelines keep scroll
        previews open.
      </p>
    </div>
  </Section>
  <Section
    section={{
      id: 'media-text',
      title: 'MediaTextSection',
      headline: 'Place a preview beside text'
    }}
  >
    <div class="prose">
      <p>
        Use the <a href={base + '/sections/media-text/#document'}>serializable document option</a> in
        MediaTextSection or Sections. For custom markup, pass a media snippet instead. For multiple destinations
        place actions in the text column and leave the preview unlinked.
      </p>
      <CodeBlock {...examples[2]} highlighted={data.highlights[2]} />
    </div>
  </Section>
</WebsitePage>

<style>
  .controls,
  .assembly {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ps-grid-gap);
    align-items: center;
  }
  .controls {
    accent-color: var(--ps-accent);
    margin-block: var(--ps-grid-gap);
    font-size: 0.875rem;
  }
  label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  select {
    font: inherit;
    color: inherit;
    background: var(--ps-section-standard);
    padding: 0.4rem;
    border: 1px solid var(--ps-border);
    border-radius: var(--ps-radius);
  }
  .issue {
    margin: 1rem auto;
    width: 100%;
  }
  .assembly {
    justify-content: space-evenly;
    margin-block: var(--ps-grid-gap);
  }
  .assembly img {
    width: min(100%, 360px);
    height: auto;
  }
  .manual {
    width: min(100%, 320px);
    text-align: center;
  }
  strong,
  small {
    display: block;
  }
  strong {
    color: var(--ps-accent);
  }
  small {
    margin-bottom: 1rem;
  }
  @media (scripting: none) {
    .controls,
    .manual :global(.replay) {
      display: none;
    }
  }
</style>
