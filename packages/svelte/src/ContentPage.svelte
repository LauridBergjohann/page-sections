<script lang="ts">
  import { setContext, onMount, type Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import { SECTION_CONTEXT, type ReadSectionContext } from './sectionContext.js';
  import {
    SECTION_REGISTRY,
    SectionRegistry,
    themeStyle,
    type ContentPageData,
    type PageTheme
  } from '@page-sections/core';
  import SectionSurfaceGroup from './SectionSurfaceGroup.svelte';
  import Breadcrumbs from './Breadcrumbs.svelte';
  import ContentMenu from './ContentMenu.svelte';
  import { fitSidebar } from './fitSidebar.js';
  import './styles.css';
  let {
    page,
    children,
    manageDocumentTitle = true,
    leftSidebar,
    pageEnd,
    footer,
    showContentMenu = false,
    contentMenuLabel,
    breadcrumbHomeHref = '/',
    breadcrumbHomeLabel,
    breadcrumbLabel,
    theme,
    class: className = '',
    ...rest
  }: Omit<HTMLAttributes<HTMLElement>, 'children' | 'class' | 'style'> & {
    page: ContentPageData;
    children?: Snippet;
    leftSidebar?: Snippet;
    pageEnd?: Snippet;
    /** @deprecated Use pageEnd. This content is inside main, not the site footer. */
    footer?: Snippet;
    showContentMenu?: boolean;
    contentMenuLabel?: string;
    /** Site root, including an optional application base path. */
    breadcrumbHomeHref?: string;
    /** Accessible label for the icon-only Home link. */
    breadcrumbHomeLabel?: string;
    breadcrumbLabel?: string;
    theme?: PageTheme;
    class?: string;
    manageDocumentTitle?: boolean;
  } = $props();
  let revision = $state(0);
  let host = $state<HTMLElement>();
  setContext<ReadSectionContext>(SECTION_CONTEXT, () => ({
    pageKind: 'content',
    headingLevel: 2,
    nested: false
  }));
  const registry = new SectionRegistry(() => {
    revision += 1;
  });
  setContext(SECTION_REGISTRY, registry);
  function sections() {
    void revision;
    return registry.sections.filter(item => item.headingLevel === 2 || item.headingLevel === 3);
  }
  onMount(() => {
    const reorder = () =>
      registry.order(
        [...host!.querySelectorAll<HTMLElement>('[data-ps-section]')].map((el) => el.id)
      );
    const observer = new MutationObserver(reorder);
    observer.observe(host!, { childList: true, subtree: true });
    reorder();
    return () => observer.disconnect();
  });
</script>

<svelte:head
  >{#if manageDocumentTitle}<title>{page.pageTitle ?? page.title}</title>{/if}</svelte:head
>
<main
  {...rest}
  bind:this={host}
  class={['ps-page', className]}
  style={themeStyle(theme)}
  aria-label={rest['aria-label'] ?? (!rest['aria-labelledby'] ? page.title : undefined)}
>
  <div class="ps-page-frame">
    <div class="breadcrumbs ps-grid-scope">
      <Breadcrumbs label={breadcrumbLabel} items={page.breadcrumbs ?? []} homeHref={breadcrumbHomeHref} homeLabel={breadcrumbHomeLabel} />
    </div>
    {#if leftSidebar}<aside class="ps-left-sidebar">
        <div class="sidebar-panel ps-sidebar-scroll ps-shadow-surface" use:fitSidebar>{@render leftSidebar()}</div>
      </aside>{/if}
    <div class="ps-page-content">
      <SectionSurfaceGroup>
        <div class="page-body">
          <div
            class="sections ps-grid-scope"
            data-body-layout={page.bodyLayout ?? 'wide'}
            data-spacing={page.bodySpacing ?? 'none'}
          >
            {@render children?.()}
          </div>
        </div>
      </SectionSurfaceGroup>
    </div>
    {#if pageEnd || footer}<div class="ps-page-end">{@render (pageEnd ?? footer)?.()}</div>{/if}
    <!-- After sections register, including during SSR. -->
    {#if showContentMenu && sections().length}<aside class="ps-content-menu-slot">
        <ContentMenu items={sections()} {host} label={contentMenuLabel} />
      </aside>{/if}
  </div>
</main>

<style>
  main {
    container: ps-content / inline-size;
    overflow-x: clip;
    isolation: isolate;
    padding-bottom: 4rem;
    min-height: 60vh;
  }
  .page-body {
    min-width: 0;
  }
  .sections {
    min-width: 0;
    width: 100%;
    padding-block: calc(var(--ps-grid-gap) * var(--ps-spacing-factor));
  }
  [data-body-layout='narrow'] {
    max-width: var(--ps-narrow-max);
    margin-inline: auto;
  }
  .ps-page-content {
    grid-column: 2;
    grid-row: 2;
    min-width: 0;
  }
  .ps-page-end { grid-column: 2; grid-row: 3; min-width: 0; }
  .breadcrumbs {
    min-width: 0;
    min-height: var(--ps-breadcrumb-height);
    grid-column: 2;
    grid-row: 1;
    padding-inline: var(--ps-grid-gap, 24px);
  }
  .ps-left-sidebar {
    display: none;
  }
  .ps-content-menu-slot {
    grid-column: 2;
    grid-row: 2;
    position: relative;
    align-self: stretch;
    justify-self: end;
    pointer-events: none;
    z-index: 5;
  }
  @media (min-width: 1600px) {
    .ps-left-sidebar {
      display: block;
      grid-column: 1;
      grid-row: 2;
      width: var(--ps-sidebar-left-width);
      justify-self: end;
      margin-inline-end: var(--ps-sidebar-gap);
      min-height: 0;
      position: relative;
      z-index: 2;
    }
    .sidebar-panel {
      border: 1px solid var(--ps-panel-border);
      position: sticky;
      top: calc(var(--ps-sidebar-sticky-top) + var(--ps-sidebar-header-offset, 0px));
      max-height: var(--ps-sidebar-available-height, calc(100dvh - var(--ps-nav-height) - var(--ps-breadcrumb-height) - var(--ps-sidebar-sticky-top)));
      overflow: auto;
      overscroll-behavior: contain;
      padding-block: 0.75rem;
      --ps-panel-tint-fill: color-mix(in srgb, var(--ps-panel-background, var(--ps-section-standard)) calc(clamp(0, var(--ps-panel-tint-opacity), 1) * 100%), transparent); --ps-panel-filter: blur(clamp(0px, var(--ps-panel-backdrop-blur), 100px)); background: var(--ps-panel-tint-fill, var(--ps-panel-background, var(--ps-section-standard))); -webkit-backdrop-filter: var(--ps-panel-filter, none); backdrop-filter: var(--ps-panel-filter, none);
      border-radius: var(--ps-radius);
      box-shadow: var(--ps-surface-shadow, var(--ps-default-surface-shadow));
    }
    .ps-content-menu-slot {
      grid-column: 3;
      position: relative;
      top: auto;
      align-self: stretch;
      justify-self: start;
      width: var(--ps-sidebar-right-width);
      height: auto;
      padding-block: var(--ps-content-menu-offset);
      pointer-events: auto;
      z-index: 0;
    }
  }
</style>
