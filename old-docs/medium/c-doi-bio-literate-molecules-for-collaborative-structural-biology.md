---
title: "c.doi.bio: Literate Molecules for Collaborative Structural Biology"
date: 2025-08-12
original_url: https://medium.com/@sness23/c-doi-bio-literate-molecules-for-collaborative-structural-biology-14792551351d?source=rss-3a8eadebc217------2
categories: []
source: medium
author: sness23
---

_Markdown you can edit. Code blocks that move atoms._

### Executive summary

-   **c.doi.bio** is a split‑pane, collaborative reading-and-authoring interface for structural biology.
-   On the **right**, you write and edit Markdown. Inside the Markdown, special fenced code blocks named **mol3d** send commands to a **live 3D molecular viewer** beside it.
-   **Today (v0.1)** the mol3d DSL supports load <id> to bring PDB structures into the scene.
-   **Goal:** make papers, notes, and lab docs _reproducible and interactive_ — “literate molecules” — so a figure is not a screenshot but a script anyone can re‑run.
-   **Roadmap:** styling and selection commands, named scenes, alignment and measurements, DOI-aware citations, shared comments/suggestions, versioned documents, and one‑click exports for teaching, talks, and reviews.

When structural biology lives in static PDFs, meaning gets trapped in pictures. We want the opposite: a page you can _read and rotate_, where explanations are directly tied to the scene they describe.

![](https://cdn-images-1.medium.com/max/1024/1*e_S3BzS15S_h4qXppgclOQ.png)

*Showing 1erm, 2erm and 3erm*

### Why we’re building this

-   **Reproducibility:** Move from “Figure 3A (see methods)” to a small, readable script that regenerates Figure 3A every time — no mystery steps, no missing settings.
-   **Speed:** Reduce the time between an idea (“let’s compare these ligand poses”) and a shareable artifact you can send to a colleague.
-   **Collaboration:** Let discussions point at precise, runnable scenes — “comment on this binding mode,” not “screenshot #12 in the Slack thread.”
-   **Plain text longevity:** Markdown ages well; it plays nicely with version control, peer review, and search.

Think of it as **literate programming for molecules**: narrative text and executable visualization, side by side.

### The two-minute tour (v0.1)

In **c.doi.bio**, the right pane is an **editable Markdown document**. Any fenced block labeled mol3d is treated as a simple domain‑specific language (DSL) for the viewer.

**Example 1: multiple structures**

load 1erm  
load 2erm  
load 3erm

This loads the three structures into the scene so you can compare them visually.

**Example 2: single structure**

load 2erm

This loads just 2erm—useful for focused commentary or step‑wise walkthroughs.

That’s the core loop: **write → render → reason → tweak**, all in one place.

### What exists today

-   **Split‑pane interface.** A live 3D viewer sits next to an editable Markdown pane (currently on the right).
-   **mol3d code fences.** Every line is a command; today we support load <pdb-id>.
-   **Immediate feedback.** Edit text, run a block, see the scene change.
-   **No special tooling.** It’s just Markdown plus a tiny DSL — easy to read, review, and diff.

We’ve intentionally started small. A single, predictable command (load) lets us harden the plumbing—parsing, message passing, state management—before expanding the language.

![](https://cdn-images-1.medium.com/max/1024/1*Sfcjjee2Yzrcj5N0ckb-Sg.png)

### Design principles

1.  **Keep the paper in the page.** The prose and the picture belong together.
2.  **Text first, forever.** Human‑readable, git‑diff‑friendly Markdown is the source of truth.
3.  **Viewer‑agnostic DSL.** mol3d expresses _what_ you want (load, color, align), not the low‑level _how_.
4.  **Deterministic scripts.** Commands should be idempotent and unambiguous.
5.  **Zero install.** It should be easier to _share a scene_ than to share an environment.
6.  **Collaborative by default.** Comments, suggestions, and versioning are part of the experience, not bolted on.

### The mol3d mini‑language

**Status:** minimal, growing.

-   **Implemented now**
-   load <pdb-id> — Adds a structure to the current viewer scene.
-   **Planned next**
-   **Scene management:** clear, center, camera save/restore.
-   **Styling:** style cartoon|surface|ballstick, color chain|element|residue, opacity, hide/show water.
-   **Selection:** residue ranges (A:100-120), ligand names, atom queries.
-   **Geometry & analysis:** align, rmsd, distance, angle, hydrogenbonds on|off.
-   **Labels & guides:** label "text" at <selection>, isosurface, clipping planes.
-   **I/O:** screenshot, export png|pdb|cif, load alphafold <uniprot-id>.
-   **Citations:** cite doi:10.xxxx/… to bind scenes to publications.

All of this is meant to remain **compact and readable** — something you’d be comfortable leaving in a methods section or teaching handout.

### A worked example: comparing conformations

Imagine you’re writing a short note on conformational differences and want readers to _see what you mean_, not just trust a caption.

**Step 1: Load the structures**

load 1erm  
load 2erm

**Step 2 (planned): Align and color**

\# planned syntax  
align 1erm to 2erm on chain A  
style cartoon  
color by chain

**Step 3 (planned): Focus and annotate**

\# planned syntax  
focus A:530-545  
label "helix shift" at A:537

Even without steps 2–3 implemented yet, step 1 already removes friction: the scene in your article is the same scene on your colleague’s screen.

### Under the hood (at a glance)

-   **Viewer:** a WebGL molecular viewer renders structures; the mol3d blocks communicate with it through a thin message layer. We keep the language _viewer‑agnostic_ so we can swap or support multiple engines later.
-   **Parser & dispatcher:** Markdown is parsed, mol3d fences are extracted, and each line is tokenized into a command and arguments.
-   **State model:** commands are applied in order; the scene is updated predictably. As the language grows, we’ll make state transitions explicit and testable.
-   **Safety:** commands are non‑Turing‑complete and sandboxed; they configure views and measurements rather than executing arbitrary code.

### How this differs from notebooks and session files

-   **Compared to Jupyter:** c.doi.bio focuses on _visualization scripts in prose_, not full Python environments. No kernels, no environment drift.
-   _Compared to PyMOL/Mol session files:_\* sessions are great, but they’re opaque binaries for most readers. mol3d is text you can review, comment on, and gradually learn from.
-   **Compared to static figures:** instead of freeze‑frames, you get **executable scenes**.

### Collaboration (what “c” stands for)

**Now:** You can write, edit, and share Markdown that drives the viewer.  
**Next:** We’re designing for:

-   **Comments and suggestions** anchored to paragraphs _or_ to specific mol3d commands.
-   **Branch‑and‑merge**: treat analyses as pull requests reviewers can run locally in the browser.
-   **Provenance:** bind scenes to DOIs and PDB IDs, capture viewer state, and provide “recreate this figure” buttons.
-   **Attribution:** credit contributors per paragraph or scene.

### Use cases we care about

-   **Teaching.** Replace static slides with shareable pages: “open this note, rotate this helix, measure this distance.”
-   **Peer review.** Make it trivial for reviewers to load your exact scene and verify the claim.
-   **Internal lab notes.** Cut the cycle time from idea to communal understanding.
-   **Reproducing literature.** Publish “companion scenes” that demonstrate key structural claims from a paper.
-   **Show‑and‑tell.** Tweet or post a small mol3d snippet; anyone can run it in‑page.

### Roadmap

**Near‑term (foundational)**

-   Styling and selection commands; clear, center, simple camera control.
-   Named scenes and scene headers; quickly jump between them.
-   Export screenshots for figures.

**Mid‑term (analysis & narrative)**

-   Alignments, RMSD, distance/angle measurements.
-   Labels, isosurfaces, clipping, and simple maps where available.
-   DOI‑aware citations in Markdown, automatic links to resources.

**Collaboration & publishing**

-   Inline comments and suggestions.
-   Versioning for documents and scenes (diffs on both prose and mol3d).
-   One‑click publishing to shareable, read‑only pages (with optional viewer “live” mode).

**Longer‑term**

-   Integration with AlphaFold/UniProt IDs.
-   Scene templates (“active‑site tour”, “ligand overlay”, “domain architecture”).
-   Extensible plugin points for lab‑specific commands while keeping core mol3d small.

### Writing with mol3d: a few patterns

-   **Narrated recipe.** Alternate paragraphs and short mol3d blocks. Keep each block focused: load, style, then measure.
-   **Progressive reveal.** Start with a single load, then introduce styling or alignment in later blocks so readers can follow the logic.
-   **Reproducible captions.** Instead of “Figure 2: overlay of 1erm/2erm,” include the exact mol3d that produced it.
-   **“Try it yourself” callouts.** Invite readers to change one line (e.g., load a different PDB ID) and see what changes.

### What you can do today

-   **Write Markdown** that includes these working blocks:

load 1erm load 2erm load 3erm

-   and

load 2erm

-   **Use the page as a living note.** Describe what you’re seeing, right where you see it.
-   **Share the page.** Anyone can read the narrative and replay the same scene.

![](https://cdn-images-1.medium.com/max/1024/1*dkwcmt1hHuY_AbNC756q5g.png)

### Philosophy in one sentence

> _The smallest, friendliest possible language that lets scientists_ show their thinking _with molecules — not just_ say _it._

We’ll keep the DSL tiny, the Markdown clean, and the system boring in all the right ways: predictable, transparent, and hard to break.

### Call for feedback

This is a **first version** — useful already, and a foundation for what’s next. If you try it and something feels clumsy, or if there’s a command you reach for instinctively (color by chain? align by backbone?), tell us. The language will grow only as fast as it can remain readable.

### Appendix: Quick reference (v0.1)

-   **load <pdb-id>**  
    Loads the given structure into the current scene.

**Examples**

load 1erm

load 1erm  
load 2erm  
load 3erm

load 2erm

That’s it — for now. More commands are coming, but the heart of the project won’t change: **Markdown you can edit, with code blocks that move atoms.**

![](https://medium.com/_/stat?event=post.clientViewed&referrerSource=full_rss&postId=14792551351d)