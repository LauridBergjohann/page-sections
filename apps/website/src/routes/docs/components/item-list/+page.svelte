<script module lang="ts">
  export const examples = [
    {
      language: 'svelte',
      code: `<script lang="ts">
  import { ItemList, type ItemListItem } from '@page-sections/svelte/molecules';

  const items: ItemListItem[] = [
    { id: 'radio', quantity: 1, title: 'Field radio', description: 'Includes a spare battery.' },
    { id: 'bags', quantity: 12, title: 'Sample bags' },
    { id: 'map', title: 'Digital map', description: 'Available offline.' }
  ];
<\/script>

<ItemList {items} />`
    },
    {
      language: 'svelte',
      code: `<script lang="ts">
  import { RichTextContent, type RichTextContentData } from '@page-sections/svelte';

  const content: RichTextContentData = {
    blocks: [
      { type: 'paragraph', text: 'Check the following supplies before departure.' },
      { type: 'itemList', items: [
        { id: 'water', quantity: 2, title: 'Water bottle' },
        { id: 'batteries', quantity: 0, title: 'Spare batteries', description: 'Restock at base.' }
      ] }
    ]
  };
<\/script>

<RichTextContent {content} />`
    }
  ];
</script>

<script lang="ts">
  import { CodeBlock, HeadingSection, ItemList, Section } from '@page-sections/svelte';
  import { base } from '#lib/paths.js';
  import WebsitePage from '#lib/WebsitePage.svelte';
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
  const background = { color: 'standard' } as const;
</script>

<WebsitePage page={{ title: 'ItemList', pageTitle: 'ItemList · Page Sections' }} showContentMenu>
  <HeadingSection
    section={{
      id: 'page-heading',
      title: 'ItemList',
      headingLevel: 1,
      background,
      introduction:
        'Show what comes in a kit, what to bring or how many parts you need. Each row keeps its quantity, title and description together.'
    }}
  />
  <Section
    section={{ id: 'standalone', title: 'Standalone list', headline: 'Field kit', background }}
  >
    <ItemList
      items={[
        {
          id: 'radio',
          quantity: 1,
          title: 'Field radio',
          description: 'Includes a spare battery.'
        },
        { id: 'bags', quantity: 12, title: 'Sample bags' },
        { id: 'map', title: 'Digital map', description: 'Available offline.' }
      ]}
    />
    <div class="prose">
      <p>
        Import ItemList from <code>@page-sections/svelte</code> or its <code>/molecules</code>
        entry. Pass
        <code>
          items: readonly <a href={base + '/docs/reference/types/#item-list-item'}>
            ItemListItem
          </a>[]
        </code>. Each row needs a stable, unique <code>id</code> and a plain text
        <code>title</code>. An optional <code>description</code> appears below a bold title.
      </p>
      <p>
        Set <code>quantity</code> to a number, including zero. Leave it out to keep the space blank. When
        every row omits it, titles use the full width. An empty array renders no list.
      </p>
    </div>
    <CodeBlock {...examples[0]} highlighted={data.highlights[0]} />
  </Section>
  <Section
    section={{ id: 'rich-text', title: 'Rich text', headline: 'Inside rich text', background }}
  >
    <div class="prose">
      <p>
        Use an <a href={base + '/docs/reference/types/#item-list-block'}>ItemListBlock</a> in
        <a href={base + '/sections/rich-text/'}>structured rich text</a>, including nested panels.
        The same content works in <a href={base + '/sections/media-text/'}>MediaText</a> and
        <a href={base + '/sections/media-grid/'}>MediaGrid</a>. Titles and descriptions display as
        plain text. Use <code>list</code> for bullets or numbering. Markdown keeps its usual list syntax.
      </p>
    </div>
    <CodeBlock {...examples[1]} highlighted={data.highlights[1]} />
  </Section>
</WebsitePage>
