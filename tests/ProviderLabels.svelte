<script lang="ts">
  import {
    Breadcrumbs,
    PageSectionsProvider,
    Popup,
    type PageSectionsMessages
  } from '../packages/svelte/src/index.js';
  let { messages }: { messages: PageSectionsMessages } = $props();
</script>

<PageSectionsProvider {messages}>
  <PageSectionsProvider messages={{ navigation: { home: 'Nested home' } }}>
    <Breadcrumbs items={[{ label: 'Article' }]} />
    <Popup closable>Help</Popup>
    <Popup closable closeLabel="Local close">Help</Popup>
  </PageSectionsProvider>
</PageSectionsProvider>
<Breadcrumbs items={[{ label: 'Outside' }]} />
