<script lang="ts">
  import { PrimaryButton, SecondaryButton, IconButton, Chip, Video } from '@page-sections/svelte/atoms';
  import { Popup, Comparison, DocumentPreview } from '@page-sections/svelte/molecules';
  import { Header, FeatureSection, TimelineSection, MediaTextSection, ComparisonSection } from '@page-sections/svelte/organisms';
  import { PageShell } from '@page-sections/svelte/layouts';
  import { ItemList, type ItemListBlock } from '@page-sections/svelte/molecules';
  import { MediaGridSection, type MediaGridItem } from '@page-sections/svelte/organisms';
  import type { ItemListItem, MediaGridSectionData } from '@page-sections/svelte';
  const kit: ItemListItem[] = [{ id: 'tool', quantity: 1, title: 'Shovel' }];
  const inventory: ItemListBlock = { type: 'itemList', items: kit };
  const entry: MediaGridItem = { id: 'field-kit', content: { blocks: [inventory] } };
  const grid: MediaGridSectionData = { type: 'mediaGrid', id: 'equipment', title: 'Equipment', items: [entry] };
  import { ContentPage, HeadingSection, CardGridSection, CarouselSection, CodeSection, Sections, type InlineText } from '@page-sections/svelte';
  import { resolveCardLayout, type CardItem, type CardMediaAspect, type CardContentPlacement, type CardTextTone, type SurfaceTone } from '@page-sections/core';
  import type { TimelineEvent } from '@page-sections/svelte';
  import type { SectionMedia } from '@page-sections/core';
  const launchMedia: SectionMedia = {
    kind: 'document',
    document: { label: 'Launch notes', href: '/launch.pdf', pages: [{ src: '/cover.webp', width: 400, height: 600 }] }
  };
  const maintenance: TimelineEvent = {
    id: 'maintenance', title: 'Maintenance', type: 'period', start: '2024-06',
    media: { kind: 'video', video: { provider: 'html5', src: '/maintenance.webm' } }
  };
  // @ts-expect-error A document belongs inside the shared media union.
  const direct: TimelineEvent = { ...maintenance, document: launchMedia.document };
  // @ts-expect-error YouTube has no loop mode.
  const loop: TimelineEvent['media'] = { kind: 'video', video: { provider: 'youtube', mode: 'loop', src: 'aqz-KE-bpKQ' } };
  // @ts-expect-error The discriminant must match the payload.
  const mixed: TimelineEvent['media'] = { kind: 'image', document: launchMedia.document };
  const cards: CardItem[] = [{ id: 'one', title: 'Independent consumer', href: '#collection' }];
  const footer: InlineText = 'Footer';
  const mediaAspect: CardMediaAspect = '1/1';
  const contentPlacement: CardContentPlacement = 'overlay';
  const textTone: CardTextTone = 'light';
  const cardTone: SurfaceTone = 'muted';
  const layout = resolveCardLayout(320, 'm', { mediaAspect, contentPlacement, reserveEyebrow: true });
  const comparison = {
    a: { label: 'A', image: { src: '/a.webp', alt: 'Window' } },
    b: { label: 'B', image: { src: '/b.webp', alt: 'Reflection' } },
    description: 'Light on the glass', unavailable: 'Unavailable'
  };
</script>
<ContentPage page={{ title: 'Plain Svelte consumer' }} showContentMenu>
  <HeadingSection section={{ id: 'page-title', title: 'Plain Svelte consumer', headingLevel: 1, headingAlign: 'center' }} />
  <CardGridSection section={{ id: 'collection', title: 'Collection' }} list={cards} {mediaAspect} {cardTone} {contentPlacement} {textTone} mediaFit="contain" />
  <CarouselSection section={{ id: 'browse', title: 'Browse', headline: 'Browse' }} list={cards} mediaAspect="4/3" mediaFit="cover" {contentPlacement} textTone="dark" />
  <FeatureSection section={{ id: 'features', title: 'Features' }} featureSize="l" iconTone="primary" list={[{ id: 'independent-feature', icon: 'layers', title: 'Independent feature', description: 'Centered without browser scripts.', href: '#collection' }]} />
  <MediaTextSection section={{ id: 'media', title: 'Media', headline: 'Film', media: { kind: 'video', video: { provider: 'html5', src: '/film.webm' } } }} />
  <DocumentPreview label="Open magazine" href="/issue.pdf" pages={[{src:'/issue.webp',width:720,height:1018}]} />
  <ItemList items={kit} />
  <MediaGridSection section={grid} />
  <MediaTextSection section={{ id: 'inline', title: 'Inline' }}>
    {#snippet media()}<Comparison {comparison} />{/snippet}
    <Video video={{ provider: 'html5', src: '/movie.webm' }} label="Movie" />
  </MediaTextSection>
  <ComparisonSection section={{id: 'pair', title: 'Light', comparison}} />
  <output aria-label="Catalog card height">{layout.height}</output>
  <CodeSection section={{ id: 'source', title: 'Source', code: 'const independent = true;', language: 'typescript', lineNumbers: true }} />
  <TimelineSection section={{ id: 'history', title: 'History', headline: 'History', referenceDate: '2026', categories: [
    { id: 'project', title: 'Project', color: '#168d91', events: [
      { id: 'launch', title: 'Independent timeline', type: 'point', date: '2024-06', media: launchMedia, action: { label: 'Collection', href: '#collection' } },
      maintenance
    ] }
  ] }} />
  <Sections sections={[{ type: 'panel', id: 'contact', title: 'Contact', headline: 'Contact', blocks: [
    { type: 'address', name: 'Independent studio', lines: ['Example City'] },
    { type: 'paragraph', text: [{ type: 'link', text: 'Email', href: 'mailto:hello@example.com' }] }
  ] }]} />
  <CardGridSection section={{ id: 'editorial', title: 'Editorial' }} itemSpan={{ xs: 4, s: 3, m: 4, l: 4 }} list={[{ id: 'story', title: 'A full story', description: 'Readable copy', footer, actions: [{ label: 'Read more', href: '#collection' }] }]} />
</ContentPage>

<PageShell><Header>{#snippet brand()}Atomic consumer{/snippet}</Header>
<Chip label="Example filter" selected />
  <PrimaryButton href="#collection">Primary</PrimaryButton><SecondaryButton>Secondary</SecondaryButton>
<IconButton label="Settings">?</IconButton><Popup inline title="Shared popup">Popup content</Popup></PageShell>
