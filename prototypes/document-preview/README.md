# DocumentPreview study

From the repository root with the existing workspace dependencies installed, run

```powershell
./node_modules/.bin/vite.cmd prototypes/document-preview --host 127.0.0.1 --port 5182 --strictPort
```

Open [the introduction](http://127.0.0.1:5182/), [the magazine](http://127.0.0.1:5182/#magazin) or [the assembly panel](http://127.0.0.1:5182/#montage). The folder also works on a plain static HTTP server. No website build or package import is involved.

## Try it

- Scroll past the lake photograph slowly. Pause when half of the magazine has entered. Hover, leave and reverse direction. Only the magazine and manual are linked previews.
- Open **Abstimmen**. Choose the publication or assembly preset. The selected width is capped by the available space. The readout shows the measured width. Compare the three fixed poses and return to **Interaktiv**.
- Toggle the panel or enable **Eigener Scrollbereich** and scroll past its parts list. **Erneut öffnen** replays a visible entry. Motion reduction always takes precedence.
- **Werte als JSON** exports the current experiment. Copy manually if the browser blocks clipboard access. Reset applies to the selected preset. The background and motion switches apply to the whole page. Reloading discards settings.

## Media

All documents are fictional substitutes authored in local HTML/CSS and exported through Chromium. The iX composite served only as a visual reference. The photos come from the existing Page Sections sample collection. The L01 drawing is an original SVG. The assembly instructions illustrate a fictional model.

The two local link targets contain seven magazine pages and three instruction sheets. The study has four pages. The project pairs a square title card with a landscape photograph. Portrait previews are individual 720 × 1018 WebPs. Additional numbered layouts simulate a longer document. The test count changes the preview set only. The PDFs stay unchanged.

## Implementation notes

The container chooses at most three sheets below 370 px, five below 600 px and seven above that. Selection samples evenly from first to last before attaching images. A 30-page wide preview uses pages 1, 6, 11, 16, 20, 25 and 30. Only the samples reachable with the test counts are bundled. Changing widths or counts can load additional samples.

The 16:9 box stays stationary. Each page keeps its intrinsic ratio. Three centered poses share one fit calculation including rotation, lift and shadow space. CSS interpolates entry and link emphasis independently. The default opening goes from 15% to 80% to 100%, with outer angles of 2°, 7° and 10°. The compact panel uses closer spacing and a 500 ms entry.

Playwright Chromium, Firefox and WebKit on Windows used CSS View Timelines for page scrolling. Entry ends at 75% of the shorter of the subject and scrollport. The nested panel in scroll mode and browsers missing timeline support use frame-coalesced geometry reads. Enter mode uses intersection with the viewport and clipping ancestors. Without scripts, static sheets and direct links remain.

For a future Svelte implementation, start with the existing MediaTextSection media snippet. Pass an ordered image list with dimensions, a group label, an optional destination and a motion mode. Let the container choose the count. Keep experimental tuning controls local.
