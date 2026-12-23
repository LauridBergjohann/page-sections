<script lang="ts">
  import { ContentPage, MediaGridSection, Section } from '../packages/svelte/src/index.js';
</script>

<ContentPage page={{ title: 'Field guide' }} showContentMenu>
  <Section section={{ id: 'guide', title: 'Guide', headline: 'Guide' }}>
    <MediaGridSection section={{ id: 'chapter', title: 'Chapter', headline: 'Chapter', items: [
      { id: 'route', headline: 'Route', content: { blocks: [{ type: 'panel', title: 'Notes', blocks: [] }] } },
      { id: 'file', headline: 'File', media: { kind: 'image', image: { src: '/map.svg', alt: 'Trail' } } }
    ] }}>
      {#snippet media(item)}<span>Custom {item.id}</span>{/snippet}
    </MediaGridSection>
  </Section>
</ContentPage>
