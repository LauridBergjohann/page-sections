<script lang="ts">
  import { HeadingSection, CardGridSection } from '@page-sections/svelte';

  import { photo } from '#lib/photos.js';
  import { base } from '#lib/paths.js';
  import ContentPage from '#lib/WebsitePage.svelte';
</script>

<ContentPage
  page={{ title: 'Small pieces. Complete experiences.', pageTitle: 'Showcase · Page Sections' }}
>
  <HeadingSection
    section={{
      id: 'page-heading',
      title: 'Small pieces. Complete experiences.',
      eyebrow: 'The showcase',
      introduction:
        'Explore complete pages and focused compositions built from the public components.',
      headingLevel: 1,
      headingSize: 'l'
    }}
  />
  <CardGridSection
    section={{ id: 'examples', title: 'Examples' }}
    itemSpan={{ xs: 4, s: 3, m: 4, l: 4 }}
    cardTone="muted"
    list={[
      {
        id: 'portfolio',
        title: 'A personal portfolio',
        eyebrow: '01 / Content from data',
        description:
          'An artwork hero, cards with descriptions, a biography and a contact panel, all rendered from a serializable model.',
        href: base + '/showcase/portfolio/',
        image: photo('clay', '(max-width:599px) 100vw, 33vw')
      },
      {
        id: 'components',
        title: 'The building blocks',
        eyebrow: '02 / Composition',
        description: 'Images, video, responsive grids and a native carousel on one page.',
        href: base + '/showcase/components/',
        image: photo('stairs', '(max-width:599px) 100vw, 33vw')
      },
      {
        id: 'surfaces',
        title: 'A sense of continuity',
        eyebrow: '03 / Surfaces',
        description:
          'Compare adjacent surfaces, gradients, rounded groups and full-width backgrounds.',
        href: base + '/showcase/backgrounds/',
        image: photo('sail', '(max-width:599px) 100vw, 33vw')
      },
      {
        id: 'integration',
        title: 'Enhance without replacing',
        eyebrow: '04 / Integration',
        description:
          'Observe card attachment and cleanup while changing formats and reordering a collection.',
        href: base + '/showcase/integration/',
        image: photo('cycle', '(max-width:599px) 100vw, 33vw')
      },
      {
        id: 'media',
        title: 'From desk to detail',
        eyebrow: '05 / Motion',
        description: 'Watch short films and explore a close-up without losing the full view.',
        href: base + '/examples/media/',
        image: photo('plane', '(max-width:599px) 100vw, 33vw')
      },
      {
        id: 'comparison',
        title: 'Daylight and blue hour',
        eyebrow: '06 / Comparison',
        description: 'Slide across a lakeside pavilion as the light changes.',
        href: base + '/examples/media/#slider',
        image: photo('blue', '(max-width:599px) 100vw, 33vw')
      }
    ]}
  />
</ContentPage>
