<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { ImageSectionData } from '@page-sections/core';
  import Section from './Section.svelte';
  import Image from './Image.svelte';
  let { section, children }: { section: Omit<ImageSectionData, 'type'>; children?: Snippet } = $props();
  import MediaPair from './MediaPair.svelte';
</script>
<Section {section}>
  <MediaPair stackOrder={section.stackOrder} side={section.imageSide} description={section.description} {children}>
    {#snippet medium()}<Image image={section.image} />{/snippet}
  </MediaPair>
</Section>
