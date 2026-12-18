# Media examples and measurements

Run `npm run dev:website` from the workspace. Visit `/examples/media/` for the editorial sequence, `#slider` and `#toggle` for the comparisons, or `/examples/media/loops/` for ten independently observable videos. Each film URL there has a distinct query so a cache hit cannot hide eager playback. The example content and assets live in the website only.

## Image inventory

The eight original editorial photographs were generated with OpenAI image generation for this project. They depict fictional scenes. Regenerate in landscape 3:2 with realistic textures, blue-grey daylight, petrol shadows and warm highlights, without lettering or logos. The local landscape SVG was the palette reference. The artwork heroes on the documentation home page, layout illustrations, icons, timeline diagrams and SVG regression fixtures retain their teaching roles. The old landscape and coast SVG URLs remain available.

| File stem | Subject and framing | Where to inspect |
| --- | --- | --- |
| lake | Forested ridges at dawn, yellow kayak right, still water left | Hero playground, portfolio |
| pavilion | Daytime glass pavilion with green mullions and two chairs, view down a pier | Slider and comparison guide |
| blue | Lighting edit of pavilion, cool dusk, warm interior and reflected light | Right slider layer, showcase |
| plane | Close view of hands planing oak with shavings in side light | MediaText and edge-to-edge row |
| cycle | Cyclist turning above Atlantic cliffs, panning shot | Card grid, standalone card |
| glass | Droplets on amber glass over dark stone | Card grid and full scene |
| stairs | Sunlit white stair curve with a distant visitor | Card grid and portfolio |
| sail | White sail and diagonal wake from directly overhead | Carousel |
| clay | Ceramic artist inspecting a glazed pot in side light | ImageSection and showcase |

Create blue by editing the daylight frame, locking the camera, crop, shore, furniture, building and vegetation. Check the roof, pier and window axes by blinking between frames, blending at 50% and moving the slider. The delivered edit keeps those landmarks aligned. Water and window reflections change. The toggle detail is a 768 × 512 crop of glass starting at (756, 230) in the 1536 × 1024 original.

Use a Chromium canvas with high-quality smoothing, then export WebP at quality 0.79. Use 480 and 960 widths plus 1536 for larger placements, or 480 and 768 for the crop. Always scale both pavilion layers identically. The separate diagram derivatives use the existing hero.png at quality 0.89. The image helper in `apps/website/src/lib/photos.ts` owns the source sets and sizes.

## Films

Run `node scripts/generate-media-loops.mjs` with the workspace Playwright Chromium installed. Both silent Canvas studies use the first frame for the poster. The desk zoom is a schematic stand-in for a product transition. The ratchet has a fixed locator at the upper left. MediaRecorder timing, file sizes and frame counts depend on the machine. The existing native player uses sections-demo.webm and its English WebVTT file. Capture the frame at 2.8 seconds as WebP quality 0.90 to recreate its poster.

## Cold-load observations

Playwright Chromium on Windows, local Vite server, 1440 × 900, DPR 1, fresh browser context per case. Count completed CDP Network.loadingFinished encodedDataLength including HTTP headers. Wait for playback and transfer completion at each step. These numbers include only the two posters and movies. The initial prototype used an extra gap to put the second video offscreen. Start with only the hero enabled, then enable observation of both clips in a fresh context. Scroll until the second video starts at y=1000, then at y=130.

| Case | Initial requests / bytes | Near | Visible |
| --- | ---: | ---: | ---: |
| Prototype, second poster only | 3 / 584288 | 3 / 584288 | 3 / 584288 |
| Prototype, both loops enabled | 3 / 584288 | 3 / 584288 | 4 / 987484 |
| Public components | 3 / 584288 | 3 / 584288 | 4 / 987484 |

The two WebP responses were 26450 and 24832 bytes. Each movie used one HTTP 206 response covering the entire file, 0–532662 for desk (533006 bytes transferred) and 0–402852 for ratchet (403196 bytes). No duplicate media requests occurred during hydration. The second frame stayed 567 CSS pixels tall in the prototype and 557 in the grid. The hero uses an early poster and the next poster was within Chromium's lazy-load distance. The 15% start threshold and pause on exit avoid rapid switching. On short screens or in other layouts the initial number of visible players may differ. Caching, other range strategies, bandwidth and codecs can change these results. This sample gives no reason for a page-wide playback limit.

Counting all image responses on the same initial viewport, the home page went from 1754860 to 302423 bytes after replacing its 1559537-byte PNG transfer with a responsive diagram. The showcase index went from 51752 to 206958 bytes with six distinct 480-pixel photos. No application scripts, stylesheets or video bytes are included in these image totals.
