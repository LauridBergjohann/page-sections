<script lang="ts">
  import type { SectionMedia } from '@page-sections/core';
  import type { Snippet } from 'svelte';
  import Image from './Image.svelte';
  import Video from './Video.svelte';
  import DocumentPreview from './DocumentPreview.svelte';

  let {
    media,
    label,
    missing
  }: {
    media?: SectionMedia;
    label?: string;
    missing?: Snippet;
  } = $props();
</script>

{#if media?.kind === 'image'}
  <Image image={media.image} />
{:else if media?.kind === 'document'}
  <DocumentPreview {...media.document} />
{:else if media?.kind === 'video'}
  <Video video={media.video} {label} />
{:else}
  {@render missing?.()}
{/if}
