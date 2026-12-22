# Run and recover MotionForge Studio

Open [Studio](https://barros-motionforge.netlify.app/) or download and open the self-contained [HTML](04_Engines/MotionForge/HumanFoundation/HumanFoundationLab.html) in a WebGL2 browser. The original macOS launcher is beside it. No network or account is required for local playback.

For independent reconstruction, start in an empty directory with Git installed. Anyone can clone the public repository. Use Node 22.22.3, npm, Python 3 and Chrome. The optional schema check uses jsonschema 4.26.0. FFmpeg is only needed to repeat film capture.

```sh
git clone --branch v0.2.0 --single-branch https://github.com/Apotheosys1982/barros-motionforge.git recovered
cd recovered
git rev-parse HEAD
python3 -B tools/integrity.py
npm run setup
npm run build
npm test
npm run site
```

The independent root uses the historical relative paths. The WorldForge directory only holds the dependency manifest and lock. No Spatial checkout, symlinks or downloaded character assets are needed. The build checks the rebuilt files against the inherited receipt. A mismatch must be investigated before trusting any new build. Use npm run live separately to test the public origin.

The public package in dist includes a manifest, app icons, social preview, crawler files and headers. The application CSS and body are copied verbatim. Never deploy the repository root. For rollback restore the tag into another directory and compare hashes before switching a deployment. Keep the original Spatial history intact.
