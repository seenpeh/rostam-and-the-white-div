# Rostam and the White Div

Open `Rostam.html` in a browser. Start Game begins the fight. Use the keyboard, a standard gamepad or touch. Landscape places the thumb controls beside the artwork. Portrait places them below it. If your browser blocks sound until a gesture, tap or press a key to enable it.

The local leaderboard ranks your best five completed attempts by damage dealt, time and parries. Settings persist in the same browser when storage is available. You can adjust music and effects separately, reduce shake and flashes, and turn off the vignette.

## Reading the fight

- **Enter** begins the battle, skips the introduction or retries after a result. **H** opens the combat guide from the title.
- **WASD** or the arrow keys move across and into the scene. Hold **Shift** while moving for a measured walk. Rostam tracks the Div automatically. Moving toward him accelerates into a run. Moving away becomes a shorter, guarded backward walk.
- **J** delivers a one-handed light attack in 0.50 seconds for 22 base damage. When the Div opens his arms and leans back to inhale, he is gathering a healing roar. Catch him before he releases it. A missed interrupt lets him heal and shed posture buildup.
- **K** delivers a two-handed heavy attack in 1 second for 66 base damage. Crossed forearms reflect the full base damage of your strike. Dodge the thrust and punish its recovery. The head of the Gorz must reach the target in both distance and depth.
- **Shift + K** selects the two-handed rotational swing. It costs 30 stamina and takes 1 second for 66 base damage. The modifier is stored with the command, so it can be released after pressing K. The next strike starts a fresh chain.
- **J → J → J → J** cycles through overhead, upward, horizontal and diagonal strikes, then returns to the overhead. **K → K → K** cycles through the original slam, rising uppercut and spinning strike. A K after the first or second light branches into a combo finisher.
- **L** braces for a parry just before contact. Listen for the rasp and watch the brief glint on the Div’s cuff, then parry as he commits. A high shoulder can hide a feint. Strikes and grabs can be parried. Each successful parry refills stamina to 100 and adds 35 posture, or 42 with precise timing. Only parries increase posture. A miss costs seven stamina and delays recovery. L immediately interrupts movement, light strikes, counters and dodges when available. A heavy strike or finisher must finish before L can take effect.
- **Space** dodges. Watch for a vermilion wash on a limb or the mouth. These attacks cannot be parried. Dodge through the leaping attack, double smash or ground wave, or move clear of their reach. A long roar and raised foot precede the stomp. Retreat to skid upright. Dodge toward the Div from a standstill for a low slide. Dodge toward him while running, during a ground attack, or with a depth direction held for a shoulder roll. With no direction Rostam normally retreats, except near the edge of the arena. The three animations share the same travel distance in open terrain and 262 ms of protection. Expect a short jab after the grab, even if you parry it. Breaking posture ends the sequence.
- At 100 posture, stamina refills again. The gold bar counts down 3.18 seconds of stagger. All hits deal five times normal damage, giving 110 for a light and 330 for a heavy. Each confirmed stagger hit immediately restores up to 5 HP. Turquoise leaves and a gilded rosette on the health bar mark actual healing. The first heavy to land during each stagger launches the Div. Close the distance for another hit, or let him get up. The multiplier expires even if he is still down. Posture gradually recovers between parries. Give the turquoise stamina meter time to refill between bursts. The key guide darkens actions that are too expensive. Short turquoise lines mark dodge and parry recovery.
- **Esc** or **P** pauses. **R** restarts. A defeat locks all retry controls until the loss screen has been visible for ten seconds. **M** mutes. **F** toggles fullscreen.

## Phase changes

The Div has 4,200 HP. Phase I uses strikes, grabs and leaping slams. Phase II adds the stomp and reflecting Guard Crush as the landscape turns crimson. Phase III adds Healing Roar. The vignette grows with the Div’s lost health to a maximum corner opacity of 38% across Phases I and II. In Phase III the distant scenery fades to black and the music settles at 20% of the selected level beneath the heartbeat. The painted ground stays visible. The painting and music return when the Div falls.

Each phase follows a repeating order in [engine.js](engine.js). The Div can leap to close a gap. A parryable move separates dangerous attacks. A posture break interrupts the current combination, muffles the music and opens a healing window.

## Combo timing

Tap the next key as the mace lands. You can enter the follow-up during hit-stop. Holding a key will not repeat it. The numbers here are the damage of the **last strike** against an open opponent. Earlier hits add their own damage. Guard, depth, distance and timing still apply.

| Keys | Final motion | Hands | Multiplier | Damage | During stagger | Total stamina cost | Recovery after impact |
| --- | --- | --- | --- | --- | --- | --- | --- |
| J | Overhead | One | 1× | 22 | 110 | 8 | 233 ms |
| K | Overhead slam | Two | 3× | 66 | 330 | 29 | 400 ms |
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

The landscape and fighter paintings were created with the built-in image generator. The new front and back views share an atlas in turn.webp. See art.json for prompts and credits. The mace is masked from the supplied painting. Its flowered head and handle use different perspective transforms. The unused sword in the original character sheet is outside all sprite masks.

### Joint motion and foot placement

Watch [the half-speed comparison](../Motion-Comparison.mp4) for the old and new builds playing the same motions. In the [viewer](../Animation-Viewer.html), choose **Spinning strike**, **Horizontal swing** or **Pursuit stride** and toggle **Joints**. The dots represent the projected skeleton. **Rig only** suppresses the painted replacement frames.

1. **Reach and weight.** The attack defines the hand path and the turn of the trunk. In [skeleton.js](skeleton.js), `clavicle` allows the socket to move with the raising or reaching arm. `placeHands` solves the common handle before the elbow solve. A raised arm pulls its shoulder up. A lower load transfers weight through the hips.
2. **Bend direction.** At a given shoulder and wrist position, many elbow positions are possible. `armPole` sets a preferred direction relative to the chest. `planElbows` samples each attack, smooths the path forward and backward in time, then projects each point back onto its feasible circle. `guideElbows` blends this path with the incoming live pose. A free hand can give a little when the elbow would whip around. Neither hand has this freedom when both hands are holding the mace. The title precomputes one track per animation frame. A missing track is computed on first use.
3. **Stepping.** [rig.js](rig.js) measures travel and schedules swing and support. The planted contact stays in stage coordinates. Forward and backward steps roll differently. The ankle travels around a heel or toe contact while the pelvis shifts over the supporting leg. The Div uses a separate stride with contact sounds and dust at landing.
4. **Painting.** [render-fighters.js](render-fighters.js) splits crossing limbs at the chest plane with a rounded overlap. The back of the helmet and coat comes into view during the full turn. [ink-master.js](ink-master.js) registers hand-inked details to each exposure's shoulder, elbow and lead knee. The illustrations still have a finite set of views. This solver does not simulate finger joints, muscle tissue or collisions between every overlapping body part.

To test changes, run `node check.cjs test`. The checks include both characters' segment lengths, a 14°–144° elbow bend envelope for this rig, grip registration, sole contacts under ankle roll, mirrored hits and combo timing. The angle range is an animation constraint for these characters.

### The hybrid animation pass

The [animation viewer](../Animation-Viewer.html) plays both isolated motions and linked sequences. Choose the sequence menu and press **Impact** to step to each new strike. **Key pose** finds the extra anticipation and follow-through drawings. **Rig only** reveals the same pose without the replacement. **Joints** shows the two-bone chains. On a linked sequence, the file path and **Copy ID** follow the current motion.

- [skin.js](skin.js) binds the original painted materials to weighted triangle strips. A bend influences vertices on both sides of the joint. The vertex width accounts for projection and muscle contraction. The knee and elbow constraints operate in character space before projection. Cloth and plume lag behind the spine.
- Rostam's neutral hip height is 607 atlas units above the boots. The upper and lower leg measure 295 and 315, the upper and lower arm 226 and 280. The shoulder sockets follow the tilted ribcage. The solver lowers the pelvis where necessary to preserve the ankle targets. The free hand has a separate return path in each light clip. The next move inherits the previous grip, hip turn, ankle positions and momentum.
- [ink-master.js](ink-master.js) contains the production drawings. These combine the existing painted textures with individually authored contours and details. The game swaps in a single transparent full-body WebP at each impact. At standard speed it stays for the contact tick and any resulting hit-stop. Six additional drawings cover the crest, coil, settle and three Deev preparations. During a Deev recoil, clash or limb cue, the live pose takes priority.
- The [catalog](ANIMATION_CATALOG.md) links each drawing. To replace one directly, edit that WebP in the animation's own directory and rebuild. Contact images are 1216 × 832 with the ground anchor at (466, 793). Secondary images are 1408 × 1120 with the anchor at (604, 1074). Both use 0.478 pixels per atlas unit. The application mirrors the whole figure for opposite-facing combat.
- To change the ink source or retime a contact, update the module and corresponding drawing, run `node build.cjs`, then `node draw-cels.cjs` with Playwright and Chrome, and rebuild both HTML files. This optional print step overwrites all 17 gameplay WebPs. Compare each modified drawing with the rig in the viewer. A standard build only embeds the existing drawings and needs no browser automation.
- The archived [image generation study](PILOT.md) remains accessible in the viewer. Its older references and experimental redraws are separate from gameplay. Run `node extract-poses.cjs` to take fresh samples in `current-samples` without modifying that archive.

### Rendering approach

A full 3D mesh with custom shaders would require newly modeled faces, clothing and ornaments. Baking every angle into image sequences would enlarge the offline file and make retiming contacts harder. This build uses articulated 3D skeletons and projects the original illustrated surfaces onto the solved joints with Canvas 2D. It needs no 3D engine, GPU-specific shaders, network connection or asset server.

- [motion.js](motion.js) contains shared stance anchors and the registration function. [animation-pack.cjs](animation-pack.cjs) checks filenames, unique identifiers, depth channels and catalog fields.
- [rig.js](rig.js) selects individual clips, blends action transitions and tracks planted feet. The 14 body and angle channels include the handle position, pitch, yaw, torso twist, free hand, hips and feet. The 15th channel, hand depth, is stored in each attack’s `depth` array. Each entry corresponds to a key, including the first and last pose. `balance` drives the free arm of a light attack.
- [skeleton.js](skeleton.js) solves fixed-length upper and lower limbs in three dimensions. Each elbow retains its previous bend direction as the reach axis turns. The hands share a rigid 746-unit weapon with a 154-unit grip separation. The spine, shoulder sockets, projected head, knees and ankles are evaluated on the same 120 Hz clock. The collision resolver uses this same projected weapon head.
- [render-fighters.js](render-fighters.js) draws the articulated figures. The curved pelt is sampled from both sides of the torso atlas and cached by angle. Separately projected sections of the shaft can disappear behind the torso. Layered painted pieces have a finite number of viewing angles, so an arm or hand can briefly be hidden as the torso turns.
- [engine.js](engine.js) owns combat timing and collision. [fx.js](fx.js), [pigment.js](pigment.js) and [ui.js](ui.js) draw the environment, pigment effects and interface. Fractures share a transform with the painted floor and fade after a phase change.

The supplied **The Persian Pulse.m4a** is transcoded to MP3 and embedded in the offline game. [pulse.js](pulse.js) handles playback, filtering, heartbeat and layered impact sounds. [audio.js](audio.js) supplies the shared effects. To regenerate the synthesized effects bank, run `node compose.cjs` with FFmpeg and libmp3lame available, then rebuild the HTML. No audio tools are needed for play.

## Verification

- `node check.cjs test` runs the deterministic mechanics checks.
- `node check.cjs 20 .84` runs 20 trials per strategy. The last argument sets the probability that a simulated player attempts the prescribed response to a telegraph. The player also uses range, reaction time and recovery rules. Each attempt stops after 215 simulated seconds. Results are diagnostic and do not predict human win rates.
- The columns after the win count in balance.txt are mean seconds, remaining hero HP, remaining Div HP, hits, parries, posture breaks, interruptions, dodges and the number of timeouts. The light-and-dodge policy attempts light interruptions. The heavy-only policy walks into range and repeatedly attempts K. The parry-only policy attempts timed L without attacking.
- Optional browser checks use Playwright and an installed Chrome. Run `node input-check.cjs` for virtual gamepad, mobile multitouch, local storage and music checks. Run `node replay.cjs` for an accelerated keyboard replay covering the guide, pause, defeat, retry, phases and victory. Run `node motion.cjs` for the terrain registration checks and normal and quarter-speed motion sheets. Run `node viewer-check.cjs` to exercise all 59 viewer entries, the joint overlay, the four linked sequences and the drawing comparisons. Run `node fps.cjs` for a short real-time performance sample. The replay writes temporary screenshots and a local instrumented page. The shipped game does not expose the test interface.

The optional `sh record.sh` captures an 18-second demonstration using Chrome, Playwright and FFmpeg. [showcase.js](showcase.js) chooses a repeatable order of attacks and sends commands through the game input buffer. The recording shows all four lights, all three finishers, three successful parries, a posture break and a knockdown. The demonstration uses the same fixed patterns as the game.
