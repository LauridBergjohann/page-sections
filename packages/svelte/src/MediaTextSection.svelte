<script lang="ts">
  import MediaOrder from './MediaOrder.svelte';
  import { useMessages } from './messages.js';
  const messages = useMessages();
  import { getContext, type Snippet } from 'svelte';
  import type { MediaTextSectionData } from '@page-sections/core';
  import {
    SECTION_CONTEXT,
    defaultSectionContext,
    type ReadSectionContext
  } from './sectionContext.js';
  import Section from './Section.svelte';
  import Heading from './Heading.svelte';
  import Actions from './Actions.svelte';
  import MediaContent from './MediaContent.svelte';
  import RichTextContent from './RichTextContent.svelte';
  import ContentGrid from './ContentGrid.svelte';
  import ContentBlock from './ContentBlock.svelte';

  type Row = Omit<MediaTextSectionData, 'type'>;
  type Props = (
    | { section: Row; media?: never }
    | { section: Omit<Row, 'media'> & { media?: never }; media: Snippet }
  ) & { children?: Snippet };
  let { section, children, media }: Props = $props();
  const context = getContext<ReadSectionContext | undefined>(SECTION_CONTEXT);
  const level = $derived(
    section.headingLevel ?? context?.().headingLevel ?? defaultSectionContext.headingLevel
  );
  const span = $derived(section.mediaWidth === 60 ? 5 : section.mediaWidth === 40 ? 3 : 4);
  const right = $derived((section.mediaSide ?? (section.reading ? 'right' : 'left')) === 'right');
  const emptyDocument = $derived(
    !media && section.media?.kind === 'document' && !section.media.document?.pages?.length
  );

  // Measure the stable column, never the expanded media. Sidebars may be asymmetric.
  function edge(node: HTMLElement) {
    const column = node.parentElement!;
    function update() {
      const box = column.getBoundingClientRect();
      node.style.setProperty('--left', Math.max(0, box.left) + 'px');
      node.style.setProperty(
        '--right',
        Math.max(0, document.documentElement.clientWidth - box.right) + 'px'
      );
    }
    const observer = new ResizeObserver(update);
    observer.observe(document.documentElement);
    observer.observe(column);
    update();
    return { destroy: () => observer.disconnect() };
  }
</script>

{#snippet visual()}
  {#if media}{@render media()}
  {:else}
    <MediaContent media={section.media} label={section.headline ?? section.title}>
      {#snippet missing()}<p role="alert">{messages().media.missing}</p>{/snippet}
    </MediaContent>
  {/if}
{/snippet}
<Section {section} renderHeader={false} inset>
  <div class="row" class:reading={section.reading} class:with-media={!emptyDocument}>
    <ContentGrid data-align={section.align ?? 'center'} data-right={right} class="ps-media-text">
      <MediaOrder stackOrder={section.stackOrder}>
        {#snippet medium()}
          {#if !emptyDocument}
            <ContentBlock span={{ m: span, l: span + 2 }} class="medium">
              {#if section.bleed}
                {#key right}<div use:edge class="bleed">{@render visual()}</div>{/key}
              {:else}{@render visual()}{/if}
            </ContentBlock>
          {/if}
        {/snippet}
        {#snippet copy()}
          <ContentBlock span={emptyDocument ? undefined : { m: 8 - span, l: 10 - span }} class="copy">
            <div class="text">
              <Heading
                {level}
                text={section.headline}
                id={section.id + '-title'}
                eyebrow={section.eyebrow}
                introduction={section.introduction} introductionContent={section.introductionContent}
                size={section.headingSize ?? 'l'}
                align={section.headingAlign}
              />
              {#if section.content}<RichTextContent content={section.content} />{/if}
              {@render children?.()}
              <Actions actions={section.actions} />
            </div>
          </ContentBlock>
        {/snippet}
      </MediaOrder>
    </ContentGrid>
  </div>
</Section>

<style>
  .text {
    max-width: var(--ps-media-text-width, 64ch);
    display: grid;
    gap: var(--ps-grid-gap);
    grid-template-columns: minmax(0, 1fr);
  }
  .text :global(.ps-button) {
    max-width: 100%;
    white-space: normal;
  }
  .bleed {
    margin-left: calc(-1 * var(--left, var(--ps-grid-gap)));
    margin-right: calc(-1 * var(--right, var(--ps-grid-gap)));
  }
  @container ps-content (min-width:840px) {
    :global(.ps-media-text[data-right='true']) .bleed {
      margin-left: 0;
    }
    :global(.ps-media-text[data-right='false']) .bleed {
      margin-right: 0;
    }
    .row :global(.ps-media-text[data-right='false'] > .medium) { order: -1; }
    .row :global(.ps-media-text[data-right='true'] > .medium) {
      order: 2;
    }
    .row :global(.ps-media-text[data-align='center'] > .copy) {
      align-self: center;
    }
    .row :global(.ps-media-text[data-align='bottom'] > .copy) {
      align-self: end;
    }
    .text {
      margin-inline: var(--ps-media-text-margin, auto);
      padding-inline: var(--ps-media-text-inset, var(--ps-grid-gap));
    }
  }
  .reading :global(.ps-media-text) {
    font-size: inherit;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ps-reading-gap, var(--ps-grid-gap));
  }
  .reading :global(.ps-media-text > .ps-content-block) { grid-column: auto; }
  .reading .text { max-width: none; margin-inline: 0; padding-inline: 0; }
  .reading:not(.with-media) .text { max-width: var(--reading-measure); }
  @container ps-content (min-width: 840px) {
    .reading.with-media :global(.ps-media-text[data-right='true']) {
      grid-template-columns: var(--reading-measure) minmax(0, 1fr);
    }
    .reading.with-media :global(.ps-media-text[data-right='false']) {
      grid-template-columns: minmax(0, 1fr) var(--reading-measure);
    }
    .reading :global(.ps-media-text > .medium) { align-self: center; }
  }
</style>
