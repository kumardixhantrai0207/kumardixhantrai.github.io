# Kumar Dixhant Rai · Horizon

A personal portfolio about program management, solar operations, and research. This is a static website with local fonts, images, audio synthesis and a one-page PDF résumé. It uses no build step, server code, analytics, or API keys.

## Run locally

Open `index.html` in a current browser. To try the site through a local web server, run `python3 -m http.server 8000` from this directory and visit [localhost](http://localhost:8000/). The external research, publication, and LinkedIn links require an internet connection.

## Publish on GitHub Pages

1. Review the email address, phone number, availability, work dates, results and résumé before publishing. The website and the PDF both include personal contact information.
2. Back up your current portfolio. Extract the ZIP and place the contents directly in the folder that GitHub Pages publishes. Keep `index.html`, the JavaScript and CSS files, `.nojekyll`, and `assets/` together. Preserve any custom domain file already in your repository.
3. Commit and push the changes to the branch used by Pages. If you are setting up a new site, choose the publishing branch and folder under **Settings → Pages**.
4. Check the live site on a phone and a laptop. Open a case study, download the résumé, and check the email, phone and LinkedIn links.

## Explore

- Use the moon or sun button to switch between sunset and moonlight. The browser remembers the scene locally when storage is available.
- Click or tap the right side of the opening sky to send a shooting star across it. Pause motion with the round control beside the sound button. If your device requests reduced motion, the site starts still.
- Choose **Sound** for the original ambient composition. The site starts silent and turns sound off when the tab is hidden.
- Switch between grid and list under **Selected work**. Open a project, try the interactive tabs, and use **Next project** to move on. Press Escape to close a project. The tabs also accept the left and right arrow keys.
- Move the pressure slider under **Research**. It illustrates contact pressure conceptually and uses no experimental measurements.

## Update the site

- `index.html` holds the copy, contact details, metadata, links, and the four case study templates. Keep each template ID in sync with its project button's `data-case` value.
- `caseplots.js` contains the award data in thousands of dollars, the two reporting reductions, and the research and rollout steps. Update the corresponding text and totals in `index.html` if the data changes. The comparison charts use an index of 100 before each improvement. A plus sign on a funding amount indicates a minimum.
- `style.css` controls the typography, colors, and layout. `caseplots.css` styles the interactive views.
- `site.js` handles navigation, case studies, scene selection, the local clock and copying the email address. `motion.js` draws the sky and touch model. `score.js` creates audio in the browser using Web Audio.
- Replace `assets/portrait.webp` or `assets/Kumar-Dixhant-Rai-Resume.pdf` to change the portrait or résumé. Keep the filenames to preserve the links.
- The portrait comes from the original portfolio. The mountain scenes and project covers are AI-generated illustrations. `assets/series.webp` contains the four covers in reading order in a two-by-two grid.
- Inter, Fraunces and DM Mono are bundled with their SIL Open Font License texts under `assets/fonts/`.

The separate standalone HTML is a self-contained snapshot. For ongoing maintenance, edit and publish the files in this folder.
