<script lang="ts">
  import type { ItemListItem } from '@page-sections/core';
  import './styles.css';

  let { items }: { items: readonly ItemListItem[] } = $props();
  const quantities = $derived(items.some((item) => item.quantity !== undefined));
</script>

{#if items.length}
  <!-- svelte-ignore a11y_no_redundant_roles (Safari drops list semantics without markers) -->
  <ul class={['ps-item-list', { quantities }]} role="list">
    {#each items as item (item.id)}
      <li>
        {#if item.quantity !== undefined}
          <span class="quantity">{item.quantity}×</span>
        {/if}
        <div class="detail">
          {#if item.description}
            <strong>{item.title}</strong>
            <div class="description">{item.description}</div>
          {:else}
            {item.title}
          {/if}
        </div>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .ps-item-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    padding: 0;
    margin: 0;
    list-style: none;
    font-family: var(--ps-font-family);
    line-height: 1.5;
    color: var(--ps-ink);
    overflow-wrap: anywhere;
  }
  .quantities {
    grid-template-columns: max-content minmax(0, 1fr);
    column-gap: 1em;
  }
  li {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    padding-block: .85em;
  }
  li + li {
    border-block-start: 1px solid var(--ps-border);
  }
  li:first-child { padding-block-start: 0; }
  li:last-child { padding-block-end: 0; }
  .quantity {
    color: var(--ps-accent);
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }
  .detail {
    grid-column: -2 / -1;
  }
  .description {
    color: var(--ps-body);
    margin-top: .2em;
  }
</style>
