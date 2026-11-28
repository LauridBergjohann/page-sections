<script lang="ts">
  import { ContentPage, TimelineSection } from '@page-sections/svelte';
  let direction = $state<'ascending' | 'descending'>('ascending');
  let axisPosition = $state<'top' | 'bottom'>('bottom');
</script>

<ContentPage page={{ title: 'Consecutive periods' }}>
  <label>
    Direction <select bind:value={direction}>
      <option>ascending</option><option>descending</option>
    </select>
  </label>
  <label>
    Axis <select bind:value={axisPosition}><option>top</option><option>bottom</option></select>
  </label>
  <TimelineSection
    section={{
      id: 'consecutive',
      title: 'Consecutive periods',
      start: '2000',
      end: '2050',
      initialScale: 1,
      clustering: false,
      direction,
      axisPosition,
      categories: [
        {
          id: 'education',
          title: 'Education',
          color: '#8256b8',
          events: [
            {
              id: 'first',
              title: 'First period',
              type: 'period',
              start: '2020-01-01',
              end: '2020-02-03'
            }
          ]
        },
        {
          id: 'career',
          title: 'Career',
          color: '#2f6ea6',
          events: [
            {
              id: 'second',
              title: 'Second period',
              type: 'period',
              start: '2020-02-03',
              end: '2020-03-07'
            },
            {
              id: 'short',
              title: 'Short period',
              type: 'period',
              start: '2020-03-07',
              end: '2020-03-20'
            }
          ]
        }
      ]
    }}
  />
</ContentPage>
