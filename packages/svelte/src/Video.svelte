<script lang="ts">
  import type { VideoData } from '@page-sections/core';
  import { safeHref } from '@page-sections/core';
  import LoopVideo from './LoopVideo.svelte';
  let {
    video,
    label,
    eager = false
  }: { video: VideoData; label?: string; eager?: boolean } = $props();
  const name = $derived(video.label ?? label);
  const ratio = $derived(
    video.width && video.height ? video.width + ' / ' + video.height : '16 / 9'
  );
  function youtube(src: string): string | undefined {
    if (/^[\w-]{11}$/.test(src)) return `https://www.youtube-nocookie.com/embed/${src}`;
    try {
      const url = new URL(src);
      const allowed = [
        'youtube.com',
        'www.youtube.com',
        'youtube-nocookie.com',
        'www.youtube-nocookie.com',
        'youtu.be'
      ];
      if (!allowed.includes(url.hostname)) return;
      const id =
        url.hostname === 'youtu.be'
          ? url.pathname.slice(1)
          : (url.searchParams.get('v') ?? url.pathname.split('/').pop());
      return id && /^[\w-]{11}$/.test(id)
        ? `https://www.youtube-nocookie.com/embed/${id}`
        : undefined;
    } catch {
      return;
    }
  }
</script>

{#key video.src}
  {#if video.mode === 'loop'}
    {#if video.provider === 'html5' && video.poster && video.label && video.controls?.play && video.controls.pause && video.controls.open && video.controls.error && safeHref(video.src)}
      <LoopVideo {video} {ratio} {eager} />
    {:else}
      <p role="alert">Invalid loop video. Supply an HTML video, poster, label and control text.</p>
    {/if}
  {:else if video.provider === 'youtube'}
    {#if youtube(video.src)}
      <iframe
        src={youtube(video.src)}
        title={name}
        loading="lazy"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
      ></iframe>
    {:else}<p>Invalid YouTube video URL.</p>{/if}
  {:else}
    <video
      controls
      playsinline
      preload="metadata"
      poster={video.poster}
      aria-label={name}
      style:aspect-ratio={ratio}
      style:object-fit={video.objectFit}
      style:object-position={video.objectPosition}
    >
      <source src={video.src} />
      {#each video.captions ?? [] as track}<track
          kind="captions"
          src={track.src}
          srclang={track.language}
          label={track.label}
        />{/each}
      <a href={safeHref(video.src)}>Download video</a>
    </video>
  {/if}
{/key}

<style>
  video,
  iframe {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    border: 0;
    border-radius: var(--ps-radius);
    background: var(--ps-section-muted);
  }
</style>
