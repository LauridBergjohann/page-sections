<script lang="ts">
  import type { ComparisonSectionData } from '@page-sections/core';
  import Section from './Section.svelte';
  import Actions from './Actions.svelte';
  import Comparison from './Comparison.svelte';
  let { section }: { section: Omit<ComparisonSectionData, 'type'> } = $props();
</script>

<Section {section}>
  <Comparison comparison={section.comparison} />
  <Actions actions={section.actions} />
</Section>
