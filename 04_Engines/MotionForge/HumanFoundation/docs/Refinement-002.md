# MotionForge Studio · MF-HUMAN-REFINEMENT-002

Local Studio v0.2.0-rc.3 review candidate. Parent Studio v0.1.0 uses Human Foundation 1.2.1 at e6e71972a502bd1a847a95a0096b360ee3d7fb89. The candidate retains the parent motion module. The public site and earlier review URL do not serve this revision.

## After-action report

John P. Barros III set the Iteration 02 hand and foot sheet as the form standard. His four-panel ankle sheet further specifies the inner and outer prominences, narrowing above the heel, distinct heel pad and shape during lift. His rejected screenshots document a low instep, cylindrical toe ends and a swollen heel. The earlier draft was uploaded before visual review. Leave that draft in place and hold all further publication for operator review.

The original rounded masses obscured the heel and the transition into the digits. Nearby volume labels blurred the distinction between shin and foot movement. Contact checks alone missed the resulting silhouette. The revision uses shaped sections through the foot, different inner and outer arch heights, staggered pads and continuous digit roots. The hands use a narrower wrist transition, asymmetric palm and thumb attachment and tapered segments. The canonical joint names, pose anchors, contact targets, controller, diagnostic shaders and interface remain unchanged.

The rig's neutral ankle pivots are at ±144, 83, 0 mm in world coordinates. Heel origins sit 34 mm below and 22 mm behind them. In the local mirrored frame, the medial volume centers 6 mm above and 5 mm forward of the pivot. The lateral volume centers 1 mm below and 11 mm behind it. These are engineering choices for this mesh. The distal shin carries the prominences. The heel frame carries the heel core. A graded blend narrows the back above the heel and distributes motion through the adjacent tissue. The top of the foot blends across a longer interval at the toe roots than the bearing pads do. No shading changes or drawn detail.

## Evidence

Open [the offline lab](../HumanFoundationLab.html). Inspect [the ankle](../proof/refinement/Ankle-Structural.png), [matched skeleton](../proof/refinement/Ankle-Skeletal.png), [lift](../proof/refinement/Lift.mp4), [hands](../proof/refinement/Hand.mp4), [feet](../proof/refinement/Foot.mp4), [whole body](../proof/refinement/Body.mp4) and [postures](../proof/refinement/Postures.png). All candidate panels use Studio geometry. The three-column archive uses the operator sheet only in column B. The separate ankle sheets show the current candidate. The profiles and rear use the supporting leg of Warrior Three. The lifted view uses a diagnostic variation of Walking. No new library pose was saved.

See [BLACKBOX](../proof/refinement/BLACKBOX.json) for limits and counts. The 0–35° lift varies a copy of Walking and holds the big toe's longitudinal target by construction. Each side measures 359 heel vertices relative to the heel frame and 18 inner and 24 outer ankle vertices relative to the shin frame. This checks local deformation. The minimum ground height includes the existing compliant pad correction. It cannot establish load distribution or friction. Whole-body checks sample meshes and simplified clearance volumes. Intersections elsewhere and between samples remain possible.

I visually inspected the ankle views and sampled the clips. The inner prominence is softer than the supplied target, the outside toes overlap visually in profile and the elevated toe roots still turn more sharply. The grip opens wider than the reference. The overhead shoulder fold and Lotus overlaps remain separate whole-body review items. No anatomical, artistic, physical iPhone or release acceptance is recorded.

## Reproduction

Use a disposable checkout with the existing dependencies described in the root quickstart. From this directory run node build.mjs. Run node tools/morph-ankles.mjs, node tools/morph-landmarks.mjs, node tools/morph-clefts.mjs, node tools/morph-contact.mjs and node tools/morph-film.mjs. The films require the existing FFmpeg and Chrome installations. The archival sheets require the two capture directories from tools/morph-views.mjs for the parent and candidate plus the original Iteration 02 file as the third argument to tools/morph-sheets.mjs.

The legacy scripts test, integrity, free-axes, qualify-hands, contact, pads, plates-integrity, check, study-ui and hand-ui write into proof/integrity. Run those tools in scratch and then python3 -B tools/integrity-gate.py. The inherited film-length assertion concerns an earlier film. See films.json for candidate frame counts. Candidate outputs live in proof/refinement. Return to the parent by opening a separate checkout of e6e7197. Preserve its receipts and public release.
