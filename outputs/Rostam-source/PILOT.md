# Whole-figure animation pilot (archived)

This record covers the previous 52-clip build. The current game uses a new weighted rig and separate inked WebP drawings. **In game** now shows those updates. The original pilot and retry files remain unchanged.

Open Animation-Viewer.html and search for **AI pilot**. Choose one of the three results. Compare In game, Source poses and AI pilot at the same point on the timeline. The rotational swing also has an AI retry. Joints overlays the current projected skeleton even on the generated art. Inspect the rotational impact at frame 97.

## Findings

| Clip | Observations |
| --- | --- |
| Rostam shoulder cast | The redrawn upper arm reads more naturally during the wind-up. The very top of the mace is clipped and the free arm disappears during extension. |
| Rostam two-handed rotational swing | The first pass introduces an extra hand at contact. A second, dedicated wide sheet improves the central pose but loses the second grip on the wind-up and changes the size of the head in recovery. |
| Deev wide sweep | The silhouette survives the redraw. The reach, horns, cuff shape and folds of the red garment shift between drawings. |

**Decision** Keep these drawings in the comparison viewer. Three poses give large steps around contact. A dissolve would duplicate hands and the mace. Warping the images would require verified matching landmarks that these illustrations lack. The rendering sample reached 60 Hz in Chrome over 120 intervals. That measures display performance only. No generated sequence passed the combined continuity and anatomy check for wider use. That pilot left the then-current playable HTML unchanged.

## Reproduction

The original 52 motion IDs have a sibling directory containing three transparent PNG references and timed metadata in references/frames.json. Attack samples target preparation, nominal contact and recovery. Other clips use representative early, middle and late poses. Coordinates use an 864 × 528 canvas with the stage anchor at (432, 458). The displayed character is centered horizontally, so the sheets describe body motion without stage travel.

The original pose sheets and transparent image generation outputs are in pilot-sheets. The first sheet uses light, heavy and Deev rows. The second isolates the heavy. Each column contains one pose. The original game designs define the helmet, plume, tiger hide, patterned trousers, mace, Deev fur, cuffs and skirt. Neither output sheet is an approved identity standard.

Run node extract-poses.cjs with Chrome and Playwright installed to sample the adjacent viewer in the parent directory. Run node pack-pilot.cjs with Sharp installed to slice the supplied sheets and register each drawing using a uniform scale, silhouette center and boot line. Run node build.cjs and node build-viewer.cjs to rebuild the game, catalog and standalone viewer. Run node pilot-test.cjs to exercise the comparisons. The game does not load the sample files.

For a further pass, fix and approve a single two-hand contact drawing and the two neighboring grip poses before spending generation on more clips. Keep the wrist centers, head center, grounded boots and actor scale independently registered throughout the arc.
