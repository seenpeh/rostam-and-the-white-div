# Mazandaran · 2D animation

The playable game and the default view of the animation catalog use full-body paintings based on [character study C](model.png). Ten transparent WebP sheets contain Rostam, including the eight drawings of the second light strike in [rostRise.webp](rostRise.webp). A separate [portrait sheet](portraits.webp) contains four expressions. Fourteen more hold the Div’s 84 full-body drawings. The Div’s six-pose sheets use a common guard reference, with the belt, head and planted ankle used to align each stance. Preserve the difference in height between a crouch and full extension. The simulation runs at 120 Hz, while each drawing stays on screen for its authored exposure. A separate clock keeps the scenery, ink, debris and camera moving during hit stop and slow motion. Pausing freezes both clocks.

## Motion between drawings

- Each row in [anchors.json](anchors.json) gives crest or mane x/y and sash x/y measured from the top left of the trimmed drawing, in source pixels. The packer converts them to stage coordinates. Update these four numbers when replacing a drawing.
- [Playback](playback.js) eases through the wind-up, contact and recovery separately. The crest, sash and support foot guide a rigid interpolation of position and angle between drawings. [Details](details.js) also blends registered samples for pairs with matching silhouettes. Strong changes of silhouette retain one sharp outline. The contact drawing always starts at full weight. A buffered combo carries the outgoing lean and step into its next wind-up.
- [Face registrations](faces.json) use a stage-pixel grid with the plume root at (30, 15). Each row gives center x, center y, height, clockwise degrees and optional expression index (0 profile, 1 shout, 2 three-quarter, 3 gritted). Keep occluded and rear views in the underlying drawing. The HUD uses the three-quarter study.
- The wrist coordinates in [wrists.json](wrists.json) override the brush pins for warning lights only. In particular the stomp still emits dust and ink from the grounded foot.
- [Drapery](drapery.js) pins tapered, twisting meshes to the two anchors. Damped links respond to the fighter’s velocity and turn, with the tips lagging the roots. The collision skeleton and hand positions stay independent of the fabric.
- [Brush](brush.js) joins registered mace, fist and ankle positions with a quadratic spline. The initial silhouette smear resolves into finer strokes. Each captured viewer tick retains its own cloth state and trail history for reverse scrubbing.
- A successful impact holds the fighters for 4–12 combat ticks (33–100 ms). Simultaneous hits use the longest stop. The viewer omits collision pauses for isolated clips. Use the actual fight to check the hit stop.

## Div attack interpolation

The packer splits each exposure in the nine attacks, smash recovery and grab release into two equal parts. The original drawing starts at its old timestamp. The second half advances toward the next pose, including the approach to impact. The last hold relaxes toward breathing pose B2. The game and viewer use the same packed tracks. Speed, impact ticks, hitboxes and the input window are independent of drawing count.

[Joint coordinates](joints.json) locate face, waist, far elbow and cuff, near elbow and cuff, and both ankles at 35% of the trimmed source size. [Wrist pins](wrists.json) override the default impact points. [The offline baker](inbetween.cjs) estimates the halfway joint arcs and applies a constrained skin mesh to one drawing per pair, keeping one silhouette through occlusion. It projects cloth and effect pins with the same mesh. Reversed transitions reuse the same pose.

To rebake after editing these sources, make the Node package `sharp` available, then run `node mazandaran/inbetween.cjs` before the normal build. Commit the resulting `interval*.webp` sheets and `intervals.json`. Playback and normal builds use the checked-in files directly.

## Editing a clip

1. Find the ID in [the catalog](../ANIMATION_CATALOG.md). Its module controls gameplay timing and properties. Its entry in [choreography.cjs](choreography.cjs) controls the drawings. The build requires an entry for every ID.
2. A sequence like `B5 P1:2 P2:4 P3 * P4:3 P3 P5 P6:2 B5 B1` describes the short jab. P4 is the contact drawing. The number after a colon is the relative duration of that drawing. The asterisk separates anticipation from impact and recovery. Each side scales to its own portion of the existing move. A shortened attack still reaches the same drawing on impact.
3. In [atlas.json](atlas.json) each entry contains the rectangle x, y, width and height, the ground origin relative to its top left, and a uniform scale. Optional final coordinates locate the mace head or striking limb relative to the origin. The drawing numbers start at one. P4 means the fourth entry of divpunch. [pack.cjs](pack.cjs) maps all prefixes to filenames.
4. To change just one clip, give any replacement drawing a new rectangle and reference it only in that clip. Shared drawing edits affect every sequence using the same key. [playback.js](playback.js) selects tracks, aligns the artwork with the simulation and anchors the effects. Lean is measured in radians around a support point in stage units. The mace tip, sparks and limb cues move with the same drawing transform. The viewer uses a fixed scale throughout each action.
5. Run `node build.cjs --pages`, `node build-viewer.cjs` and `node mazandaran/verify.cjs` in the source directory. Copy the new Animation-Viewer.html into docs for Pages. The game works offline directly from Rostam.html.

## Review

The catalog's normal playback uses the same resolver as the fight. The joint and rig inspection modes show the older articulated model for comparing movement and reach. The collision simulation retains the constrained skeleton, including its weapon depth and existing damage windows. The painted forms approximate these volumes. Look for differences in the length of the mace, silhouettes and boot placement, especially on foreshortened strikes.

The separate [six-motion study](keys.json) preserves the earlier comparison. Build it with `node build-mazandaran.cjs` and open Mazandaran.html. Changes to its original timing file do not modify gameplay.
