# CASOR Nigeria Digital Platform — project handoff

This package continues the supplied CASOR project. The original file roles have been preserved:

- `admin/index.html` — administrator dashboard (the first uploaded index file)
- `index.html` — public homepage (the second uploaded index file)
- `apps-script/Code.gs` — Google Apps Script backend
- `Mins.html` — public leadership hierarchy
- `ministries.html` — public ministry-position catalogue
- `css/style.css` and `js/app.js` — shared presentation and logo/developer-profile loader
- Remaining HTML files — membership, account, events, books, about, student registration and executive entry pages

## Important before deployment

The supplied source did not include live spreadsheet credentials or the Apps Script manifest. The correct official CASOR logo image supplied on 13 November 2026 is included at `images/casor-logo.jpg` and is used as the offline fallback. The existing Apps Script deployment URL is retained in the frontend files. Do not replace your existing deployment with a new deployment unless you intentionally want a new URL.

## Deploy into the existing Apps Script project

1. Back up the current Apps Script project and the master spreadsheet.
2. Open the Apps Script project currently serving the existing CASOR deployment.
3. Replace its `Code.gs` with `apps-script/Code.gs`. Keep any other project files and existing OAuth scopes not represented in this package.
4. In **Project Settings → Script Properties**, verify/set:
   - `MASTER_SPREADSHEET_ID` — the existing master spreadsheet ID
   - `MASTER_DRIVE_FOLDER_ID` — the existing shared Drive folder ID (the backend can create a replacement folder if the configured one is inaccessible)
   - `PRIMARY_ADMIN_EMAIL` — the existing primary administrator email
5. Run `setupCatalogSheets()` once and approve the requested Google permissions. This creates missing catalogue tabs and checks the technical `id` header. If an existing tab has a different structure, stop and back it up before adapting it; do not delete or overwrite existing records.
6. Run `initializeCasorMinistryPositions()` only if you need to seed missing catalogue positions. It writes to the `Ministry Positions` tab. The public Ministry page reads this same plural tab and renders its `position` and `description` columns. It is idempotent: existing position names are not overwritten. Run it again only if you intentionally want to import positions that were not present previously.
7. Run `configureCasorDeveloperAccessCode()` and enter a strong developer-only code (minimum 16 characters). The helper stores a salted SHA-256 hash and salt in Script Properties; it does not store the raw code. Keep the code private.
8. If email notifications or password-reset emails are needed, open **Project Settings → Show `appsscript.json` manifest file** and merge this scope into the existing `oauthScopes` array (do not replace existing scopes):

   ```json
   "https://www.googleapis.com/auth/script.send_mail"
   ```

   Save, run a mail-sending function or use the reset flow, and approve the Mail permission. If your organization blocks MailApp, the record/status save still succeeds but the UI reports a notification warning.
9. Update the existing web app deployment using **Deploy → Manage deployments → Edit → New version**. Preserve the existing deployment ID and `/exec` URL. Keep the existing execution identity and access policy unless you deliberately intend to change them.
10. Upload the modified public/admin HTML and shared `css`/`js` files to the same hosting location used by your current website. Preserve relative paths. `admin/index.html` expects `../js/app.js`; root pages expect `js/app.js`.

## First-time dashboard configuration

- Sign in using the existing designated administrator account. Admin password reset is available from the sign-in panel; reset email delivery depends on Mail authorization.
- Open **Platform settings** to control the executive portal, executive event submissions, student registration, membership counter baseline/threshold and developer-profile visibility.
- Open **Global site logo** in Platform settings and upload the official CASOR logo (PNG/JPG/WebP, maximum 5 MB). This single saved logo URL is loaded by public pages. The official local logo is already included. Upload a newer official logo from Platform settings only if you want the online database logo to override the local fallback.
- Complete the developer profile with the developer-only code. The profile appears on the public homepage above the footer only when it has a name/designation and visibility is enabled.
- Use **Ministry Positions** to manage catalogue titles/descriptions. Leadership records remain in the separate `Ministries` catalogue.
- Event status is independent of event dates. Supported statuses are `Pending`, `Active`, `On Hold`, `Cancelled`, `Denied`, and `Suspended`.

## Membership counter behavior

The public aggregate reads unique IDs from the existing `Membership` tab. It does not publish member rows. While the unique registered count is below the configured threshold, the homepage shows the configured baseline; once the count reaches the threshold, it shows the live unique database count. Check the existing membership sheet's `id` column before relying on the live count.

## Public leadership and member privacy

`Mins.html` loads the actual `Ministries` leadership records. The separate public `ministries.html` page reads the `Ministry Positions` catalogue. The page filters National → Zone → Sub-Zone → Chapter and exposes the chapter-member action only after a chapter is selected. The public member endpoint returns names only, filtered by the exact chapter/zone/sub-zone; it does not return phone, email, address, password, or account fields. Confirm that displaying member names publicly is consistent with CASOR's consent and privacy policy before enabling the page.

## Testing and limitations

See `docs/TEST_REPORT.md`. Static JavaScript parsing and local structure checks are possible in this handoff environment. The live Apps Script deployment, spreadsheet permissions/data, MailApp authorization, Drive sharing and browser-hosted page behavior cannot be truthfully marked as tested here because no live Google account/deployment credentials were supplied. Complete the deployment checklist and smoke tests against a backed-up copy before production use.


## New in the consolidated continuation package

- See `docs/MASTER_PROMPT.md` for the reusable complete prompt. It contains the earlier detailed master prompt and the latest uploaded prompt as source appendices.
- `ministries.html` is a read-only catalogue page. It loads positions and descriptions from the `Ministry Positions` spreadsheet tab and displays them using the existing white rounded-card visual style. It has no hierarchy selector.
- `membership.html` now submits applications to the existing Apps Script backend via `membershipSubmit`; conference fields remain removed.
- Admin includes Student Registrations and primary-admin-only Audit Trail views.
- Event rows include Cancel / Put On Hold / Suspend / Resume / Delete actions.
- Public event approval indicators use faded red / green / blue according to approval count and show approver name, email and designation.
- Homepage upcoming-program indicator is non-clickable and tracks unread/seen state in the visitor's browser.
- Home page links directly to dynamic leadership profiles.

See `docs/FEATURE_AUDIT.md`, `docs/CHANGELOG.md`, `docs/TEST_REPORT.md` and `docs/DEPLOYMENT_CHECKLIST.md` before deploying.


## Updates in this build
- The homepage and shared navigation use `images/casor-logo.jpg` as the offline logo. Add the official CASOR emblem at that exact path. The homepage checks `publicSettings.logoUrl` and switches to the database logo when one is configured; if the request fails, the local image remains in use.
- Leadership opens on the current previous-year/current-year session and renders National executives immediately, then all zones with their executives. “See Sub-Zones” retains the national and selected zone sections; selecting a sub-zone narrows the view to its chapters; selecting a chapter reveals chapter executives and a public member-name list.
- Executive entry includes State/area and ministerial-staff Yes/No with a conditional designation field.
- Community Posts displays the public feed before sign-in. The “Post your own” action reveals member sign-in and a link to account creation. Publishing uses a device file picker and caption; likes are available on public posts. Admin post management uses an image file field, not an image URL or publication-status input. To authorize publishers, enter approved member-account emails in Admin → Platform settings. The backend checks this allowlist server-side.

### Offline behavior
Static HTML, CSS, JavaScript and the local logo can be viewed offline. Spreadsheet reads, authentication, publishing, likes and form submissions require an internet connection and the Apps Script API.


## First-release corrections (13 November 2026)
- Member and administrator password fields include Show/Hide controls.
- Post likes are account-based toggles: one CASOR member account can like a post once, unlike it, and like it again.
- Member posting can be enabled or disabled under Admin → Platform settings. When enabled, the signed-in account must match an email in the Membership or StudentRegistrations records.
- Developer profile photo is selected from the device and uploaded to Drive.
- Admin leadership records include leadership level and ministerial-staff designation fields.
- Previous-program button contrast is improved.

Existing member accounts are not automatically considered full registered members for posting unless their email is also present in the Membership or StudentRegistrations spreadsheet.

### Ministry office and leadership display order
The existing **Ministry Positions** sheet is the single source of truth for display order. Its rows are read from top to bottom (the sheet shown in the supplied screenshot, beginning with President). Leadership records are then sorted by their `position` against that catalogue. The ordering is not alphabetical and does not depend on when a person was added. Any position not yet present in the catalogue remains visible after the listed positions. To change the hierarchy, reorder the rows in the existing Ministry Positions sheet; the next data load will use that order after the updated Apps Script backend is deployed.

### First-release usability refinements (13 November 2026)

The admin Leadership Position dropdown and public Executive Entry Position dropdown both read from the `Ministry Positions` sheet through the existing public `list` API (`module=ministryDescriptions`). Administrators cannot type an unlisted position into the Leadership form. Selecting a position in the admin Leadership form preloads its catalogue description, which remains editable.

The Ministries page includes an offline baseline catalogue and displays it immediately. Once connected, it merges the current spreadsheet catalogue with that baseline. No new spreadsheet tab or Script Property is required for these refinements.

The executive portal no longer asks for State / area. Ministerial designation is conditional in both admin Leadership and Executive Entry (default No). Admin notices dismiss after five seconds. Community likes are toggles per signed-in member and per individual post.


## Final-release refinements (13 November 2026)

- Student registration now collects institution/campus and CASOR chapter in one combined field (separate the two with an em dash or vertical bar), requires session, removes study level, and accepts a profile photo upload.
- Student submissions are matched to the Membership tab by email or phone when possible. A match links the student record to the full membership record; otherwise the student record remains usable on its own. Public chapter-member output remains limited to names.
- Executive Entry now asks whether the applicant is a Student Executive or Ministerial Staff. Ministerial Staff submissions are stored in a dedicated `MinisterialStaff` tab; the ministerial staff form does not collect chapter.
- Admin has a separate Ministerial Staff management category. Leadership position fields offer Ministry Positions suggestions while still allowing custom titles.
- Leadership Training Secretary badges read from MinisterialStaff where available, with chapter-level fallback to leadership records.
- Run `setupCatalogSheets()` once after deploying the updated Apps Script to create the missing `MinisterialStaff` tab. Existing tabs and records are preserved.


### Added continuation pages and modules
- `birthdays.html` — upcoming student birthdays, profile-photo view/download and birthday graphic composition.
- `about.html` — includes the separately managed Founder profile.
- Admin now includes Founder Profile and Birthday Design Template controls.


## 2026-11-14 — Current continuation behavior (supersedes older notes above)

The older sections above preserve historical handoff notes. Where they conflict with this section, this section and `docs/CPMP.md` describe the current source package:

- Executive Entry does **not** collect State/area; that earlier field removal remains in place.
- Community visitors can read and like without signing in or entering verification details. A browser visitor can like each post once; the same browser cannot unlike/re-like. Clearing browser storage or using another device can create a different anonymous visitor identity.
- Posting is separate from liking. The public post form asks for the registered student's full name and email, image and caption. The backend compares name case-insensitively (normalized whitespace) and email case-insensitively against `StudentRegistrations`. Student Registration does not create a password, so this posting flow does not ask for a separate password or email OTP. This is an eligibility match, not proof of email ownership.
- Event Cancel / Hold / Suspend / Deny / Resume decisions update status and timestamp only. They do not request or replace dates. A non-Active status pauses the public countdown; Resume restores Active and calculates the countdown from the original dates.
- Any active designated officer can invite another officer, but an ordinary officer can only invite someone with the same role. Only Primary Admin and Developer can view the officer directory, edit/delete/disable officers, or issue a temporary password.
- The Primary Admin/Developer password action creates a random temporary password, shown once to that master account, valid for 15 minutes, and forces the officer to change it at first login. Existing salted password hashes are never revealed. Officer invitation activation codes remain visible in the admin status message for five minutes; ordinary notices clear after about ten seconds.
- Developer profile photo visibility is Primary Admin-only. Full developer-profile visibility is controlled by the Developer account or a requester who supplies the developer authorization code.
- Founder profile is a singleton in the `Founder` tab of the existing spreadsheet. The admin editor manages name, optional date of birth/year founded, designation, quote, biography and an uploaded image; the About page supports the profile details, See more biography and enlarged/downloadable portrait. Founder visibility can be toggled by an authenticated admin.
- Student Registration requires date of birth. The public Birthdays page reads `StudentRegistrations` directly, groups birthdays from Today through In 7 days, and supports portrait viewing/download and a template-based downloadable graphic. No birthday sheet is created.

### Important security and deployment note

The source package has not been connected to the live Apps Script deployment, spreadsheet, Drive folder or MailApp in this environment. Back up those resources, deploy the updated `Code.gs` as a new version of the existing deployment, upload `birthdays.html` and the updated public/admin assets, run `setupCatalogSheets()` once against the verified master spreadsheet, and test with non-production records before enabling these workflows publicly.
