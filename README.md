# BARROS MotionForge

[![MotionForge Studio. One running pose shown in silhouette, structural and skeletal views.](public/motionforge.png)](https://barros-motionforge.netlify.app/)

<p align="center">
<a href="https://barros-motionforge.netlify.app/"><img alt="Open Studio" src="docs/badges/studio.svg"></a>
<a href="QUICKSTART.md"><img alt="Read Quickstart" src="docs/badges/quickstart.svg"></a>
<a href="ARCHITECTURE.md"><img alt="Explore Architecture" src="docs/badges/architecture.svg"></a>
</p>

MotionForge Studio is the BARROS Spatial workstation for inspecting how a rig moves. Open the lab, choose **Movement studies**, press Play and switch between Skeletal and Structural while the body moves. The camera stays put.

## MotionForge Studio v0.2.0

- Preserved the approved heel, ankle, arch and first four toes while refining the little toes. [Inspect the matching structural and skeletal views](04_Engines/MotionForge/HumanFoundation/proof/fifth/Forefoot.png).
- Retained the hand, wrist and foot revisions, all 49 postures, eight studies and three render passes.
- Separated playback speed from slow frame delivery. Updated the comparison viewport, mobile controls and landscape timeline. Reduced work per frame and retained full resolution when paused.

The [geometry checkpoint](https://github.com/Apotheosys1982/barros-motionforge/tree/v0.2.0-geometry) precedes the playback changes. Operator approval covers the isolated toe correction. Physical iPhone performance and full anatomical acceptance remain open.

## Original Studio v0.1.0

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
