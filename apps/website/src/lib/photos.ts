import { base } from '#lib/paths.js';
import type { ImageData, CardItem } from '@page-sections/core';

const subjects = {
  lake: 'A yellow kayak crossing a mountain lake in the first sunlight',
  plane: 'Hands guiding a plane through oak as shavings curl in the light',
  cycle: 'A cyclist in a yellow jersey rounding a bend above the cliffs',
  glass: 'Droplets on amber glass casting golden reflections across slate',
  stairs: 'A visitor climbing a curved white staircase in a sunlit courtyard',
  sail: 'A white sail and a curling wake seen from above in deep green water',
  clay: 'A ceramic artist examining a glazed vessel in her studio',
  pavilion: 'A glass pavilion with two chairs in daylight on a wooden pier',
  blue: 'Warm lights in the pavilion reflected in the lake at blue hour',
  detail: 'Water droplets and the thick amber base of the glass',
  diagram: 'Content sources, page sections and theme settings connected in one website'
};
export function photo(
  name: keyof typeof subjects,
  sizes = '(max-width: 839px) 100vw, (max-width: 1536px) 60vw, 900px'
): ImageData {
  const width =
    name === 'detail' ? 768 : ['sail', 'stairs', 'cycle', 'glass'].includes(name) ? 960 : 1536;
  const url = (size: number) => base + '/photos/' + name + '-' + size + '.webp';
  return {
    src: url(Math.min(960, width)),
    alt: subjects[name],
    width,
    height: (width * 2) / 3,
    srcset: (width > 960 ? [480, 960, width] : [480, width])
      .map((w) => url(w) + ' ' + w + 'w')
      .join(', '),
    sizes
  };
}
export const stories: CardItem[] = [
  ['cycle', 'The coastal bend', 'Follow the last turn before the road meets the sea.'],
  ['glass', 'Light through glass', 'A single amber tumbler scatters light across wet stone.'],
  ['stairs', 'A curve in the sun', 'One figure gives the sweeping staircase its scale.'],
  ['sail', 'A line on the water', 'From above, the wake traces a slow change of course.'],
  ['clay', 'After the firing', 'In the studio, a potter checks how the glaze has settled.'],
  ['lake', 'Before the wind', 'A kayak draws the first ripples across the lake.'],
  ['plane', 'Along the grain', 'Thin curls of oak reveal the path of a hand plane.']
].map(([id, title, description]) => ({
  id,
  title,
  description,
  eyebrow: id === 'cycle' ? 'Field notes' : id === 'sail' ? 'From above' : undefined,
  image: photo(
    id as keyof typeof subjects,
    '(max-width: 599px) 100vw, (max-width: 1199px) 50vw, 480px'
  ),
  href: base + '/photos/' + id + '-960.webp'
}));
