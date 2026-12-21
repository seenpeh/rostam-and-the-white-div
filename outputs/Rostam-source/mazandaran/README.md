# Mazandaran · 2D animation

The playable game and the default view of the animation catalog use full-body paintings. Rostam follows [character study C](model.png). The redesigned Div uses the [guard sheet](divguard.webp) as his model. Ten transparent WebP sheets contain Rostam, including the eight drawings of the second light strike in [rostRise.webp](rostRise.webp). A separate [portrait sheet](portraits.webp) contains four expressions. Fourteen more hold the Div’s 84 full-body drawings. The Div’s six-pose sheets use a common guard reference, with the belt, head and planted ankle used to align each stance. Preserve the difference in height between a crouch and full extension. The simulation runs at 120 Hz, while each drawing stays on screen for its authored exposure. A separate clock keeps the scenery, ink, debris and camera moving during hit stop and slow motion. Pausing freezes both clocks.

## Motion between drawings

- Each row in [anchors.json](anchors.json) gives crest or mane x/y and sash x/y measured from the top left of the trimmed drawing, in source pixels. The packer converts them to stage coordinates. Update these four numbers when replacing a drawing.
- [Playback](playback.js) eases through the wind-up, contact and recovery separately. Both fighters keep their foot plane level. All torso and shoulder rotation is painted into the pose. [Details](details.js) also blends registered samples for pairs with matching silhouettes. Strong changes of silhouette retain one sharp outline. The contact drawing always starts at full weight. A buffered combo carries the outgoing step into its next wind-up.
- [Face registrations](faces.json) use a stage-pixel grid with the plume root at (30, 15). Each row gives center x, center y, height, clockwise degrees and optional expression index (0 profile, 1 shout, 2 three-quarter, 3 gritted). Keep occluded and rear views in the underlying drawing. The HUD uses the three-quarter study.
- The wrist coordinates in [wrists.json](wrists.json) override the brush pins for warning lights only. In particular the stomp still emits dust and ink from the grounded foot.
- [Brush](brush.js) joins registered mace, fist and ankle positions with a quadratic spline. The initial silhouette smear resolves into finer strokes. Each captured viewer tick retains its own trail history for reverse scrubbing.
- A successful impact holds the fighters for 4–12 combat ticks (33–100 ms). Simultaneous hits use the longest stop. The viewer omits collision pauses for isolated clips. Use the actual fight to check the hit stop.

## Div-e Sepid

The 29 clips use 84 new AI-assisted key paintings, 10 illustrated transitions and 98 mesh-generated transitions baked from the new sheets. The complete set contains 192 distinct drawing slots. The browser draws the packed WebP files directly. It does no model inference.

- [Spacing](spacing.cjs) inserts a transition before the next key. Loops close onto their first drawing. Attacks and dedicated recovery tracks settle toward guard. Falls hold the final drawing and the brief parry bind keeps its three strong poses.
- [Registration](joints.json) gives face, belt, both elbow and cuff pairs, then ankles in order at 35% of the trimmed drawing size. The order of the arm pairs follows the movement through a turn. [Warning pins](wrists.json) can locate a second cuff. The stomp tracks the striking ankle. The sweep uses the toes for ground alignment even when the painted arc extends below them.
- [Accents](accents.json) index [five attack smears](divaccents.webp), [four silhouette changes](divbreakdowns.webp) and [one foreshortened sweep](divsweep.webp) by ordered key pair. Each record contains sheet name, atlas rectangle and origin with scale and effect point, stage-space hair and sash anchors, then local warning and arm coordinates. The [baker](inbetween.cjs) copies these poses into the interval atlases. A reversed attack uses its own return path so the brush strokes do not point backwards.
- Other intervals use one continuous surface with limited strain. Reversed transitions share the same drawing where possible. The [brush pass](brush.js) uses short curved multiples of the previous hand drawing on large displacements and suppresses these on inked smears. Hair, clothing and accessories are part of each full-body painting.
- Delayed Strike tracks the far fist from J1 through J6. Frames 157 and 158 use J3 and its transition to J4, with contact on frame 169. Wide Sweep tracks the near wrist from Q1 through Q6, with contact on frame 117. Keep the other hand occluded during the low pass. These frame numbers refer to the viewer at 120 Hz.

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
