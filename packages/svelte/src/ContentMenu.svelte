<script lang="ts">
  import './motion.css';
  import { useMessages } from './messages.js';
  const messages = useMessages();
  import Popup from './Popup.svelte';
  import { tooltip } from './tooltip.js';
  import { fitSidebar } from './fitSidebar.js';
  import { popupLayer } from './popupLayer.js';
  import { onMount } from 'svelte';
  import { resolveActiveContentSection, type SectionNavigationItem } from '@page-sections/core';
  let {
    items,
    host,
    label: providedLabel
  }: {
    items: SectionNavigationItem[];
    host?: HTMLElement;
    label?: string;
  } = $props();
  const label = $derived(providedLabel ?? messages().navigation.contents);
  let activeId = $state<string>();
  let popup: HTMLDetailsElement;
  let ready = $state(false);
  let schedule = () => {};
  $effect(() => {
    void items;
    schedule();
  });
  function close(focus = false) {
    if (!popup?.open) return;
    popup.open = false;
    if (focus) popup.querySelector('summary')?.focus();
  }
  onMount(() => {
    ready = true;
    let frame = 0;
    const update = () => {
      frame = 0;
      const bounds = items.flatMap((item) => {
        const element = host?.querySelector<HTMLElement>(`#${CSS.escape(item.id)}`);
        if (!element) return [];
        const rect = element.getBoundingClientRect();
        return [{ id: item.id, top: rect.top, bottom: rect.bottom }];
      });
      activeId = resolveActiveContentSection(
        bounds,
        16,
        innerHeight,
        scrollY,
        Math.max(0, document.documentElement.scrollHeight - innerHeight)
      );
    };
    schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = new ResizeObserver(schedule);
    if (host) resize.observe(host);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      schedule = () => {};
    };
  });
</script>

<svelte:window
  onkeydown={(event) => {
    if (event.key === 'Escape' && popup?.open) {
      close(true);
      event.preventDefault();
    }
  }}
  onclick={(event) => {
    if (event.target instanceof Node && !popup?.contains(event.target)) close();
  }}
  onresize={() => {
    if (innerWidth >= 1600) close();
  }}
/>

{#snippet links()}
  <nav aria-label={label}>
    <ul>
      {#each items as item (item.id)}
        <li data-heading-level={item.headingLevel}>
          <a
            href={`#${item.id}`}
            aria-current={activeId === item.id ? 'location' : undefined}
            onclick={() => {
              activeId = item.id;
              close(true);
            }}>{item.title}</a
          >
        </li>
      {/each}
    </ul>
  </nav>
{/snippet}

<div class="desktop ps-sidebar-scroll ps-shadow-surface" use:fitSidebar>
  <Popup inline title={label}>{@render links()}</Popup>
</div>
<details use:popupLayer bind:this={popup} class="mobile" data-enhanced={ready}>
  <!-- svelte-ignore a11y_no_redundant_roles (Keep styled disclosures exposed as buttons in browser accessibility trees.) -->
  <summary class="ps-shadow-surface" role="button" aria-label={label} use:tooltip={label}
    ><svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"><path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1" /></svg
    ></summary
  >
  <Popup class="popup ps-sidebar-scroll" disclosure closable title={label}>
    {@render links()}
  </Popup>
</details>

<style>
  .desktop {
    display: none;
  }
  nav {
    font-size: 0.875rem;
  }
  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  li[data-heading-level='3'] { margin-inline-start: 1rem; }
  nav a {
    display: flex;
    gap: 0.65rem;
    align-items: baseline;
    color: var(--ps-body);
    text-decoration: none;
    padding: 0.5rem 0;
    overflow-wrap: anywhere;
  }
  a::before {
    content: '';
    display: block;
    flex: none;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.4;
  }
  a[aria-current='location'] {
    color: var(--ps-accent);
    font-weight: 650;
  }
  a[aria-current='location']::before {
    opacity: 1;
  }
  a:hover {
    text-decoration: underline;
  }
  .mobile {
    position: sticky;
    top: 12px;
    pointer-events: auto;
    margin-block-start: 12px;
    margin-inline-end: 12px;
  }
  summary {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    cursor: pointer;
    list-style: none;
    border: 1px solid var(--ps-border);
    border-radius: 0.5rem;
    color: var(--ps-ink);
    background: var(--ps-section-standard);
    box-shadow: var(--ps-surface-shadow, var(--ps-default-surface-shadow));
    transition: color var(--ps-motion-control) var(--ps-ease-standard), background-color var(--ps-motion-control) var(--ps-ease-standard);
  }
  summary:hover { background: var(--ps-selection, var(--ps-section-muted)); }
  .mobile[open] > summary {
    color: var(--ps-accent);
    background: var(--ps-selection, var(--ps-section-muted));
  }
  @media (prefers-reduced-motion: reduce) {
    summary { transition: none; }
  }
  summary::-webkit-details-marker {
    display: none;
  }
  .desktop { padding: 1rem; border: 1px solid var(--ps-panel-border); border-inline-start-width: var(--ps-content-menu-border-start, 0px); }
  @media (min-width: 1600px) {
    .mobile {
      display: none;
    }
    .desktop {
      display: block;
      position: sticky;
      top: calc(var(--ps-sidebar-sticky-top) + var(--ps-sidebar-header-offset, 0px));
      max-height: var(--ps-sidebar-available-height, calc(100dvh - var(--ps-nav-height) - var(--ps-breadcrumb-height) - var(--ps-content-menu-offset) - var(--ps-sidebar-sticky-top)));
      overflow: auto;
      overscroll-behavior: contain;
      --ps-panel-tint-fill: color-mix(in srgb, var(--ps-panel-background, var(--ps-section-standard)) calc(clamp(0, var(--ps-panel-tint-opacity), 1) * 100%), transparent); --ps-panel-filter: blur(clamp(0px, var(--ps-panel-backdrop-blur), 100px)); background: var(--ps-panel-tint-fill, var(--ps-panel-background, var(--ps-section-standard))); -webkit-backdrop-filter: var(--ps-panel-filter, none); backdrop-filter: var(--ps-panel-filter, none);
      border-radius: var(--ps-content-menu-radius, 0 var(--ps-radius) var(--ps-radius) 0);
      box-shadow: var(--ps-content-menu-shadow, none);
    }
  }
</style>
