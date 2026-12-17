# Task 1 handoff · 17 December 2026

## Start here in a new chat

> Read README.md and PROGRESS.md in assignment-dashboard. This is my Joineazy frontend internship assignment. Review the current files and Git status before editing. Keep the demo frontend-only with React, Tailwind, mock accounts and localStorage. Explain changes so I can walk through them in an interview. Run the checks below and update this handoff after changes. Ask before publishing or submitting anything.

The original brief is `Frontend Task -1.pdf` in the owner's Downloads folder. This handoff summarizes the requirements so another machine can continue without that file. The stated deadline is **Saturday, 19 December 2026 at 5:30 PM**. The brief does not specify a time zone.

## Current state

The local implementation covers the required dashboard workflows. The previous starter had Tailwind installed but disconnected, no examples, and incomplete administrator controls.

- The login dropdown has two professors and five students. Only created or assigned records appear. Check `src/context/AppContext.jsx` and `src/utils/actions.js` for the read and write rules.
- Admins can create, edit, delete with confirmation, select all or individual recipients, inspect each recipient’s status and see a completion bar.
- Students see title, description, deadline, status, Drive link and overall progress. The first button opens a final dialog. Only confirmation records a timestamp and optional work URL.
- Both views support search, filtering, title and due-date sorting, overdue highlighting, responsive layouts and keyboard controls. Initial loading, empty lists, no matches, validation failures and unavailable or malformed storage have UI states.
- No real login, backend, file upload or Drive API. JavaScript is intentional. Dark mode and TypeScript are optional extras left out.

## Latest UI update

The dashboard switcher was removed. Use Login.jsx to choose an email and enter Class123. Try sharma.teacher@demo.test and aman.student@demo.test. Log out between accounts. The old localStorage user ID is ignored. The active account ID lives in sessionStorage under joineazy.session. Assignment storage and existing IDs are unchanged.

The mock directory and password live in src/utils/auth.js. The issued account determines the role. Teacher maps to admin internally. For future integration replace the dropdown with email entry and connect to the institution’s authentication service. Keep real credentials out of client code.

Chromium checks covered invalid passwords, both greetings, refresh while signed in, logout followed by refresh, and the existing assignment flows.

Both roles now use DashboardHeader with an original study illustration on larger screens. Deadline labels distinguish upcoming, due soon and overdue work. StudentRoster in the admin components folder derives All, Submitted and Pending directly from the selected assignment’s current recipients. No storage migration is needed. The roster resets to All when closed. Confirmation times use the viewer’s local clock.

For the clearest demo, follow the Responsive portfolio example in README.md with fresh data. Show the two pending students, confirm as Aman and return to the professor to show Sara as the only remaining student. This changes the seed counts, so use a fresh profile before repeating the demo.

## Verification

From the app directory, run `npm ci` on a clean checkout, then `npm test`, `npm run lint`, `npm run build`. Use `npm run dev` for the walkthrough in README.md.

On Node 22.22.1, six unit tests passed, lint was clean and the production build succeeded. A temporary Playwright script checked Chromium at 1300px and 320px. It exercised selected assignment creation, editing, role visibility, Escape cancellation, confirmation without a URL, refresh, roster progress, deletion and malformed storage recovery. The production build also passed checks for all three roster filters, names and counts, both empty categories and the narrow layout. The browser script is outside the repo. Real devices, other browsers, actual Drive permissions and a hosted deployment remain unverified.

## Before recording

Remember to disclose AI assistance in the README and demo, as planned in the original project notes.

1. Use a fresh browser profile. An older saved empty array suppresses seed data. Follow the README reset instructions only if existing records are disposable.
2. Prepare a safe shared Drive folder and a sample file. Check sharing with the intended account. Avoid showing personal Drive contents on camera.
3. Rehearse a four-minute walkthrough. Spend about one minute creating and editing an assignment for two students, one minute demonstrating account isolation and student confirmation, one minute showing refresh, the roster, filters and mobile layout, and one minute explaining state, storage and deletion.
4. Be ready to explain why role checks in a browser are only a simulation, how a duplicate submission is blocked and how changing recipients affects the denominator.

## Submission work still open

- [ ] Prepare a public GitHub repository containing only this project. The local Git root was the broader `Projects` directory. Check `git rev-parse --show-toplevel` before staging. Do not publish the parent workspace. Preserve genuine development history and make meaningful commits as work continues.
- [ ] Deploy on Vercel or Netlify using the README settings. Test the live link in a fresh browser.
- [ ] Record a 3–5 minute walkthrough of both roles. Share via Loom or Google Drive with anyone-with-link access.
- [ ] Verify the repository, deployment and video links while signed out. Put all three in a single PDF named `FullName-Task1.pdf` using your actual full name.
- [ ] Submit through the [form listed in the brief](https://forms.gle/MiH2KwqLcV9mJce4A) before the deadline.

No repository publication, deployment, recording or submission was performed during this local implementation pass.
