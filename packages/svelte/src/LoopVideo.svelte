<script lang="ts">
  import { onMount } from 'svelte';
  import { safeHref, type LoopVideoData } from '@page-sections/core';

  let { video, ratio, eager }: { eager: boolean; ratio: string; video: LoopVideoData } = $props();
  let element: HTMLVideoElement;
  let ready = $state(false);
  let playing = $state(false);
  let started = $state(false);
  let failed = $state(false);
  let visible = false;
  let automatic = false;
  let choice: 'play' | 'pause' | undefined;
  let attempt = 0;

  // Some WebKit backends advance the media clock without firing "playing".
  // Only watch the initial frame while a start is pending.
  $effect(() => {
    if (!playing || started || failed) return;
    const timer = setInterval(() => {
      if (!element.paused && element.currentTime > 0) started = true;
    }, 100);
    return () => clearInterval(timer);
  });

  function stop() {
    ++attempt;
    element.pause();
    playing = false;
  }

  function sync() {
    if (!visible || document.hidden || failed || !(choice ? choice === 'play' : automatic)) {
      stop();
      return;
    }
    if (!element.paused) return;
    const ticket = ++attempt;
    // Attach only on actual demand. The SSR poster never needs replacing.
    if (!element.hasAttribute('src')) element.src = video.src;
    element.muted = true;
    try {
      element.play()?.catch(() => blocked(ticket));
    } catch {
      blocked(ticket);
    }
  }
  function blocked(ticket: number) {
    if (ticket !== attempt) return;
    choice = 'pause';
    playing = false;
  }
  function toggle() {
    choice = element.paused ? 'play' : 'pause';
    if (choice === 'play') visible = true;
    sync();
  }
  onMount(() => {
    ready = true;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    function preference() {
      automatic = !!motion && !motion.matches && !!observer;
      if (motion?.matches && choice === 'play') choice = undefined;
      sync();
    }
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting || entry.intersectionRatio <= 0) visible = false;
                else if (entry.intersectionRatio >= 0.15) visible = true;
              }
              sync();
            },
            { threshold: [0, 0.001, 0.15] }
          );
    observer?.observe(element);
    // Without an observer, allow deliberate playback and still pause on exit.
    function check() {
      const rect = element.getBoundingClientRect();
      visible =
        rect.bottom > 0 && rect.top < innerHeight && rect.left < innerWidth && rect.right > 0;
      sync();
    }
    if (!observer) {
      window.addEventListener('scroll', check, true);
      window.addEventListener('resize', check);
    }
    preference();
    motion?.addEventListener?.('change', preference);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', check, true);
      window.removeEventListener('resize', check);
      motion?.removeEventListener?.('change', preference);
      document.removeEventListener('visibilitychange', sync);
      stop();
    };
  });
</script>

<div
  class="ps-loop"
  style:--video-ratio={ratio}
  data-corner={video.corner ?? (video.captions?.length ? 'top-right' : 'bottom-right')}
>
  <video
    bind:this={element}
    muted
    playsinline
    loop
    preload="none"
    class:waiting={!started || failed}
    aria-label={video.label}
    width={video.width}
    height={video.height}
    style:object-fit={video.objectFit ?? 'contain'}
    style:object-position={video.objectPosition}
    onplay={() => (playing = !element.paused)}
    onplaying={() => {
      playing = !element.paused;
      started = true;
    }}
    onpause={() => (playing = false)}
    onerror={() => {
      failed = true;
      stop();
    }}
  >
    {#each video.captions ?? [] as track, i}
      <track
        kind="captions"
        src={track.src}
        srclang={track.language}
        label={track.label}
        default={i === 0}
      />
    {/each}
  </video>
  <img
    class:waiting={started && !failed}
    src={video.poster}
    alt={started && !failed ? '' : video.label}
    loading={eager ? 'eager' : 'lazy'}
    fetchpriority={eager ? 'high' : 'auto'}
    width={video.width}
    height={video.height}
    style:object-fit={video.objectFit ?? 'contain'}
    style:object-position={video.objectPosition}
  />
  <div class="control">
    {#if ready && !failed}
      <button
        type="button"
        aria-label={playing ? video.controls.pause : video.controls.play}
        onclick={toggle}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <path d={playing ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M6 3l15 9-15 9z'} />
        </svg>
      </button>
    {:else}
      <a href={safeHref(video.src)}>
        {#if failed}<span role="alert">{video.controls.error}</span>
        {/if}{video.controls.open}
      </a>
    {/if}
  </div>
</div>

<style>
  .ps-loop {
    position: relative;
    display: grid;
    min-width: 0;
    aspect-ratio: var(--video-ratio);
    background: var(--ps-section-muted);
    border-radius: var(--ps-radius);
  }
  .waiting {
    visibility: hidden;
  }
  video,
  img {
    display: block;
    width: 100%;
    height: 100%;
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }
  .control {
    position: absolute;
    z-index: 1;
    max-width: calc(100% - 2rem);
    overflow-wrap: anywhere;
  }
  [data-corner^='top'] .control {
    top: 1rem;
  }
  [data-corner^='bottom'] .control {
    bottom: 1rem;
  }
  [data-corner$='left'] .control {
    left: 1rem;
  }
  [data-corner$='right'] .control {
    right: 1rem;
  }
  a,
  button {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    background: rgb(8 19 25 / 88%);
    color: white;
    border: 1px solid #fffc;
    font: inherit;
    cursor: pointer;
  }
  button {
    width: 44px;
    border-radius: 50%;
  }
  a {
    display: block;
    border-radius: var(--ps-radius);
    padding: 0.75rem;
  }
  :is(a, button):focus-visible {
    outline: 3px solid white;
    outline-offset: 2px;
    box-shadow: 0 0 0 7px black;
  }
</style>
