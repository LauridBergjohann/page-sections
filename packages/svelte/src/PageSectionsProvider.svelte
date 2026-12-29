<script lang="ts">
  import type { Snippet } from 'svelte';
  import { useMessages, mergeMessages, provideMessages, type PageSectionsMessages } from './messages.js';

  let { messages = {}, children }: { messages?: PageSectionsMessages; children: Snippet } = $props();
  const parent = useMessages();
  const labels = $derived(mergeMessages(parent(), messages));
  provideMessages(() => labels);
</script>

{@render children()}
