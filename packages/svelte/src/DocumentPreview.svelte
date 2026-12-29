<script lang="ts">
  import { safeHref, type DocumentPreviewData } from '@page-sections/core';
  import type { Snippet } from 'svelte';
  import { previewGeometry, previewPages } from './documentPreview.js';

  let {
    pages,
    label,
    href,
    download,
    variant = 'auto',
    mode = 'scroll',
    children
  }: DocumentPreviewData & { children?: Snippet } = $props();
  const link = $derived(typeof href === 'string' && href.trim() ? safeHref(href) : undefined);
  let frame = $state<HTMLElement>();
  let enter = $state<'waiting' | 'playing'>();
  let width = $state(0);
  const sheets = $derived(previewPages(pages, variant, width));
  const geometry = $derived(previewGeometry(sheets, width));

  $effect(() => {
    const node = frame;
    if (!node || mode !== 'enter' || typeof IntersectionObserver === 'undefined') return;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!motion || motion.matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.intersectionRatio > 0)) {
          enter = 'playing';
          observer.disconnect();
        }
      },
      { threshold: [0, 0.001] }
    );
    enter = 'waiting';
    observer.observe(node);
    return () => {
      observer.disconnect();
      enter = undefined;
    };
  });
</script>

{#if sheets.length && label?.trim()}
  <svelte:element
    this={link ? 'a' : 'div'}
    class="ps-document-preview"
    href={link}
    download={link && download !== false ? (download === true ? '' : download) : undefined}
    aria-label={link ? label : undefined}
  >
    <span
      class="sheets"
      bind:this={frame}
      bind:clientWidth={width}
      role={link ? undefined : 'img'}
      aria-label={link ? undefined : label}
      aria-hidden={link ? true : undefined}
      data-mode={mode}
      data-enter={enter}
      data-count={sheets.length}
    >
      {#each sheets as { page, index }, i (index)}
        <img
          src={page.src}
          srcset={page.srcset}
          sizes={page.sizes}
          width={page.width}
          height={page.height}
          alt=""
          decoding="async"
          loading="lazy"
          draggable="false"
          style={geometry[i]}
        />
      {/each}
    </span>
    {@render children?.()}
  </svelte:element>
{/if}

<style>
  @property --doc-entry {
    syntax: '<number>';
    inherits: true;
    initial-value: 1;
  }
  @property --doc-lift {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
  }
  .ps-document-preview {
    display: block;
    min-width: 0;
    color: inherit;
    text-decoration: none;
    border-radius: var(--ps-radius, 12px);
  }
  a.ps-document-preview:focus-visible {
    outline: 3px solid var(--ps-accent, currentColor);
    outline-offset: 2px;
  }
  .sheets {
    position: relative;
    display: block;
    aspect-ratio: 16/9;
    width: 100%;
    isolation: isolate;
    container-type: inline-size;
    --doc-entry: 1;
    --doc-lift: 0;
  }
  img {
    display: block;
    position: absolute;
    left: 50%;
    top: 50%;
    height: auto;
    max-width: none;
    pointer-events: none;
    user-select: none;
    background: white;
    /* The link emphasis blends from the current scroll pose and back. */
    --start: calc((1 - var(--doc-entry)) * (1 - var(--doc-lift)));
    --rest: calc(var(--doc-entry) * (1 - var(--doc-lift)));
    --x: calc(
      var(--doc-x0) * var(--start) + var(--doc-x1) * var(--rest) + var(--doc-x2) * var(--doc-lift)
    );
    --y: calc(
      var(--doc-y0) * var(--start) + var(--doc-y1) * var(--rest) +
        (var(--doc-y2) - min(4px, 4cqw)) * var(--doc-lift)
    );
    --angle: calc(
      (2deg * var(--start) + 7deg * var(--rest) + 10deg * var(--doc-lift)) * var(--doc-turn)
    );
    --zoom: calc(0.96 * var(--start) + var(--rest) + 1.04 * var(--doc-lift));
    transform: translate(-50%, -50%) translate(var(--x), var(--y)) rotate(var(--angle))
      scale(var(--zoom));
    box-shadow:
      0 0.2cqw 0.65cqw rgb(10 20 24 / 15%),
      0 0.6cqw 1.5cqw rgb(10 20 24 / 12%);
  }
  img:first-child {
    box-shadow:
      0 0.18cqw 0.8cqw rgb(10 20 24 / 19%),
      0 calc((0.7 + 0.28 * var(--doc-lift)) * 1cqw) calc((1.6 + 0.6 * var(--doc-lift)) * 1cqw)
        rgb(10 20 24 / 17%);
  }
  @keyframes reveal {
    from {
      --doc-entry: 0;
    }
    to {
      --doc-entry: 1;
    }
  }
  @media (prefers-reduced-motion: no-preference) and (scripting: enabled) {
    @supports (animation-timeline: view(block)) and (animation-range: entry 0% entry 75%) {
      .sheets[data-mode='scroll']:not([data-count='1']) {
        animation: reveal linear both;
        animation-timeline: view(block);
        animation-range: entry 0% entry 75%;
      }
    }
    .sheets[data-enter='waiting']:not([data-count='1']) {
      --doc-entry: 0;
    }
    .sheets[data-enter='playing']:not([data-count='1']) {
      animation: reveal 500ms cubic-bezier(0.22, 0.7, 0.25, 1) both;
    }
    a.ps-document-preview .sheets {
      transition: --doc-lift 240ms ease-out;
    }
    a.ps-document-preview:focus-visible .sheets {
      --doc-lift: 1;
    }
    @media (hover: hover) and (pointer: fine) {
      a.ps-document-preview:hover .sheets {
        --doc-lift: 1;
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    a.ps-document-preview:hover {
      outline: 2px solid var(--ps-accent, currentColor);
    }
  }
</style>
