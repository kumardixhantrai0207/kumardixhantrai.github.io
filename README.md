# Kumar Dixhant Rai — Horizon Portfolio

A static personal portfolio showcasing work in **program management, solar operations, research finance, and AI-assisted learning research**. Built with plain HTML, CSS, and JavaScript, bundled local fonts, custom illustrations, Web Audio synthesis, and a downloadable PDF résumé—no build step, backend, analytics, or API keys required.

**Live Site:** [kumardixhantrai0207.github.io/kumardixhantrai.github.io](https://kumardixhantrai0207.github.io/kumardixhantrai.github.io/)

---

## Key Features

### Twilight & Moonlight Scenes + Interactive Sky (`motion.js`, `site.js`)
- Switch between **sunset (twilight)** and **moonlight** scenes using the moon/sun button in the header; selection persists in `localStorage` (`kdr-scene`) when storage is available.
- Click or tap the right side of the hero sky to send a shooting star across it.
- Dedicated pause/play motion toggle beside the sound control, with automatic respect for `prefers-reduced-motion`.

### Ambient Web Audio Score (`score.js`)
- Original ambient composition synthesized live in the browser via the Web Audio API.
- Starts muted by default and automatically turns off when the browser tab is hidden.

### Selected Work & Interactive Case Studies (`caseplots.js`, `caseplots.css`)
- Switch between **Grid** and **List** views under **Selected work**.
- Open dialog-based case studies with interactive charts/tabs, **Next project** navigation, `Escape` to close, and Left/Right arrow-key tab navigation:
  1. **A clearer view of 2,000+ solar sites** — 22 MW portfolio, 30% faster reporting, 15% fewer tracking errors.
  2. **Tracking seven research grants** — $2.2M+ in sponsored research, $186K in discrepancies resolved, zero audit findings.
  3. **How students learn with AI** — Python and R telemetry pipelines and reflection coding at CSUN's CORE-AI Lab.
  4. **MASt AI in the classroom** — Rollout support and progress dashboards for 120+ faculty and students.

### Research & Publication (`index.html`, `motion.js`)
- Interactive **Gentle ↔ Firm** contact-pressure slider illustrating tactile behavior conceptually (no experimental measurements).
- Featured robotics preprint: *TacStyle: Personalizing Tactile Robot Policies using Structured Behavior Representations* ([`arXiv:2606.14862`](https://arxiv.org/abs/2606.14862) · [PDF](https://arxiv.org/pdf/2606.14862) · [DOI](https://doi.org/10.48550/arXiv.2606.14862)).

### Experience, Résumé & Contact (`index.html`, `site.js`)
- Expandable experience timeline, education history, and grouped skills summary.
- One-click résumé download (`assets/Kumar-Dixhant-Rai-Resume.pdf`).
- Live Northridge, CA local clock and one-click email copy button.

---

## Repository Structure

```text
.
├── index.html                  # Markup, copy, metadata, links, and case study templates
├── style.css                   # Typography, themes, layout, and animations
├── caseplots.css               # Interactive case study view styles
├── site.js                     # Navigation, dialogs, scene toggle, clock, email copy
├── motion.js                   # Animated sky canvas and tactile pressure illustration
├── score.js                    # Browser-synthesized Web Audio ambient score
├── caseplots.js                # Interactive data visualizations and chart data
├── .nojekyll                   # Ensures GitHub Pages serves static files directly
└── assets/
    ├── Kumar-Dixhant-Rai-Resume.pdf
    ├── mark.svg                # Favicon / brand mark
    ├── portrait.webp           # Portrait photo
    ├── series.webp             # 2×2 project cover grid illustration
    ├── twilight.webp           # Sunset hero scene
    ├── moonlight.webp          # Moonlight hero scene
    └── fonts/                  # Bundled Inter, Fraunces & DM Mono (.woff2 + OFL licenses)
```

---

## Run Locally

Open `index.html` directly in a modern browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`. External links (CORE-AI Lab, arXiv, DOI, and LinkedIn) require an internet connection.

---

## Updating Content

- **Copy, metadata, links & case study text**: Edit `index.html` (keep each `<template id="...">` in sync with its button's `data-case` attribute).
- **Charts & metrics**: Edit `caseplots.js` and update matching totals in `index.html`.
- **Portrait or résumé**: Replace `assets/portrait.webp` or `assets/Kumar-Dixhant-Rai-Resume.pdf` using the same filenames to keep existing links intact.
- **Fonts & assets**: Inter, Fraunces, and DM Mono are bundled locally under `assets/fonts/` with their SIL Open Font License files. Mountain scenes and project covers are AI-generated illustrations.
