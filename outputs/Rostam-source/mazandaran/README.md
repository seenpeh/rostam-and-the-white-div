# Mazandaran · study C

Run `node build-mazandaran.cjs` from the source directory and open `Mazandaran.html`. The offline page compares the current game renderer with whole-body drawings based on the approved Mazandaran character study. Both sides use one captured simulation. Nothing in the gameplay bundle loads the study.

Choose a motion, select 1×, ½ or ¼ speed, and use **Impact** to inspect the game's contact tick. The arrow buttons step between drawings. The slider scrubs individual simulation ticks. A short hold between repetitions leaves the timing of each attack unchanged. Reduced-motion preferences start the viewer paused.

## Editing drawings

The six transparent WebP atlases store complete figures including hands, weapons and costume. No limb interpolation or crossfade is applied. Edit [keys.json](keys.json) to register a replacement.

- Each sheet entry gives the source rectangle (x, y, width, height), ground anchor relative to the rectangle, and uniform scale correction. Mace drawings also record the head center relative to the anchor.
- Each clip lists its game ID, menu title, default sheet, and ordered exposures. Each exposure gives the fraction of the animation where it starts, a one-based drawing number and optionally an alternate sheet. An asterisk tracks the first contact tick from the game simulation. The extra drawings in weight and lift bridge large changes in orientation.
- A full-speed run includes two measured steps from the first landing. The movement cycle rounds each step up to a whole tick, as in the game.

## Scope

These are visual tests. Attack windows, damage, hitboxes and input timing are unchanged. The painted mace has a shorter shaft in some foreshortened poses. Plume, fur, ornament and boot placement still vary slightly between drawings. The comparison tests the timing and silhouettes at the same scale within each clip. It does not establish weapon reach against a moving opponent. Review these differences before replacing game art across all actions.
