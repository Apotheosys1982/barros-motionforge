# BARROS MotionForge

Inspect human movement, pose an articulated rig and compare silhouette, structure and skeleton in one browser workstation.

[![MotionForge Studio. One running pose shown in silhouette, structural and skeletal views.](public/motionforge.png)](https://barros-motionforge.netlify.app/)

<p align="center">
<a href="https://barros-motionforge.netlify.app/"><img alt="Open Studio" src="docs/badges/studio.svg"></a>
<a href="QUICKSTART.md"><img alt="Read Quickstart" src="docs/badges/quickstart.svg"></a>
<a href="ARCHITECTURE.md"><img alt="Explore Architecture" src="docs/badges/architecture.svg"></a>
</p>

## What’s new in MotionForge Studio v0.2.1

- [Open MotionForge Studio v0.2.1](https://barros-motionforge.netlify.app/) in your browser or download the same build for offline use.
- Both feet have new toe shapes, a smoother outer forefoot and a revised transition from heel to ankle.
- Each toe bends under load. Raising the pinky alone now moves it outward to clear the fourth toe.
- All 49 poses remain available. To try the new movement, select a foot under Joint controls, choose the fifth toe’s base joint and adjust its first axis. Switch between Structural and Skeletal to inspect the same pose.

**[Download the v0.2.1 offline Studio](https://github.com/Apotheosys1982/barros-motionforge/releases/download/v0.2.1/HumanFoundationLab.html)** · [Watch the eight-second demonstration](04_Engines/MotionForge/HumanFoundation/proof/reconstruction/Articulation.mp4) · [Release notes](CHANGELOG.md)

The live app and offline download share the same application code. Visual acceptance and physical iPhone performance testing remain open.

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
