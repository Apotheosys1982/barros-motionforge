# BARROS MotionForge

Pose a human rig, compare movement timing and inspect how estimated muscle activation shapes the moving body.

[![MotionForge Studio. One running pose shown in silhouette, structural and skeletal views.](public/motionforge.png)](https://barros-motionforge.netlify.app/)

<p align="center">
<a href="https://barros-motionforge.netlify.app/?study=jump"><img alt="Jump study" src="docs/badges/studio.svg"></a>
<a href="QUICKSTART.md"><img alt="Run offline" src="docs/badges/quickstart.svg"></a>
<a href="04_Engines/MotionForge/HumanFoundation/docs/Musculotendon.md"><img alt="Muscle model" src="docs/badges/architecture.svg"></a>
</p>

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

**[Download the v0.2.1 offline Studio](https://github.com/Apotheosys1982/barros-motionforge/releases/download/v0.2.1/HumanFoundationLab.html)** · [Watch the eight-second demonstration](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Articulation.mp4) · [Release notes](CHANGELOG.md)

The v0.2.1 site and download shared the same application code. Visual acceptance and physical iPhone performance testing remain open.

| Whole foot · six views | Independent fifth-toe movement |
| --- | --- |
| [![Neutral profiles and heel lift](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Foot.png)](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Foot.png) | [![Front, overhead and three-quarter views](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Clearance.png)](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Clearance.png) |

These panels are MotionForge renderer captures. [Compare both builds](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Comparison.png) · [Read the findings](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Review.md) · [Inspect the verification receipt](04_Engines/MotionForge/HumanFoundation/proof/BLACKBOX.json)

## Movement and diagnostics

- Inspect 49 postures and eight movement studies, from walking and takeoff to snowboard grabs and floor contact.
- Follow the skeleton through the surface. Compare a posture with C03 and inspect individual fingers, toes and contact points.
- Inspect the revised underarm fold during an arm raise. Export a PNG, a reference sheet or a JSON pose for comparison.

[Offline HTML](04_Engines/MotionForge/HumanFoundation/HumanFoundationLab.html) · [Movement film](04_Engines/MotionForge/HumanFoundation/proof/axilla/Skeletal.mp4) · [Shoulder study](04_Engines/MotionForge/HumanFoundation/proof/axilla/Shoulders.mp4)

| Skeletal atlas | Matched shoulder corrections |
| --- | --- |
| ![All 49 postures](04_Engines/MotionForge/HumanFoundation/proof/axilla/Atlas.png) | ![Previous and revised arm lift](04_Engines/MotionForge/HumanFoundation/proof/axilla/Comparison.png) |

All figures are lab captures. The header uses the Running anchor with the same camera across passes. The atlas and comparison come from the original 1.2.1 evidence.

This public repository preserves Human Foundation 1.2.1, including the Studio source, tests and engineering evidence. [Recover the release](QUICKSTART.md) without a GitHub account or [review the visibility correction](docs/Preservation.md). Anatomy and physical iPhone acceptance remain open.

[Capabilities](CAPABILITIES.md) · [Changes](CHANGELOG.md) · [Evidence](BLACKBOX.json) · [Handoff](AGENTS.md)

## Public presentation

[Open MotionForge](https://barros-motionforge.netlify.app/) · [Install identity and release notes](presentation/RELEASE.md)

[![Public preview for MotionForge](presentation/files/barros-card-00b4da200a.jpg)](https://barros-motionforge.netlify.app/)
