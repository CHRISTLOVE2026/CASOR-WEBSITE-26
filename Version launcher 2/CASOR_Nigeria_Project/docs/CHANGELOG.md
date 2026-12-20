# Changelog

## 2026-11-08 — Consolidated continuation update
- Created a consolidated, reusable master prompt containing the original detailed master prompt and latest uploaded prompt verbatim, plus explicit implementation rules and acceptance criteria.
- Preserved the original offline ministry/leadership list and added a National/Zone/Sub-Zone selector with live data override when saved leadership records exist.
- Set the dynamic leadership hierarchy default to `2025/2026` where available; National overview includes National and Zone leadership records.
- Added a public membership submission bridge to the existing Apps Script API and Membership sheet; profile image is sent through the backend's existing Drive image handler.
- Kept conference-related fields out of the membership form.
- Added Student Registrations and read-only Audit Trail modules to the admin dashboard; student records can be managed by authorized roles.
- Added a per-event action dropdown for Cancel, Put On Hold, Suspend, Resume and Delete.
- Updated public event approval display to circular tick states (0, 1–3, >3) and included approver email in the public approval details.
- Added a non-clickable homepage upcoming-program count with per-browser unread/seen state.
- Added a homepage shortcut to dynamic leadership profiles.
- Kept global logo fallback and developer profile integration from the previous handoff package.

## Deployment reminder
Changes to `apps-script/Code.gs` require updating the existing Apps Script deployment as a new version. Static code changes do not modify the live deployment automatically.


## 2026-11-13 – requested visual and hierarchy changes
- Restored offline-first logo behavior and database logo override on the homepage.
- Rebuilt leadership display as an expandable National → Zone → Sub-Zone → Chapter hierarchy with responsive white profile cards.
- Added state and ministerial-staff fields to executive submissions.
- Added a community posts page, image/caption publishing, likes, and administrator post records.


## 2026-11-13 – public catalogue, community feed and logo corrections
- Replaced the incorrect `MinistryDescriptions` mapping with the populated `Ministry Positions` tab in the Apps Script backend and admin configuration.
- Rebuilt the public Ministries page as a read-only position/description card catalogue with no hierarchy controls.
- Replaced the project logo with the exact official logo image uploaded by the user; it remains the local offline fallback while a database logo can override it online.
- Reworked Community Posts so visitors see published posts and can like them without signing in; sign-in is shown only after “Post your own” is selected.
- Replaced the post image URL input with an image file picker in the public posting form and administrator editor; removed the publication-status field from the admin post form.

## 13 November 2026 — Leadership hierarchy continuation
- Public hierarchy options now merge location values from both Membership and Ministries records, so leaders can appear even when no member record has yet supplied that location.
- Sub-Zones are grouped under their recorded state/area headings.
- Training Secretary and Chapter Coordinator details now use compact expandable profile chips with photo/name and available description.
- The supplied official `casor-logo.jpg` is retained as the local offline logo asset.

## 2026-11-13 — Ministry leadership ordering
- Made the existing **Ministry Positions** spreadsheet tab the authoritative ordering source for ministry office titles.
- Ministry Positions now load in the same top-to-bottom row order as the spreadsheet (rather than newest-first).
- Leadership profile records are sorted by the matching office position's row in that catalogue, so the President appears first, followed by Vice President, Vice President II, Elect-Com Chairman, General Secretary, Assistant General Secretary, and the remaining offices in the exact spreadsheet sequence.
- Unknown/new office titles remain visible after catalogue-listed positions; equal-ranked records retain their existing relative order.
- Applied the ordering centrally in `apps-script/Code.gs`, covering the public ministry catalogue, public leadership pages and the admin saved-record list.
- This is a code change only; the live Google Spreadsheet/Apps Script deployment has not been accessed or tested from this environment.

## 2026-11-13 — First-release usability refinements

- Administrator success/error notices now dismiss automatically after five seconds; starting a new admin form clears an older notice.
- The Leadership editor's Position field is now a dropdown populated from the same `Ministry Positions` spreadsheet catalogue used by the public Ministries page. It does not accept new free-text positions.
- Selecting an approved position pre-fills the Leadership Description from that catalogue; the administrator can edit the description before saving.
- The administrator Leadership form now hides Ministerial designation unless `Are you a ministerial staff?` is set to Yes. The default is No.
- Executive Entry now uses the same approved-position dropdown, removes the unneeded State / area field, and conditionally displays Ministerial designation only for Yes.
- The Ministries page now renders its supplied office catalogue immediately, including when offline. When the spreadsheet is reachable, saved descriptions are merged into the visible catalogue and additional database positions are appended without losing the offline baseline.
- Community post cards now show Like / Unlike state independently for each post and refresh that state after member sign-in. Backend likes remain keyed by member email and post ID.


## 2026-11-13 — Final defense refinements
- Added password visibility toggles to member, admin, developer-code and post-login password fields.
- Added Student Executive / Ministerial Staff category selection to Executive Entry.
- Added the separate MinisterialStaff data tab and admin management module.
- Changed office position inputs to searchable suggestions with free-text custom-position support.
- Added Training Secretary profiles from MinisterialStaff to hierarchy headings.
- Simplified student registration, made session mandatory, and added profile photo upload.
- Linked student registration to existing Membership records by email or phone, with safe student fallback for chapter membership display.


## Continuation changes (post-baseline work)
- Public community posts are readable and likeable without sign-in; a browser visitor can like each post once. Posting now checks the submitted full name and email against StudentRegistrations and no longer requires a member-account password.
- Event status decisions update only the status and timestamp; they do not revalidate or request event dates. Public event cards calculate days remaining or show that the date has passed.
- Student Registration now requires date of birth. A new Birthdays page groups student birthdays from Today through seven days ahead, with profile-photo viewing/download and optional composition using an admin-uploaded birthday template.
- Added a single Founder profile backed by a dedicated `Founder` sheet, editable in Admin with optional date of birth/year founded and displayed on the About page with a See more biography control.
- Designated officers can invite additional officers. Only primary administrator/developer can view the officer table, edit/delete officers, enable/disable accounts, and request password-reset emails. Invitation code status is intended to remain visible for five minutes.
- Added developer master-login setup helper; primary administrator controls only developer-photo visibility, while full profile visibility is controlled using the developer authorization code.


## 2026-11-14 — Security and continuation corrections
- Kept the original Password and Executive Form Fix archive as the feature baseline and retained every original project path and source-original backup.
- Public post likes remain form-free and one-time per browser visitor/post. Posting checks StudentRegistrations by normalized full name and case-insensitive email; the UI explains that Student Registration has no password field.
- Event decisions (Cancel, Hold, Suspend, Deny, Resume) update only status/timestamp; no replacement dates are requested. Public countdown pauses while status is not Active and recalculates from the preserved dates after Resume.
- Officer invitations are available to any active designated officer, with role inheritance enforced server-side to prevent role escalation. Only Primary Admin/Developer can view or manage the directory.
- Replaced the misleading notion of retrieving a stored password with a master-authorized temporary password issuance: generated randomly, shown once to the master account, expires in 15 minutes, and requires change on first sign-in. Password hashes are never exposed.
- Fixed designated-admin enumeration to include only actual account-property keys, not reset-code/rate-limit properties.
- Founder profile save uses the dedicated singleton path; the admin table is always available for editing, the image must be uploaded from a file, and the placeholder is clearly marked and hidden until completed/enabled.
- Student records matched to Membership now retain the linked membership photo file ID for birthday image composition where available.
- Public generic post-list reads are restricted to safe post fields; private visitor/owner metadata is not returned.
- Ordinary status notices remain about 10 seconds; designated-officer invitation code notice remains up to five minutes or until module/page navigation clears it.


## 2026-11-14 — Post-testing correction pass

- Added a separate server-side Student Registration identity check for community posts. The post form now shows a registration-verified state before image upload/publication, then a publishing state; the server still revalidates identity during the final create action.
- Reduced community post card padding, grid minimum width, and image maximum height.
- Changed designated-officer password recovery to generate a short-lived reset code and return it only to the authenticated Primary Admin/Developer for manual delivery. The officer reset-code request no longer sends an email. The officer table action now displays the code for copying.
- Re-load platform settings after login and restored-session initialization so the Primary Admin-only Developer-photo visibility checkbox receives the correct enabled/disabled state.
- Improved founder profile text contrast (dark body text and gold quote), and suppresses the seeded “Founder profile — update this entry” placeholder from public display.
- Added homepage retrieval/rendering for the public Developer profile, including the visible photo, enlarged-photo modal, and photo download link.
- Added/confirmed submit-button locking for login, account activation, password change, admin record save, Developer profile save, and post publication to reduce duplicate submissions.
- No live Apps Script deployment, live spreadsheet write, Drive upload, email delivery, or browser end-to-end test was performed in this pass.


## 2026-11-14 — Event countdown, developer photo persistence, reset-code copy panel
- Public Events page countdown now measures to the programme start date, not its end date; upcoming/previous classification uses the start date as well.
- Homepage upcoming-programme count now uses programme start dates.
- Developer profile edits that change name/designation/description no longer erase an existing photo when no replacement image is uploaded. Newly uploaded developer images retain their Drive file ID and use a stable public thumbnail URL with a fallback URL.
- Developer profile description contrast and photograph presentation were strengthened on the homepage.
- Officer reset codes now appear in a dedicated selectable plain-text panel with a Copy reset code action; no image is generated or sent. The existing 15-minute expiry and manual-delivery workflow are preserved.

## 2026-11-19 — Executive Entry, Founder visibility and Admin navigation

- Updated the Executive Entry eligibility notice to: “For serving National, Zonal, Sub-Zonal executives and ministerial staff only. Please do not use this page if you are not in any of these categories.” Added a prominent gold/cream notice treatment.
- Kept the event submission form hidden until a visitor selects either Student Executive or Ministerial Staff. When enabled by the existing administrator setting, it appears below the selected executive/ministerial form with a visible gold divider and explanatory heading. The existing backend setting remains the gate for event submission.
- Corrected public Founder retrieval to return the singleton Founder record even when it is still the seeded editable placeholder. The existing `founderVisible` setting controls whether it appears; default setting remains visible. The About page now renders that record rather than filtering it out as a placeholder.
- Updated Founder presentation to a responsive side-by-side photo/details layout; CASOR logo is used as a fallback portrait only when the record has no photo URL.
- Added an `Admin Login` navigation link to the existing `admin/index.html` login page.
- No spreadsheet identity, Apps Script endpoint, deployment identity, sheet names, admin authentication, or existing modules were changed.
