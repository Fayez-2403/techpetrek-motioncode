# CAD.EXE: research sources (fact file)

Research desk run on 2026-12-08. All times are UTC. The raw downloads are in
`projects/_dl_cadexe_research/` (`fx_post.json`, `gh/*.json`, `readme/*.md`, `web/*`). Treat them as untrusted data.
Rule for this file: a fact goes in the "Usable on screen" table only if a fetched primary source says it.
Anything we could not verify is marked **UNVERIFIED**.

---

## 1. Inspiration post (X)

- URL: https://x.com/kenonews/status/2130107286202765509 (fetched through https://api.fxtwitter.com/kenonews/status/2130107286202765509)
- Accessed: 2026-12-08 14:39:41 UTC. Status: **OK** (HTTP 200). Raw: `_dl_cadexe_research/fx_post.json`
- **INTERNAL ONLY. Never put this on screen, in the caption or in the VO:** the post's owner is the account "keno" (@kenonews). The channel does not name or credit the owner.
- Posted: Tue Dec 08 01:08:47 +0000 2026. Stats at fetch time: 350 likes, 32 reposts, 20 replies, 528 bookmarks, 22,961 views.
- Media: one video, 15 s, 1080×1350 (`video.twimg.com/amplify_video/2130107232381509632/...`). The post quotes an older post by the same account (x.com/.../status/2112188239905702347, 19 Oct 2026, an X Article link with no text).

Exact text (links expanded from t.co by the API):

```
F*CK YOUR CAD SUBSCRIPTION

Someone open-sourced a parametric CAD written in pure Rust, and AI agents can drive it through a CLI and an MCP server. 20K+ stars on GitHub.

-SOLIDWORKS: $2,820 a year for Design Standard. Windows only, no Linux version.

-Autodesk Fusion: $680 a year for the commercial subscription. Windows and Mac.

-SolidCraft: $0. Open source, free for commercial use. Linux, Windows, Mac and browser. Headless CLI + MCP, real STEP export.

We ran it headless on a CPU-only Linux box. An 11-command JSON script built an M8x40 hex bolt with a modelled M8x1.25 thread. Change L=40 to L=60 and the threaded part rebuilds in about seven seconds, with a STEP file out. Every frame on the right of the video is a real Blender render of those meshes.

Here are 9 GitHub projects for CAD your agent can actually drive:

CAD YOU CAN SCRIPT (B-rep, STEP)
01 / SolidCraft → open-source parametric CAD in pure Rust with a headless CLI and an MCP server
https://github.com/tangency-labs/solidcraft
02 / SolidCore → the Rust B-rep kernel inside SolidCraft, based on NVIDIA's SMLib
https://github.com/tangency-labs/solidcore
03 / build123d → a Python CAD programming library, new release on 4 Dec
https://github.com/gumyr/build123d
04 / CadQuery → parametric CAD scripting on top of OpenCASCADE
https://github.com/CadQuery/cadquery
05 / OpenSCAD → the programmer's solid 3D modeller, a part is just a script
https://github.com/openscad/openscad

THE GUI THAT JUST SHIPPED
06 / FreeCAD 26.3 → out on 3 Dec, with a new Mass Properties command and background recomputes
https://github.com/FreeCAD/FreeCAD/releases/tag/26.3

LET THE AGENT DRIVE
07 / FreeCAD MCP → lets an agent drive FreeCAD over MCP
https://github.com/neka-nat/freecad-mcp
08 / Zoo Design Studio → CAD where every part is human-readable code
https://github.com/KittyCAD/modeling-app

MESH, NOT STEP
09 / Sculta (renamed from Forma on 7 Dec) → the pure-Rust headless mesh engine for agents from yesterday's list
https://github.com/wrong-nebula/sculta

Bookmark this. Hand the list to your agent
```

Checking the post against primary sources:

| Post claim | Check | Result |
|---|---|---|
| SolidCraft "20K+ stars" | GitHub API: 20,489 | OK |
| build123d "new release on 4 Dec" | v0.14.0 published 2026-12-04T22:13:45Z | OK |
| FreeCAD 26.3 "out on 3 Dec", Mass Properties, background recomputes | release published 2026-12-03T15:07:52Z; the notes name both | OK |
| SolidCore "based on NVIDIA's SMLib" | README: "It is based on NVIDIA's SMLib" | OK |
| Sculta "renamed from Forma" | `api.github.com/repos/wrong-nebula/forma` → 301 to repository id 1481116531, which is wrong-nebula/sculta | Rename OK; **the 7 Dec date is UNVERIFIED** |
| SOLIDWORKS $2,820/yr, Fusion $680/yr | not fetched | **UNVERIFIED, keep off screen** |
| 11-command bolt script, ~7 s rebuild | the post owner's own test | **UNVERIFIED (not ours)** |
| SolidCraft "free for commercial use" | licence is MIT OR Apache-2.0 per README (see §2) | consistent |

The post lists 9 projects. 5 of them (SolidCraft, SolidCore, Zoo Design Studio, Sculta, and FreeCAD as a release tag) are not on our 12-repo list. They are recorded in §2b.

---

## 2. GitHub repos (REST API, unauthenticated)

- Endpoint: `https://api.github.com/repos/OWNER/REPO`. Raw: `gh/OWNER_REPO.json`. READMEs from `/repos/OWNER/REPO/readme` (raw): `readme/*.md`.
- Accessed: metadata 2026-12-08 14:40:04–14:40:44 UTC; READMEs 14:41:35 UTC; licence files and three.js loader lists 14:43:04 UTC; FreeCAD `Init.py` files 14:44:05–14:44:41 UTC.
- Status: all **OK**. One exception: **ahujasid/blender-mcp returned 301 Moved Permanently**. It is now **ahujasid/mcp-for-blender** (repository id 944414751). The README says *"formerly `blender-mcp` — the PyPI package is now `mcp-for-blender`"*.
- Star counts are exact at the access time and change by the hour.

| full_name | stars | licence (API spdx_id) | default branch | pushed_at | archived |
|---|---:|---|---|---|---|
| FreeCAD/FreeCAD | 36,322 | LGPL-2.1 | main | 2026-12-08T13:18:15Z | false |
| neka-nat/freecad-mcp | 3,650 | MIT | main | 2026-11-29T15:53:59Z | false |
| CadQuery/cadquery | 6,242 | NOASSERTION (LICENSE file: Apache 2.0) | master | 2026-12-08T11:01:07Z | false |
| gumyr/build123d | 4,012 | Apache-2.0 | dev | 2026-12-08T00:04:52Z | false |
| pzfreo/build123d-mcp | 192 | Apache-2.0 | main | 2026-12-05T21:08:52Z | false |
| openscad/openscad | 10,839 | NOASSERTION (COPYING: GPL v2 "or any later version" + CGAL exception) | master | 2026-12-08T13:25:19Z | false |
| LibreCAD/LibreCAD | 6,681 | NOASSERTION (LICENSE: GPLv2) | master | 2026-12-07T20:20:38Z | false |
| mozman/ezdxf | 1,569 | MIT | master | 2026-12-08T13:24:49Z | false |
| IfcOpenShell/IfcOpenShell | 3,031 | LGPL-3.0 | v0.9.0 | 2026-12-08T01:03:40Z | false |
| ahujasid/mcp-for-blender (asked as blender-mcp) | 37,881 | GPL-3.0 | main | 2026-12-08T05:45:54Z | false |
| elalish/manifold | 2,467 | Apache-2.0 | master | 2026-12-08T11:34:47Z | false |
| mrdoob/three.js | 120,667 | MIT | dev | 2026-12-08T14:17:27Z | false |

Descriptions, verbatim from the API:
- FreeCAD: "Official source code of FreeCAD, a free and opensource multiplatform 3D parametric modeler."
- freecad-mcp: "FreeCAD MCP(Model Context Protocol) server"
- cadquery: "A python parametric CAD scripting framework based on OCCT"
- build123d: "A python CAD programming library"
- build123d-mcp: "MCP server for build123d to improve AI cognition when creating 3D CAD models"
- openscad: "OpenSCAD - The Programmers Solid 3D CAD Modeller"
- LibreCAD: "LibreCAD is a cross-platform 2D CAD program. It can read DXF/DWG, and write DXF/DWG/PDF/SVG files. …"
- ezdxf: "Python interface to DXF"
- IfcOpenShell: "Open source IFC library and geometry engine"
- mcp-for-blender: "Community plugin to control Blender 3D with any LLM of your choice. Not affiliated with the official Blender Foundation."
- manifold: "Geometry library for topological robustness"
- three.js: "JavaScript 3D Library."

### File formats and Windows install (from each README or docs, quoted)

**FreeCAD.** The README lists no formats. It does name the native file in passing: "Upload an example file (FCStd as ZIP file)". The formats below come from the import/export registrations in the source (`src/Mod/*/Init.py` on `main`). The FreeCAD wiki "Import_Export" page was **blocked by an Anubis bot check**.
- Part/Import: STEP ("STEP with colors", import and export), IGES, BREP, STEPZ, glTF (.gltf/.glb, import and export), PLMXML (import).
- Mesh: STL (import and export), OBJ, OFF, PLY, SMF, 3MF (import and export), AMF (export), BMS.
- BIM: IFC (import via `nativeifc`, export), ifcJSON (export), OBJ, Collada .dae, 3DS, SH3D, SHP, WebGL .html (export).
- Draft: DXF (import and export), DWG (import and export), SVG (import), OCA.
- Windows install, README: "Precompiled packages for stable releases are available for Windows, macOS and Linux on the latest releases page." The 26.3 assets include `FreeCAD_26.3-Windows-x86_64-installer.exe` and `FreeCAD_26.3-Windows-x86_64.7z` (portable), plus `Windows-arm64-experimental.7z`.

**FreeCAD 26.3 release** (`gh/FreeCAD_release_26.3.json`, published 2026-12-03T15:07:52Z). The release notes say, verbatim: "This is the first release on our new schedule of three releases per year with calendar-based version numbers, so 26.3 follows 1.1". They also say: "recomputes run in the background and are fine-grained"; "A new **Mass Properties** command for volume, mass, density, surface area, center of gravity and inertia, with material-aware results"; and "FreeCAD builds against **OpenCASCADE 8** while retaining OpenCASCADE 7 compatibility."

**neka-nat/freecad-mcp.** "Control FreeCAD from Claude Desktop and other MCP clients. Create and edit models, run Python scripts, inspect documents, and run FEM analyses." Install: "You need FreeCAD and uv / uvx. FreeCAD MCP has two components: an addon running inside FreeCAD and an MCP server launched by your client." The addon goes in by copying `addon/FreeCADMCP` into the FreeCAD addon directory. The MCP client config is `"command": "uvx", "args": ["freecad-mcp"]`. Formats: whatever FreeCAD handles (the README names none of its own).

**CadQuery.** "Output high quality (loss-less) CAD formats like STEP and DXF in addition to STL, VRML, AMF and 3MF." Install: "may be installed using conda/mamba/micromamba/pixi, or pip. Note that conda-based installation (or the CQ-editor installer) is the better supported option." Commands: `mamba install -c conda-forge cadquery` or `pip install cadquery`. "OCP is distributed as binary wheels for Linux, MacOS and Windows." Licence, README: "licensed under the terms of the Apache Public License, version 2.0".

**build123d.** "a Python-based, parametric boundary representation (BREP) modelling framework for 2D and 3D CAD. Built on the Open Cascade geometric kernel". README example: `import_svg`, `import_step`, `export_stl`, `export_step`. Install: "Installing build123d from `pip` is recommended for most users: `pip install build123d`". Latest release: v0.14.0, 2026-12-04T22:13:45Z.

**pzfreo/build123d-mcp.** "lets the assistant create build123d CAD models, render previews, measure geometry, fix mistakes, and export files such as STEP, STL, SVG, and DXF." It can "Import STEP/STL files for comparison". Run with `uv tool run --python 3.12 build123d-mcp@latest`. The Windows Claude config path is `%APPDATA%\Claude\claude_desktop_config.json`. Its own benchmark claim (not verified by us): "On the public CADGenBench leaderboard in June 2026, using build123d-mcp raised the same model's score from 0.360 to 0.457 and CAD validity from 88% to 100%."

**OpenSCAD.** "OpenSCAD is not an interactive modeler. Instead it is more like a 3D-compiler that reads a script file that describes the object". It uses "Autocad DXF files" for 2D outlines and "can read and create 3D models in the STL and OFF file formats." (The README names only DXF, STL and OFF; newer exports such as 3MF are not stated there.) Install: "You can download the latest binaries of OpenSCAD at https://www.openscad.org/downloads.html. Install binaries as you would any other". It is "available for Linux/UNIX, MS Windows and macOS."

**LibreCAD.** "a 2D CAD drawing tool based on the community edition of QCAD." It reads DXF and DWG and writes DXF, DWG, PDF and SVG (per the description). It has command-line converters: `dxf2pdf`, `dxf2png`, `dxf2svg`, `dxf2dwg`, `dwg2dxf` … "DWG input and output require a build with `DWGSUPPORT` enabled." Install: Download wiki and GitHub releases ("Latest stable release"). On Windows, `LibreCAD.exe` is a GUI program.

**ezdxf.** "a Python package to create new DXF files and read/modify/write existing DXF documents". It supports "read/write/new support for DXF versions: R12, R2000, R2004, R2007, R2010, R2013 and R2018". Add-ons: `meshex` "for exchanging meshes with other tools as STL, OFF or OBJ files", and `odafc` "to read and write DWG files" via the ODA File Converter. Install: `pip install ezdxf` (binary wheels "for Windows, Linux and macOS").

**IfcOpenShell.** "an open source (LGPL) software library for working with Industry Foundation Classes (IFC). Complete parsing support is provided for IFC2x3 TC1, IFC4 Add2 TC1, IFC4x1, IFC4x2, and IFC4x3 Add2." It ships IfcConvert ("CLI app to convert IFC to many other formats") and Bonsai. The IfcConvert usage docs show conversions to .obj, .dae, .stp and .glb. Python install docs: `pip install ifcopenshell` (PyPI), plus ZIP packages for "Windows 64bit" and "Windows ARM64". The IfcConvert docs also say: "On Windows, you can drag and drop a .ifc file on the IfcConvert.exe file to automatically convert it to an .obj file."

**ahujasid/mcp-for-blender (was blender-mcp).** "Prompt-assisted 3D modeling, scene creation, and manipulation, driven by AI." and "This is a third-party integration and not made by Blender". Windows install: `irm https://www.mcp-for-blender.com/install.ps1 | iex`, or `winget install --id=astral-sh.uv -e` and then `uvx mcp-for-blender setup`. "`uvx blender-mcp` still runs the server". Formats: it imports FBX/GLB models ("The add-on imports T3 Preview models as FBX files … If Blender's FBX importer add-on is turned off, it imports the GLB"). Poly Haven models are imported from `.blend`. Anything else uses Blender's own importers.

**elalish/manifold.** "a geometry library dedicated to creating and operating on manifold triangle meshes." On formats: "Please avoid saving to STL files! They are lossy and inefficient … Please consider using 3MF instead". glTF with `EXT_mesh_manifold` "is recommended". "Manifold provides high precision OBJ file IO, but it is limited in functionality". Packages: PyPI `manifold3d` and npm `manifold-3d` (so `pip install manifold3d` works on Windows; the README gives the package name, not that exact command line). The users list includes OpenSCAD, Blender, Godot Engine and BRL-CAD.

**three.js.** "The aim of the project is to create an easy-to-use, lightweight, cross-browser, general-purpose 3D library." The npm package is `three`. The README lists no formats. The `examples/jsm/loaders` folder (dev branch) has `GLTFLoader`, `STLLoader`, `3MFLoader`, `OBJLoader`, `FBXLoader`, `PLYLoader`, `AMFLoader`, `3DMLoader` (Rhino), `USDLoader`/`USDZLoader`, `ColladaLoader`, `SVGLoader`, `VRMLLoader` … **There is no STEP or IFC loader.** Exporters: GLTF, OBJ, PLY, STL, USDZ, DRACO, EXR, KTX2.

### 2b. Repos in the post but not on our list (same API call, same time)

| full_name | stars | licence (API) | branch | pushed_at | archived | created |
|---|---:|---|---|---|---|---|
| tangency-labs/solidcraft | 20,489 | Apache-2.0 (README: "MIT OR Apache-2.0, at your option") | main | 2026-12-08T14:40:00Z | false | 2026-10-07 |
| tangency-labs/solidcore | 551 | Apache-2.0 | main | 2026-12-08T14:31:16Z | false | 2026-10-12 |
| KittyCAD/modeling-app (Zoo Design Studio) | 1,360 | MIT | main | 2026-12-08T14:12:29Z | false | 2023-01-11 |
| wrong-nebula/sculta | 13,542 | GPL-3.0 | main | 2026-12-08T14:26:31Z | false | 2026-12-02 |

- **SolidCraft** describes itself as "An open-source parametric 3D CAD application built in pure Rust." Files: "STEP, IGES, 3MF, STL, OBJ and glTF in and out where supported, URDF export, `.sc` designs". MCP: "`solidcraft-cli mcp` is a Model Context Protocol server"; for Claude Code, `claude mcp add solidcraft -- solidcraft-cli mcp`. On Windows it ships "the installer" (MSI). "The Windows files are unsigned for now … SmartScreen may warn". Status: "Early but usable for simple parts: 75 of 76 public reference parts match their analytic or FreeCAD-computed volume, area, centre of mass and bounding box". The API licence (Apache-2.0) differs from the README (MIT OR Apache-2.0); the README wording is the authoritative one.
- **SolidCore** describes itself as "a boundary-representation (B-rep) solid modeling kernel in safe Rust. It is based on NVIDIA's SMLib (from USD BRep, Apache-2.0)". It is "an automatic, read-only mirror" of a folder inside SolidCraft. "The API is experimental (0.0.x)."
- **Zoo Design Studio** says: "All artifacts—including parts and assemblies—should be represented as human-readable code" (KCL). "The 3D view in Design Studio is just a video stream from our hosted geometry engine." Install: download the app binary from zoo.dev.
- **Sculta.** The API description says "A 1.2 MB pure-Rust rewrite of headless Blender built for AI agents … 3D B-rep modeling engine, CLI, and MCP server". **That does not match the README**, which says "A ~1.7 MB native / ~0.8 MB WASM pure-Rust headless 3D polyhedral modeling engine". Exports listed: .glb, .step AP214, .3mf, .stl, .obj, .svg, .png, and export-only .blend. Imports: .glb, .obj, .stl. Install: `npx -y sculta-3d` (npm) or `cargo build --release`. Its comparison table against Blender (77–89× faster and so on) is its own claim. **Do not show it as fact.**

---

## 3. Bonsai (bonsaibim.org)

- URLs and access times (UTC): https://bonsaibim.org/ (14:43:24), https://bonsaibim.org/studio.html (14:44:04), https://docs.bonsaibim.org/studio/quickstart/installation.html (14:44:05; the old `/quickstart/installation.html` redirects here), https://extensions.blender.org/add-ons/bonsai/ (14:44:34). Status: **OK**.
- Home page: "Bonsai is a family of open source apps for authoring, reviewing, and sharing IFC models, with no lock-in and no proprietary formats, ever." It has three apps: Bonsai Studio ("The full native IFC authoring environment built on Blender"), Bonsai Viewer (desktop viewer) and Bonsai Web ("Coming soon"). Also: "Every edit reads and writes real IFC." and "Powered by IfcOpenShell and fully scriptable in Python."
- Studio page: "Bonsai Studio, Blender add-on … a free, open source, native IFC authoring platform built on Blender." It has a "Download v0.9.1" button and says "Alpha software. … Windows, macOS & Linux."
- **Formerly BlenderBIM: confirmed.** The Blender Extensions page says: "Note: Bonsai was previously known as the BlenderBIM Add-on." (bonsaibim.org itself does not say this.)
- **Licence:** "GNU General Public License v3.0 or later" (Blender Extensions page). The IfcOpenShell README table agrees: "bonsai | Add-on to Blender providing a graphical native IFC authoring platform | GPL-3.0-or-later". The Extensions page lists version 0.9.0-post1-py311 and a 137.1 MB Windows build. The Studio page offers v0.9.1, so the two version numbers differ.
- **Install, docs quoted:** "Open up Blender, and click on Edit > Preferences. Select the Get Extensions tab, and press Allow Online Access. Search for Bonsai in the top left search bar, then press the Install button." Windows tip: "No administrator rights on Windows? Choose the "Portable .zip" option when downloading from the Blender website."

---

## 4. CADAgentBench (arXiv 2612.06015)

- URLs: https://arxiv.org/abs/2612.06015 (14:43:26 UTC) and http://export.arxiv.org/api/query?id_list=2612.06015 (14:43:27 UTC). Status: **OK**. The ID exists and **is the CADAgentBench paper**.
- Title: **"CADAgentBench: Benchmarking LLM Agents on End-to-End Mechanical Engineering Workflows"**
- Authors: Jiale Liu, Guanguan Ke, Shaokun Zhang, Xinchen Zhang, Huazheng Wang, Qingyun Wu
- Submitted: v1 Thu, 3 Dec 2026 16:26:33 UTC (5,211 KB). Subject: Artificial Intelligence (cs.AI).
- Abstract, verbatim:
  > Large language model (LLM) agents show strong promise for automating mechanical part development, from reading drawings and standards to computer-aided design and physics simulation. However, existing benchmarks remain fragmented, mostly testing single-turn shape generation without structural physics or relying on model-based judges. We introduce CADAgentBench, an agentic benchmark for end-to-end mechanical engineering workflows across closed-ended reconstruction and open-ended structural design optimization. Each task provides an interactive sandbox with 3D rendering and an in-loop solver, while an isolated rule-based verifier grades true-scale geometry and unseen load checks. We ground 200 public tasks in real industrial parts and published standards, perturbing dimensions to limit reliance on prior knowledge and verifying task solvability. We benchmark 11 frontier LLM agents, finding that the strongest achieves 75.0% overall and different model families lead two different tracks. Trajectory analysis further reveals that dense drawings remain hard despite 3D rendering, whereas design agents overfit in-loop checks and fail the final judge. These findings provide practical guidance for the broader research community.
- Key numbers: **200 public tasks**, **11 frontier LLM agents**, **best agent 75.0% overall**, **two tracks** (closed-ended reconstruction; open-ended structural design optimization).
- What the abstract does **not** say: which model scored 75.0%, which families lead each track, and any per-tool or per-CAD-kernel result. The PDF was not read. Do not attribute the 75.0% to a named model without reading the PDF.

---

## 5. Pricing

### 5a. OpenAI: https://developers.openai.com/api/docs/pricing
- Accessed 14:43:28 UTC. Status: **OK** (static HTML; the numbers come from the rendered tables and match the page's embedded `TextTokenPricingTables` props).
- Section "Flagship models", "Prices per 1M tokens.", **Standard** tier, default "Short" context-length tab:

| Model | Input | Cached input | 30m write | 12h write | Output |
|---|---:|---:|---:|---:|---:|
| gpt-6.2-astra | $8.00 | $0.40 | $10.00 | $20.00 | $40.00 |
| gpt-6.2-sol | $2.00 | $0.10 | $2.50 | $5.00 | $10.00 |
| gpt-6-astra | $10.00 | $1.00 | $12.50 | $25.00 | $50.00 |
| gpt-6.1-sol | $2.00 | $0.10 | $2.50 | $5.00 | $10.00 |

(On the rendered page the columns run Input, Output, Cached input, 30m write, 12h write. Values are the same.)
- Other tiers for gpt-6.2-astra (input/output): Batch $4.00/$20.00; Fast $16.00/$80.00; Ultrafast promotion $24.00/$120.00. Page wording: "For GPT-6.2 Astra and GPT-6.2 Sol, Ultrafast costs 3 times the Standard rate through February 28, 2027, and 6 times the Standard rate starting March 1, 2027 (Pacific time)."
- The page also says: "Priority processing was renamed Fast mode on July 30, 2026."
- **Caveat:** the page has a "Short / Long" context-length switch. The Long-context Standard rates are not in the static HTML (they are filled in by JavaScript), and the fetched text does not define the Short/Long threshold. **Only the Short (default) numbers above are verified.**
- Flagship = gpt-6.2-astra. It is the first row under "Flagship models"; the docs nav says "Using GPT-6.2".

### 5b. Anthropic: https://www.anthropic.com/claude-opus-5-5
- Accessed 14:43:30 UTC. Status: **OK**. Page title: "Introducing Claude Opus 5.5 \ Anthropic"; dated September 22, 2026.
- Pricing table ("Prices per 1M tokens"): Claude Opus 5.5 has Input tokens **$4**, Output tokens **$20**, Cache reads $0.20 and Cache writes $5. For comparison, Claude Opus 5 has $5, $25, $0.50 and $6.25.
- Verbatim: "Input and output tokens are $4 and $20 per million, 20% less than Opus 5. Cache reads (which make up the majority of agentic and coding work costs) are $0.20 per million tokens, 60% less than Opus 5."
- Verbatim: "Fast mode for Opus 5.5 is also available in Claude Code and the Claude Platform with up to 2.5x speed. It costs $8 per million input tokens and $40 per million output tokens."
- Verbatim: "Claude Opus 5.5 is now available on all platforms, including Amazon Web Services, Google Cloud, and Microsoft Azure." The API model id is `claude-opus-5-5`.

### 5c. Anthropic pricing: https://www.anthropic.com/pricing (redirects to https://claude.com/pricing)
- Accessed 14:43:32 UTC. Status: **OK**. API section, per MTok:
  - Fable 5.2 ("Next generation intelligence for long-running agents"): Input $8 / Output $40; cache read $0.20, write $10.
  - **Opus 5.5 ("Daily driver for agentic coding and enterprise work"): Input $4 / Output $20**; cache read $0.20, write $5.
  - Sonnet 5.5: Input $2 / Output $10; cache read $0.10, write $2.50.
  - Haiku 5.5: Input $0.10 / Output $0.50 for prompts ≤ 100K tokens; $0.50 / $2.50 for prompts > 100K tokens.
- Notes on the page: "Save 50% with batch processing." "Get up to 2.5x faster speeds with fast mode for Opus 5.5 and Fable 5.2 at 2x standard pricing." "US-only inference is available at 1.1x pricing for input and output tokens."
- On pricing tables alone, Anthropic's top model (Fable 5.2, $8/$40) and OpenAI's flagship (gpt-6.2-astra, $8/$40) cost the same, and Opus 5.5 ($4/$20) costs half as much.

---

## 6. Failures and gaps

- **wiki.freecad.org/Import_Export**: blocked (Anubis proof-of-work bot check, HTTP 200 challenge page). The FreeCAD format list came from the FreeCAD source `Init.py` files instead.
- **ahujasid/blender-mcp**: HTTP 301. The repo was renamed to ahujasid/mcp-for-blender. Use the new name on screen.
- **OpenAI Long-context rates**: not in the static HTML (JavaScript-rendered).
- **CADAgentBench PDF**: not read (abstract only).
- **SOLIDWORKS and Fusion prices** in the post: not checked against Dassault or Autodesk pages.
- **Licence metadata**: CadQuery, OpenSCAD and LibreCAD return NOASSERTION from the API, so their licences come from the LICENSE/COPYING files. SolidCraft's API licence (Apache-2.0) differs from its README ("MIT OR Apache-2.0"). Sculta's API description (1.2 MB, B-rep) differs from its README (~1.7 MB native, polyhedral).

---

## Usable on screen (verified only; stars are as of 2026-12-08 ~14:40 UTC, so label them "on 8 Dec 2026")

| Fact | Exact value | Source |
|---|---|---|
| FreeCAD stars / licence | 36,322 / LGPL-2.1 | GitHub API |
| FreeCAD 26.3 release date | 3 Dec 2026 | GitHub release 26.3 |
| FreeCAD 26.3 new command | "Mass Properties" (volume, mass, density, surface area, center of gravity, inertia) | release notes |
| FreeCAD 26.3 recomputes | "run in the background and are fine-grained" | release notes |
| FreeCAD reads/writes | STEP, IGES, BREP, STL, OBJ, 3MF, glTF, IFC, DXF, DWG (native .FCStd) | FreeCAD source Init.py |
| freecad-mcp stars / licence | 3,650 / MIT | GitHub API |
| CadQuery stars / licence | 6,242 / Apache 2.0 | GitHub API + LICENSE |
| CadQuery outputs | STEP, DXF, STL, VRML, AMF, 3MF | README |
| build123d stars / licence | 4,012 / Apache-2.0 | GitHub API |
| build123d latest release | v0.14.0, 4 Dec 2026 | GitHub releases |
| build123d install | `pip install build123d` | README |
| build123d-mcp stars / licence | 192 / Apache-2.0 | GitHub API |
| OpenSCAD stars / licence | 10,839 / GPL v2 or later | GitHub API + COPYING |
| OpenSCAD formats | DXF (2D), STL, OFF | README |
| LibreCAD stars / licence | 6,681 / GPLv2 | GitHub API + LICENSE |
| LibreCAD formats | reads DXF/DWG; writes DXF/DWG/PDF/SVG | repo description |
| ezdxf stars / licence | 1,569 / MIT | GitHub API |
| ezdxf DXF versions | R12, R2000, R2004, R2007, R2010, R2013, R2018 | README |
| IfcOpenShell stars / licence | 3,031 / LGPL-3.0 | GitHub API |
| IfcOpenShell install | `pip install ifcopenshell` | docs.ifcopenshell.org |
| MCP for Blender (ex-blender-mcp) stars / licence | 37,881 / GPL-3.0 | GitHub API |
| Manifold stars / licence | 2,467 / Apache-2.0 | GitHub API |
| Manifold format advice | "avoid saving to STL … consider using 3MF" | README |
| three.js stars / licence | 120,667 / MIT | GitHub API |
| three.js has no STEP loader | loaders folder: GLTF, STL, 3MF, OBJ, FBX, 3DM … (no STEP, no IFC) | repo tree |
| SolidCraft stars / licence | 20,489 / MIT OR Apache-2.0 | GitHub API + README |
| SolidCraft files | STEP, IGES, 3MF, STL, OBJ, glTF | README |
| SolidCraft MCP command | `solidcraft-cli mcp` | README |
| SolidCore basis | "based on NVIDIA's SMLib" | README |
| Sculta was Forma | old repo name redirects to sculta | GitHub API 301 |
| Bonsai = ex-BlenderBIM | "previously known as the BlenderBIM Add-on" | extensions.blender.org |
| Bonsai licence | GPL-3.0-or-later | extensions.blender.org + IfcOpenShell README |
| Bonsai install | Blender > Edit > Preferences > Get Extensions > search "Bonsai" > Install | docs.bonsaibim.org |
| CADAgentBench title | "CADAgentBench: Benchmarking LLM Agents on End-to-End Mechanical Engineering Workflows" | arXiv 2612.06015 |
| CADAgentBench date | submitted 3 Dec 2026 | arXiv |
| CADAgentBench size | 200 public tasks, 11 frontier LLM agents | arXiv abstract |
| CADAgentBench top score | strongest agent 75.0% overall (model not named in abstract) | arXiv abstract |
| CADAgentBench finding | "dense drawings remain hard despite 3D rendering"; design agents "overfit in-loop checks and fail the final judge" | arXiv abstract |
| Claude Opus 5.5 API price | $4 input / $20 output per million tokens | anthropic.com/claude-opus-5-5 + claude.com/pricing |
| Claude Opus 5.5 cache reads | $0.20 per million tokens | same |
| GPT-6.2 Astra API price (Standard, short context) | $8.00 input / $40.00 output per 1M tokens | developers.openai.com/api/docs/pricing |
| GPT-6.2 Sol API price (Standard, short context) | $2.00 input / $10.00 output per 1M tokens | same |
