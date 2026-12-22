<script module lang="ts">
  export const examples = [
    {
      language: 'svelte',
      code: `<script>
  import { Dialog, PrimaryButton, Image } from '@page-sections/svelte';
  let open = $state(false);
  let saved = $state(false);
<\/script>

<PrimaryButton onclick={() => open = true}>Choose cover</PrimaryButton>
<Dialog
  bind:open
  title="Use this cover?"
  message="This photo will appear at the top of your story."
  actions={[
    { label: 'Cancel' },
    { label: 'Use cover', variant: 'primary', onclick: () => saved = true }
  ]}
>
  {#snippet media()}
    <Image image={{ src: '/lake.webp', alt: 'A kayak on a mountain lake' }} />
  {/snippet}
</Dialog>
{#if saved}<p>Cover selected.</p>{/if}`
    }
  ];
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import {
    Dialog,
    HeadingSection,
    Section,
    PrimaryButton,
    SecondaryButton,
    Image,
    CodeBlock
  } from '@page-sections/svelte';
  import WebsitePage from '#lib/WebsitePage.svelte';
  import { photo } from '#lib/photos.js';
  import { base } from '#lib/paths.js';
  let preview = $state(false);
  let required = $state(false);
  let result = $state('');
  let ready = $state(false);
  onMount(() => {
    ready = true;
  });
</script>

<WebsitePage page={{ title: 'Dialog', pageTitle: 'Dialog · Page Sections' }} showContentMenu>
  <HeadingSection
    section={{
      id: 'page-heading',
      title: 'Dialog',
      headingLevel: 1,
      headingSize: 'l',
      introduction:
        'Ask for a decision or show a message while the rest of the page stays blurred.',
      background: { color: 'standard' }
    }}
  />
  <Section
    section={{
      id: 'try-it-yourself',
      title: 'Try it yourself',
      headline: 'Try it yourself',
      background: { color: 'standard' }
    }}
  >
    <div class="triggers">
      <PrimaryButton
        disabled={!ready}
        aria-haspopup="dialog"
        onclick={() => {
          result = '';
          preview = true;
        }}
      >
        Choose cover
      </PrimaryButton>
      <SecondaryButton
        disabled={!ready}
        aria-haspopup="dialog"
        onclick={() => {
          result = '';
          required = true;
        }}
      >
        Require a choice
      </SecondaryButton>
    </div>
    <p role="status">{result}</p>
    <Dialog
      bind:open={preview}
      title="Use this cover?"
      message="This photo will appear at the top of your story."
      actions={[
        { label: 'Cancel', onclick: () => (result = 'Cover unchanged.') },
        { label: 'Use cover', variant: 'primary', onclick: () => (result = 'Cover selected.') }
      ]}
    >
      {#snippet media()}
        <Image image={{ ...photo('lake', '400px'), aspect: '16/9' }} />
      {/snippet}
    </Dialog>
    <Dialog
      bind:open={required}
      title="Save your draft?"
      message="Your story has unsaved changes. Save a draft or continue editing."
      closable={false}
      actions={[
        { label: 'Keep editing', onclick: () => (result = 'Editing continues.') },
        { label: 'Save draft', variant: 'primary', onclick: () => (result = 'Draft saved.') }
      ]}
    />
    <div class="prose">
      <p>
        Try Enter to select the cover, or dismiss the preview with Escape, the close button or a
        click outside. The second example requires a button choice. Both examples keep changes on
        this page only.
      </p>
    </div>
  </Section>
  <Section
    section={{
      id: 'example',
      title: 'Open a dialog',
      headline: 'Open a dialog',
      background: { color: 'standard' }
    }}
  >
    <div class="prose">
      <p>
        Bind <code>open</code> to a boolean, initially false. Set it to true from a button, a link’s
        click handler or an application event. For a link, call
        <code>event.preventDefault()</code> to stay on the page and keep a useful fallback URL.
      </p>
      <CodeBlock {...examples[0]} />
    </div>
  </Section>
  <Section
    section={{
      id: 'props',
      title: 'Properties',
      headline: 'Properties',
      background: { color: 'standard' }
    }}
  >
    <div class="prose">
      <p>
        Supply a <code>title</code>, a text <code>message</code> and at least one entry in
        <code>actions</code>. Each <code>DialogAction</code> has a label, an optional
        <code>onclick</code> callback and a variant that defaults to <code>secondary</code>. Every
        action closes the dialog. With multiple actions, we recommend marking the main choice as
        <code>primary</code>.
      </p>
      <p>
        Enter activates the first primary action when the dialog opens. Tab moves between controls.
        A focused button or media control keeps its own keyboard behavior. The optional
        <code>media</code> snippet renders only while open, so a video stops on dismissal.
      </p>
      <p>
        Set <code>closable</code> to false to remove the X and disable Escape and outside clicks.
        Translate the default “Close dialog” label with <code>closeLabel</code>.
        <code>onclose</code> runs after an action or dismissal. Scrolling leaves the dialog open.
        For a panel next to its trigger, see <a href={base + '/docs/components/popup/'}>Popup</a>.
      </p>
    </div>
  </Section>
</WebsitePage>

<style>
  .triggers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  [role='status']:empty {
    margin: 0;
  }
</style>
