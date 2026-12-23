<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { MediaGridItem, MediaGridSectionData } from '@page-sections/core';
  import Section from './Section.svelte';
  import ContentGrid from './ContentGrid.svelte';
  import MediaGridEntry from './MediaGridEntry.svelte';

  let { section, media }: {
    section: Omit<MediaGridSectionData, 'type'>;
    media?: Snippet<[MediaGridItem]>;
  } = $props();
</script>

<Section {section} inset>
  <ContentGrid class="ps-media-grid">
    {#each section.items as item (item.id)}
      <MediaGridEntry {item} {media} span={section.itemSpan ?? { m: 4, l: 6 }}
        aspect={section.mediaAspect} fit={section.mediaFit} label={section.title} />
    {/each}
  </ContentGrid>
</Section>
