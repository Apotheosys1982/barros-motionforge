# MotionForge Studio architecture

The independent repository versions the Studio separately from its parent BARROS Spatial. The first snapshot preserves Human Foundation 1.2.1 at [687c4e4](https://github.com/Apotheosys1982/barros-spatial/commit/687c4e4dd54bce2ba5ad066876ca988ed1acf10e). MotionForge is also used by other Spatial systems. Their game and production assets stay in Spatial.

## From a posture to a frame

1. HumanFoundation/src/poses.js and Postures.json describe PoseForge anchors. HandProfiles.json carries independent grips. The baseline directory supplies the C03 comparison.
2. MotionForge evaluates joint transforms and pose transitions. Shared two-bone and attachment helpers support arm reach and equipment constraints. Contact estimates support inspection.
3. The diagnostic body in src/anatomy.js follows the rig. The 1.2.1 surface separates arm and chest influences below the shoulder fold.
4. The InkForge adapter uses the included vertex and post shaders with Three.js and WebGL2. Silhouette, Structural, Skeletal and Muscular project a common pose into the same camera. Export and Studio consume this renderer.

[Anatomical definitions and limitations](04_Engines/MotionForge/HumanFoundation/docs/Integrity.md) · [Shoulder findings](04_Engines/MotionForge/HumanFoundation/docs/Shoulder-review.md) · [Character attachment contract](08_EngineeringKnowledge/motionforge-character-contract.md)

## Musculotendon Foundation

[Study controls and model](04_Engines/MotionForge/HumanFoundation/docs/Musculotendon.md) describe the signed paths, authored activation, fixed history, release proxy and displacement fields. Legacy sequences use their original sampler. The new controller changes timing within a prescribed jump. Pose edits feed the same skeleton. Shading never controls time, constraints or geometry.

## Boundaries

Character identity, wardrobe, new topology and production transfer are separate work. InkForge shader sources and the pinned build dependencies are bundled or restored locally. The static HTML embeds its runtime, including the Three.js notice. The original evidence scripts retain references to predecessor Git objects and external asset inventories. Historical comparisons requiring an original Spatial commit run in Spatial. Independent startup, reconstruction, current evidence checks, camera inspection and exports do not require those external objects.
