# CASOR Nigeria — Apps Script endpoint synchronization report

**Date:** 23 November 2026

## Endpoint applied

`https://script.google.com/macros/s/AKfycbx2D283XPez04vyGjzXqMgcxRHy6McfP7JOe7x4Hus_40po1HHSxytcJxTg0cLF66rP/exec`

## What was updated

- Applied the latest supplied standalone frontend pages and shared assets to the full 19 November project archive.
- Replaced the older Apps Script `/exec` URL with the new deployment URL in live application files.
- Updated `admin/index.html` using the supplied `CASOR_Admin_Index_Founder_Fix_2026-11-20.html`, then synchronized its API URL.
- Updated `apps-script/Code.gs` using the latest supplied `Code(3).gs`. The backend source does not embed the deployment URL; it is the code deployed behind the new URL.
- Preserved `source-originals/` unchanged.

## Files with the new endpoint

- `Mins.html`
- `about.html`
- `account.html`
- `admin/index.html`
- `birthdays.html`
- `books-dynamic.html`
- `docs/MASTER_PROMPT.md`
- `docs/MASTER_PROMPT.txt`
- `events.html`
- `executive-entry.html`
- `index.html`
- `js/app.js`
- `membership.html`
- `ministries.html`
- `posts.html`
- `student-registration.html`

## Validation

- Old endpoint references remaining in live files (excluding preserved `source-originals/`): 0
- Files where the old endpoint was replaced: 4
- This is a local source/package synchronization. It does **not** deploy Apps Script, grant permissions, migrate Script Properties, transfer the spreadsheet or Drive folder, or verify that the new deployment has access to the existing database.

## Required account-side checks

1. In the new Google account's Apps Script project, confirm the latest `Code.gs` is deployed as a Web App and the deployment is the one represented by the new `/exec` URL.
2. Set/verify Script Properties for the master spreadsheet ID and master Drive folder ID, plus all account/security configuration required by the backend. Do not copy passwords or secret hashes into source files.
3. Ensure the new account has Editor access to the existing spreadsheet and Drive folder, or migrate/copy those resources and update the corresponding IDs.
4. Ensure the Web App executes as the intended account and access is configured for the intended users.
5. Test public reads, admin login, uploads, and writes against the new deployment before replacing the live website files.
