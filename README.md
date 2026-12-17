# Rostam and the White Div

A third-person browser boss fight inspired by the seventh labor of Rostam in the Shahnameh. Circle Div-e Sepid in an illuminated mountain courtyard. Watch his hands, parry his strikes and break his posture to regain health.

[Play the 3D fight](https://seenpeh.github.io/rostam-and-the-white-div/) · [Play the original 2.5D version](https://seenpeh.github.io/rostam-and-the-white-div/classic.html) · [Inspect the original animations](https://seenpeh.github.io/rostam-and-the-white-div/Animation-Viewer.html)

## Controls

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

## Build

Open docs/index.html directly in a WebGL 2 browser. It embeds the renderer, textures, sounds and fonts. Run the following from the repository root to rebuild with Node.js 22.

```sh
cd world
npm ci
node build.cjs
```

The build writes outputs/Rostam-3D.html and docs/index.html. GitHub Pages publishes docs from main. The 3D source in world uses the original game’s [paintings, sound bank, authored motion curves and arm constraints](outputs/Rostam-source/README.md). The 3D edition adds a perspective camera, custom mesh surfaces, spatial combat, dynamic painted shadows, and new illustrated scenery. The new landscape, Div portrait, scenery atlas and shamsa textures in world/paint were created for this project with image generation. Three.js and the Cinzel and Cormorant Garamond fonts carry their licenses in the built HTML.
