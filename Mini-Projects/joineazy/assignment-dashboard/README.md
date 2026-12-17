# Joineazy · Assignment & Review Dashboard

A frontend internship demo for managing coursework and tracking submissions. Professors publish assignments with a Google Drive destination. Students upload their work outside the app and confirm submission here. Use **Log out** in the header to return to sign-in.

## Demo sign-in

![Demo sign-in page](docs/login.png)

Choose an issued email and enter **Class123**. Try **sharma.teacher@demo.test** for Prof. Sharma or **aman.student@demo.test** for Aman. All seven demo accounts use this public password.

The email includes the role for clarity. The app looks up the full address in the demo directory before opening the assigned dashboard. Refresh keeps the current tab signed in. Logging out clears the session while preserving coursework.


Built with React 19, Vite 8, Tailwind CSS 4, Lucide icons and locally bundled DM Sans. No server API, credentials or environment variables are required.

![Professor dashboard showing the two students still pending on Responsive portfolio](docs/dashboard.png)

## Find students who need a follow-up

Open **Students** on any assignment. **All** shows the assigned roster, **Submitted** shows students who confirmed their work, and **Pending** shows who still needs to confirm. Each button displays its count. A confirmation includes local date and time, with **View work** when the student supplied a link. The time records the student's confirmation in this app. Drive upload times are unavailable.

On a fresh demo, open **Responsive portfolio → Students → Pending** as Prof. Sharma. Aman and Sara are listed. Log out and sign in as Aman, confirm that assignment, then return to Prof. Sharma. The bar moves from 60% to 80%, and only Sara remains under Pending.

## Run locally

Use Node.js 22.12 or newer and npm. From the folder containing this README and package.json, run

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Use the same browser tab throughout the demo so every account reads the same saved data.

| Command | Purpose |
| --- | --- |
| `npm test` | Run six Node tests for login, role visibility, permissions, submission rules, roster edits and validation |
| `npm run lint` | Check JavaScript and JSX with Oxlint |
| `npm run build` | Generate the static site in `dist/` |
| `npm run preview` | Serve the latest build locally |

For Vercel or Netlify, select the directory containing package.json as the project root. Use the Vite preset, `npm run build` and output directory `dist`.

## Try both roles

1. Start as **Prof. Sharma**. Expand **Students** under Responsive portfolio. Three of five students have submitted on a fresh start.
2. Create an assignment with a title, description, due date and HTTPS Google Drive or Docs link. Select Aman and Priya. Edit the description and save.
3. Log out and sign in as **Prof. Iyer**, then **Rahul**. Neither should see the new assignment.
4. Log out and sign in as **Aman**. Open Drive, upload your work externally, then choose **Yes, I have submitted**. Cancel once to check the status stays unchanged. Confirm on the second attempt. A link to your own work is optional.
5. Refresh and return to Prof. Sharma. The new assignment shows **1 of 2 submitted**. Expand its roster to check both names. Delete the demo assignment when finished.

Seed links open the signed-in visitor’s My Drive. For an upload demonstration, create an assignment with a shared folder you control and check its permissions first. The app validates link format only. It cannot verify an upload or grant access.

## Folder structure

```text
docs/dashboard.png             Professor dashboard preview
public/                        Dashboard icon and study illustration
src/
  main.jsx                     React entry point and bundled font
  App.jsx                      Provider, login gate and dashboard selection
  index.css                    Tailwind theme and shared styles
  pages/                       Login, AdminDashboard and StudentDashboard
  components/
    layout/                    DashboardHeader
    common/                    AssignmentList, AssignmentDetails, Modal,
                               ProgressBar and StatusBadge
    admin/                     AssignmentForm, AdminAssignmentCard and StudentRoster
    student/                   StudentAssignmentCard
  context/                     AppProvider in AppContext.jsx and useApp hook
  data/seedData.js             Two professors, five students and six examples
  utils/                       Demo auth, actions, selectors, dates, validation and storage
tests/dashboard.test.js        Business rules tested with node:test
index.html                     HTML shell and initial loading message
vite.config.js                 React and Tailwind plugins
```

## Architecture and design decisions

- **Account scope.** AppProvider owns the full list. It filters by creator ID or student membership before passing assignments to the UI. App keys the dashboard by account ID so switching accounts clears open dialogs, draft inputs and filters.
- **Shared list.** Both pages use AssignmentList for search, status filters and sorting. Each supplies its own card component. The desktop layout aligns progress and actions across rows. Small screens stack the same information. Native dialogs support keyboard navigation and Escape.
- **One source of truth.** Each assignment stores its creator, recipient IDs and a submissions object keyed by student ID. The pure update function checks ownership and prevents duplicate confirmations. Counts derive from the current roster. Removing a student hides their work and excludes it from totals. Reassigning them restores their confirmation. Deleting an assignment removes its records.
- **Visual hierarchy.** The illustrated header summarizes the active account. Each assignment pairs a deadline label with an icon. Pending work due today or within two days gets a Due soon label. Each roster has its own filter, independent of the assignment search and status controls.
- **Dates and progress.** Deadlines use local calendar dates. Pending work becomes overdue the day after its deadline. Late confirmation is allowed. Filters affect visible rows while overall progress covers every assigned item.
- **Persistence.** The browser stores `joineazy.assignments` in localStorage and the active ID in sessionStorage under `joineazy.session`. Initial examples use dates relative to first launch. Missing data gets seeded. A saved empty list stays empty. Invalid records trigger a warning and temporary examples, leaving the original value intact.

## Demo limits and reset

The login is a simulation. Credentials are public in the frontend. A real deployment needs institution-issued accounts, server-side authentication and permission checks. Anyone with browser access can change accounts or inspect localStorage. Use sample data only. Separate devices, browser profiles and origins have independent data. Concurrent tabs can overwrite changes.

For a fresh demo, use a new private window. To intentionally reset an existing demo, back up any work you need, then log out and remove **only** `joineazy.assignments` in browser developer tools under Local Storage and reload. This deletes local assignments and confirmations.

See [PROGRESS.md](./PROGRESS.md) for verification notes, the submission checklist and a handoff for future sessions.
