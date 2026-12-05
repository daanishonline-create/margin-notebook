# Margin

An iPad writing notebook with a two-dimensional canvas, frosted controls and a corner-pinned YouTube player. Built with plain HTML, CSS and JavaScript. No dependencies or build step.

## Publish and install

1. Create a public GitHub repository named `margin-notebook`. Upload the extracted project files with `index.html` at the root of the main branch.
2. Open Settings → Pages → Deploy from a branch. Choose main and /(root), then Save.
3. Open the published Pages URL on the iPad in Safari. Tap Share → Add to Home Screen, enable Open as Web App, then Add. Launch it once online so it can cache the app.
4. Open a notebook, write a short line, close the app and reopen it to check local saving on your device.

## Writing

- Use the Pencil or a mouse to draw. One finger pans in the writing tools and two fingers pan and pinch. The hand tool also pans with a mouse or pen. Use the percentage button to frame your writing.
- Tap the selected writing tool for its colour and Small, Medium or Large width. Scribble repeatedly across ink to erase it. Settings controls this gesture, theme and accent. Select an item to move it. Drag a selection rectangle around several items to move them together. Select text to edit it.
- The initial Physics notebook has a sample wave. Use the sidebar + controls for a fresh note or notebook. Tap the title to rename a note. The grid button changes paper.
- Insert adds text, diagrams from Photos or Files, shapes and arithmetic. For math, enter an expression such as (3+5)×2 in the field. With Scribble enabled on a supported iPad, write in that field with Pencil. Check the recognized expression before inserting it. Supported operations include parentheses, powers, signed numbers, arithmetic and scientific notation.
- Video accepts YouTube watch, short and share links. Tap play in the player. Drag its title to move, drag its corner or pinch its title to resize, or use the three-dot menu to dock it and drag the divider. If embedding is restricted, use the YouTube link.
- Notes are stored in this browser on this device. Export a backup before clearing website data or switching devices. Import adds the saved notebooks to the current collection.
- Zoom ranges from 1/65,536× to 128×. The board has no page edges. Ink and objects use vector coordinates. The video requires an internet connection.

## Local development

Run any static HTTP server in the project folder. For example, run `python -m http.server 8000` and open `http://localhost:8000`. Use HTTPS when testing installation on another device. When releasing an update, change the service worker cache version in sw.js.


## Files and graphs

Insert → Files lays PDF pages vertically on the board for annotation. Pages are rasterized locally, so large textbooks need more device memory and storage. Other file types become downloadable attachments. For a graph, tap ƒ(x), enter up to ten equations and set the axis range. Choose degrees or radians. Function, polar, parametric and explicit sequence plots include a function catalogue and value table. Enter parametric pairs as cos(t); sin(t). The calculator uses math.js and the ink outline uses perfect-freehand. See the bundled licenses. Select a graph to edit its equations. PDF rendering uses Mozilla PDF.js, distributed under the included Apache license.

Probability functions include normal, Student t, binomial, Poisson, geometric, chi-square and F distributions via jStat (stat-LICENSE.txt). Use Calculate for scalar, list and matrix results. Sequence graphs use explicit formulas in n. Advanced TI applications, TI-BASIC, statistical test wizards and recursive sequence editors are outside this version.
