# Rostam and the White Div

[Play the game](https://seenpeh.github.io/rostam-and-the-white-div/) · [Animation viewer](https://seenpeh.github.io/rostam-and-the-white-div/Animation-Viewer.html) · [3D edition](https://seenpeh.github.io/rostam-and-the-white-div/3d.html)

Fight Div-e Sepid in an illustrated Persian miniature inspired by Rostam’s seventh labor in the Shahnameh. The 2D game runs in a browser with a keyboard, a standard gamepad or a touchscreen.

| Action | Keyboard | Xbox / PlayStation | Touch |
| --- | --- | --- | --- |
| Move | WASD or arrows | Left stick or D-pad | Stick |
| Walk | Hold Shift | Hold LT / L2 | Toggle Walk |
| Light | J | X / Square | Light |
| Heavy | K | Y / Triangle | Heavy |
| Rotational heavy | Shift + K | RT / R2 | Spin |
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
cp Animation-Viewer.html ../../docs/
node check.cjs test
```

Open the generated `Rostam.html` for a self-contained offline copy. The Pages build loads the paintings and music separately from `docs/media`. GitHub Pages publishes `docs` from `main`. See [the 2D source guide](outputs/Rostam-source/README.md) for combat timings and browser tests.

## 3D edition

Move or attack to begin. The question mark opens the combat guide. On a touchscreen use the left thumbpad and the four action buttons. Landscape orientation gives the widest view.

| Action | Input |
| --- | --- |
| Move and strafe | WASD |
| Walk | Shift + movement |
| Orbit camera | Drag, Q or E |
| Tilt camera | Up or down arrow |
| Toggle target lock | Tab |
| Light and heavy strikes | J and K or left and right click |
| Two-handed rotational swing | Shift + K |
| Parry | L |
| Dodge | Space, optionally with a direction |
| Pause or resume | H, P or Escape |
| Mute, fullscreen, restart | M, F, R |

Tap the next attack around impact. J J J J performs four light strikes. J K, J J K and J J K K end in different two-handed finishers. Parry punches, sweeps and grabs just before contact to restore stamina and raise the Div’s posture. Evade glowing limbs. Roll through the expanding shockwave. A light hit interrupts his healing howl and a heavy strike breaks his crossed guard. During a posture break each landed strike heals Rostam and deals fivefold damage.

### Build the 3D edition

Open docs/3d.html directly in a WebGL 2 browser. It embeds the renderer, textures, sounds and fonts. Run the following from the repository root to rebuild with Node.js 22.

```sh
cd world
npm ci
node build.cjs
```

The build writes outputs/Rostam-3D.html and docs/3d.html. GitHub Pages publishes docs from main. The 3D source in world uses the original game’s [paintings, sound bank, authored motion curves and arm constraints](outputs/Rostam-source/README.md). The 3D edition adds a perspective camera, custom mesh surfaces, spatial combat, dynamic painted shadows, and new illustrated scenery. The new landscape, Div portrait, scenery atlas and shamsa textures in world/paint were created for this project with image generation. Three.js and the Cinzel and Cormorant Garamond fonts carry their licenses in the built HTML.
