<script lang="ts">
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
  import Image from './Image.svelte';
  import Video from './Video.svelte';
  import DocumentPreview from './DocumentPreview.svelte';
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
  const right = $derived(section.mediaSide === 'right');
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
  {:else if section.media?.kind === 'image'}<Image image={section.media.image} />
  {:else if section.media?.kind === 'document'}<DocumentPreview {...section.media.document} />
  {:else if section.media?.kind === 'video'}<Video
      video={section.media.video}
      label={section.headline ?? section.title}
    />
  {:else}<p role="alert">Missing section media.</p>{/if}
{/snippet}
<Section {section} renderHeader={false} inset>
  <div class="row">
    <ContentGrid data-align={section.align ?? 'center'} data-right={right} class="ps-media-text">
      {#if !emptyDocument}
        <ContentBlock span={{ m: span, l: span + 2 }} class="medium">
          {#if section.bleed}
            {#key right}<div use:edge class="bleed">{@render visual()}</div>{/key}
          {:else}{@render visual()}{/if}
        </ContentBlock>
      {/if}
      <ContentBlock span={emptyDocument ? undefined : { m: 8 - span, l: 10 - span }} class="copy">
        <div class="text">
          <Heading
            {level}
            text={section.headline}
            id={section.id + '-title'}
            eyebrow={section.eyebrow}
            introduction={section.introduction}
            size={section.headingSize ?? 'l'}
            align={section.headingAlign}
          />
          {#if section.content}<RichTextContent content={section.content} />{/if}
          {@render children?.()}
          <Actions actions={section.actions} />
        </div>
      </ContentBlock>
    </ContentGrid>
  </div>
</Section>

<style>
  .text {
    max-width: 64ch;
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
      margin-inline: auto;
      padding-inline: var(--ps-grid-gap);
    }
  }
</style>
