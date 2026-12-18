# Mazandaran · 2D animation

The playable game and the default view of the animation catalog use full-body paintings based on [character study C](model.png). Fifteen transparent WebP sheets contain the fighters, their clothes and weapons. Each rendered pose comes from a single drawing. The simulation runs at 120 Hz, while each drawing stays on screen for its authored exposure. Slow motion, hit stops and defensive cancellations follow game time.

## Editing a clip

1. Find the ID in [the catalog](../ANIMATION_CATALOG.md). Its module controls gameplay timing and properties. Its entry in [choreography.cjs](choreography.cjs) controls the drawings. The build requires an entry for every ID.
2. A sequence like `P1:2 P2:3 P4 * P3:2 P4 P1 B1` describes the short jab. P3 is the contact drawing. The number after a colon is the relative duration of that drawing. The asterisk separates anticipation from impact and recovery. Each side scales to its own portion of the existing move. A shortened attack still reaches the same drawing on impact.
3. In [atlas.json](atlas.json) each entry contains the rectangle x, y, width and height, the ground origin relative to its top left, and a uniform scale. Optional final coordinates locate the mace head or striking limb relative to the origin. The drawing numbers start at one. P3 means the third entry of dpunch. [pack.cjs](pack.cjs) maps all prefixes to filenames.
4. To change just one clip, give any replacement drawing a new rectangle and reference it only in that clip. Shared drawing edits affect every sequence using the same key. [playback.js](playback.js) selects tracks, aligns the artwork with the simulation and anchors the effects.
5. Run `node build.cjs --pages`, `node build-viewer.cjs` and `node mazandaran/verify.cjs` in the source directory. Copy the new Animation-Viewer.html into docs for Pages. The game works offline directly from Rostam.html.

## Review

The catalog's normal playback uses the same resolver as the fight. The joint and rig inspection modes show the older articulated model for comparing movement and reach. The collision simulation retains the constrained skeleton, including its weapon depth and existing damage windows. The painted forms approximate these volumes. Look for differences in the length of the mace, silhouettes and boot placement, especially on foreshortened strikes.

The separate [six-motion study](keys.json) preserves the earlier comparison. Build it with `node build-mazandaran.cjs` and open Mazandaran.html. Changes to its original timing file do not modify gameplay.
