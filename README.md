# Rostam and the White Div

[Play the game](https://seenpeh.github.io/rostam-and-the-white-div/) · [Animation viewer](https://seenpeh.github.io/rostam-and-the-white-div/Animation-Viewer.html) · [Original six-motion comparison](https://seenpeh.github.io/rostam-and-the-white-div/Mazandaran.html)

Fight Div-e Sepid in an illustrated Persian miniature inspired by Rostam’s seventh labor in the Shahnameh. The 2D game runs in a browser with a keyboard, a standard gamepad or a touchscreen.

The 2D Mazandaran edition uses full-body drawings for all 59 animation clips. The White Div uses 84 key paintings and 108 intermediate poses across 29 clips. Ten transitions have their own illustrations. Every strike has a directional smear. Attack duration and contact timing are independent of the exposure count. See the [animation catalog](outputs/Rostam-source/ANIMATION_CATALOG.md) for the drawing sequences, timing and gameplay properties.

| Action | Keyboard | Xbox / PlayStation | Touch |
| --- | --- | --- | --- |
| Move | WASD or arrows | Left stick or D-pad | Stick |
| Walk | Hold Shift | Hold LT / L2 | Toggle Walk |
| Light | J | X / Square | Light |
| Random heavy | K | Y / Triangle | Random heavy |
| Parry | L | LB / L1 | Parry |
| Dodge | Space | A / Cross | Dodge |
| Pause | Escape or P | Menu / Options | Pause |
| Choose / back | Arrows, Enter, Escape | D-pad, A / Cross, B / Circle | Tap |

Parry just before impact. Three successful parries in quick succession break the Div’s posture. Strike while he’s exhausted for fivefold damage and healing. Crossed arms reflect your damage. Dodge the crush, then punish the recovery.

Settings include music and effects levels, reduced shake and flashes, and optional edge shading. The leaderboard saves the best five completed attempts in your current browser. Clear site data to remove records and preferences.

## Build the 2D edition

Run these commands from the repository root with Node.js 22 or later.

```sh
cd outputs/Rostam-source
node build.cjs --pages
node build-viewer.cjs
node build-mazandaran.cjs
cp Animation-Viewer.html Mazandaran.html ../../docs/
node mazandaran/verify.cjs
node check.cjs test
```

Open the generated `Rostam.html` for a self-contained offline copy. The Pages build loads the paintings and music separately from `docs/media`. GitHub Pages publishes `docs` from `main`. See [the 2D source guide](outputs/Rostam-source/README.md) for combat timings and browser tests.
