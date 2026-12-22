<script lang="ts">
  import { safeHref, type VideoChapter, type VideoChaptersSectionData } from '@page-sections/core';
  import type { Snippet } from 'svelte';
  import Actions from './Actions.svelte';
  import Section from './Section.svelte';

  let {
    section,
    icon,
    children
  }: {
    section: Omit<VideoChaptersSectionData, 'type'>;
    icon?: Snippet<[VideoChapter, number]>;
    children?: Snippet;
  } = $props();

  const video = $derived(section.video);
  const src = $derived(safeHref(video.src));
  let player: HTMLVideoElement | undefined = $state();
  let time = $state(0);
  let length = $state(0);
  const chapters = $derived.by(() => {
    const list: VideoChapter[] = [];
    for (const chapter of section.chapters) {
      if (
        !chapter.label.trim() ||
        !Number.isFinite(chapter.start) ||
        (list.length ? chapter.start <= list[list.length - 1].start : chapter.start !== 0) ||
        (length && chapter.start >= length)
      )
        continue;
      list.push(chapter);
    }
    return list;
  });

  // Keep the visitor's pause separate from temporary suspension by the page.
  function playback(node: HTMLVideoElement) {
    player = node;
    time = length = 0;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let suspended = false;
    let manual: 'play' | 'pause' | undefined;
    function sync() {
      if (!visible || document.hidden || (motion.matches && manual !== 'play')) {
        if (!node.paused) {
          suspended = true;
          node.pause();
        }
      } else if (
        node.paused &&
        !node.ended &&
        (manual === 'play' || (manual === undefined && section.autoplay && observer))
      ) {
        void node.play().catch(() => {
          /* Native controls remain available. */
        });
      }
    }
    function play() {
      if (node.paused) return;
      if (document.hidden) {
        sync();
        return;
      }
      if (motion.matches || manual === 'pause' || !section.autoplay) manual = 'play';
    }
    function pause() {
      if (suspended && motion.matches) manual = undefined;
      if (!suspended && !node.ended) manual = 'pause';
      suspended = false;
    }
    function preference() {
      if (motion.matches && manual === 'play') manual = undefined;
      sync();
    }
    function update() {
      time = node.currentTime;
      length = Number.isFinite(node.duration) ? node.duration : 0;
    }
    node.muted = !!section.autoplay;
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting || !entry.intersectionRatio) visible = false;
                else if (entry.intersectionRatio >= 0.15) visible = true;
              }
              sync();
            },
            { threshold: [0, 0.15] }
          );
    observer?.observe(node);
    // Browsers without observation keep native, user-initiated playback.
    if (!observer) visible = true;
    node.addEventListener('play', play);
    node.addEventListener('pause', pause);
    node.addEventListener('timeupdate', update);
    node.addEventListener('durationchange', update);
    node.addEventListener('seeking', update);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', preference);
    update();
    return {
      destroy() {
        observer?.disconnect();
        node.removeEventListener('play', play);
        node.removeEventListener('pause', pause);
        node.removeEventListener('timeupdate', update);
        node.removeEventListener('durationchange', update);
        node.removeEventListener('seeking', update);
        document.removeEventListener('visibilitychange', sync);
        motion.removeEventListener('change', preference);
        node.pause();
        player = undefined;
      }
    };
  }
  function seek(start: number) {
    if (!player) return;
    player.currentTime = start;
    time = start;
    void player.play().catch(() => {});
  }
</script>

{#snippet film()}
  {#if src}
    {#key src}
      <video
        use:playback
        {src}
        controls
        playsinline
        loop={section.loop}
        muted={section.autoplay}
        preload="none"
        poster={video.poster}
        aria-label={video.label}
        width={video.width}
        height={video.height}
        style:aspect-ratio={video.width && video.height
          ? video.width + ' / ' + video.height
          : 'auto 16 / 9'}
        style:object-fit={video.objectFit}
        style:object-position={video.objectPosition}
      >
        {#each video.captions ?? [] as track}
          <track kind="captions" src={track.src} srclang={track.language} label={track.label} />
        {/each}
        <a href={src}>{video.label}</a>
      </video>
    {/key}
    <ol class="ps-video-chapters" aria-label={video.label}>
      {#each chapters as chapter, i (chapter.start)}
        {@const end = chapters[i + 1]?.start ?? (length || Infinity)}
        {@const active = time >= chapter.start && (i === chapters.length - 1 || time < end)}
        {@const progress = Math.max(0, Math.min(1, (time - chapter.start) / (end - chapter.start)))}
        <li style:--progress={progress}>
          {#snippet label()}
            <span class="track" aria-hidden="true"></span>
            {@render icon?.(chapter, i)}
            {chapter.label}
          {/snippet}
          {#if player}
            <button
              type="button"
              aria-current={active ? 'step' : undefined}
              onclick={() => seek(chapter.start)}
            >
              {@render label()}
            </button>
          {:else}
            <a href={src.split('#')[0] + '#t=' + chapter.start}>{@render label()}</a>
          {/if}
        </li>
      {/each}
    </ol>
  {/if}
{/snippet}

<Section {section}>
  {#if section.description || section.actions?.length}
    <div class="tour">
      <div class="summary">
        {#if section.description}<p>{section.description}</p>{/if}
        <Actions actions={section.actions} />
      </div>
      <div>{@render film()}</div>
    </div>
  {:else}
    {@render film()}
  {/if}
  {@render children?.()}
</Section>

<style>
  .tour {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ps-grid-gap);
    align-items: start;
  }
  .summary {
    display: grid;
    gap: 1.25rem;
  }
  .summary p {
    margin: 0;
    max-width: 62ch;
    text-wrap: pretty;
    overflow-wrap: anywhere;
  }
  @container ps-content (min-width: 960px) {
    .tour {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.9fr);
      gap: clamp(2rem, 4cqw, 4rem);
    }
  }
  video {
    display: block;
    width: 100%;
    height: auto;
    border-radius: var(--ps-radius);
    background: var(--ps-section-muted);
  }
  .ps-video-chapters {
    list-style: none;
    padding: 0;
    margin: 1rem 0 0;
    display: grid;
    gap: 0.75rem;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 6.25rem), 1fr));
  }
  li {
    min-width: 0;
  }
  button,
  a {
    position: relative;
    display: flex;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    align-items: center;
    gap: 0.5rem;
    min-height: 48px;
    background: transparent;
    padding: 1rem 0.1rem 0.5rem;
    border: 0;
    font: inherit;
    font-size: 0.95rem;
    font-weight: 550;
    color: var(--ps-body);
    line-height: 1.35;
    overflow-wrap: anywhere;
    cursor: pointer;
    text-align: start;
    text-decoration: none;
  }
  li :global(svg) {
    flex-shrink: 0;
  }
  :is(a, button):is(:hover, :focus-visible, [aria-current]) {
    color: var(--ps-accent);
  }
  :is(a, button):focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 3px;
  }
  .track {
    position: absolute;
    inset: 0 0 auto;
    height: 4px;
    background: color-mix(in srgb, var(--ps-body) 19%, transparent);
    border-radius: 2px;
    overflow: hidden;
  }
  [aria-current] .track {
    background: color-mix(in srgb, currentColor 24%, transparent);
  }
  .track::after {
    content: '';
    display: block;
    height: 100%;
    background: var(--ps-accent);
    transform-origin: left;
    transform: scaleX(var(--progress));
  }
  .track:dir(rtl)::after {
    transform-origin: right;
  }
  @media (prefers-reduced-motion: no-preference) {
    [aria-current] .track::after {
      transition: transform 0.24s linear;
    }
  }
  @container ps-content (min-width: 601px) and (max-width: 1199px) {
    button,
    a {
      flex-direction: column;
      align-items: flex-start;
      font-size: 0.88rem;
    }
  }
  @container ps-content (max-width: 600px) {
    .ps-video-chapters {
      gap: 0.25rem 0.75rem;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
    }
    button,
    a {
      padding-block: 0.7rem;
      font-size: 0.87rem;
    }
  }
  @container ps-content (min-width: 360px) and (max-width: 600px) {
    .ps-video-chapters:has(> li:nth-child(3):last-child) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>
