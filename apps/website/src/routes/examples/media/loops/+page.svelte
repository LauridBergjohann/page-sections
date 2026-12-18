<script lang="ts">
  import { HeadingSection, VideoSection } from '@page-sections/svelte';
  import ContentPage from '#lib/WebsitePage.svelte';
  import { clip } from '#lib/mediaExamples.js';
</script>

<ContentPage page={{ title: 'Loop visibility test' }}>
  <HeadingSection section={{ id: 'heading', title: 'Loop visibility test', headingLevel: 1 }} />
  {#each Array(10) as _, i}
    {@const video = clip(i % 2 ? 'ratchet' : 'desk')}
    <VideoSection
      section={{
        id: 'clip-' + i,
        title: 'Clip ' + (i + 1),
        headline: 'Clip ' + (i + 1),
        video: { ...video, src: video.src + '?instance=' + i }
      }}
    />
  {/each}
</ContentPage>
