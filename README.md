# <img src="public/logo.png" alt="Asir Tasks Icon" height="36" align="center"> Asir Tasks

Web client for Asir Tasks, built with Next.js and React. Keeps tasks, due dates and reminders synchronized across the web and the native Android app through a shared Django REST Framework backend.

Live at [tasks.asiradnan.com](https://tasks.asiradnan.com) 

Android app on [Google Play](https://play.google.com/store/apps/details?id=com.asiradnan.asirtasks)

## Screenshots

<p align="center">
  <img src="screenshots/home_light.png" alt="Asir Tasks Web (Light)" width="400" />
  <img src="screenshots/home_dark.png" alt="Asir Tasks Web (Dark)" width="400" />
</p>

## Key Features

- **Quick task capture:** Inline quick-add bar with date and time pickers, Today/Tomorrow shortcuts and automatic Today date assignment when picking a time alone.
- **Automatic date sections:** Groups active tasks into Overdue, Today, Tomorrow, Upcoming and No Date alongside a collapsible Completed section.
- **Cross-device sync:** Shares live data with the Android app and refreshes automatically when returning to the browser tab or window.
- **Instant completion & search:** Optimistic completion toggles with Undo toasts and automatic error rollback, plus keyboard-friendly inline search and edit dialogs.
- **In-browser reminders & themes:** Audio and dialog alerts when scheduled tasks come due, with light, dark and system theme support.

## Engineering Highlights

- Mirrors the Android client's exact sectioning and sort rules in `lib/dateUtils.js`, parsing `yyyy-MM-dd` strings at local midnight to prevent UTC off-by-one-day shifts and DST drift.
- Authenticates cross-subdomain API calls to `tasksbackend.asiradnan.com` using credentialed Axios requests with `X-CSRFToken` cookie injection and automatic SSO login redirects to `accounts.asiradnan.com` on `401`/`403` responses.
- Uses a deduplicated 2-minute reminder grace window keyed by task UUID and due timestamp so background-tab timer throttling in browsers does not miss or repeat alerts.
- Builds as a static Next.js export (`output: 'export'`) deployed to GitHub Pages via GitHub Actions.

## Tech Stack

- **Framework:** Next.js (`15.1.6`, App Router, Static Export), React (`19.0.0`)
- **UI & Styling:** Tailwind CSS (`3.4.1`), Radix UI (`Dialog`, `Popover`), Lucide Icons, Sonner
- **Dates & Theme:** `date-fns` (`4.1.0`), `react-day-picker`, `next-themes`
- **Networking & Auth:** Axios (`1.7.9`), Django REST Framework API, cross-subdomain SSO & CSRF cookies
- **Deployment:** GitHub Pages (`tasks.asiradnan.com`), GitHub Actions CI/CD
