# Rostam and the White Div · Animation catalog

59 clips. Each identifier links to its editable module. Edit the corresponding file and run `node build.cjs` to regenerate this catalog and the game. The game embeds the definitions in the single offline HTML file.

Open the separate Animation Viewer to play, enlarge, step or inspect a clip. Its Copy ID button copies the identifier in the first column. Use the sequence menu for JJJJ, JK, JJK and JJKK. **Impact** advances to a strike. **Key pose** jumps to an extra drawing. **Rig only** and **Joints** reveal the pose beneath it.

Attack and dodge durations include 1.3× playback at 120 Hz. Movement metadata gives the authored speed and stride period. Multiply movement speed by 1.3 and divide the stride period by 1.3 in play. Cinematic slow motion and hit pauses extend playback. J links open at 70.5%, 73.6%, 75.4% and 81.3% of the light sequence. K can branch at the first two of those points. The second heavy of JJKK can start at 74.7% of Whirling Gale. See [timing and recovery](README.md#combo-timing).

For Rostam, contact denotes the first active tick. The viewer counts the start pose as frame 1. The illustrated tick is round(inkTick / 1.3) + 1, and the last eligible overlap is 11.2 percentage points beyond the nominal motion marker in the clip. Only the first overlap counts. A posture break lasts 3.18 simulation seconds. Each confirmed hit during that time restores up to 5 HP by default.

The three times on each Deev attack are wind-up, delivery and recovery. A short grunt signals every wind-up. Phase and sequence position determine its duration. A chain can shorten a parryable recovery to 0.182 s. Unparryable moves have at least 0.86 s of recovery.

See [joint motion and foot placement](README.md#joint-motion-and-foot-placement) for shoulder travel, elbow path planning, grip constraints, planted soles and how to inspect them in the viewer.

Shared pose anchors are in `motion.js`. The rig and controller blend the selected clip with the current pose. Foot plants, weapon constraints, stagger overlays and impact physics are evaluated continuously. Adjust healing in `combat-settings.js`.

## Mazandaran drawings

The game and the animation viewer share the [timed poses](mazandaran/choreography.cjs) and [registration data](mazandaran/atlas.json). Each row lists the source sheets and drawings. The Div uses [intermediate poses](mazandaran/intervals.json) between keys, including ten [separately illustrated transitions](mazandaran/accents.json). An asterisk marks contact. A number after a colon gives the relative hold length. See the [editing guide](mazandaran/README.md).

## Earlier whole-figure pilot


The earlier study is preserved under `references/` in the original 52 folders. Its poses predate the current arm lengths and attack timing. Filter the viewer by **AI pilot**. Switch the drawing menu between the current game, original source poses and generated passes. The Joints control overlays the live rig.

The following pilot folders contain registered whole-character WebP drawings. They are excluded from gameplay because the hand positions, reach and silhouettes drift. See [pilot findings](PILOT.md).

- [deev_attack_wide_sweep](animations/deev/attacks/parryable/deev_attack_wide_sweep/pilot/)
- [rostam_heavy_two_handed_rotational_swing_01](animations/rostam/heavy_attacks/rostam_heavy_two_handed_rotational_swing_01/pilot/)
- [rostam_light_shoulder_cast_01](animations/rostam/light_attacks/rostam_light_shoulder_cast_01/pilot/)


## Deev / Attacks / Parryable

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`deev_attack_delayed_strike`](animations/deev/attacks/parryable/deev_attack_delayed_strike.js)<br>`animations/deev/attacks/parryable/deev_attack_delayed_strike.js` | 1.23 + 0.21 + 0.58 s | Pause on the raised shoulder before committing. | Parry · Rasp 290 ms before impact · 17 damage · Impact at 80.0% of delivery<br>[divguard](mazandaran/divguard.webp) · [divhook](mazandaran/divhook.webp)<br>`B1 B5 J1:2 J2:3 J3:4 J2:2 J3:2 J4:1.4 * J5:2 J6:3 B6:2 B5 B1` |
| [`deev_attack_grab`](animations/deev/attacks/parryable/deev_attack_grab.js)<br>`animations/deev/attacks/parryable/deev_attack_grab.js` | 0.83 + 0.24 + 0.7 s | Gather both arms, reach and lift on a confirmed catch. | Parry · Rasp 304 ms before impact · 19 damage · Impact at 77.0% of delivery<br>[divguard](mazandaran/divguard.webp) · [divgrip](mazandaran/divgrip.webp)<br>`B1 D1:3 B6 D2:3 D3 * D4:3 D3 D2:2 D1 B1` |
| [`deev_attack_short_jab`](animations/deev/attacks/parryable/deev_attack_short_jab.js)<br>`animations/deev/attacks/parryable/deev_attack_short_jab.js` | 0.51 + 0.167 + 0.38 s | Shift weight forward and extend the far fist. | Parry · Rasp 272 ms before impact · 10 damage · Impact at 76.0% of delivery<br>[divguard](mazandaran/divguard.webp) · [divpunch](mazandaran/divpunch.webp)<br>`B5 P1:2 P2:4 P3 * P4:3 P5:2 P6:2 B5 B1` |
| [`deev_attack_wide_sweep`](animations/deev/attacks/parryable/deev_attack_wide_sweep.js)<br>`animations/deev/attacks/parryable/deev_attack_wide_sweep.js` | 0.77 + 0.245 + 0.52 s | Pull the claw behind the shoulder, then sweep out low. | Parry · Rasp 308 ms before impact · 14 damage · Impact at 79.0% of delivery<br>[divguard](mazandaran/divguard.webp) · [divsweep](mazandaran/divsweep.webp) · [divleap](mazandaran/divleap.webp)<br>`B1 Q1:2 Q2:2 Q3:5 Q4:1.4 * Q5:2 Q6:4 V2:2 Q1:2 B1` |

## Deev / Attacks / Unparryable

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`deev_attack_ground_stomp`](animations/deev/attacks/unparryable/deev_attack_ground_stomp.js)<br>`animations/deev/attacks/unparryable/deev_attack_ground_stomp.js` | 1.36 + 0.365 + 1.402 s | Roar, shift onto one leg, raise the knee and stamp out a travelling wave. | Unparryable · Evade · 19 damage · Impact at 84.0% of delivery<br>[divguard](mazandaran/divguard.webp) · [divstomp](mazandaran/divstomp.webp)<br>`B1 O2:2 O1:3 O3:3 O4:4 O3 * O5 O6:4 O5:2 B6:2 B1` |
| [`deev_attack_guard_crush`](animations/deev/attacks/unparryable/deev_attack_guard_crush.js)<br>`animations/deev/attacks/unparryable/deev_attack_guard_crush.js` | 1.295 + 0.28 + 0.86 s | Cross the forearms, then batter the guard forward. | Unparryable · Reflects all strikes during wind-up · 15 damage · Impact at 77.0% of delivery<br>[divblock](mazandaran/divblock.webp) · [divguard](mazandaran/divguard.webp)<br>`K3:4 K4:5 K3:2 K4:2 K5:1.5 * K6:3 K5:2 K2:2 K1:2 B1` |
| [`deev_attack_healing_roar`](animations/deev/attacks/unparryable/deev_attack_healing_roar.js)<br>`animations/deev/attacks/unparryable/deev_attack_healing_roar.js` | 0.683 + 0.16 + 0.86 s | Gather a breath before a healing roar. | Unparryable · Interrupt with light · 13 damage · Impact at 70.0% of delivery<br>[divguard](mazandaran/divguard.webp) · [divroar](mazandaran/divroar.webp)<br>`B5 R1:2 R2:2 R3:2 R4 R5 * R6:3 R5:2 R4:2 R3 R1 B5 B1` |
| [`deev_attack_leaping_slam`](animations/deev/attacks/unparryable/deev_attack_leaping_slam.js)<br>`animations/deev/attacks/unparryable/deev_attack_leaping_slam.js` | 0.72 + 0.69 + 1.079 s | Crouch and arc forward into a two-fist landing. | Unparryable · Evade · 17 damage · Impact at 91.2% of delivery<br>[divguard](mazandaran/divguard.webp) · [divleap](mazandaran/divleap.webp) · [divsmash](mazandaran/divsmash.webp)<br>`B1 V1:2 V2:4 V3 V4:3 V5:2 * U6:2 V6:3 V2:2 V1:2 B6 B1` |
| [`deev_attack_overhead_smash`](animations/deev/attacks/unparryable/deev_attack_overhead_smash.js)<br>`animations/deev/attacks/unparryable/deev_attack_overhead_smash.js` | 0.92 + 0.305 + 1.295 s | Lift both fists high, then drive them into the ground. | Unparryable · Evade · 21 damage · Impact at 85.0% of delivery<br>[divguard](mazandaran/divguard.webp) · [divsmash](mazandaran/divsmash.webp) · [divleap](mazandaran/divleap.webp)<br>`B1 B5 U1:2 U2:2 U3:2 U4:6 U5:1.6 * U6:4 V6:3 V2:2 V1 B1` |

## Deev / Hit reactions

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`deev_defeat_fall`](animations/deev/hit_reactions/deev_defeat_fall.js)<br>`animations/deev/hit_reactions/deev_defeat_fall.js` | 2.9 s | Buckle and fold forward after the final slam. | Regular defeat<br>[divhurt](mazandaran/divhurt.webp) · [divkneel](mazandaran/divkneel.webp)<br>`A5 N1:2 N2 N3:2 N4:3 N5 N6:9` |
| [`deev_parried_wrist_bind`](animations/deev/hit_reactions/deev_parried_wrist_bind.js)<br>`animations/deev/hit_reactions/deev_parried_wrist_bind.js` | 0.116 s | Hold the striking wrist at the mace before pulling it away. | Successful parry<br>[divpunch](mazandaran/divpunch.webp) · [divhook](mazandaran/divhook.webp) · [divguard](mazandaran/divguard.webp)<br>`P1:4 J1 B5` |
| [`deev_recoil_crescent`](animations/deev/hit_reactions/deev_recoil_crescent.js)<br>`animations/deev/hit_reactions/deev_recoil_crescent.js` | 0.336 s | The ribcage rises before the head snaps back. | Combo finisher on exposed target · Overridden by a launch<br>[divhurt](mazandaran/divhurt.webp)<br>`A1 A3 A2:2 A3 A1 A6` |
| [`deev_recoil_gale`](animations/deev/hit_reactions/deev_recoil_gale.js)<br>`animations/deev/hit_reactions/deev_recoil_gale.js` | 0.381 s | Twist around the waist and let the near wrist fly wide. | Combo finisher on exposed target · Overridden by a launch<br>[divhurt](mazandaran/divhurt.webp)<br>`A3 A2 A1 A4 A5 A6` |
| [`deev_recoil_impact`](animations/deev/hit_reactions/deev_recoil_impact.js)<br>`animations/deev/hit_reactions/deev_recoil_impact.js` | Exponential decay, 125 ms time constant | Carry the impact direction up the spine and into the head. | Amplitude follows hit strength and guard state<br>[divhurt](mazandaran/divhurt.webp) · [divguard](mazandaran/divguard.webp)<br>`A1 A3 A1 A6 B1` |
| [`deev_recoil_mountain`](animations/deev/hit_reactions/deev_recoil_mountain.js)<br>`animations/deev/hit_reactions/deev_recoil_mountain.js` | 0.448 s | Buckle at both knees, with the horns pitching toward the ground. | Combo finisher on exposed target · Overridden by a launch<br>[divhurt](mazandaran/divhurt.webp) · [divkneel](mazandaran/divkneel.webp)<br>`A4 A5 N1 N2 N3 N4:2` |
| [`deev_recoil_rotation`](animations/deev/hit_reactions/deev_recoil_rotation.js)<br>`animations/deev/hit_reactions/deev_recoil_rotation.js` | 0.315 s | Twist across the waist and throw the far shoulder open. | Heavy on exposed target · Overridden by a launch<br>[divhurt](mazandaran/divhurt.webp) · [divguard](mazandaran/divguard.webp)<br>`A1 A3:2 A4 A5 A6 B1` |
| [`deev_recoil_slam`](animations/deev/hit_reactions/deev_recoil_slam.js)<br>`animations/deev/hit_reactions/deev_recoil_slam.js` | 0.315 s | Fold down under the weight of the overhead. | Heavy on exposed target · Overridden by a launch<br>[divhurt](mazandaran/divhurt.webp) · [divkneel](mazandaran/divkneel.webp)<br>`A4 A5:2 N1 N2 N3` |
| [`deev_recoil_spin`](animations/deev/hit_reactions/deev_recoil_spin.js)<br>`animations/deev/hit_reactions/deev_recoil_spin.js` | 0.315 s | Carry the near arm back with the spinning blow. | Heavy on exposed target · Overridden by a launch<br>[divhurt](mazandaran/divhurt.webp)<br>`A3 A1 A2 A3 A6` |
| [`deev_recoil_uppercut`](animations/deev/hit_reactions/deev_recoil_uppercut.js)<br>`animations/deev/hit_reactions/deev_recoil_uppercut.js` | 0.315 s | Lift the chin and shoulders in recoil. | Heavy on exposed target · Overridden by a launch<br>[divhurt](mazandaran/divhurt.webp) · [divguard](mazandaran/divguard.webp)<br>`A1 A2:2 A3 A1 B1` |

## Deev / Movement

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`deev_challenge_roar`](animations/deev/movement/deev_challenge_roar.js)<br>`animations/deev/movement/deev_challenge_roar.js` | 1.87 / 2.12 / 2.55 s | Open the arms and bellow. | Intro, phase change or Rostam defeat<br>[divguard](mazandaran/divguard.webp) · [divroar](mazandaran/divroar.webp)<br>`B1 B5 R1 R2:3 R3:2 R4 R5:2 R6:4 R5:2 R4 R3 R1 B5 B1` |
| [`deev_idle_guard`](animations/deev/movement/deev_idle_guard.js)<br>`animations/deev/movement/deev_idle_guard.js` | 2.544 s loop | Guard with shifting shoulders and breathing. | Combat idle<br>[divguard](mazandaran/divguard.webp)<br>`B1:4 B2:3 B3:2 B2:3` |
| [`deev_pursuit_stride`](animations/deev/movement/deev_pursuit_stride.js)<br>`animations/deev/movement/deev_pursuit_stride.js` | 0.757 s per cycle | Stride with rolling shoulders and alternating arm swings. | Approach · Up to 244 stage units/s<br>[divwalk](mazandaran/divwalk.webp)<br>`M1:3 M2:4 M3:3 M4:3 M5:4 M6:3` |
| [`deev_title_guard`](animations/deev/movement/deev_title_guard.js)<br>`animations/deev/movement/deev_title_guard.js` | 2.544 s loop | Hunch toward Rostam in the title spread. | Title only<br>[divguard](mazandaran/divguard.webp)<br>`B1:4 B2:3 B3:2 B4:2 B2:3` |

## Deev / Posture break

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`deev_knockdown_finisher`](animations/deev/posture_break/deev_knockdown_finisher.js)<br>`animations/deev/posture_break/deev_knockdown_finisher.js` | 1.005 s | Reel backward, fly and land heavily on the back. | 0.565 s flight · 0.44 s prone · Hold on a lethal blow<br>[divhurt](mazandaran/divhurt.webp) · [divfall](mazandaran/divfall.webp)<br>`A2 X1:2 X2:5 X3:2 X4:5` |
| [`deev_posture_break_stunned`](animations/deev/posture_break/deev_posture_break_stunned.js)<br>`animations/deev/posture_break/deev_posture_break_stunned.js` | 3.18 s | Rock back, drop the wrists and sag forward. | Full posture · 5× damage · On-hit health recovery · First heavy launches<br>[divhurt](mazandaran/divhurt.webp) · [divkneel](mazandaran/divkneel.webp) · [divguard](mazandaran/divguard.webp)<br>`A3 A5 N1 N2 N3:2 N4:6 N3:2 N4:5 N3:2 N2 N1 B6` |

## Deev / Recovery

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`deev_attack_recovery`](animations/deev/recovery/deev_attack_recovery.js)<br>`animations/deev/recovery/deev_attack_recovery.js` | 0.182–1.402 s | Settle into the last pose and lift back into guard. | Uses the attack’s recovery · Short link in chains<br>[divsmash](mazandaran/divsmash.webp) · [divleap](mazandaran/divleap.webp) · [divguard](mazandaran/divguard.webp)<br>`U6:4 V6:3 V2:2 V1:2 B6 B1` |
| [`deev_get_up_from_back`](animations/deev/recovery/deev_get_up_from_back.js)<br>`animations/deev/recovery/deev_get_up_from_back.js` | 0.725 s | Tuck the knees, push up and regain the current stance. | Returns to stagger if time remains<br>[divfall](mazandaran/divfall.webp) · [divkneel](mazandaran/divkneel.webp) · [divhurt](mazandaran/divhurt.webp) · [divguard](mazandaran/divguard.webp)<br>`X4 X5:2 X6:2 N2 N1 A6 B1` |
| [`deev_grab_release`](animations/deev/recovery/deev_grab_release.js)<br>`animations/deev/recovery/deev_grab_release.js` | 0.74 s | Pull the captured warrior up and fling him away. | Only after a successful grab<br>[divgrip](mazandaran/divgrip.webp) · [divpunch](mazandaran/divpunch.webp) · [divguard](mazandaran/divguard.webp)<br>`D4 D5:3 D6:2 P5 P6:2 B5 B1` |
| [`deev_guard_open`](animations/deev/recovery/deev_guard_open.js)<br>`animations/deev/recovery/deev_guard_open.js` | 1.277–1.604 s | Sag into an exposed stance and recover the guard. | Guard crush, parry or interrupted roar<br>[divhurt](mazandaran/divhurt.webp) · [divkneel](mazandaran/divkneel.webp) · [divguard](mazandaran/divguard.webp)<br>`A1 A4:2 A5 N1:2 A5 A6 B1` |

## Rostam / Combo finishers

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`rostam_combo_crescent_lift`](animations/rostam/combo_finishers/rostam_combo_crescent_lift.js)<br>`animations/rostam/combo_finishers/rostam_combo_crescent_lift.js` | 1 s | Catch the low rebound in both hands. Sink onto the rear leg and drive the whole body up in a narrow crescent. | J → K · Two hands · 3.5× · 77 base, 385 stagger · 27 stamina · Contact at 61.5% · 383 ms recovery<br>[rslash](mazandaran/rslash.webp) · [rcombo](mazandaran/rcombo.webp) · [rhammer](mazandaran/rhammer.webp) · [weight](mazandaran/weight.webp) · [stride](mazandaran/stride.webp)<br>`S7 C2 H10 H9:2 C1:3 H9 H10 C2 * C3:2 C4:3 H5:2 W1 H1 I1` |
| [`rostam_combo_mountain_fall`](animations/rostam/combo_finishers/rostam_combo_mountain_fall.js)<br>`animations/rostam/combo_finishers/rostam_combo_mountain_fall.js` | 1 s | Step through the backhand, hoist the mace from behind the far shoulder and drop to a low kneeling crush. Pause under the load, then climb back to guard. | J → J → K → K · Two hands · 4.5× · 99 base, 495 stagger · 39 stamina · Contact at 52.6% · 475 ms recovery<br>[rcombo](mazandaran/rcombo.webp) · [rhammer](mazandaran/rhammer.webp) · [weight](mazandaran/weight.webp) · [stride](mazandaran/stride.webp)<br>`C1 H10 W1 C9 C10:3 C11:2 C12:2 H5 * C14:2 C15:4 H8:2 C2 H1 H2 C16 I1` |
| [`rostam_combo_whirling_gale`](animations/rostam/combo_finishers/rostam_combo_whirling_gale.js)<br>`animations/rostam/combo_finishers/rostam_combo_whirling_gale.js` | 1 s | Carry the rising stroke around the near shoulder. Unwind into a broad backhand at the waist and fold onto the front leg. | J → J → K · Two hands · 4× · 88 base, 440 stagger · 32 stamina · Contact at 56.4% · 433 ms recovery, can link K early<br>[light](mazandaran/light.webp) · [weight](mazandaran/weight.webp) · [rcombo](mazandaran/rcombo.webp) · [rhammer](mazandaran/rhammer.webp) · [strong](mazandaran/strong.webp) · [stride](mazandaran/stride.webp)<br>`L9 W1 W2 W3 C6:2 C5:3 H15 W4 W5 * C8:2 T7:2 C2 C1:3 H9 H10 I1` |

## Rostam / Defense

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`rostam_parry_brace`](animations/rostam/defense/rostam_parry_brace.js)<br>`animations/rostam/defense/rostam_parry_brace.js` | 0.57 s | Set the stance low and brace the shaft across the incoming arm. | L · 7 stamina · 205 ms active · First 78 ms perfect<br>[rguard](mazandaran/rguard.webp) · [stride](mazandaran/stride.webp)<br>`G1 G2:3 G3:4 G2:3 G1:2 I1` |
| [`rostam_parry_counter`](animations/rostam/defense/rostam_parry_counter.js)<br>`animations/rostam/defense/rostam_parry_counter.js` | 0.443 s | Absorb the clash, drive the arm away and open a counter. | Refill stamina · +35 posture or +42 on perfect timing<br>[rguard](mazandaran/rguard.webp) · [rhammer](mazandaran/rhammer.webp) · [stride](mazandaran/stride.webp)<br>`G4:3 G3:2 G2 G1 H1 I1` |

## Rostam / Dodges

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`rostam_dodge_backward_skid`](animations/rostam/dodges/rostam_dodge_backward_skid.js)<br>`animations/rostam/dodges/rostam_dodge_backward_skid.js` | 0.359 s | Drive the boots backward and sink over the trailing leg. | Space away or neutral · 27 stamina · 262 ms invulnerability<br>[rguard](mazandaran/rguard.webp) · [stride](mazandaran/stride.webp)<br>`G13 G14 G15 G16:2 G15 G14 G13 I1` |
| [`rostam_dodge_forward_slide`](animations/rostam/dodges/rostam_dodge_forward_slide.js)<br>`animations/rostam/dodges/rostam_dodge_forward_slide.js` | 0.359 s | Carry the mace behind the low sliding body. | Space toward the Deev from stillness · 27 stamina · 262 ms invulnerability<br>[rguard](mazandaran/rguard.webp) · [stride](mazandaran/stride.webp)<br>`G9 G10 G11:3 G12 G9 I1` |
| [`rostam_dodge_shoulder_roll`](animations/rostam/dodges/rostam_dodge_shoulder_roll.js)<br>`animations/rostam/dodges/rostam_dodge_shoulder_roll.js` | 0.359 s | Tuck into a shoulder roll and open into a landing step. | Space forward at speed, through a ground strike or with depth · 27 stamina · 262 ms invulnerability<br>[rguard](mazandaran/rguard.webp) · [rfall](mazandaran/rfall.webp) · [stride](mazandaran/stride.webp)<br>`G9 G10 F13 F14 F15 F16 F17 I1` |

## Rostam / Heavy attacks

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`rostam_heavy_overhead_slam_01`](animations/rostam/heavy_attacks/rostam_heavy_overhead_slam_01.js)<br>`animations/rostam/heavy_attacks/rostam_heavy_overhead_slam_01.js` | 1 s | Lift above the helmet, hang, drive down and settle into bent knees. | K (random heavy) · Two hands · 66 base, 330 stagger · 29 stamina · Contact at 59.6%<br>[rhammer](mazandaran/rhammer.webp) · [weight](mazandaran/weight.webp) · [rcombo](mazandaran/rcombo.webp) · [stride](mazandaran/stride.webp)<br>`H1 W1 H2 H3 W2 C9:2 H4:3 C9 H3 H5 * H6:2 H7 H8:4 H7:2 H1 I1` |
| [`rostam_heavy_rising_uppercut_02`](animations/rostam/heavy_attacks/rostam_heavy_rising_uppercut_02.js)<br>`animations/rostam/heavy_attacks/rostam_heavy_rising_uppercut_02.js` | 1 s | Sink to the rear foot before rising into an extended lifting arc. | K (random heavy) · Two hands · 66 base, 330 stagger · 26 stamina · Contact at 59.0%<br>[rhammer](mazandaran/rhammer.webp) · [rcombo](mazandaran/rcombo.webp) · [weight](mazandaran/weight.webp) · [stride](mazandaran/stride.webp)<br>`H1 H10:2 H9:2 C1:4 H9 H10 C2 * H11:2 H12:3 H5:2 H2 W1 H1 I1` |
| [`rostam_heavy_spinning_strike_03`](animations/rostam/heavy_attacks/rostam_heavy_spinning_strike_03.js)<br>`animations/rostam/heavy_attacks/rostam_heavy_spinning_strike_03.js` | 1 s | Pivot on alternate heels and carry a full turn into a spinning blow. | K (random heavy) · Two hands · 66 base, 330 stagger · 33 stamina · Contact at 62.8%<br>[rhammer](mazandaran/rhammer.webp) · [weight](mazandaran/weight.webp) · [rcombo](mazandaran/rcombo.webp) · [strong](mazandaran/strong.webp) · [stride](mazandaran/stride.webp)<br>`H1 W1 H13:2 H14:3 H15:2 C7 T4 W4 W5 * H16:2 T7:3 T8:2 W6 T9 H1 I1` |
| [`rostam_heavy_two_handed_rotational_swing_01`](animations/rostam/heavy_attacks/rostam_heavy_two_handed_rotational_swing_01.js)<br>`animations/rostam/heavy_attacks/rostam_heavy_two_handed_rotational_swing_01.js` | 1 s | Coil toward the far plane, accelerate across the chest and brake against the lead hip. | K (random heavy) · Two hands · 66 base, 330 stagger · 30 stamina · Contact at 61.5%<br>[strong](mazandaran/strong.webp) · [weight](mazandaran/weight.webp)<br>`T1 W1 T2:2 W2 W3 T3:2 T4:3 T5 W4 W5 * T6:2 T7:3 T8:2 W6:2 T9:2` |

## Rostam / Hit reactions

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`rostam_defeat_collapse`](animations/rostam/hit_reactions/rostam_defeat_collapse.js)<br>`animations/rostam/hit_reactions/rostam_defeat_collapse.js` | 1.42 s | Fall to the knees and bow over the mace. | Lethal hit · Hold for defeat<br>[rfall](mazandaran/rfall.webp) · [rguard](mazandaran/rguard.webp)<br>`F2:2 F3:2 G15 F10:2 F11:3 F12:6` |
| [`rostam_grab_suspended`](animations/rostam/hit_reactions/rostam_grab_suspended.js)<br>`animations/rostam/hit_reactions/rostam_grab_suspended.js` | 0.298 s | Draw the legs up during the Deev’s lifting grab. | Failed grab parry · Leads into backward throw<br>[rfall](mazandaran/rfall.webp)<br>`F1 F2 F4:4 F5` |
| [`rostam_hit_heavy_recoil`](animations/rostam/hit_reactions/rostam_hit_heavy_recoil.js)<br>`animations/rostam/hit_reactions/rostam_hit_heavy_recoil.js` | 0.39 s | Reel, sink and brace through a delayed strike. | Hard hit without a launch<br>[rfall](mazandaran/rfall.webp) · [rguard](mazandaran/rguard.webp) · [stride](mazandaran/stride.webp)<br>`F2 F3:2 G15 G16 G14 G13 G1 I1` |
| [`rostam_hit_light_recoil`](animations/rostam/hit_reactions/rostam_hit_light_recoil.js)<br>`animations/rostam/hit_reactions/rostam_hit_light_recoil.js` | 0.292 s | Short impact flinch, braced step and return to guard. | Normal hit without a launch<br>[rfall](mazandaran/rfall.webp) · [rguard](mazandaran/rguard.webp) · [stride](mazandaran/stride.webp)<br>`F2 F1:2 G14 G13 I1` |
| [`rostam_knockdown_backward`](animations/rostam/hit_reactions/rostam_knockdown_backward.js)<br>`animations/rostam/hit_reactions/rostam_knockdown_backward.js` | 0.663 s | Rotate backward, land on the shoulders and settle. | 0.405 s flight · 0.258 s prone · Starts after any grab hold<br>[rfall](mazandaran/rfall.webp)<br>`F3 F5:2 F6:2 F7:2 F8:3` |

## Rostam / Light attacks

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`rostam_light_diagonal_swing_04`](animations/rostam/light_attacks/rostam_light_diagonal_swing_04.js)<br>`animations/rostam/light_attacks/rostam_light_diagonal_swing_04.js` | 0.5 s | Draw behind the high shoulder and cut down across the far knee. The free arm fans out behind the ribs. | J → J → J → J · One hand · 22 base, 110 stagger · 13 stamina · Contact at 56.4%<br>[rslash](mazandaran/rslash.webp) · [stride](mazandaran/stride.webp)<br>`S15 S5 S14:2 S13:3 S1 * S6:2 S15 S16:2 S7 I1` |
| [`rostam_light_horizontal_swing_03`](animations/rostam/light_attacks/rostam_light_horizontal_swing_03.js)<br>`animations/rostam/light_attacks/rostam_light_horizontal_swing_03.js` | 0.5 s | Level waist-high sweep with a planted lead foot and an open counterbalancing arm. | J → J → J · One hand · 22 base, 110 stagger · 12 stamina · Contact at 57.7%<br>[light](mazandaran/light.webp) · [rslash](mazandaran/rslash.webp) · [stride](mazandaran/stride.webp)<br>`L9 S10:2 S9:3 S11 * S12:2 S6 S15:2 S7 I1` |
| [`rostam_light_reverse_sweep_02`](animations/rostam/light_attacks/rostam_light_reverse_sweep_02.js)<br>`animations/rostam/light_attacks/rostam_light_reverse_sweep_02.js` | 0.5 s | Sink onto the rear leg, draw the mace behind the knee and drive up through the ribs into a high one-handed finish. | J → J · One hand · 22 base, 110 stagger · 9 stamina · Contact at 55.1%<br>[rostRise](mazandaran/rostRise.webp) · [light](mazandaran/light.webp)<br>`E1 E2:2 E3:3 E2 E4 * E5:2 E6:2 E7:2 E8:2 L9` |
| [`rostam_light_shoulder_cast_01`](animations/rostam/light_attacks/rostam_light_shoulder_cast_01.js)<br>`animations/rostam/light_attacks/rostam_light_shoulder_cast_01.js` | 0.5 s | Lift in one hand over the helmet. Drop the chest behind a vertical blow and sink into the rebound. | J · One hand · 22 base, 110 stagger · 8 stamina · Contact at 52.6%<br>[stride](mazandaran/stride.webp) · [light](mazandaran/light.webp) · [rslash](mazandaran/rslash.webp)<br>`I1 L9 S13:2 S2:2 S3 S1 * S5:2 S6 S7:2 S8 S7 I1` |

## Rostam / Movement

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`rostam_idle_guard`](animations/rostam/movement/rostam_idle_guard.js)<br>`animations/rostam/movement/rostam_idle_guard.js` | 2.205 s loop | Breathing stance with a subtle shift of the mace. | Combat idle<br>[stride](mazandaran/stride.webp)<br>`I1:2 I2:2 I3:2 I2:2 I4 I1` |
| [`rostam_run_forward`](animations/rostam/movement/rostam_run_forward.js)<br>`animations/rostam/movement/rostam_run_forward.js` | 0.486 s cycle at full speed | Lower the trunk and drive through alternating, longer strides. | 432 stage units/s · 105 per step<br>[stride](mazandaran/stride.webp)<br>`I5 I6 I7 I8 I9 I10 I11 I12` |
| [`rostam_title_guard`](animations/rostam/movement/rostam_title_guard.js)<br>`animations/rostam/movement/rostam_title_guard.js` | 2.205 s loop | High guard in the illustrated title spread. | Title only<br>[rguard](mazandaran/rguard.webp) · [rhammer](mazandaran/rhammer.webp)<br>`G1:3 H2:2 H3 H2:2 G1:2` |
| [`rostam_turn_and_stop`](animations/rostam/movement/rostam_turn_and_stop.js)<br>`animations/rostam/movement/rostam_turn_and_stop.js` | 0.218 s settle | Turn through the frontal view and gather the trailing boot. | Overlay on gait and idle · Automatic tracking<br>[stride](mazandaran/stride.webp) · [rguard](mazandaran/rguard.webp)<br>`I5 G5 I4 I1` |
| [`rostam_walk_backward`](animations/rostam/movement/rostam_walk_backward.js)<br>`animations/rostam/movement/rostam_walk_backward.js` | 0.612 s cycle or 0.909 s with Shift | Take short heel-led steps with a braced, backward lean. | 268 or 143 stage units/s · Remain oriented toward the Deev<br>[rguard](mazandaran/rguard.webp)<br>`G8 G7 G6 G5 G6 G7` |
| [`rostam_walk_forward`](animations/rostam/movement/rostam_walk_forward.js)<br>`animations/rostam/movement/rostam_walk_forward.js` | 0.908 s cycle at full speed | Step forward with both hands keeping the head high. | Shift · 185 stage units/s · 84 per step<br>[rguard](mazandaran/rguard.webp)<br>`G5 G6 G7 G8 G7 G6` |

## Rostam / Recovery

| Animation and file | Duration | Motion | Gameplay |
| --- | --- | --- | --- |
| [`rostam_finishing_slam`](animations/rostam/recovery/rostam_finishing_slam.js)<br>`animations/rostam/recovery/rostam_finishing_slam.js` | 1.433 s | Deliver the final overhead in the victory close-up. | Finishing scene · Impact at 0.853 s<br>[stride](mazandaran/stride.webp) · [rhammer](mazandaran/rhammer.webp) · [rguard](mazandaran/rguard.webp) · [weight](mazandaran/weight.webp) · [rcombo](mazandaran/rcombo.webp)<br>`I1 H1 G1 W2 C9:2 C10 C11 C12:3 H5 * H6 C14 C15:3 H8:2 H1 W1 H2 H5 C16:3` |
| [`rostam_get_up_from_back`](animations/rostam/recovery/rostam_get_up_from_back.js)<br>`animations/rostam/recovery/rostam_get_up_from_back.js` | 0.525 s | Roll to the hip, bring the feet under the body and stand. | Control returns at the end · 85 ms protection after rising<br>[rfall](mazandaran/rfall.webp) · [rguard](mazandaran/rguard.webp) · [stride](mazandaran/stride.webp)<br>`F8 F9:2 F17:2 G12 G9 I1` |
| [`rostam_phase_brace`](animations/rostam/recovery/rostam_phase_brace.js)<br>`animations/rostam/recovery/rostam_phase_brace.js` | 0.88 s | Plant and shield the body from the new phase roar. | Phase transition · Control locked<br>[stride](mazandaran/stride.webp) · [rguard](mazandaran/rguard.webp)<br>`I1 G1 G2 G3:5 G2:3 G1 I1` |
