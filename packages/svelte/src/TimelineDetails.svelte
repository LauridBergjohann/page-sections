<script lang="ts">
  import { useMessages } from './messages.js';
  const messages = useMessages();
  import type { TimelineEvent } from '@page-sections/core';
  import MediaContent from './MediaContent.svelte';
  import { timelineMedia } from './timelineMedia.js';
  import { youtube } from './video.js';
  import Actions from './Actions.svelte';
  import RichTextContent from './RichTextContent.svelte';
  import { eventDateLabel } from './timeline.js';
  let {
    event,
    locale,
    presentLabel,
    tagsLabel,
    disclosure = false
  }: {
    disclosure?: boolean;
    event: TimelineEvent;
    locale?: string;
    tagsLabel?: string;
    presentLabel?: string;
  } = $props();
  const date = $derived(eventDateLabel(event, locale, presentLabel));
  const media = $derived(timelineMedia(event));
  const video = $derived(disclosure && media?.kind === 'video' ? media.video : undefined);
</script>

<p class="detail-date">{date}</p>
{#if media}
  <div
    class={[
      'media',
      { picture: media.kind === 'image', 'document-stack': media.kind === 'document' }
    ]}
  >
    {#if video}
      <a href={video.provider === 'youtube' ? youtube(video.src) : video.src}>
        {video.mode === 'loop' ? video.controls.open : (video.label ?? event.title)}
      </a>
    {:else}
      <MediaContent {media} label={event.title} />
    {/if}
  </div>
{/if}
{#if event.description}<RichTextContent
    content={typeof event.description === 'string'
      ? { body: event.description, format: 'text' }
      : event.description}
  />{/if}
{#if event.tags?.length}<ul class="tags" aria-label={tagsLabel ?? messages().timeline.tags}>
    {#each event.tags as tag}<li>{tag}</li>{/each}
  </ul>{/if}
{#if event.action}<Actions actions={[event.action]} />{/if}

<style>
  .detail-date {
    color: var(--ps-body);
    font-size: 0.8rem;
    margin: -0.25rem 0 0.75rem;
  }
  .media {
    margin-block: 0.75rem;
  }
  .document-stack {
    padding: 0.5rem;
  }
  .picture {
    max-height: 180px;
    overflow: hidden;
    border-radius: var(--ps-radius);
  }
  .picture :global(img) {
    max-height: 180px;
  }
  .tags {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
    padding: 0;
    margin: 0.75rem 0;
    list-style: none;
  }
  .tags li {
    padding: 0.15rem 0.6rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--timeline-color) 14%, var(--ps-section-standard));
    color: var(--ps-ink);
    font-size: 0.75rem;
  }
</style>
