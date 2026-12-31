<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { VideoSectionData } from '@page-sections/core';
  import Section from './Section.svelte';
  let { section, children }: { section: Omit<VideoSectionData, 'type'>; children?: Snippet } = $props();
  import Video from './Video.svelte';
  import MediaPair from './MediaPair.svelte';
</script>
<Section {section}>
  <MediaPair stackOrder={section.stackOrder} side={section.videoSide} description={section.description} {children}>
    {#snippet medium()}<Video video={section.video} label={section.headline ?? section.title} />{/snippet}
  </MediaPair>
</Section>
