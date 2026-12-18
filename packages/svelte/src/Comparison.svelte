<script lang="ts">
  import { onMount } from 'svelte';
  import type { ComparisonData } from '@page-sections/core';
  import Image from './Image.svelte';
  import ButtonGroup from './ButtonGroup.svelte';

  let { comparison }: { comparison: ComparisonData } = $props();
  const views = $derived([comparison.a, comparison.b]);
  const toggle = $derived(comparison.mode === 'toggle');
  const frame = $derived(comparison.a.image);
  const ratio = $derived(
    frame?.width && frame.height ? frame.width + ' / ' + frame.height : '3 / 2'
  );
  const id = $props.id();
  let ready = $state(false);
  let failed = $state([false, false]);
  let second = $state(false);
  let position = $state(50);
  const enhanced = $derived(
    ready && !failed.some(Boolean) && views.every((view) => view.image?.src)
  );
  const value = $derived(
    views[0].label + ' ' + position + ' %, ' + views[1].label + ' ' + (100 - position) + ' %'
  );
  function reset(start?: number) {
    position = Number.isFinite(start) ? Math.max(0, Math.min(100, Math.round(start!))) : 50;
    second = false;
  }
  $effect(() => reset(comparison.position));
  onMount(() => {
    ready = true;
  });

  function watch(node: HTMLElement, index: number) {
    const img = node.querySelector('img')!;
    const update = () => (failed[index] = img.complete && !img.naturalWidth);
    img.addEventListener('load', update);
    img.addEventListener('error', update);
    update();
    return {
      destroy() {
        img.removeEventListener('load', update);
        img.removeEventListener('error', update);
      }
    };
  }
</script>

<figure
  class="ps-comparison"
  style:--ratio={ratio}
  style:--position={position + '%'}
  class:enhanced
  class:toggle
>
  <div class="labels">
    {#if enhanced && toggle}
      <ButtonGroup
        label={comparison.description}
        items={views.map((view, i) => ({
          id: String(i),
          label: view.label,
          selected: second === !!i
        }))}
        onselect={(item) => (second = item.id === '1')}
      />
    {:else}
      <span>{comparison.a.label}</span><span>{comparison.b.label}</span>
    {/if}
  </div>
  <div class="stage">
    {#each views as view, i}
      {#if view.image?.src}
        {#key view.image.src}
          <div
            class="layer"
            class:missing={failed[i]}
            class:inactive={enhanced && toggle && second !== !!i}
            use:watch={i}
          >
            <strong>{view.label}</strong>
            <Image
              image={{
                ...view.image,
                aspect: 'none',
                objectFit: toggle ? 'contain' : (comparison.objectFit ?? 'contain'),
                objectPosition: comparison.objectPosition ?? '50% 50%'
              }}
            />
          </div>
        {/key}
      {/if}
    {/each}
    {#if enhanced && !toggle}
      <input
        type="range"
        dir="ltr"
        min="0"
        max="100"
        step="1"
        bind:value={position}
        aria-label={comparison.a.label + ' / ' + comparison.b.label}
        aria-describedby={id}
        aria-valuetext={value}
      />
      <div class="divider" aria-hidden="true"></div>
      <div class="grip" aria-hidden="true">
        <svg
          width="26"
          height="20"
          viewBox="0 0 26 20"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M9 4l-6 6 6 6M17 4l6 6-6 6" />
        </svg>
      </div>
    {/if}
  </div>
  {#each views as view, i}
    {#if failed[i] || !view.image?.src}<p role="status">
        {view.label} · {comparison.unavailable}
      </p>{/if}
  {/each}
  <figcaption>
    <p {id}>{comparison.description}</p>
    {#if comparison.caption}<small>{comparison.caption}</small>{/if}
  </figcaption>
</figure>

<style>
  figure {
    margin: 0 0 var(--ps-grid-gap, 1rem);
    min-width: 0;
    overflow-wrap: anywhere;
    container-type: inline-size;
  }
  .stage {
    display: grid;
    gap: var(--ps-grid-gap, 1rem);
    position: relative;
  }
  .labels,
  .missing,
  .inactive,
  .enhanced strong {
    display: none;
  }
  .layer {
    min-width: 0;
  }
  .layer :global(img) {
    aspect-ratio: var(--ratio);
    user-select: none;
    -webkit-user-drag: none;
  }
  .labels {
    align-items: center;
    justify-content: space-between;
    font-weight: 600;
    gap: 1rem;
    min-height: 44px;
    margin-bottom: 0.5rem;
  }
  .labels :global(button) {
    min-width: 0;
    max-width: 100%;
    overflow-wrap: anywhere;
  }
  .enhanced .labels {
    display: flex;
  }
  .enhanced .stage {
    aspect-ratio: var(--ratio);
    border-radius: var(--ps-radius);
    background: var(--ps-section-muted);
  }
  .enhanced .layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .enhanced .layer :global(picture),
  .enhanced .layer :global(img) {
    height: 100%;
  }
  .enhanced:not(.toggle) .layer:first-child {
    z-index: 1;
    clip-path: inset(0 calc(100% - var(--position)) 0 0);
  }
  .enhanced:not(.toggle) .layer:nth-child(2) {
    clip-path: inset(0 0 0 var(--position));
  }
  input {
    position: absolute;
    z-index: 3;
    inset: 0;
    width: 100%;
    height: 100%;
    padding: 0;
    margin: 0;
    opacity: 0;
    cursor: ew-resize;
    touch-action: pan-y pinch-zoom;
  }
  .divider,
  .grip {
    pointer-events: none;
    position: absolute;
    z-index: 2;
    background: white;
    box-shadow:
      0 0 0 1px #000b,
      0 1px 5px #0006;
  }
  .divider {
    top: 0;
    bottom: 0;
    left: var(--position);
    width: 2px;
    transform: translateX(-50%);
  }
  .grip {
    display: grid;
    place-items: center;
    top: 50%;
    left: clamp(22px, var(--position), 100% - 22px);
    width: 44px;
    height: 44px;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    color: #111;
  }
  input:focus-visible ~ .grip {
    outline: 3px solid black;
    outline-offset: 3px;
    box-shadow: 0 0 0 8px white;
  }
  figcaption p {
    margin: 1rem 0 0;
    max-width: 68ch;
  }
  @container (min-width:600px) {
    figure:not(.enhanced) .stage {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (scripting: enabled) {
    figure:not(.enhanced):not(:has(.missing)) .stage {
      min-height: calc(100cqw / (var(--ratio)) + 52px);
      align-items: center;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
