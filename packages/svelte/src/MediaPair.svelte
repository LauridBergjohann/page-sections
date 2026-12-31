<script lang="ts">
  import MediaOrder from './MediaOrder.svelte';
  import type { StackOrder } from '@page-sections/core';
  import type { Snippet } from 'svelte';
  let {
    side,
    stackOrder,
    description,
    medium,
    children
  }: { stackOrder?: StackOrder; side?: 'left' | 'right'; description?: string; medium: Snippet; children?: Snippet } =
    $props();
</script>

{#if description || children}
  <div class="ps-media-pair" data-side={side}>
    <MediaOrder {stackOrder} {medium}>
      {#snippet copy()}
        <div class="ps-media-description">
          {#if description}<p>{description}</p>{/if}{@render children?.()}
        </div>
      {/snippet}
    </MediaOrder>
  </div>
{:else}
  {@render medium()}
{/if}
