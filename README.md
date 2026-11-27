# For Soreya

Static site: `index.html`, `styles.css`, `script.js` + `media/` folder. No build step.

## Deploy
- **GitHub Pages:** push them all to a repo, then Settings > Pages > deploy from the main branch (root).
- **Vercel / Netlify:** drag the folder in, or import the repo. Framework: "Other", no build command, output directory = root.
- **Subdomain of your own domain:** deploy as above, then add a CNAME record for the subdomain.

## Notes
- GSAP and ScrollTrigger load from cdnjs, and fonts from Google Fonts, so the page needs an internet connection.
- To swap a video or photo, replace the file in `media/` keeping the same name.
- The proposal buttons are plain JS in `script.js` (search "proposal").
