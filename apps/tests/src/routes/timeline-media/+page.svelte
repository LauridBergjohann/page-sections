<script lang="ts">
  import { onMount } from 'svelte';
  import { TimelineSection, type TimelineEvent } from '@page-sections/svelte';
  const pages = Array.from({ length: 5 }, (_, i) => ({
    src: 'https://fixtures.test/documents/raster' + (i + 1) + '.webp',
    width: 720,
    height: 1018
  }));
  const image = { src: '/unused.webp', alt: 'Unused' };
  const film = {
    provider: 'html5' as const,
    src: 'https://fixtures.test/media/sections-demo.webm',
    poster: 'https://fixtures.test/media/sections-demo.webp',
    captions: [
      { src: 'https://fixtures.test/media/sections-demo.vtt', language: 'en', label: 'English' }
    ]
  };
  const point = { type: 'point', date: '2025-03' } as const;
  let events = $state<TimelineEvent[]>([
    {
      ...point,
      id: 'guide',
      title: 'Assembly guide',
      image,
      media: {
        kind: 'document',
        document: { label: 'Open guide', href: 'https://fixtures.test/documents/raster.pdf', pages }
      },
      action: { label: 'Notes', href: '#media' },
      description: 'A long set of instructions. '.repeat(60)
    },
    {
      ...point,
      id: 'sample',
      title: 'Sample',
      media: {
        kind: 'document',
        document: { label: 'Five pages', variant: 'standard', mode: 'none', pages }
      }
    },
    { ...point, id: 'film', title: 'Film', image, media: { kind: 'video', video: film } },
    {
      ...point,
      id: 'loop',
      title: 'Loop',
      media: {
        kind: 'video',
        video: {
          provider: 'html5',
          mode: 'loop',
          label: 'Tool',
          src: 'https://fixtures.test/media/ratchet.webm',
          poster: 'https://fixtures.test/media/ratchet.webp',
          width: 1440,
          height: 1000,
          controls: { play: 'Play', pause: 'Pause', open: 'Open', error: 'Unavailable' }
        }
      }
    },
    {
      ...point,
      id: 'embed',
      title: 'Interview',
      media: {
        kind: 'video',
        video: { provider: 'youtube', src: 'aqz-KE-bpKQ', width: 4, height: 3 }
      }
    },
    {
      id: 'first',
      type: 'period',
      start: '2025-05',
      end: '2025-07',
      title: 'First',
      media: { kind: 'video', video: film }
    },
    {
      id: 'second',
      type: 'period',
      start: '2025-07',
      end: '2025-09',
      title: 'Second',
      media: { kind: 'video', video: film }
    },
    {
      id: 'photo',
      type: 'point',
      date: '2025-11',
      title: 'Photo',
      image,
      media: { kind: 'image', image: { src: '/timeline-campus.svg', alt: 'Hall' } }
    }
  ]);
  onMount(() => {
    function refresh() {
      events = JSON.parse(JSON.stringify(events));
    }
    window.addEventListener('refresh-timeline', refresh);
    return () => window.removeEventListener('refresh-timeline', refresh);
  });
</script>

<TimelineSection
  section={{
    id: 'media',
    title: 'Media',
    initialScale: 0.1,
    categories: [{ id: 'one', title: 'Lab', color: '#16835D', events }]
  }}
/>
