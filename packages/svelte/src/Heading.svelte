<script lang="ts">
  import type { RichTextContentData, HeadingLevel, HeadingSize, HeadingAlign } from '@page-sections/core';
  import RichTextContent from './RichTextContent.svelte';
  import './styles.css';
  let {
    text,
    level = 2,
    size = 'm',
    align = 'left',
    id,
    eyebrow,
    introduction,
    introductionContent
  }: {
    text?: string;
    level?: HeadingLevel;
    size?: HeadingSize;
    align?: HeadingAlign;
    id?: string;
    eyebrow?: string;
    introduction?: string;
    introductionContent?: RichTextContentData;
  } = $props();
</script>

<div class="ps-heading" data-size={size} data-align={align}>
  {#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
  {#if text}<svelte:element this={`h${level}`} {id} class="headline">{text}</svelte:element>{/if}
  {#if introductionContent}
    <div class="introduction"><RichTextContent content={introductionContent} /></div>
  {:else if introduction}<p class="introduction">{introduction}</p>{/if}
</div>

<style>
  .ps-heading { text-align: left; }
  [data-align='center'] { text-align: center; }
  [data-align='right'] { text-align: right; }
  [data-align='center'] .introduction { margin-left: auto; margin-right: auto; }
  [data-align='right'] .introduction { margin-left: auto; }
  .headline {
    margin: 0;
    color: var(--ps-ink);
    font-weight: 650;
    line-height: 1.25;
    overflow-wrap: anywhere;
    font-size: clamp(1.125rem, 2.5cqw, 1.5rem);
  }
  [data-size='l'] .headline {
    font-size: clamp(1.5rem, 3cqw, 2rem);
    letter-spacing: -0.02em;
  }
  [data-size='xl'] .headline {
    font-size: clamp(2rem, 4cqw, 2.75rem);
    line-height: 1.15;
    letter-spacing: -0.03em;
  }
  .eyebrow {
    margin: 0 0 0.75rem;
    font-size: 0.75rem;
    font-weight: 600;
    line-height: 1.5;
    color: var(--ps-accent);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .introduction :global(a) { color: var(--ps-accent); text-decoration: underline; text-underline-offset: .16em; }
  .introduction {
    margin: 0.75rem 0 0;
    max-width: 64ch;
    color: var(--ps-body);
    line-height: 1.65;
  }
</style>
