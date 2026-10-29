# Chez My: personal site (My Nguyen)

Plain HTML, CSS and JS. No build step, no framework, no server.

## Files
- `index.html`: homepage + three menus (Quick bite, Chef's table, Just browsing)
- `styles.css`, `app.js`: styles and the open/close motion
- `404.html`: "Sorry, that's not on the menu"
- `fonts/`: Bricolage Grotesque + DM Sans, self-hosted (no Google request)
- `assets/resume_My_Nguyen.pdf`: the "Take it to go" download
- `og.png`: LinkedIn / link-preview image

## Look at it locally
In Terminal: `cd` into this folder, run `python3 -m http.server 8000`, open http://localhost:8000
(Opening index.html by double-click also works, but fonts load best over http.)

## Before launch: fill these in
1. `index.html`: find `REPLACE-WITH-YOUR-DOMAIN` (og:image tag) and put your real domain.
2. Confirm email (`nhmy05@gmail.com`) and LinkedIn (`linkedin.com/in/my-ng`) are what you want public.
3. Just browsing still has placeholder text.
4. Stories 2 and 3 need a confidentiality check (Capital One).
5. Replace the PDF in `assets/` whenever your resume changes (keep the same file name).

## Deploy (Netlify, free)
1. Put this folder on GitHub (or just drag the folder into app.netlify.com/drop for a first test link).
2. Netlify: Add new site > Import from Git > pick the repo. Build command: leave empty. Publish directory: `site` (or `.` if you made this folder the repo root).
3. Add your domain: Site settings > Domain management. HTTPS is automatic.

## Direct links
- `yoursite.com/#quick-bite` opens Quick bite straight away (good for your resume and applications)
- `#chefs-table`, `#just-browsing` work the same way

## Print
Printing the page (Cmd+P) outputs the Quick bite only. There's also a "Print or save this page as PDF" link at the bottom of Quick bite.
