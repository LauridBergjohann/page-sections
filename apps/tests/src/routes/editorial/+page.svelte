<script lang="ts">
  import {
    PageSectionsProvider,
    ContentPage,
    MainMenu,
    Sections,
    TimelineSection,
    Breadcrumbs,
    type PageSectionsMessages,
    type SectionData
  } from '@page-sections/svelte';
  import { onMount } from 'svelte';
  let german = $state(true);
  let ready = $state(false);
  onMount(() => {
    ready = true;
  });
  const translations: PageSectionsMessages = {
    navigation: {
      breadcrumb: 'Pfad',
      home: 'Start',
      mobilePages: 'Mobile Seiten',
      showPagesIn: 'Seiten in {title} anzeigen'
    },
    timeline: {
      categories: 'Kategorien',
      tags: 'Themen',
      close: 'Details schließen',
      present: 'Heute'
    },
    popup: { close: 'Schließen' }
  };
  const page = { title: 'Example', breadcrumbs: [{ label: 'Example' }] };
  const sections: SectionData[] = [
    {
      type: 'richText',
      id: 'reading',
      reading: true,
      title: 'One',
      headline: 'One',
      introductionContent: {
        blocks: [
          {
            type: 'paragraph',
            text: [
              { type: 'text', text: 'Read the ' },
              { type: 'link', text: 'guide', href: '#download' }
            ]
          }
        ]
      },
      body: 'Plain text.',
      format: 'text'
    },
    {
      type: 'mediaText',
      id: 'download',
      reading: true,
      title: 'Two',
      headline: 'Two',
      align: 'top',
      media: {
        kind: 'document',
        document: {
          label: 'Download logo',
          href: '/page-sections-logo.svg',
          download: 'handbook.svg',
          pages: [{ src: '/page-sections-logo.svg', width: 400, height: 600 }]
        }
      },
      content: { body: 'Text with a document.' }
    }
  ];
</script>

<div id="editorial">
  <button type="button" disabled={!ready} onclick={() => (german = !german)}>Switch locale</button>
  <PageSectionsProvider messages={german ? translations : {}}>
    <MainMenu
      variant="mobile"
      items={[
        {
          id: 'one',
          label: 'Design $&',
          href: '#reading',
          children: [{ id: 'two', label: 'Two', href: '#download' }]
        }
      ]}
    />
    <PageSectionsProvider messages={{ navigation: { home: 'Root' } }}>
      <Breadcrumbs items={page.breadcrumbs} label="Local path" />
    </PageSectionsProvider>
    <ContentPage {page}>
      <Sections {sections} />
      <TimelineSection
        section={{
          id: 'history',
          title: 'History',
          categories: [
            {
              id: 'ship',
              title: 'Maritime',
              color: '#073',
              icon: 'ship',
              events: [
                { id: 'launch', type: 'point', title: 'Launch', date: '2020', tags: ['Boat'] }
              ]
            }
          ]
        }}
      >
        {#snippet eventIcon(event, category)}<span data-category-icon={category.icon}>
            {event.id}
          </span>{/snippet}
      </TimelineSection>
    </ContentPage>
  </PageSectionsProvider>
</div>

<style>
  #editorial {
    --ps-section-inset-inline: 32px;
    --ps-reading-width: 32rem;
    --ps-reading-gap: 2rem;
    --ps-motion-control: 175ms;
  }
</style>
