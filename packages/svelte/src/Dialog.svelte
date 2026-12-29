<script module lang="ts">
  export type DialogAction = {
    label: string;
    /** Enter activates the first primary action while the dialog itself has focus. */
    variant?: 'primary' | 'secondary';
    onclick?: () => void;
  };
</script>

<script lang="ts">
  import { useMessages } from './messages.js';
  const messages = useMessages();
  import type { Snippet } from 'svelte';
  import Button from './Button.svelte';
  import LucideIcon from './LucideIcon.svelte';

  let {
    open = $bindable(false),
    title,
    message,
    media,
    actions,
    closable = true,
    closeLabel: providedCloseLabel,
    onclose
  }: {
    open?: boolean;
    title: string;
    message: string;
    media?: Snippet;
    actions: readonly [DialogAction, ...DialogAction[]];
    closable?: boolean;
    closeLabel?: string;
    onclose?: () => void;
  } = $props();
  const closeLabel = $derived(providedCloseLabel ?? messages().dialog.close);

  const id = $props.id();
  let dialog: HTMLDialogElement;
  let backdropDown = false;

  $effect(() => {
    if (!open) return;
    const node = dialog;
    // Keep the first Enter press off the X, even when it is the first control.
    node.autofocus = true;
    node.showModal();
    node.focus({ preventScroll: true });
    node.scrollTop = 0;
    return () => node.close();
  });

  function close(action?: DialogAction) {
    open = false;
    dialog.close();
    action?.onclick?.();
    onclose?.();
  }

  function keydown(event: KeyboardEvent) {
    // Repeated native close requests can dispatch a non-cancelable cancel event.
    if (event.key === 'Escape' && !closable) {
      event.preventDefault();
      return;
    }
    // Buttons and media controls keep their own keyboard behaviour.
    if (
      event.target !== dialog ||
      event.key !== 'Enter' ||
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const primary = actions.find((action) => action.variant === 'primary');
    if (primary) {
      event.preventDefault();
      close(primary);
    }
  }

  function outside(event: MouseEvent) {
    if (event.target !== dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX >= rect.right ||
      event.clientY < rect.top ||
      event.clientY >= rect.bottom
    );
  }
</script>

<dialog
  bind:this={dialog}
  class="ps-dialog ps-shadow-popup"
  closedby={closable ? 'closerequest' : 'none'}
  aria-labelledby={id + '-title'}
  aria-describedby={id + '-message'}
  oncancel={(event) => {
    event.preventDefault();
    if (closable) close();
  }}
  onpointerdown={(event) => (backdropDown = outside(event))}
  onclick={(event) => {
    if (closable && backdropDown && outside(event)) close();
    backdropDown = false;
  }}
  onkeydown={keydown}
>
  <div class="heading">
    <h2 id={id + '-title'}>{title}</h2>
    {#if closable}
      <button class="close" type="button" aria-label={closeLabel} onclick={() => close()}>
        <LucideIcon name="x" />
      </button>
    {/if}
  </div>
  <p id={id + '-message'}>{message}</p>
  {#if open && media}
    <div class="media">{@render media()}</div>
  {/if}
  <div class="actions">
    {#each actions as action}
      <Button variant={action.variant ?? 'secondary'} onclick={() => close(action)}>
        {action.label}
      </Button>
    {/each}
  </div>
</dialog>

<style>
  .ps-dialog {
    position: fixed;
    inset: 0;
    margin: auto;
    box-sizing: border-box;
    width: min(28rem, calc(100vw - 24px));
    max-width: none;
    max-height: calc(100dvh - 24px);
    overflow: auto;
    overscroll-behavior: contain;
    padding: 1.25rem;
    border: 1px solid var(--ps-panel-border);
    border-radius: var(--ps-radius);
    --ps-panel-tint-fill: color-mix(
      in srgb,
      var(--ps-panel-background, var(--ps-section-standard))
        calc(clamp(0, var(--ps-panel-tint-opacity), 1) * 100%),
      transparent
    );
    --ps-panel-filter: blur(clamp(0px, var(--ps-panel-backdrop-blur), 100px));
    background: var(--ps-panel-tint-fill, var(--ps-panel-background, var(--ps-section-standard)));
    -webkit-backdrop-filter: var(--ps-panel-filter, none);
    backdrop-filter: var(--ps-panel-filter, none);
    box-shadow: var(
      --ps-popup-shadow,
      var(--ps-navigation-shadow, var(--ps-default-navigation-shadow))
    );
    color: var(--ps-body);
    font: 0.9375rem/1.5 var(--ps-font-family);
    overflow-wrap: anywhere;
    text-align: start;
  }
  .ps-dialog::backdrop {
    background: rgb(0 0 0 / 8%);
    -webkit-backdrop-filter: blur(3px);
    backdrop-filter: blur(3px);
  }
  .heading,
  .actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  h2 {
    flex: 1;
    min-width: 0;
    margin: 0;
    color: var(--ps-ink);
    font: 650 1.125rem/1.5 var(--ps-font-family);
  }
  .close {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    padding: 0;
    border: 0;
    border-radius: 0.5rem;
    color: var(--ps-ink);
    background: transparent;
    cursor: pointer;
  }
  .close:hover {
    background: var(--ps-selection, var(--ps-section-muted));
  }
  .close:focus-visible {
    outline: 2px solid var(--ps-accent);
    outline-offset: 2px;
  }
  p {
    margin: 0.75rem 0 0;
    white-space: pre-line;
  }
  .media {
    margin-top: 1rem;
  }
  .actions {
    margin-top: 1.5rem;
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  .actions :global(.ps-button) {
    max-width: 100%;
    white-space: normal;
  }
</style>
