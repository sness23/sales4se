---
title: "How I Vibe‑Coded a Molecular Metaverse in an Hour — And Why You’ll Want to Drop In"
date: 2025-07-22
original_url: https://medium.com/@sness23/how-i-vibe-coded-a-molecular-metaverse-in-an-hour-and-why-youll-want-to-drop-in-9982341f5004?source=rss-3a8eadebc217------2
categories: []
source: medium
author: sness23
---

### How I Vibe‑Coded a Molecular Metaverse in an Hour — And Why You’ll Want to Drop In

Some weekends you binge‑watch, some weekends you launch a **whole new way for humans and AIs to _co‑create_ molecular science**. Last Saturday, the moment OpenAI’s new browser‑native agents dropped, I pointed one at my trusty molecular‑viewer prototype — and sparks flew. Sixty minutes (and one joyous debugging jam) later [**ci.doi.bio**](https://ci.doi.bio/) was live.

### Wait, what is ci.doi.bio?

Picture a split‑screen workspace:

Left Pane Right Pane **Chat + Command Line**Hang out with colleagues _or_ address the resident AI agent. Slip into “ChimeraX mode” at any time — just type commands like:load 1erm **Shared 3‑D Molecular Viewer**Whatever the chat (human _or_ AI) loads appears instantly here. Rotate, zoom, annotate—everyone sees the same scene in real time.

It feels like pair‑programming, but for structural biology. The agent can literally read a PDB ID in your message, fetch the structure, and swivel it in front of you while you sip coffee.

![](https://cdn-images-1.medium.com/max/1024/1*qkNIVeokJyOLHOHIeuQ85A.png)

*Loading the structure 7zzz into the ci.doi.bio viewer*

### The secret sauce: vibe‑coding with AI

I didn’t “write” [**ci.doi.bio**](https://ci.doi.bio) so much as **vibe‑code** it. I opened my old single‑page app (still alive at [**ai.doi.bio**](https://ai.doi.bio)) , told the cloud coder:

> _“Please convert this to a whole new app, a discord chat like app where users can type on the left and talk to each other, but commands like ‘load 1erm’ load the PDB structure in. Remove all the AI components from it”_

…and we jammed. The agent proposed snippets, I tweaked, we pushed. _Deployment took longer than development._

### Why you’ll care (even if you’re not a crystallographer)

-   **Friction‑free collaboration** — Scientists, students, and curious onlookers can join a room, type plain English, and let the AI do the heavy lifting.
-   **Human ✕ AI symbiosis** — Watch GPT steer the browser: “Color chains by hydrophobicity” → done. “Fit ligand” — boom.
-   **Open by design** — The codebase and data pipelines point to public DOIs. Every session inches us closer to _truly open_ molecular science.

### Coming soon (help us shape it!)

1.  **Upload & workspace persistence** — Drag‑and‑drop your own models; list them with an ls command.
2.  **One‑click docking & MD minis** — Kick off a quick AutoDock‑GPU or OpenMM run and visualize results live.
3.  **Solvation & density maps** — Because water _is_ life.
4.  **Plugin playground** — Have a method? Bring your WASM snack and plug it in.

### How to jump in

1.  **Visit** [**ci.doi.bio**](https://ci.doi.bio/) (desktop Chrome/Edge preferred for now).
2.  Say hi in the chat.
3.  Load a PDB structure with “load 1erm”
4.  Tell us what broke (or what blew your mind).

### Bonus: the knowledge brain behind the scenes

If ci.doi.bio is the collaborative lab bench, [**ai.doi.bio**](https://ai.doi.bio/) is the library next door — a Markdown galaxy of inter‑linked papers, automatically summarized, searchable, and ready for LLM deep‑dives. The two sites already cross‑pollinate; soon they’ll feel like one seamless continuum from _idea → structure → insight_.

**Science should feel like play.** Come play with us, bring your favorite molecule, and let’s see what humans + AIs can discover together.

![](https://medium.com/_/stat?event=post.clientViewed&referrerSource=full_rss&postId=9982341f5004)