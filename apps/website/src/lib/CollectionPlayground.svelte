<script lang="ts">
  import { onMount } from 'svelte';
  import { stories } from './photos.js';
  import {
    CardGridSection,
    CarouselSection,
    type CardSize,
    type SurfaceTone,
    type CardMediaAspect,
    type CardContentPlacement,
    type CardTextTone,
    type CardMediaFit
  } from '@page-sections/svelte';
  import LiveCode from './LiveCode.svelte';
  let { kind = 'grid' }: { kind?: 'grid' | 'carousel' } = $props();
  let cardSize = $state<CardSize>('m');
  let cardTone = $state<SurfaceTone>('muted');
  let cardShadow = $state(false);
  let descriptions = $state(true);
  let mediaHoverZoom = $state(true);
  let contentPlacement = $state<CardContentPlacement>('below');
  let textTone = $state<CardTextTone>('light');
  let mediaAspect = $state<CardMediaAspect>('3/2');
  let mediaFit = $state<CardMediaFit>('contain');
  let textAlign = $state<'start' | 'center'>('start');
  let ready = $state(false);
  onMount(() => {
    ready = true;
  });
  const cards = $derived(kind === 'grid' ? stories.slice(0, 4) : stories.slice(3));
  const list = $derived(
    cards.map((item) => ({ ...item, description: descriptions ? item.description : undefined }))
  );
  const options = $derived({
    cardSize,
    cardTone,
    cardShadow,
    mediaAspect,
    mediaFit,
    mediaHoverZoom,
    contentPlacement,
    textTone,
    textAlign
  });
  const name = $derived(kind === 'grid' ? 'CardGridSection' : 'CarouselSection');
  const source = $derived(
    `<script lang="ts">\n  import { ${name} } from '@page-sections/svelte';\n  const list = ${JSON.stringify(list, null, 2).replaceAll('\n', '\n  ')};\n<\/script>\n\n<${name}\n  section={{ id: 'collection', title: 'Collection' }}\n  {list}\n${Object.entries(
      options
    )
      .map(([key, value]) =>
        typeof value === 'boolean' ? `  ${key}={${value}}` : `  ${key}="${value}"`
      )
      .join('\n')}\n/>`
  );
  function reset() {
    cardSize = 'm';
    cardTone = 'muted';
    cardShadow = false;
    descriptions = true;
    mediaAspect = '3/2';
    contentPlacement = 'below';
    mediaHoverZoom = true;
    textTone = 'light';
    mediaFit = 'contain';
    textAlign = 'start';
  }
</script>

<div class="playground">
  <div class="playground-controls">
    <label>
      Card size<select bind:value={cardSize} disabled={!ready}>
        <option value="s">Small</option><option value="m">Medium</option><option value="l">
          Large
        </option>
      </select>
    </label>
    <label>
      Card tone<select bind:value={cardTone} disabled={!ready}>
        <option>standard</option><option>muted</option>
      </select>
    </label>
    <label class="toggle">
      <input type="checkbox" bind:checked={cardShadow} disabled={!ready} /> Card shadow
    </label>
    <label class="toggle">
      <input type="checkbox" bind:checked={descriptions} disabled={!ready} /> Show descriptions
    </label>
    <label class="toggle">
      <input type="checkbox" bind:checked={mediaHoverZoom} disabled={!ready} /> Image zoom on hover
    </label>
    <label>
      Content placement<select bind:value={contentPlacement} disabled={!ready}>
        <option value="below">Below image</option><option value="overlay">On image</option>
      </select>
    </label>
    <label>
      Overlay text tone<select
        bind:value={textTone}
        disabled={!ready || contentPlacement !== 'overlay'}
      >
        <option>light</option><option>dark</option>
      </select>
    </label>
    <label>
      Media aspect<select bind:value={mediaAspect} disabled={!ready}>
        <option>3/2</option><option>4/3</option><option>1/1</option>
      </select>
    </label>
    <label>
      Media fit<select bind:value={mediaFit} disabled={!ready || contentPlacement === 'overlay'}>
        <option>cover</option><option>contain</option>
      </select>
    </label>
    <label>
      Text alignment<select bind:value={textAlign} disabled={!ready}>
        <option>start</option><option>center</option>
      </select>
    </label>
    <button type="button" onclick={reset} disabled={!ready}>Reset example</button>
  </div>
  <div data-preview>
    {#if kind === 'grid'}<CardGridSection
        section={{ id: 'collection', title: 'Collection' }}
        {list}
        {...options}
      />
    {:else}<CarouselSection
        section={{ id: 'collection', title: 'Collection' }}
        {list}
        {...options}
      />{/if}
  </div>
</div>
<p class="example-note">
  Card sizes control media and title geometry. Descriptions appear whenever supplied. Hover a card
  to compare its shadow and accent border. Overlay uses cover automatically; media aspect sets the
  whole card shape. Use short teasers; longer copy scrolls inside the card. The code below follows
  your selections.
</p>
<LiveCode code={source} />

<style>
  .playground-controls .toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
  }
</style>
