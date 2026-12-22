# MotionForge Studio v0.3 | Musculotendon study

This release extends the v0.2.1 deployment checkpoint at 792bb7f. The reference illustrations guided the choice of groups, activation coloring and movement phases. The images in [proof/muscle](../proof/muscle) were captured from Studio. No illustrations are used as anatomy or animation frames.

## Inspect the studies

Open HumanFoundationLab.html in a WebGL2 browser. Choose **Muscle studies** in Family. Pick **Biceps curl**, **Countermovement jump** or **Landing recovery**. Play, pause, step or scrub. The default focus is the right biceps or right quadriceps. Choose either side in the group list. The Muscular pass shows estimated activation from pale to dark gray. All views use the same animated mesh. Choose **Compare → Base and muscle response** for a structural comparison of the same skeletal state. Switch to **Single view** to return to the diagnostic tabs.

During the jump, pause at 1.12 s. In **Details** toggle timing feedback to compare the position with and without the timing adjustment. The comparison keeps takeoff, apex, and landing times fixed. Landing recovery starts in the air, so looping is off by default. The 49 library poses retain their base shape. Their optional muscle overlay provides a pose-only estimate, without a time history.

Open the local file with ?study=curl, ?study=jump or ?study=land to enter a study directly. The [jump link](https://barros-motionforge.netlify.app/?study=jump) selects the same study online. Speed supports reverse playback. A reverse seek displays the forward trajectory at that time, including its signed velocities.

## Implementation

- src/muscles.js defines 16 signed hinge routes for left and right gluteals, hip flexors, biceps, triceps, quadriceps, hamstrings, calf–Achilles and anterior shin. Origin and insertion are approximate bone-local landmarks. Length uses a nominal path plus signed moment arm times angular excursion. The groups pair across each joint. Their activation estimates are independent.
- Directional velocity is in metres per study second in the API and millimetres per study second in the UI. Negative values indicate shortening. Playback speed changes viewing speed. Activation follows a target with separate attack and release constants. Tension blends activation, stretch and lengthening rate. A decaying normalized energy estimate accumulates during active lengthening and dissipates faster during shortening. Values are animation controls with no force or energy calibration.
- The controller precomputes a 60 Hz history per study and configuration. Scrubbing starts from the preceding sample. Jump propulsion uses bilateral hip extensor, knee extensor and calf activation and elastic storage at the end of loading to advance the extension curve. Flight and the landing path are authored. Elastic energy does not drive a physics solver.
- src/muscleSurface.js lazily binds tapered masks in rest space to existing skin weights. It adds bounded radial changes after normal skinning and before recomputing normals. The square-root length ratio approximates volume compensation. It does not enforce exact volume conservation. Silhouette, Structural and Skeletal retain their original presentation. The optional Muscular view consumes a per-vertex activation signal.
- Use the MotionForge.mjs exports createModel(rest), studyTrack(key,evaluate,model,options,feedback) and track.sample(progress). The returned state includes muscles and dynamics. Studio exports these fields with pose JSON. The legacy study and pose definitions are preserved.

## Reproduce

Run npm run setup and npm run build from the repository root. In this lab directory, run node tools/muscle-check.mjs for model checks, node tools/study-check.mjs for desktop and touch-emulated Chrome and node tools/study-surface.mjs for a matched mesh comparison and exports. Use node tools/muscle-film.mjs with FFmpeg for the 24 fps offline capture. The film frame rate is an encoding choice. See [short hardware measurements](../proof/muscle/performance.json). Run capture scripts in a disposable checkout because they replace their own outputs.

The sample film pairs Skeletal and Muscular at identical times. The curl uses an upper-body crop. The two lower-body studies use a fixed full-body view. Compare the original underarm, hand and foot evidence separately. No production character or anatomical approval is implied.

## Limits and record

- The first swing concentrated the jump arm sweep in the drive phase. Starting the sweep earlier reduced peak landmark travel per 1/60 s sample from about 229 mm to 186 mm. The fingertips still move quickly. The reference timing is illustrative.
- A regression run in a temporary folder initially failed because the bundler could not resolve the relative Three.js dependency. A sibling scratch directory restores the expected path. No dependency was added.
- This is a sparse animation model. Group endpoints, activation, tension and elastic behavior are approximations. Shoulder and trunk musculature, multi-joint wrapping, force-driven movement, soft-tissue collisions and physiological validation remain outside the study. The 60 Hz history is a sampling convention. The export and browser tests do not establish device performance or human visual acceptance.

## Controlled comparison

Choose **Compare → Athletic compression and jump** in the jump study. Both views are evaluated at the same normalized progress. The control retains the original, uniformly spaced Study B anchors. It starts in athletic readiness, whereas the new study begins standing. The same percentage can represent different events. The Muscular overlay on the control estimates activation from its instantaneous pose and applies no deformation. Contact circles show active support probes. The cross marks estimated center of mass. A count is neither a force measurement nor a guarantee of stable balance.

| Phase | Start in study seconds |
| --- | --- |
| Neutral | 0.00 |
| Prepare | 0.09 |
| Countermovement | 0.25 |
| Load | 0.56 |
| Transition | 0.85 |
| Extend | 0.94 |
| Takeoff | 1.21 |
| Airborne | 1.31 |
| Absorb | 1.83 |
| Recover | 2.10 |

The study ends at 2.50 seconds. The three comparison clips show 61 matched samples at 15 fps for slow inspection. Generate them with node tools/ssc-comparison.mjs. The fixed camera is identical across the two columns in each clip. The separate feedback toggle isolates the timing change within the same motion path. At 1.12 seconds feedback advances pelvis height by about 67 mm. The timing effect does not increase the prescribed jump apex.

## Verification

Run npm test at the root. The temporary lab receives a copy of the source, the comparison fixture and schema. It rebuilds both outputs and compares them with the packaged files. The numeric and browser checks write new evidence to an empty directory. Each failed step contributes to the shell exit code. The gate requires a matching run token, fresh output timestamps, and passing measurements. The separate replay test checks forward, reverse, restart and exported JSON at 44.7% progress. The model check compares sampled histories at common progress points on 15, 24, 30 and 60 Hz schedules.

## Performance on the development Mac

One movement cycle per build, headless Chrome 159 on Apple A18 Pro, 8 GiB unified memory. Both used ANGLE Metal, Structural, a fixed three-quarter view, the full playback render path and a 1120 × 700 drawing buffer. [Raw intervals and sample metadata](../proof/muscle/performance.json)

| Build and path | Frames | Elapsed | Mean FPS | P95 | Worst | Peak sampled JS heap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| v0.2.1 Study B | 63 | 2.533 s | 24.87 | 50.1 ms | 83.3 ms | 199 MB |
| v0.3.0 jump | 53 | 2.517 s | 21.06 | 66.7 ms | 66.7 ms | 188 MB |

The enhanced study averaged about 15% fewer frames per second. Paths, contact work and readouts also differ. This sample cannot isolate the cost of the muscle model. Neither met the 60 FPS target. Physical iPhone performance remains unmeasured. An earlier run triggered extra UI renders with different buffer sizes. Its [discarded data](../proof/muscle/unmatched-buffers.json) is retained for audit only. The corrected harness checks both dimensions every frame.
