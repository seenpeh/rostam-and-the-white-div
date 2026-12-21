# Rostam and the White Div

Open `Rostam.html` in a browser. Start Game begins the fight. Use the keyboard, a standard gamepad or touch. Landscape places the thumb controls beside the artwork. Portrait places them below it. If your browser blocks sound until a gesture, tap or press a key to enable it.

The local leaderboard ranks your best five completed attempts by damage dealt, time and parries. Settings persist in the same browser when storage is available. You can adjust music and effects separately, reduce shake and flashes, and turn off the vignette.

## Reading the fight

- **Enter** begins the battle, skips the introduction or retries after a result. **H** opens the combat guide from the title.
- **WASD** or the arrow keys move across and into the scene. Hold **Shift** while moving for a measured walk. Rostam tracks the Div automatically. Moving toward him accelerates into a run. Moving away becomes a shorter, guarded backward walk.
- **J** delivers a one-handed light attack in 0.50 seconds for 22 base damage. When the Div opens his arms and leans back to inhale, he is gathering a healing roar. Catch him before he releases it. A missed interrupt lets him heal and shed posture buildup.
- **K** delivers a two-handed heavy attack in 1 second for 66 base damage. Crossed forearms reflect the full base damage of your strike. Dodge the thrust and punish its recovery. The head of the Gorz must reach the target in both distance and depth.
- **J → J → J → J** cycles through overhead, upward, horizontal and diagonal strikes, then returns to the overhead. Each ordinary **K** independently selects an affordable overhead slam, rising uppercut, spinning strike or rotational swing. Repeats are possible. A K after the first or second light branches into a combo finisher.
- **L** braces for a parry just before contact. Listen for the rasp and watch the soft white glow on the Div’s cuff, then parry as he commits. A high shoulder can hide a feint. Strikes and grabs can be parried. Each successful parry refills stamina to 100 and adds 35 posture, or 42 with precise timing. Only parries increase posture. A miss costs seven stamina and delays recovery. L immediately interrupts movement, light strikes, counters and dodges when available. A heavy strike or finisher must finish before L can take effect.
- **Space** dodges. Watch for a vermilion glow around the Div’s hands. These attacks cannot be parried. Dodge through the leaping attack, double smash or ground wave, or move clear of their reach. A long roar and raised foot precede the stomp. Retreat to skid upright. Dodge toward the Div from a standstill for a low slide. Dodge toward him while running, during a ground attack, or with a depth direction held for a shoulder roll. With no direction Rostam normally retreats, except near the edge of the arena. The three animations share the same travel distance in open terrain and 262 ms of protection. Expect a short jab after the grab, even if you parry it. Breaking posture ends the sequence.
- At 100 posture, stamina refills again. The gold bar counts down 3.18 seconds of stagger. All hits deal five times normal damage, giving 110 for a light and 330 for a heavy. Each confirmed stagger hit immediately restores up to 5 HP. Turquoise leaves and a gilded rosette on the health bar mark actual healing. The first heavy to land during each stagger launches the Div. Close the distance for another hit, or let him get up. The multiplier expires even if he is still down. Posture gradually recovers between parries. Give the turquoise stamina meter time to refill between bursts. The key guide darkens actions that are too expensive. Short turquoise lines mark dodge and parry recovery.
- **Esc** or **P** pauses. **R** restarts. A defeat locks all retry controls until the loss screen has been visible for ten seconds. **M** mutes. **F** toggles fullscreen.

## Phase changes

The Div has 4,300 HP. The first two phases each cost 1,400 HP. Phase III has 1,500 HP before any excess damage carries over. Adjust `phase3ExtraHP` in [combat-settings.js](combat-settings.js) to tune the final segment. Phase I uses strikes, grabs and leaping slams. Phase II adds the stomp and reflecting Guard Crush as the landscape turns crimson. Phase III adds Healing Roar. The vignette grows with the Div’s lost health to a maximum corner opacity of 38% across Phases I and II. In Phase III the distant scenery fades to a charcoal wash under drifting ash and the music settles at 20% of the selected level beneath the heartbeat. The painted ground stays visible. The painting and music return when the Div falls.

A short grunt announces every wind-up, including the next strike in a chain. A later rasp still signals a parryable strike. Replace or reset the attack grunt in the White Div section of the sound catalog.

Each phase follows a repeating order in [engine.js](engine.js). The Div can leap to close a gap. A parryable move separates dangerous attacks. A posture break interrupts the current combination, muffles the music and opens a healing window.

## Combo timing

Tap the next key as the mace lands. You can enter the follow-up during hit-stop. Holding a key will not repeat it. The numbers here are the damage of the **last strike** against an open opponent. Earlier hits add their own damage. Guard, depth, distance and timing still apply.

| Keys | Final motion | Hands | Multiplier | Damage | During stagger | Total stamina cost | Recovery after impact |
| --- | --- | --- | --- | --- | --- | --- | --- |
| J | Overhead | One | 1× | 22 | 110 | 8 | 233 ms |
| K | Random heavy | Two | 3× | 66 | 330 | 26–33 | 367–408 ms |
| J → K | Crescent Lift | Two | 3.5× | 77 | 385 | 35 | 383 ms |
| J → J → K | Whirling Gale | Two | 4× | 88 | 440 | 49 | 433 ms |
| J → J → K → K | Mountain Fall | Two | 4.5× | 99 | 495 | 88 | 475 ms |

- **Crescent Lift** takes the low rebound from the first strike into a rising two-handed blow. Look for the narrow gold crescent.
- **Whirling Gale** takes the upward sweep into a coiled backhand. Turquoise and gold ribbons follow the horizontal impact.
- **Mountain Fall** follows that backhand with a downward blow, a kneeling settle and a vermilion burst. During a posture break, Gale can launch the Div. A timed K then steps toward the projected landing spot. The destination is set once. A whiff gives no pursuit.
- All lights take 60 ticks, all heavies take 120 ticks, at 120 ticks per second. The recovery column measures from the first active tick to the end of a complete clip. A valid link replaces the tail of recovery. Hit-stop and slow motion affect elapsed screen time.
- One input waits for up to 180 ms for an attack, 216 ms for defense, or 250 ms for the second K after Gale. A newer press replaces it. The light sequence opens links at 70.5%, 73.6%, 75.4% and 81.3%. Gale opens the follow-up K at 74.7%. An idle player can still link for 332 ms after a light or 232 ms after Gale. Stun, dodge, parry, a phase change or restart clears the route.
- Dodge cancels open at 84% and unrelated attacks at 87.2%. Finisher dodge cancels open at 85%, 89.7% and 94.4% respectively. Unrelated attacks open at 87.5%, 92.2% and 96.9%. A stance shift or a missed attack never refunds the commitment.

## Editing animation

[ANIMATION_CATALOG.md](ANIMATION_CATALOG.md) links to the 59 named modules under [animations](animations). Each file registers one motion. To reference a pose, give the clip ID and the 1-based frame number from the viewer. For example, frame 75 of `rostam_heavy_two_handed_rotational_swing_01` is its painted contact frame.

Open `Animation-Viewer.html` to isolate a clip. Type a name or ID, toggle **Joints**, drag the timeline or use the frame buttons. Press **Space** for playback or the left and right arrows for a single step when focus is outside a form control. Use **Enlarge** and drag the image to pan. Double-click the stage to recenter it. **Copy ID** puts the selected clip name on the clipboard. The viewer runs without audio and holds each character at the center of the stage to make the joint motion easier to see. In combat, camera movement, collisions, root travel, phase tempo and interruptions affect the final motion.

The default hit reward is `combatSettings.staggerHeal` in [combat-settings.js](combat-settings.js). Set it to a nonnegative number of HP, or zero to disable healing. Rebuild after edits.

## Rebuild

From this directory, run `node build.cjs` to produce the game and catalog, then `node build-viewer.cjs` for the viewer. Use Node.js 22 or newer. The repository includes the playback copy of the soundtrack in `docs/media`. If `The Persian Pulse.m4a` is present, the build uses FFmpeg with MP3 support to convert it. Add `--pages` to the game build to refresh the website and its media files. It combines the HTML shell, JavaScript modules, original WebP paintings, sound bank, WOFF2 fonts and type licenses into one HTML file.

The game uses the illustrated landscape and full-body character drawings generated for the Mazandaran art direction. The [animation guide](mazandaran/README.md) explains the frame rectangles, timing, anchors and replacement workflow.

### Joint motion and foot placement

[rig.js](rig.js) measures travel, schedules footfalls and carries the previous action into a new one. [skeleton.js](skeleton.js) computes the fixed-length chains and weapon depth for the combat simulation. [playback.js](mazandaran/playback.js) selects whole-figure drawings for visible movement, anchored to the stage and advanced by the game clock. [engine.js](engine.js) checks collision, then applies damage once. [fx.js](fx.js) draws ink trails and impact marks from the painted weapon.

The viewer's **Joints** and **Rig only** modes retain the earlier articulated artwork for comparison. The diagnostic assets in [legacy-parts.js](legacy-parts.js), [skin.js](skin.js) and [render-fighters.js](render-fighters.js) stay out of the game build. [PILOT.md](PILOT.md) records the first three-frame experiment.

The supplied **The Persian Pulse.m4a** is transcoded to MP3 and embedded in the offline game. [pulse.js](pulse.js) handles playback, filtering, heartbeat and layered impact sounds. [audio.js](audio.js) supplies the shared effects. To regenerate the effects bank, run `node compose.cjs` with FFmpeg and libmp3lame available, then rebuild the HTML. No audio tools are needed for play.

## Verification

- `node mazandaran/verify.cjs` checks the drawings, registered anchors and strike contacts for every clip.

- `node check.cjs test` runs the deterministic mechanics checks.
- `node check.cjs 20 .84` runs 20 trials per strategy. The last argument sets the probability that a simulated player attempts the prescribed response to a telegraph. The player also uses range, reaction time and recovery rules. Each attempt stops after 215 simulated seconds. Results are diagnostic and do not predict human win rates.
- The columns after the win count in balance.txt are mean seconds, remaining hero HP, remaining Div HP, hits, parries, posture breaks, interruptions, dodges and the number of timeouts. The light-and-dodge policy attempts light interruptions. The heavy-only policy walks into range and repeatedly attempts K. The parry-only policy attempts timed L without attacking.
- Optional browser checks use Playwright and an installed Chrome. Run `node input-check.cjs` for virtual gamepad, mobile multitouch, local storage and music checks. Run `node replay.cjs` for an accelerated keyboard replay covering the guide, pause, defeat, retry, phases and victory. Run `node motion.cjs` for the terrain registration checks and normal and quarter-speed motion sheets. Run `node viewer-check.cjs` to exercise all 59 viewer entries, the joint overlay, the four linked sequences and the drawing comparisons. Run `node fps.cjs` for a short real-time performance sample. The replay writes temporary screenshots and a local instrumented page. The shipped game does not expose the test interface.

The optional `sh record.sh` captures an 18-second demonstration using Chrome, Playwright and FFmpeg. [showcase.js](showcase.js) chooses a repeatable order of attacks and sends commands through the game input buffer. The recording shows all four lights, all three finishers, three successful parries, a posture break and a knockdown. The demonstration uses the same fixed patterns as the game.

## Sound catalog

Open Settings → Sound catalog on the title screen or while paused. Play previews one layer. Replace accepts a local audio file such as MP3 or WAV. The Persian Pulse loops during combat. Use short, trimmed effects because the game layers and varies their pitch, and some cues only play a brief excerpt. The Phase III heartbeat repeats every 450 ms. Some instrument samples are available for preview even though the current score is a single recording.

Reset restores one original. Reset all sounds asks for confirmation before removing all replacements. Files stay in this browser’s IndexedDB on this site. They do not upload or travel with the HTML file. Run `node sound-check.cjs` with Playwright and Chrome to check file selection, persistence, resets and narrow-screen layout.

### Rostam's voice

The `voices/` directory contains CC0 Freesound recordings. [Good Guy Grunts by CalGre](https://freesound.org/people/CalGre/sounds/467132/) supplies the swing, effort, breathing, grunt and victory takes. [Grunts_Various Male by SnowFightStudios](https://freesound.org/people/SnowFightStudios/sounds/643670/) supplies the short cry and pain reaction. [Heavy Breathing by Under7dude](https://freesound.org/people/Under7dude/sounds/163383/) supplies the exhaustion breath. Edit the start and end seconds in the `takes` table in `compose.cjs` to change the cuts. The build filters, levels and packs the clips into the local bank.
