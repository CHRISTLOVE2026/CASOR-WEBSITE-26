# Reference-layout correction validation

Date: 2026-11-14

- Apps Script `Code.gs`: Node syntax check passed (checked as JavaScript source).
- Shared `js/app.js`: Node syntax check passed.
- Active HTML inline scripts: 15 checked; all passed.
- ZIP integrity: passed; 46 archive entries including the root CPMP.
- Two apparent local-reference matches in `Mins.html` are JavaScript template expressions `${esc(x.imageUrl)}`, not literal missing files.
- Not performed: live Apps Script deployment, live Google Sheets/Drive integration, public website browser test, actual founder record inspection.

The user-provided Developer portrait is installed as `images/developer-profile.jpg`. Developer layout is explicitly row/side-by-side at desktop and mobile breakpoints. Founder public visibility defaults on once a real non-placeholder name and designation exist; no identity or biography was invented. Admin invitation/reset code display is plain selectable text with a copy control and five-minute display timeout; officer reset credential expiry remains 15 minutes.
