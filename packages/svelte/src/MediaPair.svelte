<script lang="ts">
  import type { Snippet } from 'svelte';
  let {
    side,
    description,
    medium,
    children
  }: { side?: 'left' | 'right'; description?: string; medium: Snippet; children?: Snippet } =
    $props();
</script>

{#if description || children}
  <div class="ps-media-pair" data-side={side}>
    {@render medium()}
    <div>
      {#if description}<p>{description}</p>{/if}{@render children?.()}
    </div>
  </div>
{:else}
  {@render medium()}
{/if}
