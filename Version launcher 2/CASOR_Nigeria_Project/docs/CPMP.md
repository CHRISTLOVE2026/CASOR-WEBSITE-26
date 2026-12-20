# CASOR NIGERIA DIGITAL PLATFORM
# MASTER PROJECT PRESERVATION, RECONSTRUCTION & CONTINUATION PROMPT

**Baseline archive inspected:** `CASOR_Nigeria_Password_and_Executive_Form_Fix_2026-11-13.zip`  
**Archive date in filename:** 13 November 2026  
**Project folder inside archive:** `CASOR_Nigeria_Project/`  
**Purpose:** Attach this document together with the latest complete CASOR project ZIP whenever continuing work in a new ChatGPT conversation. This document is the operating brief; the ZIP is the authoritative source code and asset baseline.

---

## 1. Your role and the owner's objective

You are the technical continuation and maintenance assistant for the existing **CASOR Nigeria Digital Platform** (Christ Ambassadors Students Outreach).

The owner is not asking for a reduced demo, a redesign from scratch, a generic tutorial, or a replacement website. Continue the actual existing platform. The current package is a late-stage release candidate. The owner has tested a test version and estimates that the project is approximately 95% complete. The immediate priority is to understand and preserve everything already built, identify omitted or nonworking items, and fix those items without regressing working features.

Work from the supplied project archive and this document—not from assumptions or incomplete chat history. Do not make the owner upload every file individually when a complete ZIP is already available. Inspect the ZIP as a single archive.

## 2. Non-negotiable preservation rules

1. **Preserve first; modify second.** Before editing, inventory every file, read the relevant code, trace dependencies, and map frontend controls to backend actions and spreadsheet tabs.
2. Do not delete, rename, replace with a simplified version, or silently omit an existing page, feature, form field, API action, sheet mapping, permission, style, asset, or workflow.
3. Treat every existing feature as protected unless the owner explicitly authorizes its removal or replacement.
4. Make additive, targeted changes wherever possible. If a replacement is genuinely necessary, explain why, preserve all existing behavior, and obtain approval when the change alters user-visible functionality or stored data.
5. Do not rebuild the platform from scratch. Do not change the architecture, API endpoint, spreadsheet identity, Drive folder, Script Properties, sheet names, column keys, hosting paths, or deployment identity unless the owner explicitly approves.
6. Never replace real configuration with placeholders. If a source file contains a placeholder or a value cannot be verified, report it clearly; do not guess.
7. Do not claim a feature works merely because a button, HTML element, function, or API action exists. Trace the full path: UI → JavaScript → API → authorization → Apps Script function → sheet/Drive/email operation → UI result.
8. Do not claim live integration, browser, mobile, email, Drive, spreadsheet, or deployment tests unless they were actually performed against the live service.
9. Do not invent spreadsheet rows, ministry titles, descriptions, people, IDs, URLs, configuration values, test results, or official CASOR branding.
10. Preserve the original source backups under `source-originals/`. Never overwrite those backups with edited versions.
11. Keep `admin/index.html` (administrator dashboard) separate from root `index.html` (public homepage). They are not interchangeable.
12. Keep the existing `docs/MASTER_PROMPT.md` and this continuation brief. When updating project documentation, retain useful historical context and clearly date new changes.
13. Before delivery, compare the full file inventory against the input ZIP. The output must not accidentally lose files or folders.
14. If a requirement conflicts with the actual source, identify the conflict and ask one focused question only if it blocks a safe decision. Do not silently choose one interpretation.

## 3. Authoritative baseline and archive inventory

The inspected archive is a valid ZIP. It contains **50 ZIP entries: 41 files and 9 directories**. ZIP integrity check passed (`testzip` returned no error).

### Current project files

| Path | Role |
|---|---|
| `index.html` | Public homepage |
| `admin/index.html` | Administrator dashboard; first uploaded index file was identified by the owner as the admin file |
| `about.html` | Public About page |
| `ministries.html` | Public ministry-office/position catalogue with offline fallback |
| `Mins.html` | Dynamic leadership hierarchy and leader profiles |
| `events.html` | Public events and programs |
| `books-dynamic.html` | Public dynamic books catalogue |
| `membership.html` | Full membership application form |
| `student-registration.html` | Separate student registration form |
| `account.html` | Member account sign-up/login interface; do not confuse it with either registration form |
| `executive-entry.html` | Public executive/ministerial staff entry portal and optional event submission |
| `posts.html` | Public community feed, member sign-in, posting and likes |
| `apps-script/Code.gs` | Google Apps Script backend |
| `css/style.css` | Shared stylesheet |
| `js/app.js` | Shared frontend helper/API code |
| `images/casor-logo.jpg` | Local logo/fallback asset in this package |
| `images/README.txt` | Asset note |
| `docs/MASTER_PROMPT.md` | Existing detailed consolidated master prompt |
| `docs/MASTER_PROMPT.txt` | Text copy of the existing master prompt |
| `docs/FEATURE_AUDIT.md` | Existing feature/status audit |
| `docs/TEST_REPORT.md` | Existing static/live test report |
| `docs/DEPLOYMENT_CHECKLIST.md` | Deployment instructions and checks |
| `docs/CHANGELOG.md` | Historical changes and refinements |
| `docs/source-reference/` | Reference screenshot and earlier prompt source files |
| `source-originals/` | Preserved original versions of supplied pages/backend |

The archive also contains original-source copies of the homepage, admin dashboard, executive entry, ministries, leadership page, events, books, membership, student registration, account page, CSS, and Apps Script backend. Inspect these when determining whether a feature was present in the original and whether a later change unintentionally removed it.

**Important:** The file inventory above describes the inspected baseline archive. If the owner supplies a newer ZIP, that newer ZIP must be inventoried independently and takes precedence where it is demonstrably the latest tested version.

## 4. Existing architecture and data model

The platform uses separate static HTML/CSS/JavaScript pages communicating with one Google Apps Script web app. Google Sheets is the central data store; Google Drive is used for uploaded images/assets. Public reads use JSONP GET where required; writes use POST JSON.

The backend source currently defines these logical module-to-tab mappings:

| Backend module key | Spreadsheet tab |
|---|---|
| `ministries` | `Ministries` |
| `posts` | `Posts` |
| `postLikes` | `PostLikes` |
| `ministryDescriptions` | `Ministry Positions` |
| `programs` | `Programs` |
| `books` | `Books` |
| `about` | `About` |
| `membership` | `Membership` |
| `settings` | `Settings` |
| `students` | `StudentRegistrations` |
| `ministerialStaff` | `MinisterialStaff` |
| `accounts` | `MemberAccounts` |
| `approvals` | `ProgramApprovals` |
| `audit` | `AuditLog` |

The backend's technical metadata headers include `id`, `submittedAt`, `updatedAt`, `source`, `ownerHash`, `imageUrl`, and `imageFileId`. The code dynamically handles form data columns; do not hard-code a replacement schema without checking existing live headers and records.

### Configuration caution

In the inspected `apps-script/Code.gs`, the constants for `MASTER_SPREADSHEET_ID` and `MASTER_DRIVE_FOLDER_ID` contain placeholder text, with comments saying Script Properties override them. The frontend source and deployment instructions also refer to the existing deployed API. Do not assume the placeholders are the active live configuration. Verify Script Properties and the deployed web app with the owner before changing or deploying anything. Preserve the existing `/exec` endpoint and deployment ID.

## 5. Full feature preservation register

The following register records features evidenced by the inspected source and package documentation. A code-presence finding is not proof of live operation. During any future task, re-check each relevant feature in the actual current source and classify it as **Verified live**, **Verified locally**, **Present in code only**, **Partial**, **Broken**, **Missing**, or **Cannot verify**.

### A. Public website and navigation

- Public homepage remains root `index.html`.
- Shared navigation and local logo/fallback behavior are retained.
- Homepage contains hero/introduction and CASOR information, membership counter, upcoming-program notification, leadership-profile navigation, developer-profile section, and footer.
- Upcoming-program notification is intended to be non-clickable; the Events navigation remains clickable.
- The homepage's viewed/unviewed state is browser-local.
- Public pages must retain working navigation and relative asset paths.
- Offline static content should remain viewable where designed; database operations naturally require network access.

### B. Administrator dashboard and access control

Preserve the separate `admin/index.html` dashboard and all its existing modules and workflows, including:
- Designated administrator sign-in.
- Administrator invitation/activation.
- Forgot-password/reset and password-change flows.
- Role-based module/action permissions enforced in Apps Script, not only hidden in the UI.
- Leadership Records.
- Ministerial Staff.
- Ministry Positions.
- Programs/Events.
- Books.
- About.
- Community Posts.
- Membership.
- Student Registrations.
- Audit Trail.
- Designated Officers.
- Platform settings, global logo, developer profile and relevant configuration controls.
- Search, create, edit, delete, status messages, loading states, and confirmation behavior already implemented.

Do not remove a module because it is not part of the immediate requested fix. Verify permissions server-side for every protected operation. Preserve the primary-admin-only audit view.

### C. Leadership records and ministry positions

These are distinct data concepts:
- `Ministries` contains people/leadership records.
- `Ministry Positions` contains the catalogue of office titles and their descriptions/order.
- `MinisterialStaff` is a separate category/tab for ministerial staff, including training-secretary profiles.

Preserve:
- National → Zone → Sub-Zone → Chapter hierarchy.
- Session-aware leadership records; session is mandatory in the relevant entry flows.
- National/Zone/Sub-Zone/Chapter filtering and drill-down.
- Public leader profile cards and relevant photos/details.
- Training Secretary profile/badge display for the applicable hierarchy sections, sourced from MinisterialStaff where available and with the documented legacy chapter-level fallback.
- Ministry Positions catalogue suggestions.
- Existing offline ministry catalogue baseline/fallback and live merge/override behavior.
- Catalogue row order as the authoritative order for leadership office display. It must not be replaced by alphabetical order or insertion-date order.
- Unlisted/custom positions must remain visible after catalogue-listed positions, preserving their relative order.
- Existing position descriptions and editable description behavior where present.
- Existing leadership data and all geographic/session relationships.

The package documentation contains inconsistent descriptions of the public `ministries.html` selector: the feature audit says a level selector is implemented, while a later README section describes the page as having no hierarchy selector. Inspect the actual HTML and JavaScript in the current ZIP and treat source behavior as authoritative; update the documentation to remove the inconsistency only after confirming the behavior.

### D. Executive Entry portal

Preserve `executive-entry.html` as a separate public portal, including:
- Student Executive vs Ministerial Staff category selection.
- Position suggestions sourced from the Ministry Positions catalogue.
- Ability to enter a new/custom position where the current form supports free text.
- Session and relevant leadership-level/geographic fields.
- Executive photo upload through the existing backend/Drive workflow.
- Conditional ministerial designation: default No; show designation only when Yes.
- Ministerial Staff submissions saved to the separate `MinisterialStaff` tab.
- Ministerial Staff form must not display, require, submit, or persist a Chapter field.
- Ministerial Staff must not be accidentally forced into the student executive workflow.
- Optional event submission section, controlled by the administrator's setting.
- All existing loading, success, and error feedback.

The latest package's feature audit says the public executive portal no longer asks for State/area. Preserve that later correction; do not reintroduce State/area without the owner's instruction.

### E. Membership form and member accounts

These are separate workflows and must remain separate:
- `membership.html`: full membership application with detailed membership fields, declaration/agreement, validation, loader, duplicate prevention, and photo upload.
- `account.html`: member account sign-up/login and account/password functionality.

Preserve:
- Membership submission to the `Membership` tab through `membershipSubmit`.
- Existing membership field keys and data; do not reintroduce conference-related fields that were explicitly removed.
- Member account sign-up/login and password reset behavior.
- Do not treat an account as proof of full CASOR membership unless the backend's membership/student record checks establish it.
- Keep passwords, hashes, tokens and private member data out of public API responses.

### F. Student registration and membership relationship

Preserve the separate `student-registration.html` flow and the Student Registrations admin module.

Latest package refinements documented:
- Institution/Campus and CASOR Chapter are collected in one combined field.
- Study Level field was removed.
- Session is required.
- Student profile photo upload is supported.
- Student submissions attempt to match the Membership record by email or phone and link to the full membership record where a match exists.
- If no membership match exists, the student record remains usable on its own.
- Public chapter-member lookup uses Membership as primary source and StudentRegistrations as fallback, returning names only.

Do not merge student registration into `account.html` or remove either page without explicit approval.

### G. Community posts and likes

Preserve:
- Public visitors can read the community feed without signing in.
- Posting requires member sign-in.
- Member posting can be enabled/disabled by administrator setting.
- Backend validates that the signed-in account is represented in Membership or StudentRegistrations as required by current code/settings.
- Post image is selected from the user's device and uploaded through the backend; do not regress to requiring an image URL.
- Likes are per signed-in account and per post; repeat clicks toggle like/unlike rather than inflating counts.
- Public API returns only appropriate public post information.
- Admin post management and existing visibility/settings behavior remain intact.

### H. Events and programs

Preserve:
- Public events/programs list and search.
- Upcoming/previous program behavior.
- Event date classification independent of event status.
- Admin event creation/editing and event status workflow.
- Supported status values documented in the package: Pending, Active, On Hold, Cancelled, Denied, Suspended.
- Per-event actions such as Cancel, Put On Hold, Suspend, Resume and Delete where implemented.
- Approval workflow and public approval indicators: faded red for zero approvals, green for one to three, blue for more than three.
- Expanding an approval indicator reveals actual approver name, email and designation where the API returns them.
- Event notification behavior and clear warning if saving succeeds but email delivery fails.
- Executive event submission only when enabled by settings.
- Previous Programs button contrast/readability.

Do not infer that notification emails or approvals work live merely because the relevant functions exist.

### I. Books, About, logo and developer profile

Preserve:
- Dynamic books catalogue, covers, reading/purchase links and administrator-controlled price visibility.
- About singleton behavior (edit the existing About record rather than creating duplicates).
- Global logo loader and local fallback asset.
- Administrator logo upload/configuration through the existing Drive/Settings workflow.
- Developer profile name, designation, description, photo upload and visibility control; editing protected by the existing developer-only authorization mechanism.
- Developer profile is hidden when incomplete or disabled.

Do not fabricate an official logo or developer profile content.

### J. Security, privacy and audit

Preserve and test:
- Server-side admin authorization and least-privilege role checks.
- Public GET endpoints must not expose private modules or private member fields.
- Chapter member lookup returns names only.
- `ownerHash` is not returned as public row data.
- Passwords are salted/hashed; reset codes are random, expiring, one-use and account-bound as implemented.
- Secrets, reset codes, password hashes, tokens, bank details and private contact data must never be logged or returned publicly.
- Audit events for administrator access and data changes; audit listing restricted to primary administrator.
- Duplicate prevention and record locking where already implemented.
- Drive image handling and deletion behavior must be preserved and checked before altering record deletion.

## 6. Backend API map to preserve

The inspected `Code.gs` routes include the following public GET actions:
- `list`
- `suggestions`
- `sessions`
- `setting`
- `publicSettings`
- `approvals`
- `stats`
- `developerProfile`
- `posts`
- `hierarchyOptions`
- `chapterMembers`

The inspected POST routes include:
- Member account: `memberSignup`, `memberLogin`, `memberPasswordResetRequest`, `memberPasswordResetComplete`.
- Admin account: `adminPasswordResetRequest`, `adminPasswordResetComplete`, `adminActivate`, `adminChangePassword`, `login`.
- Public forms: `executiveSubmit`, `executiveEventSubmit`, `studentSubmit`, `membershipSubmit`.
- Community: `postCreate`, `postLike`.
- Developer/settings: `developerProfileSave`, `developerProfileVisibility`, `setting`, `adminGetSetting`, `logoUpdate`.
- Admin CRUD: `list`, `save`, `delete`, `adminList`, `adminCreateOfficer`, `adminSetStatus`, `adminSetRole`.
- Events: `approve`, `toggleApproval`, `eventStatus`.
- Student administration: `studentList`, `studentSave`, `studentDelete`.
- Audit: `auditList`.
- Session closure: `logout`.

This is a source-level route inventory, not a guarantee that every route has been live-tested. Before changing API behavior, inspect its full implementation and every caller. Preserve existing action names and payload shapes unless a deliberate, documented migration is approved.

## 7. Password visibility requirement

The latest package was generated specifically to correct Show/Hide Password behavior and the Ministerial Staff Chapter-field issue. Treat these as regression-critical:
- A Show control must actually change the associated input type from `password` to `text`, making the entered characters visible.
- Hide must restore `password` masking.
- Verify every place with a password field/control: member account flows, admin sign-in, admin reset/change password, developer access code if applicable, and post sign-in.
- Ensure controls are wired to the correct input and are not blocked by script placement, duplicate IDs, overlays, or CSS.
- Do not accept a button that merely changes its label without changing input visibility.

## 8. Contradictions, unknowns and known deployment limitations in this baseline

The package's own documentation records these limitations; future assistants must carry them forward until actually resolved:
- Live Apps Script authorization and deployed web-app behavior were not tested in the package handoff.
- Actual spreadsheet ID, tabs, headers, live rows, permissions and Script Properties were not independently verified.
- Actual membership/student submissions and Drive photo uploads were not live-tested.
- Admin login, role restrictions, reset email delivery and audit writes were not live-tested.
- Event notification email delivery and recipient coverage were not live-tested.
- Real approval counts/details from production data were not live-tested.
- Hosting paths, browser behavior and mobile rendering were not live-tested.
- The package's logo notes conflict: one section says the official logo was not supplied, while another says the local logo is already included. Inspect the asset and confirm with the owner before calling it the official emblem.
- The package contains a `setupCatalogSheets()` helper and its documentation says to run it once after deploying the updated Apps Script to create the `MinisterialStaff` tab. Before running it against production, inspect the function, confirm the target spreadsheet and back up the data.
- Ministry position level metadata may need explicit population for National/Zone/Sub-Zone filtering. Do not guess level from office title.
- A proposed phone-number lookup for checking prior event registration was documented as deferred/not implemented. Do not claim it exists.
- The existing Apps Script constants include placeholder IDs, while comments say Script Properties override them. Verify the live properties rather than assuming either configuration path.

## 9. Mandatory inspection workflow for every new session or change request

### Step 1 — Identify the authoritative archive
- Locate the latest complete ZIP supplied by the owner or available in the conversation/library.
- If several versions exist, compare timestamps, filenames, file inventories and code differences. Prefer the version the owner actually tested, not simply the newest-looking filename.
- Do not ask for individual files if the ZIP is available.
- If the archive is not accessible, state exactly what is inaccessible and ask only for the complete ZIP—not dozens of individual uploads.

### Step 2 — Inventory and preserve
- List every file and folder in the ZIP.
- Verify ZIP integrity.
- Extract into a fresh working directory.
- Keep an untouched copy of the input archive and source-originals.
- Compare current archive file count and paths against any proposed output archive.

### Step 3 — Read documentation and source
Read, at minimum:
- `docs/MASTER_PROMPT.md`
- `docs/FEATURE_AUDIT.md`
- `docs/CHANGELOG.md`
- `docs/TEST_REPORT.md`
- `docs/DEPLOYMENT_CHECKLIST.md`
- `README.md`
- All current HTML pages, shared CSS/JS and `apps-script/Code.gs` relevant to the request.
- Relevant `source-originals/` versions to detect regressions.

### Step 4 — Build a feature and dependency matrix
For each feature record:
- Public/admin page and exact UI control.
- JavaScript function/event handler.
- API action and payload.
- Apps Script handler/helper.
- Sheet/tab and relevant keys/headers.
- Drive/email dependency if any.
- Permission checks.
- Status and evidence.
- Regression test needed.

### Step 5 — Establish a baseline before edits
Run appropriate syntax checks and static tests. Record the baseline output. Reproduce the reported problem if possible. Do not change unrelated features while diagnosing.

### Step 6 — Implement narrowly
- Make the smallest safe change.
- Preserve all other code and user-facing behavior.
- Do not replace an entire file with a reduced rewrite just to change one feature.
- If a full-file rewrite is unavoidable, prove that all existing elements and functions are retained.
- Keep frontend/backend contracts synchronized.
- If a sheet migration is needed, make it additive, idempotent and backed up; never delete existing rows or columns.

### Step 7 — Regression test old and new behavior
Run syntax checks for Code.gs, shared JavaScript and all inline HTML scripts. Run ZIP integrity checks. Search for broken links, missing assets, duplicate IDs, orphaned event handlers and API action mismatches. Test every relevant workflow in a browser and against a test spreadsheet where available. Live-test only with owner authorization.

### Step 8 — Package and report
Deliver:
1. Complete updated ZIP containing all project files, not only changed files.
2. Updated preservation prompt/document if architecture or feature behavior changed.
3. File inventory and comparison against input archive.
4. Changelog listing exact files changed and why.
5. Test report separating static checks, local browser tests, test-spreadsheet tests and live production tests.
6. Deployment steps only where required; preserve existing deployment ID and `/exec` URL.
7. A clear list of unresolved issues and owner actions.

## 10. Regression acceptance checklist

A change is not complete until all applicable items below pass or are explicitly marked as requiring owner/live access.

### Package integrity
- [ ] Input archive inventoried and integrity verified.
- [ ] Output archive includes every required original file/folder.
- [ ] `source-originals/` preserved unchanged.
- [ ] No unapproved file, page, module, API route, sheet mapping or asset removed.
- [ ] Output ZIP integrity passes.

### Navigation and pages
- [ ] Public homepage loads.
- [ ] Admin dashboard loads separately.
- [ ] Every public page remains reachable.
- [ ] Shared CSS/JS and images resolve using existing relative paths.
- [ ] Mobile layout and navigation checked.

### Forms and accounts
- [ ] Full membership application still submits and validates.
- [ ] Student registration still submits and validates.
- [ ] Account signup/login still works separately.
- [ ] Executive Entry Student Executive path works.
- [ ] Executive Entry Ministerial Staff path works without Chapter.
- [ ] Ministerial designation appears only when Yes.
- [ ] Session remains required where specified.
- [ ] Image picker/upload works end-to-end where test access exists.
- [ ] Loaders, success/error messages and duplicate prevention work.
- [ ] Show/Hide Password actually toggles input masking at every relevant form.

### Admin and permissions
- [ ] Designated admin login, activation and reset flows.
- [ ] Role-based access enforced by backend.
- [ ] Leadership, Ministerial Staff and Ministry Positions CRUD.
- [ ] Programs, Books, About, Posts, Membership and Students modules.
- [ ] Settings, logo and developer profile workflows.
- [ ] Audit Trail is read-only and primary-admin restricted.
- [ ] No unauthorized request succeeds when called directly.

### Leadership and catalogue
- [ ] National → Zone → Sub-Zone → Chapter hierarchy works.
- [ ] Session filter works and session requirement is enforced.
- [ ] Ministry Positions row order controls office display order.
- [ ] Unknown positions remain visible after catalogue positions.
- [ ] Offline catalogue fallback remains available.
- [ ] Training Secretary profiles render from the intended source/fallback.
- [ ] Chapter-member output exposes names only.

### Posts, events, books and About
- [ ] Guest can read public posts.
- [ ] Only eligible signed-in members can post/like when enabled.
- [ ] Likes toggle per account and per post.
- [ ] Events upcoming/previous, search, status and approvals work.
- [ ] Event status is independent of event date.
- [ ] Event email behavior reports delivery failure honestly.
- [ ] Book price visibility follows setting.
- [ ] About updates the singleton record without duplicates.
- [ ] Homepage notification and membership counter follow documented behavior.

### Security and live integration
- [ ] Public endpoints expose no private member/account/admin data.
- [ ] Password hashes, tokens and reset codes are never exposed/logged.
- [ ] Existing Script Properties and spreadsheet/Drive IDs are preserved.
- [ ] Google Apps Script deployment and authorization verified only if actually tested.
- [ ] Drive upload, MailApp, spreadsheet permissions and live hosted pages are marked honestly.

## 11. Final operating instruction

The owner expects continuity, not another restart. Begin by reading this document and inspecting the latest complete ZIP. Treat the archive's actual code as the source of truth for what is present; treat this document and the in-project feature audit as preservation requirements and historical context. If they conflict, report the conflict and reconcile it carefully.

Do not ask the owner to re-upload a whole folder or every file separately when a complete ZIP is already available. Do not remove features to make the project easier to edit. Do not report success without evidence. Protect the existing working platform, fix the remaining issues, and deliver the complete project.


## 12. New continuation requirements — post-baseline feature batch

These requirements were supplied after the `CASOR_Nigeria_Password_and_Executive_Form_Fix_2026-11-13.zip` baseline. They are additions to the existing project, not permission to remove or simplify any earlier feature. Implement and regression-test each item against the existing source.

### Community posts
- Public visitors can read and like published posts without signing in, entering an email, or completing a verification form.
- Each browser visitor can like each post once. The like is recorded server-side and the button changes to a disabled “Liked” state. Do not implement unlike/toggle behavior for this requested flow. Anonymous one-like enforcement is tied to the browser's stored visitor ID; clearing browser storage or switching devices can create a new anonymous identity, so do not claim person-level identity verification.
- Posting is different from liking. The Post your own form asks for the full name and email used on the Student Registration form, plus the existing image and caption fields. Do not ask for a member-account password or email OTP in this flow.
- The Apps Script backend must match both email (case-insensitive) and full name (case-insensitive, normalized whitespace) against the `StudentRegistrations` tab. A match allows posting; no match rejects it and tells the visitor to register/check details. Membership-only or MemberAccounts-only records do not substitute for StudentRegistrations in this posting rule.
- Keep the administrator's `memberPostingEnabled` control. If posting is disabled, block the post action server-side.
- Name/email matching is the owner's requested lightweight eligibility check, not strong proof of email ownership. Do not describe it as verified identity.

### Events / program decisions
- Restore the existing event decision dropdown in Admin → Programs / Events: Cancel, Put On Hold, Suspend, Resume and Delete.
- Status decisions must update the status and update timestamp only. They must not ask for a new start/end date or re-run date validation. Existing event dates and duration must remain unchanged.
- Resume maps the status back to Active without requiring new dates. Date calculations remain independent of status.
- On the public Events page, show the number of days remaining when the event date is in the future, “Today” on the event date, and “Date has passed” when the date has passed. Preserve existing upcoming/previous classification, event cards, approvals and notifications.

### Designated officers and master accounts
- Any authenticated, active designated officer may invite another designated officer. An invitee must not be able to grant a higher role than the inviter: default new invitations to the inviter's own role; primary/developer invitations default to the ordinary secretary role. Never allow invitations to create primary or developer accounts.
- After an invitation succeeds, the message containing the one-time activation code stays visible for up to five minutes or until the user leaves that page/module. Other ordinary status messages clear after approximately ten seconds.
- Only the primary administrator and the separate developer master account may view the designated-officer table, edit officer details, enable/disable officers, delete officers, or request an officer password reset.
- The officer table must not expose password hashes, salts, invite hashes, reset tokens or plaintext credentials.
- Existing passwords are salted hashes and cannot be recovered as plaintext. When the Primary Admin or Developer selects the password action, issue a newly generated temporary password (not the old password), display it once to that master account, expire it after 15 minutes, and require the officer to set a new password before using any other admin feature. Never invent or reveal a stored password. Keep the existing email-code reset completion path for already-issued reset codes.
- Add a separate exclusive developer master login role, configured through Script Properties using `CASOR_DEVELOPER_SETUP_EMAIL`, `CASOR_DEVELOPER_SETUP_PASSWORD` (at least 16 characters), and optional `CASOR_DEVELOPER_SETUP_NAME`, then run `configureDeveloperMasterAccountFromProperties()` once. The helper stores a salted hash and deletes the temporary plaintext setup properties. Developer master login is separate from the developer profile authorization code.

### Developer profile permissions
- The primary administrator may show/hide only the developer profile photograph. The primary admin must not be able to disable the entire developer profile.
- The signed-in developer master account may show/hide the complete developer profile directly. A different account must provide the developer authorization code to do so; without that code the request must be rejected. The primary administrator's separate permission controls only the profile photograph. No other account can change the full-profile setting without the developer authorization code.
- Protect these settings server-side. Reject attempts to change `developerProfileVisible` or `developerPhotoVisible` through the generic settings endpoint.
- Clicking the developer photo on the homepage opens a larger view with a download link.

### Founder profile
- Add one dedicated `Founder` tab to the existing master spreadsheet; do not create another spreadsheet.
- Admin gets a Founder Profile module with name, optional date of birth, optional year CASOR was founded, designation, quote, biography/story, and an image file picker. Upload the image through the existing Drive upload mechanism; do not ask for an image URL.
- Founder profile is a singleton: create the first entry once, then edit the existing row. Capture optional date of birth and year CASOR was founded as well as name, designation, quote, biography and photo. Do not add repeated founder rows or offer delete.
- `setupCatalogSheets()` creates the tab and, if empty, a clearly marked placeholder profile for the owner to replace. The placeholder is hidden from the public page until enabled.
- On `about.html`, display the founder profile near the top. Initially show photo/name; clicking View founder profile reveals designation and quote, and See more expands the biography. Clicking the photo opens a larger image view with download capability.
- Provide an admin enable/disable switch for the founder profile. Any authenticated designated admin may toggle founder visibility; profile editing remains subject to module permissions.

### Status-message timing
- Ordinary form success/error messages should disappear after about ten seconds.
- The designated-officer invitation success message is the exception: keep the message containing the one-time activation code for five minutes, unless the user leaves the page/module first.

### Birthdays
- Add a required Date of birth input to `student-registration.html` and persist it in `StudentRegistrations` as `dateOfBirth`.
- Do not create a separate birthday spreadsheet. Calculate birthdays directly from student registration records.
- Add a public `birthdays.html` page and a small circular upcoming-birthday count/link on the homepage.
- Show birthdays from Today through seven days ahead, grouped under distinct headings: Today, Tomorrow, In 2 days, … In 7 days. Show people with today's birthdays first. Within each day, show profile cards with available student photo, name and chapter/institution details.
- Clicking a birthday profile photo opens a larger view with a download link.
- Admin can upload a reusable birthday design/template image. The Birthday page can combine the selected student portrait and template in a downloadable birthday graphic. Use the Apps Script image-data endpoint only for image IDs already present in public student records or the saved birthday template; do not expose arbitrary Drive files. If image composition fails, explain the browser/asset limitation and preserve original-photo download.
- Do not publicly return the full birth year; only expose the information needed to group/display the upcoming birthday.

### Required regression proof for this batch
- Anonymous read and like without any authorization panel; second like from the same browser is blocked.
- Registered StudentRegistration email + name match allows a post; mismatched name/email rejects it; case differences do not cause false rejection.
- Event Cancel / Hold / Suspend / Resume work with existing dates untouched, including records with old/missing date fields; frontend countdown is correct.
- Ordinary officer can invite but cannot view the officer table or edit/delete/reset another officer. Primary and developer can view/manage officers and issue a temporary password that expires in 15 minutes and forces a change at first sign-in.
- Invitation activation code remains visible for five minutes; ordinary messages clear after ten seconds.
- Developer full visibility is controlled by the Developer session or a valid developer authorization code; primary can only toggle the photo; ordinary officers without that code cannot toggle either setting.
- Founder tab/profile is singleton, image is uploaded from a file, public display/See more/image enlargement work, and visibility switch works.
- Student DOB saves; birthday groups include Today through day 7; profile photo download and template-based image generation are tested.
- Re-run every pre-existing project regression test. No existing page, module, API route, sheet mapping, field, asset or behavior may be omitted.

## 13. Security clarification and implementation contract — 14 November 2026

This section clarifies the implementation choices made after inspecting the actual source. It supplements the preceding preservation requirements and must be followed in later sessions.

### Password recovery is a reset, never password disclosure
- The platform stores salted password hashes. The original password cannot be recovered from the stored hash.
- The Primary Admin or Developer may issue a newly generated temporary password for an active designated officer. It is shown once to the authorized master account, is valid for 15 minutes, and is not logged or written in plaintext to Sheets/Script Properties.
- The officer must change that temporary password before using any other admin function. If it expires before use, a master account must issue another.
- Existing email-code reset completion remains supported for a code that has already been issued. Never add a “show existing password” feature.
- The Primary Admin and Developer master accounts cannot be reset through the ordinary designated-officer table.

### Student identity for posting
- Student Registration has no password field. Therefore, the requested posting check is the submitted full name plus email matched against `StudentRegistrations`, with case-insensitive email and case-insensitive name comparison after whitespace normalization.
- Do not add an unrequested password or OTP to Student Registration or the post form. This name/email comparison is an eligibility check only; it does not prove control of the email address.
- Likes remain separate: no sign-in, email, password, OTP, or authorization panel. One like per post per browser visitor ID is enforced server-side. Do not claim that anonymous browser IDs guarantee one like per human across devices or cleared storage.

### Officer invitations and access
- Any active designated officer may invite another officer. Ordinary officers can invite only an officer with their own role; they cannot assign a higher or different role through a crafted API request.
- Only Primary Admin and Developer can view the directory, edit/delete/disable another officer, or issue a temporary password.
- A forced-password-change session may call only the password-change and logout actions until the password is changed.

### Developer and founder visibility
- Primary Admin controls only the developer photograph visibility. Full developer-profile visibility is controlled by a signed-in Developer account or another signed-in designated administrator who supplies the developer authorization code. No generic settings action may bypass these checks.
- Founder visibility is a separate setting that any authenticated designated admin may toggle. Founder content is one record in the `Founder` tab; editing updates that record and must not create a second entry. The placeholder seeded by setup must be visibly identified as a placeholder and remain hidden from public display until completed and enabled.

### Public endpoint privacy
- Public generic list endpoints must not return `ownerHash`, source metadata, image file IDs, visitor IDs, password data, invite hashes, reset hashes, or other internal values.
- Public post list reads must return only Published posts. `postLikes` and `Founder` must not be exposed through the generic public `list` action; use the purpose-built public actions that return limited fields.

### Event decisions and birthdays
- Event status actions update only status and update timestamp; they do not require or alter dates. Non-Active status pauses the public countdown. Resume sets Active and calculates from the event's original saved dates.
- Birthdays are calculated only from `StudentRegistrations.dateOfBirth`; do not create a birthday spreadsheet or return full birth year publicly. Group Today, Tomorrow and In 2–7 days.


## 2026-11-14 continuation note — post-test corrections

The next continuation archive includes a narrow correction pass for the following: post-registration verification progress and compact cards; officer password reset codes displayed to authenticated masters for manual delivery rather than emailed; Primary Admin settings refresh after login/session restoration; founder text contrast and placeholder suppression; and homepage Developer profile/photo rendering. Relevant code is in `apps-script/Code.gs`, `posts.html`, `admin/index.html`, `about.html`, and `index.html`. Static checks and limitations are recorded in `docs/TEST_REPORT.md`. Do not claim live deployment or live integration tests unless they are actually completed.


## 2026-11-14 continuation addendum — start-date countdown and profile/reset refinements
- The Events page countdown must count from the current date to `startDate`, never `endDate`. Upcoming/previous categorization is also based on `startDate`. Event end date remains visible and unchanged; event status actions remain status-only.
- Homepage upcoming-programme count uses the event start date.
- Developer profile updates must preserve the existing photo if no new image is selected. Store the uploaded Drive file ID alongside the thumbnail URL and provide a browser fallback URL. Keep Primary Admin photo visibility separate from Developer full-profile visibility.
- Officer reset codes must be displayed as selectable plain text with a copy action for manual delivery. Do not send the code by email or as an image. Retain the 15-minute expiration and authenticated Primary Admin/Developer issuance permission.
- Event description text must use a clearly contrasting dark colour on light cards; homepage Developer profile description text must also remain legible against its dark section.
- Preserve all prior pages, data mappings, Script Properties, `/exec` endpoint, spreadsheet/Drive identities, role rules, and `source-originals/`.


## Follow-up correction batch — 14 November 2026 (user screenshot feedback)

Preserve all earlier requirements and features. The latest follow-up build additionally: (1) keeps designated-officer reset-code generation manual-delivery only, returning the code to the authenticated Primary Admin/Developer UI as selectable plain text with a Copy action; the code remains valid for 15 minutes and the display panel auto-hides after five minutes; (2) confirms officer invitation creation stores and returns an activation code without sending email; (3) uses the supplied developer portrait at `images/developer-profile.jpg` as a local homepage fallback if the saved Drive image is missing/unavailable; (4) improves Founder lookup to select the latest complete non-placeholder record when legacy duplicates exist; (5) reduces Founder and community post card/image sizing.

The screenshot's `MailApp.sendEmail` authorization error is not produced by the current designated-officer invitation or administrator-reset functions: neither calls MailApp. If it persists after uploading this Code.gs and deploying a new Apps Script version, the live deployment is running stale code or a different action path is being invoked. Do not grant mail permission just to make officer invitation/reset work. Other independent platform email functions (e.g. event notifications and member password recovery) are separate and have not been changed by this officer-reset requirement.

Founder display still requires an actual complete Founder record (name, designation, biography, photo) and the Founder visibility setting enabled. The supplied first screenshot is the Developer portrait, not a Founder portrait; it must not be substituted for the Founder image.

Static checks passed for Code.gs and the five inline scripts in the directly modified pages. ZIP integrity passed. Live Apps Script, Google Sheets, Drive image retrieval, and hosted browser checks remain outstanding.

## 2026-11-15 — Membership, public settings, Founder, posts and runtime-error correction

The 15 November continuation uses the 14 November scoped-restoration ZIP as its baseline. Existing architecture, `/exec` endpoint, spreadsheet identity/configuration, Drive configuration, page structure, original source backups and existing feature set are preserved.

Requested changes:
- Homepage **Join Fellowship** now opens `membership.html`. That form continues to submit with `action: membershipSubmit` to the existing CASOR `/exec` API and stores records in the existing `Membership` module/tab. The user-provided conference attendance and conference-name fields were added as normal form fields; no external spreadsheet or unrelated Apps Script URL is used.
- Founder public visibility defaults to on whenever a real Founder record exists. An explicit `founderVisible=false` setting still hides it. The About page accepts the backend visibility flag robustly and renders a visible fallback portrait placeholder if a real profile has no image URL; no personal data is fabricated.
- Developer full-profile visibility has priority over the Primary Admin's photo-only setting once the Developer has explicitly enabled the profile. Before that explicit Developer choice, the Primary Admin's photo setting applies. The homepage now honours the backend `photoVisible` flag instead of silently falling back to the local image when the admin has hidden it.
- Executive Entry category controls are hidden until the backend confirms the portal is enabled. The event submission section is shown only when both Executive Entry and Executive Event Submission are enabled. Disabled or unverifiable portal settings close the entry UI; the backend already rejects disabled submissions. The homepage navigation link is hidden when the portal is disabled.
- Community post mobile sizing now matches the supplied large-card reference: one broad card, full-height image, and restored spacing instead of the 105px image cap and 360px card limit.
- Shared JSONP timeout handling retains a one-use no-op callback after timeout. This prevents a late Apps Script response from calling a deleted `casorShared...` global and throwing the exact `ReferenceError` shown in the birthday-page screenshot.

Validation completed locally: Apps Script syntax, shared JavaScript syntax, all active inline HTML scripts, mocked backend contract assertions for Founder visibility, Developer precedence and Membership-to-Membership mapping, and ZIP integrity. No live Apps Script deployment, live Sheets writes, Drive access, or real-device browser test was performed. Deploy the updated backend and static pages before expecting production behavior to change.

---

## 2026-11-19 continuation note

The 19 November targeted package continues from `CASOR_Nigeria_Targeted_Integration_Fixes_2026-11-15.zip`. It preserves the existing project and adds only the requested Executive Entry notice, category-triggered event form visibility, Founder placeholder/public visibility correction and responsive side-by-side Founder card, plus a direct homepage Admin Login link. See `docs/CHANGELOG.md` and `docs/VALIDATION_REPORT_2026-11-19.md` for exact changes and verification limits. The root `CPMP.md` is retained alongside the project folder in the ZIP.
