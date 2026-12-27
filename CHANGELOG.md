# MotionForge Studio release history

## What’s new in MotionForge Studio v0.3.0

- **Preview Studio before opening it.** The linked demo has a new movement icon and a dedicated BARROS sharing card. The player and studies are unchanged. Phone layouts were tested in emulation.
- **Playback check remains open.** Desktop and phone layout checks passed, but the 170 ms pause test missed its threshold in the unchanged player. This site update does not qualify a new animation runtime.
- **Save Studio to your Home Screen.** The hosted app now serves the install manifest with its proper content type. The same route opens the existing movement studies.
- [Play the countermovement jump](https://barros-motionforge.netlify.app/?study=jump). Compare it with Athletic Compression in the same camera or switch timing feedback off in Details.
- Inspect estimated activation, relative length, velocity and elastic response in the new grayscale Muscular pass. Try the biceps curl and landing recovery under Muscle studies.
- Reverse playback and scrub the three new studies. The original 49 poses and eight movement studies remain available. Fresh regression checks now reject stale evidence and propagate individual failures.

[Download Studio for offline use](https://github.com/Apotheosys1982/barros-motionforge/releases/download/v0.3.0/HumanFoundationLab.html) · [Watch the three studies](https://github.com/Apotheosys1982/barros-motionforge/releases/download/v0.3.0/MotionForge-v03.mp4) · [Model and limits](04_Engines/MotionForge/HumanFoundation/docs/Musculotendon.md)

[Front comparison](https://github.com/Apotheosys1982/barros-motionforge/releases/download/v0.3.0/Front.mp4) · [Lateral comparison](https://github.com/Apotheosys1982/barros-motionforge/releases/download/v0.3.0/Lateral.mp4) · [Three-quarter comparison](https://github.com/Apotheosys1982/barros-motionforge/releases/download/v0.3.0/Oblique.mp4)

[![Matched diagnostic views](04_Engines/MotionForge/HumanFoundation/proof/muscle/Passes.png)](04_Engines/MotionForge/HumanFoundation/proof/muscle/Passes.png)

The model supplies animation estimates. A short 1120 × 700 Chrome sample on the A18 Pro Mac averaged 21.06 FPS for the new jump and 24.87 FPS for the earlier study. Physical iPhone performance and visual acceptance remain open. [Fresh checks](04_Engines/MotionForge/HumanFoundation/proof/muscle/regression.json) · [Frame measurements](04_Engines/MotionForge/HumanFoundation/proof/muscle/performance.json)

## MotionForge Studio v0.2.1

- [Recover MotionForge Studio v0.2.1](https://github.com/Apotheosys1982/barros-motionforge/releases/tag/v0.2.1).
- Both feet have new toe shapes, a smoother outer forefoot and a revised transition from heel to ankle.
- Each toe bends under load. Raising the pinky alone now moves it outward to clear the fourth toe.
- All 49 poses remain available. To try the new movement, select a foot under Joint controls, choose the fifth toe’s base joint and adjust its first axis. Switch between Structural and Skeletal to inspect the same pose.

[Six-view study](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Foot.png) · [Clearance](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Clearance.png) · [Motion](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Articulation.mp4) · [Verification](04_Engines/MotionForge/HumanFoundation/proof/BLACKBOX.json)

The 49 posture and 28 toe-joint checks passed. Sampled fourth and fifth toe clearance was at least 1.55 mm on both sides. The [review](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Review.md) describes the test limits. The production deployment passed desktop and touch-emulated Chrome checks. Visual acceptance and physical iPhone performance testing remain open.

## MotionForge Studio v0.2.0

- Preserved the approved heel, ankle, arch and first four toes while refining the little toes. [Inspect the matching structural and skeletal views](04_Engines/MotionForge/HumanFoundation/proof/fifth/Forefoot.png).
- Retained the hand, wrist and foot revisions, all 49 postures, eight studies and three render passes.
- Separated playback speed from slow frame delivery. Updated the comparison viewport, mobile controls and landscape timeline. Reduced work per frame and retained full resolution when paused.

The [geometry checkpoint](https://github.com/Apotheosys1982/barros-motionforge/tree/v0.2.0-geometry) precedes the playback changes. Operator approval covers the isolated toe correction. Physical iPhone performance and full anatomical acceptance remain open.

## Studio v0.2.0-rc.3 · Local review only

- Reshaped the palms, thumbs, wrist transitions and articulated digits.
- Refined both arches, toe spacing, heel volumes and ankle landmarks. Separated heel motion from shin motion during lift.
- Added four matched ankle views, synchronized movement clips and bilateral deformation checks. See the [review record](04_Engines/MotionForge/HumanFoundation/docs/Refinement-002.md).

## 22 December 2026 · Public repository

John P. Barros III requested public GitHub access for portfolio review. The Studio source, tests and release evidence are now public. The [visibility record](docs/Preservation.md) corrects the earlier attribution. The v0.1.0 tag and application are unchanged.

## What’s new in MotionForge Studio v0.1.0

Open the [interactive lab](https://barros-motionforge.netlify.app/), choose a pose and switch between Skeletal, Structural and Silhouette. This first independent release preserves 49 anchors, articulated hands and feet, eight movement studies, contact inspection, matched reference export and the revised underarm fold. The public package adds a home-screen icon and a share card rendered with all three passes.

The original application remains Human Foundation 1.2.1. C01 addressed neck and shoulder structure, C02 established oriented contact, C03 introduced articulated hands, and 1.2.0 expanded whole-body movement and toes. Version 1.2.1 improved the shoulder surface and opened in Skeletal. Full overhead reach and complex contact remain under review. No anatomical changes were made during extraction.

[Source revisions](docs/lineage.txt) · [Public recovery](QUICKSTART.md) · [Qualification limits](CAPABILITIES.md)
