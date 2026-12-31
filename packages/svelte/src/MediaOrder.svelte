<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { StackOrder } from '@page-sections/core';

  // Source order also determines reading and keyboard order. Wide grids set
  // the visual side independently, without a second copy or a resize remount.
  let { stackOrder, medium, copy }: {
    stackOrder?: StackOrder;
    medium: Snippet;
    copy: Snippet;
  } = $props();
</script>

{#if stackOrder === 'text-first'}
  {@render copy()}
  {@render medium()}
{:else}
  {@render medium()}
  {@render copy()}
{/if}
