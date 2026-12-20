# CASOR Nigeria — Continuation Correction Report

Date: 2026-11-14

## Baseline and preservation
- Baseline: `CASOR_Nigeria_Post_Test_Corrections_2026-11-14.zip` retrieved from the project Library.
- Continued the existing project in place; did not rebuild it.
- Preserved the existing Apps Script `/exec` endpoint, spreadsheet/Drive configuration approach, sheet mappings, page structure, feature set, and `source-originals/` directory.
- Preserved every baseline archive file; only targeted active project files and additive documentation were changed.

## This correction batch
1. **Event countdown:** `events.html` now calculates remaining days from `startDate` (falling back to `endDate` only for legacy records missing a start date). Upcoming/previous grouping also uses the start date. The displayed end date and event status workflow are unchanged.
2. **Homepage programme count:** the homepage upcoming-programme count now checks the start date rather than keeping a programme in the upcoming count until its end date.
3. **Readable description text:** event descriptions and metadata now use explicit dark text on light cards. About-page description copy has explicit dark text and readable line spacing. Developer profile description uses a high-contrast light text colour on its dark section.
4. **Developer photograph persistence/display:** editing profile text without selecting a new photograph no longer overwrites the stored photo URL with an empty string. New uploads retain their Drive file ID and the public profile response supplies a stable thumbnail URL plus a fallback URL. The homepage has a single profile renderer; duplicate rendering in the shared helper was removed to avoid competing image handlers.
5. **Officer reset code:** the Designated Officers reset action now displays the returned code in a dedicated selectable plain-text panel with a Copy button and keyboard-selection fallback. No image is generated or sent. Backend continues to return the code only to authenticated Primary Admin/Developer callers, with a 15-minute expiry and no reset email.

## Static validation
- Apps Script source parsed with Node.js syntax checker: PASS.
- Shared `js/app.js` parsed with Node.js syntax checker: PASS.
- Inline scripts in active HTML files: 15 checked, PASS.
- Event countdown source check: countdown date expression prioritizes `startDate`; sample 12 November to 20 November produces 8 days (independent of 22 November end date).
- Developer profile save source check: existing image URL/file ID are not cleared when no new image is selected.
- Reset-code UI source check: uses text content in a selectable `<code>` element and a clipboard action; no image-generation or email action added to the admin reset path.
- All 43 baseline project files are present in the output archive; the additional root `CPMP.md` is included alongside the project.
- `source-originals/` remains in the project archive and was not edited.
- Active HTML local `src`/`href` reference scan: 0 missing local references.
- ZIP integrity check: recorded after packaging.

## Not performed
- No live Apps Script deployment was performed.
- No live Google Sheets, Drive, or website browser end-to-end test was performed.
- No actual live Developer photo was loaded or tested from the configured Drive folder.
- No live reset code was generated or delivered.

## Deployment and verification
Deploy the updated `apps-script/Code.gs` to the existing Apps Script project using the existing deployment identity, then upload the updated static website files to the existing host. Do not change the `/exec` endpoint, spreadsheet ID, Drive folder ID, Script Properties, or hosting paths.

After deployment, verify:
- An event scheduled 20–22 November shows days remaining to 20 November, not 22 November.
- Once the start date arrives, the page says the programme begins today; after the start date, the start-date countdown is past.
- Event Cancel/Hold/Suspend/Resume continue to change status only and preserve dates.
- Update Developer name/designation/description without selecting a new image; the saved photo remains visible when photo visibility is enabled.
- Toggle Developer full-profile visibility as Developer and photo visibility as Primary Admin; verify the public homepage reflects each setting.
- Generate an officer reset code from the Designated Officers table; confirm it appears as selectable text, copy it, and confirm it expires after 15 minutes.
- Check About, Events, and Developer profile descriptions for legible contrast on desktop and mobile.

## Follow-up fixes from user screenshots (14 November 2026)

- Officer reset endpoint `requestAdminPasswordReset_` returns a six-digit code in the authenticated API response and makes no `MailApp` call; admin UI renders it as selectable text with Copy control and a five-minute display timeout (the underlying reset code remains valid for 15 minutes).
- The officer invitation path stores and returns its activation code; it does not send email. If the live site still reports `MailApp.sendEmail` permission while saving an officer, the deployed Apps Script version is stale or a different email-triggering path is being called; redeploy the updated `Code.gs` version.
- Founder public lookup now selects the latest complete non-placeholder record if legacy duplicate rows exist. Public visibility still requires the Founder visibility setting to be enabled and a completed profile.
- Added the user-provided developer portrait as a local homepage fallback; Developer section still obeys the full-profile visibility setting.
- Reduced founder card and community post card/image dimensions.
- Static checks are not live Apps Script/Drive/browser integration tests.
