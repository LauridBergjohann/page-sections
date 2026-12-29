<script lang="ts">
  import { getContext, setContext, type Snippet } from 'svelte';
  import type { CardMediaAspect, CardMediaFit, ContentSpan, MediaGridItem } from '@page-sections/core';
  import { SECTION_CONTEXT, nextHeading, type ReadSectionContext } from './sectionContext.js';
  import ContentBlock from './ContentBlock.svelte';
  import MediaContent from './MediaContent.svelte';
  import Heading from './Heading.svelte';
  import RichTextContent from './RichTextContent.svelte';
  import Actions from './Actions.svelte';

  let { item, media, span, aspect = '3/2', fit, label }: {
    item: MediaGridItem;
    media?: Snippet<[MediaGridItem]>;
    span: ContentSpan;
    aspect?: CardMediaAspect;
    fit?: CardMediaFit;
    label: string;
  } = $props();

  // Inherit Section's resolved level and advance it for panels inside this entry.
  const context = getContext<ReadSectionContext>(SECTION_CONTEXT);
  const level = $derived(context().headingLevel);
  setContext<ReadSectionContext>(SECTION_CONTEXT, () => ({
    ...context(), headingLevel: item.headline ? nextHeading(level) : level
  }));
  const visual = $derived(item.media?.kind === 'document' && !item.media.document.pages.length
    ? undefined : item.media);
  const heading = $derived(item.headline || item.eyebrow || item.introductionContent || item.introduction);
  const copy = $derived(heading || item.content || item.actions?.length);
</script>

{#if visual || media || copy}
  <ContentBlock {span} class="ps-media-grid-entry" role="article">
    {#if visual || media}
      <div class="visual" data-kind={visual?.kind} style:--aspect={aspect}>
        {#if visual?.kind === 'image'}
          <MediaContent media={{ kind: 'image', image: { ...visual.image, objectFit: fit ?? visual.image.objectFit } }} />
        {:else if visual}
          <MediaContent media={visual} label={item.headline ?? label} />
        {:else}
          {@render media?.(item)}
        {/if}
      </div>
    {/if}
    {#if copy}
      <div class="copy">
        {#if heading}
          <Heading {level} text={item.headline} eyebrow={item.eyebrow} introduction={item.introduction} introductionContent={item.introductionContent} />
        {/if}
        {#if item.content}<RichTextContent content={item.content} />{/if}
        <Actions actions={item.actions} />
      </div>
    {/if}
  </ContentBlock>
{/if}

<style>
  /* Share the media track within each row without stretching the player or its controls. */
  :global(.ps-media-grid-entry) {
    display: grid;
    grid-row: span 2;
    grid-template-rows: subgrid;
    align-self: stretch;
  }
  .visual {
    align-self: center;
    min-width: 0;
  }
  .visual[data-kind='image'] > :global(picture > img) {
    aspect-ratio: var(--aspect);
  }
  .visual:empty {
    display: none;
  }
  .copy {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ps-grid-headline-gap);
    align-self: start;
  }
  .copy:only-child, .visual:empty + .copy {
    grid-row: 1 / -1;
  }
  .copy :global(.ps-button) {
    max-width: 100%;
    white-space: normal;
  }
</style>
