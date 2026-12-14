# jasper-curtis.com

Jasper Curtis's portfolio: branding and design, photo, fabrication.

Static site with no build step and no dependencies: plain HTML, one stylesheet
(`css/style.css`), one script (`js/main.js`), a self-hosted font and a background
video.

## Pages

| File | |
|---|---|
| `index.html` | Home |
| `work.html` | Every project, grouped |
| `branding.html` | Branding and Design: My Map, Glyphics, Underberg |
| `underberg.html` | Underberg marketing plan |
| `photo.html` | Photo |
| `fabrication.html` | Fabrication |
| `fabrication-projects.html` | Redirects to `fabrication.html` (old links) |
| `contact.html` | Contact: click the address to copy it |

## Viewing locally

Serve over HTTP rather than opening the files directly:

    python3 -m http.server 8000

Then visit <http://localhost:8000>.

## Publishing

GitHub Pages serves the root of `main` at jasper-curtis.com (`CNAME`). Pushing to
`main` publishes. `.nojekyll` makes GitHub serve every file as-is.

## Fonts

UnifrakturMaguntia (the Underberg title) is self-hosted under the SIL Open Font
License 1.1. The licence and copyright notice are in `fonts/OFL.txt`, which must be
distributed with the font. Everything else uses Courier New.
