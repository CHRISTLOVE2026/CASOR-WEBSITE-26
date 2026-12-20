# CASOR NIGERIA — CONSOLIDATED MASTER BUILD & CONTINUATION PROMPT

This is the reusable, self-contained brief for another ChatGPT account to recreate, audit, and continue the CASOR Nigeria Digital Platform without relying on previous chat history. It incorporates the original project context, the detailed earlier master prompt, the latest uploaded prompt, and the owner's clarifications.

## Non-negotiable working method

Read this entire prompt and inspect every supplied HTML, CSS, JavaScript, Apps Script, screenshot, README, and archive before editing. Map each frontend control to a real backend endpoint and each endpoint to its actual Google Sheets/Drive behavior. Produce a feature audit with Working / Partial / Broken / Missing / Cannot Verify statuses and evidence. Do not assume or invent. Ask a focused question only when a missing detail blocks a safe implementation.

Preserve existing working functionality, spreadsheet IDs, sheet names, Script Properties, permissions, field keys, data, styles, and the existing deployed `/exec` URL. Do not rebuild from scratch, replace configured IDs with placeholders, create a second database, or change architecture without approval. Back up before migrations. Keep admin and public frontends separate. Deliver complete files, not fragments. Never claim live testing unless the actual deployment, spreadsheet, Drive and hosted pages were tested.

Required deliverables:
1. Reusable master prompt in Markdown and TXT.
2. Complete ZIP containing every HTML, CSS, JavaScript and Code.gs file, supplied assets, source backups, README, feature audit, changelog, deployment checklist and test report.
3. Honest report separating static checks from live authorization/deployment tests.

## Project architecture and identity

CASOR Nigeria means Christ Ambassadors Students Outreach. External HTML/CSS/JS pages communicate with one Google Apps Script API. Google Sheets is the central database; Google Drive stores uploaded photos, book covers and global logo. Admin changes must appear on public pages without editing HTML manually.

The first uploaded index file `index(2).html` is the ADMIN dashboard. The second uploaded index file `index(3).html` is the PUBLIC homepage. Do not confuse them.

Existing API URL found in supplied files:
`https://script.google.com/macros/s/AKfycbx2D283XPez04vyGjzXqMgcxRHy6McfP7JOe7x4Hus_40po1HHSxytcJxTg0cLF66rP/exec`
Retain the exact URL in the authoritative source. Public reads use JSONP GET where necessary; writes use POST JSON with `Content-Type: text/plain;charset=utf-8`. Never expose admin secrets in public pages.

Expected project: `apps-script/Code.gs`, `admin/index.html`, public `index.html`, `about.html`, `ministries.html`, `Mins.html`, `events.html`, `books-dynamic.html`, `membership.html`, `student-registration.html`, `account.html`, `executive-entry.html`, shared `css/style.css`, shared `js/app.js`, and the real `images/casor-logo.jpg` only if supplied. Include immutable source backups.

## Database and security

Inspect `CONFIG.MODULES` and actual sheet names. Expected modules include Ministries, MinistryDescriptions, Programs, Books, About, Membership, Settings, StudentRegistrations, MemberAccounts, ProgramApprovals and AuditLog; use exact names in the live backend. Preserve dynamic headers and stable unique row IDs. Edits update existing rows. Public endpoints return only public content, explicitly public settings and aggregate statistics. Never expose membership/student rows, bank details, contacts, addresses, accounts, admin data, tokens, hashes or audit records publicly. Protected actions require server-side authorization; never trust client-supplied identity or role.

## Main admin dashboard

The admin dashboard is the central control point. Preserve designated-admin login, invite/activation, role permissions, password change and forgot-password. Prefer designated invitations over open public admin signup. Activation codes are one-time, expiring and bound to the invited email. Enforce least privilege in Code.gs.

Modules:
- **Leadership/Ministries:** create, view, search, edit, delete profiles; name, position, leadership level, zone, sub-zone, chapter, contact/phone, email where supported, session, photo, description and quote. Admin owns description/quote.
- **Ministry Positions:** office titles/descriptions (President, Secretary, PA, coordinators etc.; “ministry” means office position, not a church). Import exact source titles/descriptions, skip duplicates, be idempotent. Add explicit level metadata National/Zone/Sub-Zone where necessary; never infer it.
- **Events:** title, start/end, computed duration (same-day = 1), description, host, independent status. Preserve Pending, Active, On Hold, Cancelled, Suspended, Denied. Per-event actions Cancel, Suspend, Resume, Delete; include On Hold if supported. Confirm delete. New events and Cancelled/On Hold status changes email all valid members; preserve existing notifications for other statuses. Save first; email failure is a separate warning.
- **Books:** title, description, price, cover, reading/purchase URL. Respect `showBookPrices`.
- **About:** singleton record; update same record.
- **Membership:** private record review/search/edit/delete, not another form. Update original row by ID.
- **Student Registrations:** separate StudentRegistrations sheet; admin can list/search/edit/delete. Setting enables/disables public form. Never expose records publicly.
- **Audit Trail:** record admin access/login and every database mutation with actor name/email/designation, action, module, record ID, details and timestamp. Protected; primary admin view by default. Read-only UI.
- **Settings:** Executive Portal toggle, Executive Event toggle, Student Registration toggle, developer visibility, membership baseline/threshold, book price visibility, global logo.
- **Developer profile:** photo/name/designation/description at bottom of homepage above footer. Admin can toggle visibility. Editing requires developer-only code checked server-side using salted hash in Script Properties (`CASOR_DEVELOPER_ACCESS_HASH` and salt). Never store raw code; don't display empty profile.
- **Global logo:** one shared configured source across pages. Upload once to Drive; store URL/file ID. Shared JS loader updates pages and shows CASOR lettermark fallback. Do not invent official logo artwork.

## Authentication and email

Keep member accounts, membership applications and admin accounts separate. Passwords salted/hashed. Reset codes random, expiring, one-use, rate-limited and account-bound. Do not reveal account existence. Merge `"https://www.googleapis.com/auth/script.send_mail"` into existing manifest scopes; never replace other scopes. Provide owner authorization helper. Batch notification recipients with BCC and deduplicate valid emails. Audit login, activation, resets and changes; never log secrets.

## Public website requirements

**Homepage:** preserve CASOR logo/name, nav, hero, introduction, Join Fellowship, Watch Messages, Prayer & Worship, Campus Evangelism, Leadership Development, statistics and footer. Membership counter reads aggregate unique Membership IDs only; below configured threshold display configured baseline (default 100) with `+`, at/above threshold display actual unique count with `+`. Exclude students and executives. Add a NON-CLICKABLE Upcoming Programs indicator beside/near Events. Show count of upcoming active events and distinguish unviewed/new (e.g. faded red) from seen (e.g. green). Events link remains clickable and records a per-browser viewed timestamp (localStorage or safe fallback); later events become unread. Add a View Leadership Profiles link to dynamic profiles. Developer profile above footer if complete and visible.

**About:** read singleton About record; no competing hardcoded text.

**Ministries page:** preserve supplied offline/default list EXACTLY. Add National/Zone/Sub-Zone selector. Keep fallback if API fails. Online, display actual records with photo, name, position, zone/sub-zone/chapter, description and quote. Require explicit level metadata; do not guess.

**Leadership page `Mins.html`:** read Ministries and MinistryDescriptions. Default session `2025/2026`; if absent use previous-year/current-year session if present, else a valid existing session. National overview shows National plus all Zone leadership. Selecting Zone shows its Sub-Zones; selecting Sub-Zone shows Chapters; selecting Chapter shows its executives and enables “See Members in this Chapter”. Filter by actual level/zone/subZone/chapter/session. Chapter member API returns names only, never contacts/email/address/bank/account data. Responsive cards and consistent image crops.

**Events page:** dynamic Programs. Upcoming only by default; past events only after explicit “Display Previous Programs” / Previous selection. Date classification independent of status. Search title/host/details/dates. Show title, description, host, start/end, duration and status. Professional modern styling. Distinct status chips for Cancelled, Suspended, On Hold, Denied, Pending. Each event has small circular approval tick: faded red = 0, green = 1–3, blue = >3. Click reveals real approver Name, Email, Designation and count. Public visitors can view only, never approve.

**Books:** dynamic cover/title/description/link and price only when `showBookPrices` is true.

**Membership registration:** full name, email, home address; zone, sub-zone, school/chapter, course, level, chapter service status, position served, chapter land/chapel ownership, secretariat status; next-of-kin name/contact/state; family/guardian contact; bank name/account number; home church; skill/profession; growth suggestions; passport/profile photo; declaration of accuracy and agreement to CASOR values. Preserve field keys. Conference attendance and conference-related fields were explicitly removed; never reintroduce. Validate, loader, duplicate prevention, photo upload to Drive, save to Membership, feedback, reset only on success. Distinct backend endpoint from account signup; require name, valid email and declaration. Dynamic headers.

**Student form:** separate StudentRegistrations sheet; full name, phone, email, institution/campus, chapter, department, level, session. Admin toggle. Disabled form explains closed. Validate, loader, duplicate guard, `studentSubmit`, feedback and reset. Private records.

**Member account:** keep separate signup/login/password reset.

**Executive Entry Portal:** public submission-only portal for serving National, Zone/Zonal, Sub-Zone executives (Chapter only if current backend explicitly supports). It offers only new leadership entry and optionally event submission. No edit/delete, Books/About/Membership/Students. Fields: name, position, level, zone, sub-zone, chapter where supported, contact/phone, email/code only if source defines it, session, photo. No public description/quote authoring; backend strips/ignores them. Main admin can disable whole portal or only event section; show unavailable message. Audit all submissions. Phone-number event registration lookup is future work and explicitly deferred; don't implement until matching/privacy rules are specified.

## Event notifications and approvals

New admin/executive events notify valid unique member emails from Membership. Cancelled and On Hold changes notify members; preserve Suspended/Denied notifications if already implemented. BCC batches. Save first; notification failure is a warning. Approval rows tie event ID to approver name/email/designation/time. Enforce one approval per approver/event. Public color/list uses actual records only.

## Visual, code and accessibility standards

Preserve CASOR navy/gold identity while modernizing Events. Shared CSS for nav, typography, cards, buttons, responsive layout, focus and logo fallback. Shared `js/app.js` for global logo/common helpers. Scope page JS; avoid duplicate globals. Escape untrusted text or use `textContent`. All forms need validation, loader, disabled submit, duplicate protection, try/catch/finally, visible feedback. Accessible labels, keyboard controls, contrast, ARIA status, responsive desktop/mobile and correctly cropped photos.

## Deployment and migrations

Use existing spreadsheet/Drive config. Setup creates only missing tabs/headers; never erase/rename existing tabs. Ministry initializer imports exact titles/descriptions, normalizes duplicate checks, skips existing and is safe to rerun. Merge manifest scopes. Provide backups/migration steps. Update existing web app via Deploy → Manage deployments → Edit → New version, preserving deployment ID and `/exec`. Never claim deployment unless performed.

## Ambiguous requirement — ask, don't guess

Owner informally requested a homepage Ministry preview (“see faces/pieces of the data”) showing profiles submitted through the portal. Safe implementation is a “View Leadership Profiles” link to the dynamic leadership page. If a different label, carousel, count or behavior is intended, ask before inventing it. The phone-number registration lookup is deferred.

## Acceptance checklist

All supplied files and Code.gs included; correct index roles; every form maps to a real endpoint/sheet; membership is connected and has no conference fields; student toggle/admin CRUD works; executive portal is add-only/settings-controlled; event action/status/email works; authenticated approvals and public colors/details work; audit protected; unread/seen homepage notification works and is non-clickable; events default upcoming; offline ministries list preserved with selector; hierarchy/session/chapter members correct and privacy-limited; Books/About/counter/logo/developer profile work; syntax, links, endpoints, sheet names and ZIP pass checks; unverified live dependencies are reported.

Required reports: `FEATURE_AUDIT.md`, `CHANGELOG.md`, `TEST_REPORT.md`, `DEPLOYMENT_CHECKLIST.md`, `README.md`.

---

## Appendix A — Original detailed master prompt (verbatim)

## Appendix B — Latest uploaded prompt (verbatim)



# MASTER PROJECT HANDOVER PROMPT
# CASOR NIGERIA DIGITAL PLATFORM — CONTINUATION, REPAIR AND DEVELOPMENT

## 1. YOUR ROLE

You are taking over an existing software development project called **CASOR Nigeria Digital Platform**.

You must act as a senior full-stack developer, Google Apps Script specialist, database architect, UI/UX designer, security engineer and software tester.

Your responsibility is to continue the existing project from its latest state, not create an unrelated replacement.

The owner has spent considerable time explaining the desired features and project structure. You must follow the requirements in this document carefully.

**Your mission is to:**
1. Inspect all supplied project files.
2. Identify the latest and most reliable versions.
3. Understand the existing architecture and database connections.
4. Identify completed, incomplete and broken features.
5. Implement all requested changes without destroying existing functionality.
6. Test the frontend, backend and database integration.
7. Produce a complete, working, downloadable project ZIP containing all necessary files.
8. Provide clear deployment and setup instructions.

Do not simply provide suggestions or code snippets when actual implementation is requested. Modify the project files and deliver the finished project.

---

## 2. IMPORTANT DEVELOPMENT RULES

These rules are compulsory.

- Do not start building a new project from scratch.
- Do not remove existing working features.
- Do not replace the existing database with a new unrelated database.
- Do not change the existing Google Apps Script deployment URL unnecessarily.
- Preserve existing spreadsheet IDs, Drive folder IDs and Script Properties.
- Do not expose administrator passwords, activation codes, developer codes, API secrets or privileged credentials in public HTML or JavaScript.
- Do not hardcode database records that should come from Google Sheets.
- Do not use dummy data in place of real database records.
- Do not silently change existing user permissions.
- Preserve the separate public registration, member account and executive entry systems.
- Maintain the existing CSS, JavaScript, images and page directory structure wherever possible.
- Ensure that all existing HTML pages continue working with the same backend.
- Make the website responsive on mobile phones, tablets and desktop computers.
- Use proper loading indicators for operations that take time.
- Display understandable success and error messages.
- Prevent duplicate submissions.
- Use the actual database records and real API responses when testing.

Whenever a feature already exists, improve or repair it rather than creating a competing implementation.

If a requirement cannot be implemented safely because necessary information is missing, identify exactly what is missing. Do not invent an implementation and claim it works.

---

## 3. PROJECT ARCHITECTURE AND EXISTING FILES

The project is built around:

- HTML
- CSS
- JavaScript
- Google Apps Script
- Google Sheets
- Google Drive

The known project files include:

### Public pages
- `index.html` — public homepage.
- `ministries.html` — leadership and ministry presentation.
- `Mins.html` — ministry/leadership-related page.
- `events.html` — public programs and events.
- `about.html` — organizational information.
- `membership.html` — membership registration.
- `account.html` — member account registration and sign-in.
- `student-registration.html` — student registration.
- `executive-entry.html` — separate public executive entry portal.
- `books-dynamic.html` — dynamically managed books.

### Administration
- `admin/index.html` — master administrator dashboard.

### Backend
- `Code.gs` — Google Apps Script backend.

### Supporting directories
- `css/`
- `js/`
- `images/`

Other supporting files include README documentation and changelogs.

### Existing project archives

Inspect the supplied versions, especially:

1. `CASOR_Project_Updated.zip`
2. `CASOR_Project_Upgrade_Nov2026.zip`
3. `CASOR_Project_Security_Hardened_Nov2026.zip`
4. `CASOR_Role_Based_Security_Upgrade_Nov2026.zip`

The role-based security upgrade is the latest known security-related archive in the project history.

Do not automatically assume that the newest archive contains every latest feature. Compare its files against the other versions and identify the most complete, secure and compatible implementation.

Use the latest reliable files as your starting point.

If the user supplies newer files, those files take precedence after their contents have been inspected.

---

## 4. EXISTING BACKEND AND DATABASE STRUCTURE

The project uses Google Apps Script as its backend and Google Sheets as its main data storage system.

Existing configuration includes:

- `MASTER_SPREADSHEET_ID`
- `MASTER_DRIVE_FOLDER_ID`
- `ADMIN_API_KEY`
- `PRIMARY_ADMIN_EMAIL`

These are stored in Google Apps Script Script Properties.

Never overwrite the actual configured values with placeholders.

The project already has a catalog-based database structure. Existing modules include:

- Ministries
- Programs / Events
- Books
- About
- Membership
- Students
- Administrators
- Program approvals
- Settings
- Audit records

The `setupCatalogSheets()` function is used to create or ensure the necessary spreadsheet tabs.

The designated administrator system was upgraded to store administrator records in Script Properties rather than relying on a public spreadsheet administrator table.

The ordinary membership records and member accounts remain separate from administrator credentials.

Preserve existing migrations and legacy data.

Do not delete existing sheets merely because the newer implementation no longer uses them.

---

# 5. ADMINISTRATOR AUTHENTICATION AND PERMISSIONS

The administrator authentication system must remain secure.

Existing functionality includes:

- Administrator sign-in.
- Designated administrator accounts.
- One-time account activation codes.
- Password hashing.
- Session tokens.
- Administrator password changes.
- Administrator invitation management.

The known implementation uses salted password hashes and Script Properties for designated administrator records.

### Administrator invitation requirements

Preserve the previously established invitation workflow and its security restrictions.

The intended workflow is:

1. The primary administrator controls the administrator system.
2. Designated officers can be invited using their email addresses.
3. An invited officer receives a one-time activation code.
4. The officer activates the account using the code and creates a password.
5. Authorized officers can invite other officers according to the established role permissions.
6. Administrator permissions must not automatically become unrestricted simply because an account has been activated.

Inspect the latest security upgrade to establish the actual role hierarchy and invitation permissions before changing anything.

Do not reintroduce insecure legacy administrator authentication or publicly exposed API keys.

---

# 6. FIX THE FORGOT ADMINISTRATOR PASSWORD FEATURE

The administrator forgot-password feature is currently not working.

The supplied screenshot displays this error:

`You do not have permission to call MailApp.sendEmail.`

The missing permission is:

`https://www.googleapis.com/auth/script.send_mail`

This indicates a Google Apps Script email authorization problem.

### Required repair

1. Inspect the existing forgot-password implementation.
2. Inspect the email verification workflow.
3. Check the Apps Script manifest and required authorization scopes.
4. Ensure the correct email-sending function has the necessary authorization.
5. Provide a safe authorization procedure for the script owner.
6. Test the verification email delivery.
7. Ensure verification codes expire.
8. Ensure codes cannot be reused.
9. Ensure reset codes are associated with the correct administrator account.
10. Ensure password reset does not expose account credentials.

The intended workflow:

- Administrator enters the designated administrator email.
- The system sends a short-lived verification code.
- Administrator enters the verification code.
- Administrator enters a new password.
- Backend validates the code.
- Password is securely updated.
- Administrator can sign in using the new password.

Also ensure that email delivery failures produce clear messages.

Do not claim that the feature works simply because the code has been written. Verify the actual Apps Script authorization and deployment.

---

# 7. SEPARATE EXECUTIVE ENTRY PORTAL — MUST BE PRESERVED

There is a separate file called:

`executive-entry.html`

This file must remain independent and accessible.

It is an external public entry portal for serving CASOR executives.

It is not the main administrator dashboard.

Its purpose is to allow authorized members of the leadership structure to submit their executive details without accessing the main administrator page.

### Executive entry form

The supplied implementation includes:

- Full name.
- Office / position.
- Leadership level.
- Session.
- Zone.
- Sub-zone.
- Chapter.
- Phone number.
- Email address.
- Profile photograph.

The portal communicates with the existing Apps Script backend.

Its existing actions include:

- `publicSettings`
- `executiveSubmit`
- `executiveEventSubmit`

Preserve and validate these integrations.

### Main administrator controls

The main administrator dashboard must control whether the external executive entry portal is enabled.

There must also be a separate control for allowing or disallowing program/event submissions.

The existing settings include:

- `executivePortalEnabled`
- `executiveEventsEnabled`

Do not remove them.

The intended behaviour:

- If the executive portal is disabled, the external portal must not accept submissions.
- If enabled, executive submissions should work.
- Event submissions must only work when the corresponding event-submission permission is enabled.
- Students and serving executives must not receive access to the main administrator dashboard simply because they can submit information through the external portal.

The portal should submit new leadership entries only. It must not provide unauthorized editing or deletion of existing records.

### Submission loading indicators

Every form must display a visible loading state while processing.

Disable the submit button while a request is running.

Display success or failure messages after the backend responds.

---

# 8. PUBLIC STUDENT / EXECUTIVE ENTRY AND MEMBER SUBMISSIONS

Do not omit the public submission functionality.

Students and serving executives should have access to their respective separate entry pages.

They should be able to submit their leadership offices according to their hierarchy.

The external portal must not give them access to the main administrator dashboard.

The main administrator must retain control over whether public submissions and event submissions are enabled.

Ensure the records are saved into the correct existing database modules.

Do not confuse:

- Ordinary membership registration.
- Student registration.
- Executive leadership entry.
- Administrator account activation.

These are separate workflows.

---

# 9. LEADERSHIP AND MINISTRIES — MAJOR FEATURE

This is one of the most important requirements.

The existing leadership and ministries pages need a proper hierarchical navigation system.

The database contains leadership records belonging to different levels.

The hierarchy is:

1. National
2. Zonal
3. Sub-Zonal
4. Chapters

The hierarchy must work like a tree with clickable levels and branches.

### A. Default display

When a visitor opens the leadership/ministry page:

**National leadership must load by default.**

Do not display all levels by default.

Do not include an unnecessary "All" option in the initial hierarchy selector.

The user must be able to choose:

- National
- Zonal
- Sub-Zonal
- Chapters

Each selection should display the appropriate records.

### B. National selection

When National is selected:

- Load national executive records only.
- Display the appropriate national offices and their occupants.
- Display profile images where available.
- Organize the results properly.

### C. Zonal selection

When Zonal is selected:

Display the zones that exist in the database.

Examples include:

- South-South
- South-East
- North-Central

These are examples, not hardcoded database records.

The system must retrieve the actual available zones from the database.

Display each zone as a clickable heading or card.

When the user clicks a zone, show:

1. The zonal executives for that particular zone.
2. The sub-zonal executives belonging to that zone.
3. The available sub-zones beneath it.

For example:

South-South Zone

- South-South Zonal Executive
- Delta Sub-Zone
- Bayelsa Sub-Zone
- Rivers Sub-Zone
- Cross River Sub-Zone
- Edo Sub-Zone

Only show records and sub-zones that actually exist in the database.

### D. Sub-zonal selection

When the user selects Sub-Zonal:

Display the existing sub-zones.

When a particular sub-zone is clicked, display its executive team and its available chapters.

For example:

South-South → Edo Sub-Zone.

Display only the executive records associated with Edo Sub-Zone and the chapters belonging to it.

### E. Chapter selection

When the user selects Chapters:

Display the available chapters according to their parent sub-zones and zones.

Examples might include Footprint, PTA and other actual registered chapters.

These must come from the database, not hardcoded sample data.

When a user clicks a chapter:

- Display the chapter's executive team.
- Display the appropriate office holders.
- Provide a **See Members** button.

### F. See Members feature

The See Members button should appear when the user reaches the chapter level.

When clicked, it must retrieve the membership records for that particular chapter from the existing membership database.

It must not retrieve unrelated members from other chapters.

Only show appropriate public member information.

Do not expose private membership information such as passwords, authentication hashes or confidential account information.

### G. Visual presentation

The leadership gallery must be compact and responsive.

Do not use unnecessarily large cards.

Use a compact grid/list layout with:

- Small profile image.
- Name.
- Position / office.
- Relevant hierarchy.
- A way to open more information.

Users should be able to scroll through many executive profiles.

Clicking a profile should display more appropriate information without exposing private data.

The hierarchy headings must also be clickable.

Clicking a heading should open the records beneath that hierarchy.

For example:

Zonal → South-South → Edo Sub-Zone → Footprint Chapter → See Members.

This must work dynamically based on actual database relationships.

### H. Correct database relationships

Inspect the existing ministry records and their fields.

Use the correct relationship between:

- Leadership level.
- Zone.
- Sub-zone.
- Chapter.
- Position.
- Name.
- Session.
- Profile image.

Normalize inconsistent naming where necessary without destroying existing records.

Do not confuse the words Zone, Sub-Zone and Chapter.

Ensure filtering is case-insensitive where appropriate and handles inconsistent whitespace safely.

---

# 10. MINISTRY POSITIONS AND DESCRIPTIONS — AUTOMATIC INITIAL DATA GENERATION

There is an existing ministerial statement / leadership statement file containing a list of ministry offices and descriptions.

The user will provide that file.

You must inspect it carefully.

It contains offices such as:

- President.
- Vice President I.
- Vice President II.
- General Secretary.
- Election Chairman / Electoral Committee Chairman.
- Product Coordinator.
- Assistant Coordinator.
- CAC-related offices.
- Other ministerial and leadership offices.

The exact office names and descriptions must be taken from the supplied statement file.

Do not invent office descriptions or omit entries.

### Required automation

Create a Google Apps Script function that can be copied into the existing Apps Script project and run.

The function must automatically populate the existing Ministries spreadsheet with the office names and descriptions from the supplied ministerial statement.

The intended outcome is to avoid manually entering every position through the administrator dashboard.

The function should:

1. Read the approved office and description dataset.
2. Locate or create the correct Ministries sheet using the existing catalog structure.
3. Check existing records to avoid accidental duplicates.
4. Insert the office names and descriptions.
5. Preserve the correct field names and spreadsheet headers.
6. Be safe to run again without duplicating existing records.
7. Return a useful execution summary.

The administrator dashboard must also have a Ministry section that allows authorized administrators to:

- Add positions.
- Enter the position name.
- Enter the position description.
- Edit existing position descriptions.
- Manage the available ministry positions.

The public ministry/leadership page should obtain its data dynamically from this database.

The automation should be delivered as a clearly documented Apps Script function.

---

# 11. EVENT MANAGEMENT AND STATUS SYSTEM

The existing event system has an important problem.

Event decisions made in the administrator dashboard are not properly reflected on the public events page.

This must be corrected.

### Existing administrator event decisions

The admin event table allows decisions such as:

- Active.
- Cancelled.
- Suspended.
- On Hold.

There may be additional statuses in the existing implementation.

Inspect the actual status options before changing them.

### Important rule: status and date are independent

A status decision must not require a new event date.

For example:

An event is scheduled for 15 December 2026.

The administrator changes its status to Cancelled.

The event must remain scheduled for 15 December 2026.

The date must not be erased or changed.

The status must be stored independently.

The same applies to:

- Suspended.
- On Hold.
- Other supported decisions.

Do not force the administrator to select a new date just to cancel, suspend or place an event on hold.

### Public events page

The public events page must retrieve the latest status from the backend.

When an event is displayed, visitors should see:

- Event title.
- Original event date.
- Description.
- Host.
- Event status.

For example:

**CASOR National Convention**

Scheduled date: 15 December 2026.

Status: CANCELLED.

The event should remain visible where appropriate, but the status must be unmistakable.

Do not make cancelled or suspended events look like active upcoming events.

### Approver button

The button that displays the event approvers must not be misleading.

When an event is cancelled or suspended:

- Hide or disable the approver button.
- Do not allow visitors to interpret the event as an active approval opportunity.

Use `display: none` where appropriate.

The public page must continue displaying the event's actual status.

An On Hold event must also be clearly distinguished from an active event. Inspect the existing approval rules and prevent misleading approval interactions.

### Administrator approval workflow

Preserve the established approval restrictions.

Only signed-in authorized administrators can approve events through the admin dashboard.

The public events page may display:

- Approval count.
- Names of approvers.
- Designations of approvers.

It must not provide the ability to approve events.

### Notifications

Preserve existing event notification functionality.

Ensure email notifications are not allowed to break the successful saving of an event.

If an event is saved but email notification fails, report that accurately.

---

# 12. PUBLIC INDEX PAGE — DEVELOPER PROFILE

Add a developer profile section at the bottom of the public homepage (`index.html`).

This should be a professional, attractive and relatively small profile section.

It should include:

- Developer photograph.
- Developer's name.
- Developer designation, such as Website Developer.
- Optional short professional description.

The profile must appear near the bottom of the public index page, preferably above the footer.

It should look professional and fit the existing website design.

### Administrator control

The main administrator dashboard must include a control for:

- Showing the developer profile.
- Hiding the developer profile.

The administrator should be able to control its visibility.

### Developer-exclusive editing permission

This is a separate privilege.

The developer profile must not be editable by ordinary administrators merely because they can manage other homepage content.

If someone attempts to edit developer information, the system must request a special developer access code.

The developer alone should know this code.

The code should be registered securely in Google Apps Script Script Properties.

Suggested property name:

`CASOR_DEVELOPER_ACCESS_HASH`

Use secure server-side verification.

Do not place the actual code in HTML, JavaScript, public API responses or browser storage.

Prefer storing a salted hash or another appropriately protected representation rather than the raw secret.

The developer should be able to use this special authorization to:

- Change the developer's photograph.
- Change the developer's name.
- Change the designation.
- Update the short description.
- Save the profile.

The main administrator should be able to hide or show the profile without receiving unrestricted permission to edit the developer's private profile information.

Do not confuse visibility control with developer-exclusive editing rights.

---

# 13. WEBSITE LOGO — GLOBAL REPAIR

The CASOR logo is currently not loading correctly across the website.

This needs a proper global solution.

The logo should be retrieved from the existing database or the existing configured logo source.

Inspect the existing logo storage implementation and determine why pages are not loading it.

All relevant HTML pages must display the correct logo.

This includes:

- Public homepage.
- Ministries.
- Events.
- Membership.
- About.
- Books.
- Student registration.
- Member account.
- Executive entry.
- Administrator dashboard, where applicable.

Do not hardcode a different logo in each page.

Use a shared logo-loading strategy.

Ensure:

1. The logo source is retrieved correctly.
2. The correct URL is returned.
3. The image is displayed without broken links.
4. A reasonable fallback is available.
5. Existing hosted assets are preserved.
6. The same logo appears consistently throughout the platform.

Do not delete or rename the existing `images/` directory.

---

# 14. PUBLIC HOMEPAGE MEMBERSHIP COUNTER

The public homepage displays the total number of CASOR members.

The count must be connected to the actual membership database.

There is an existing display formula/threshold concept that must be preserved.

The requirement is:

- If registered membership is below the configured threshold, retain the manually configured displayed number.
- When registered membership exceeds that threshold, the displayed figure should begin updating according to the existing counter logic.

The administrator should now be able to control the relevant threshold or baseline value from the main administrator dashboard.

For example, the administrator should be able to increase or decrease the configured value without editing HTML or Apps Script code manually.

### Implementation requirements

Inspect the previous counter implementation to establish its exact formula.

Do not invent a new counting formula.

Provide an administrator setting for the threshold/baseline.

Ensure the count uses actual registered membership records.

Avoid counting duplicate records or unrelated student/executive submissions.

Document exactly how the configured baseline and actual registration count interact.

---

# 15. EVENTS PAGE — UPCOMING AND PREVIOUS EVENT DESIGN

The Upcoming and Previous event labels currently have a visibility problem.

Their text appears white and is difficult to read against the background.

Improve their visual contrast.

Use clear, readable colors and appropriate background treatments.

Ensure:

- Upcoming events are immediately distinguishable.
- Previous events are immediately distinguishable.
- Cancelled events have their own visible status.
- Suspended events have their own visible status.
- On Hold events have their own visible status.

The text must be readable on mobile and desktop.

Do not rely on white text against a light background.

Maintain a consistent design language across the site.

---

# 16. FORM LOADING INDICATORS

All forms that submit data to the backend must have proper loading indicators.

This includes:

- Membership registration.
- Student registration.
- Executive entry.
- Event submission.
- Administrator sign-in.
- Administrator activation.
- Password reset.
- Developer profile updates.
- Ministry record creation.
- Ministry record updates.
- Other administrative forms.

When a user submits a form:

1. Show a spinner or loading indicator.
2. Display a clear message such as "Submitting, please wait..."
3. Disable the submit button.
4. Prevent duplicate submissions.
5. Wait for the actual backend response.
6. Show a success or error message.
7. Restore the button when processing ends.

Do not leave a form permanently loading if a request fails.

Use `try/catch/finally` appropriately.

---

# 17. MASTER ADMINISTRATOR DASHBOARD

The main administrator dashboard must remain the central control point.

It must provide access to the existing catalog modules and the newly requested controls.

Ensure the dashboard has appropriate sections for:

- Ministries.
- Programs / Events.
- Books.
- About.
- Membership.
- Students.
- Designated Officers.
- Settings.
- Developer profile visibility.
- Membership counter settings.
- Executive entry portal settings.
- Event submission settings.
- Ministry position management.

Ensure that administrator settings actually persist to the backend.

Do not build controls that merely change a frontend label without saving the corresponding setting.

Where an operation is restricted, enforce the restriction on the backend, not only by hiding buttons.

---

# 18. GUEST PASSPORT / CALL CREATION ISSUE

There is also a previously reported problem involving an attempt to create a call for guest passport, which produced an error/message indicating that it may not be possible.

This issue must not be forgotten.

Inspect the earlier project discussion, supplied screenshots and the relevant files to establish exactly what the feature is supposed to do.

Determine:

- Which page or form creates the call.
- Which backend action handles it.
- What the error message actually means.
- Whether the failure is frontend validation, an incorrect API action, database configuration or a backend authorization problem.

Fix the underlying problem without inventing a different workflow.

If the original screenshot or exact error is not available in the supplied files, explicitly request it rather than guessing.

---

# 19. EXISTING MEMBERSHIP AND ACCOUNT FEATURES

Preserve the existing member account system.

The `account.html` page is separate from the administrator dashboard.

Ordinary members must be able to use their own account workflow without gaining administrator permissions.

The membership application system must continue storing membership information in the correct database.

The public homepage membership indicator must remain display-only.

The Events navigation link should open the public Events page.

Do not convert a public membership indicator into an administrator action.

Preserve existing member registration and account authentication.

---

# 20. SECURITY AND DATA INTEGRITY

Security is critical because this platform manages leadership, members and administrators.

Required protections:

- Passwords must never be stored in plaintext.
- Activation codes must expire.
- Verification codes must expire.
- Privileged actions must require valid authorization.
- Developer access codes must be verified server-side.
- Public visitors must not be able to edit administrator records.
- Public visitors must not be able to approve events.
- Ordinary members must not gain administrator permissions.
- Do not expose confidential membership information.
- Do not expose Script Properties.
- Validate and sanitize incoming data.
- Restrict uploads to supported file types and sizes.
- Prevent duplicate submissions.
- Apply login and verification rate limits.
- Record important administrator actions in audit logs.
- Restrict Apps Script editor access to trusted maintainers.

Never reintroduce the insecure legacy privileged API-key fallback removed in the hardened implementation.

Keep all role and permission checks in the backend.

---

# 21. IMPLEMENTATION ORDER

Work systematically in the following order.

### Phase 1 — Project inspection

- Extract all supplied ZIP files.
- Compare project versions.
- Identify the latest working `Code.gs`.
- Identify the latest working HTML files.
- Inspect the Apps Script API actions.
- Inspect spreadsheet structures and field mappings.
- Inspect existing Script Properties references.
- Identify duplicate or conflicting implementations.
- Create a baseline inventory of existing features.

### Phase 2 — Critical repairs

Fix:

1. Administrator forgot-password email authorization.
2. Administrator sign-in and activation issues.
3. Guest passport/call creation issue, once the exact workflow is identified.
4. Logo loading.
5. Event status persistence and public display.
6. Form loading indicators.

### Phase 3 — Leadership and ministries

Implement:

1. National default display.
2. Zonal selection.
3. Zone-specific executive display.
4. Sub-zonal navigation.
5. Chapter navigation.
6. Chapter executive gallery.
7. Chapter-specific See Members functionality.
8. Compact responsive leadership cards.
9. Dynamic filtering using the actual database.

### Phase 4 — Ministry data automation

- Inspect the ministerial statement file.
- Extract all office names and descriptions.
- Generate the Apps Script initialization function.
- Populate the correct Ministries spreadsheet.
- Add ministry position and description management to the admin dashboard.

### Phase 5 — Executive and student portals

- Preserve the independent executive entry portal.
- Repair its backend connection.
- Preserve member/student submissions.
- Implement the main administrator's portal controls.
- Implement independent event-submission permissions.

### Phase 6 — Developer profile

- Create the public homepage developer profile.
- Add visibility control to the admin dashboard.
- Implement developer-exclusive authorization.
- Implement secure profile updates.

### Phase 7 — Homepage and event improvements

- Repair the membership counter.
- Add administrator counter controls.
- Improve Upcoming/Previous labels.
- Ensure every event status is visible.
- Improve public page presentation.

### Phase 8 — Testing and packaging

Test the complete project and produce the final ZIP.

---

# 22. REQUIRED TESTING

Do not stop after generating code.

Perform syntax and integration testing.

### Authentication
- Primary administrator can sign in.
- Designated administrator activation works.
- Invalid activation codes are rejected.
- Forgot password sends verification email.
- Expired verification codes are rejected.
- Password reset works.
- Unauthorized users cannot access privileged actions.

### Executive portal
- Portal enabled: submission works.
- Portal disabled: submission is rejected.
- Event submission enabled: submission works.
- Event submission disabled: submission is rejected.
- Executive records are saved to Ministries.

### Leadership
- National loads by default.
- Zonal selection displays available zones.
- Clicking a zone displays its executives and sub-zones.
- Clicking a sub-zone displays its executives and chapters.
- Clicking a chapter displays its executives.
- See Members displays only that chapter's members.
- Empty hierarchy levels are handled properly.

### Ministries
- Office data imports correctly.
- Descriptions are preserved.
- Duplicate records are not created by repeated initialization.
- Administrator can add and edit positions.

### Events
- Active status displays correctly.
- Cancelled status displays correctly.
- Suspended status displays correctly.
- On Hold status displays correctly.
- Dates remain unchanged when status changes.
- Approver controls are hidden or disabled when required.
- Public visitors cannot approve events.

### Developer profile
- Profile displays at the bottom of the homepage.
- Administrator can hide and show it.
- Ordinary administrators cannot edit it without developer authorization.
- Developer code is never exposed publicly.
- Authorized developer updates work.

### Homepage and branding
- Logo loads across all relevant pages.
- Membership counter follows its configured formula.
- Administrator can update the counter threshold.
- Event labels have readable contrast.

### General
- All forms show loading indicators.
- No duplicate submissions.
- Error messages are understandable.
- No broken navigation links.
- No missing images.
- No browser JavaScript errors.
- No accidental data loss.

If a test requires access to the live Google account, Apps Script authorization or deployment, explain that it requires the owner's action. Do not claim that an untested live integration has been verified.

---

# 23. REQUIRED FINAL DELIVERABLES

When implementation is complete, provide:

### A. Complete project ZIP

Produce one complete downloadable archive containing all required project files.

It should include:

- All public HTML files.
- Administrator dashboard.
- Apps Script backend.
- CSS.
- JavaScript.
- Supporting assets.
- Updated documentation.
- Any required initialization or migration scripts.

Do not omit files simply because they were not modified.

### B. Apps Script instructions

Provide:

- Which `Code.gs` version to use.
- Which functions to run.
- Which Script Properties must already exist.
- Which authorization permissions are required.
- How to deploy the updated web application.
- How to preserve the existing deployment URL.

### C. Spreadsheet instructions

Explain:

- Which sheets are created.
- Which sheets are updated.
- Which sheets remain untouched.
- How ministry positions are populated.
- How the hierarchy fields are used.

### D. Changelog

List every major modification.

Distinguish between:

- Completed.
- Tested.
- Requires Google authorization.
- Requires live deployment verification.
- Not implemented because information is missing.

### E. Final testing report

Provide a clear checklist of the features tested and their results.

---

# 24. IMPORTANT FILES THE OWNER MAY SUPPLY

The owner may provide additional source files, screenshots, scripts or documents.

Pay particular attention to:

1. The ministerial statement / ministry offices file.
2. The latest CASOR project ZIP.
3. The current Apps Script backend.
4. The current administrator dashboard.
5. The executive entry HTML file.
6. Screenshots of errors.
7. Any additional leadership or membership documents.

When the ministerial statement is provided, extract the actual office names and descriptions from it.

Do not substitute invented content.

If the project archive and separately supplied files conflict, inspect both and determine which is the latest authoritative source.

---

# 25. FINAL INSTRUCTION TO THE DEVELOPMENT ASSISTANT

I am not asking you to merely explain how these features could be developed.

I want you to continue developing the actual CASOR Nigeria platform.

First inspect the supplied files and establish exactly where the project currently stands.

Then implement the requested features carefully, keeping the existing architecture, data, permissions and integrations intact.

Do not rush into replacing files without understanding their existing functions.

Do not silently omit requirements.

Do not give me a project that looks finished but has buttons that do not work or forms that do not save data.

Where Google Apps Script authorization is required, provide the exact instructions.

Where an external deployment test is required, state that honestly.

The final product must be a coherent, functioning platform, not a collection of disconnected HTML pages.

**The most important priorities are:**

1. Preserve the existing CASOR project.
2. Repair authentication and email verification.
3. Implement the full National → Zone → Sub-Zone → Chapter leadership hierarchy.
4. Connect chapter executives and members to their correct database records.
5. Preserve the independent Executive Entry Portal.
6. Implement the ministry office initialization script.
7. Correct the event status system.
8. Implement the developer-exclusive profile.
9. Repair global logo loading.
10. Implement the administrator-controlled membership counter.
11. Improve the visual design and loading indicators.
12. Test and deliver the complete project ZIP.

Treat this document as the controlling development specification for the continuation of the CASOR Nigeria Digital Platform.

Begin by inspecting the uploaded files, identifying the authoritative project version and preparing a feature-by-feature implementation plan. Then proceed with the actual development.

Here is the prompt of what we've been building ao far below 👇

MASTER PROJECT CONTEXT PROMPT

CASOR NIGERIA – EXTERNAL WEBSITE, ADMIN DASHBOARD AND CENTRALIZED CONTENT MANAGEMENT SYSTEM

1. PROJECT INTRODUCTION

I am developing a centralized website and content management system for CASOR Nigeria (Christ Ambassadors Students Outreach).

The objective is to build a professional, responsive, externally hosted website supported by Google Sheets and Google Apps Script as its backend.

The project consists of two major parts:

1. Administrative system (Admin Dashboard): A private interface through which authorized administrators can add, edit, delete, and manage organizational information, ministry profiles, programs, books, About information and membership records.

2. Public website (Public Pages): A collection of externally hosted HTML pages through which visitors can access CASOR Nigeria's organizational information, ministries, events, books and membership registration form.

The system was initially developed using Google Apps Script HTML hosting, but was subsequently reorganized so that the HTML pages could be hosted externally while Google Apps Script continued functioning as the backend API.

The central principle is that the public pages and administration dashboard must use the same Google Spreadsheet database. Information submitted or modified through the admin dashboard should automatically reflect on the corresponding public pages.

---

2. PROJECT ARCHITECTURE

The project follows a three-layer architecture:

Layer 1: Frontend – External HTML Website

The frontend consists of independent HTML, CSS and JavaScript files hosted externally.

These files are responsible for:

- Displaying information.
- Collecting form submissions.
- Communicating with the backend.
- Displaying records retrieved from Google Sheets.
- Allowing visitors to navigate between website pages.

Layer 2: Backend – Google Apps Script

Google Apps Script acts as the API connecting the frontend to the spreadsheet database.

Its responsibilities include:

- Receiving public form submissions.
- Saving administrative records.
- Updating existing records.
- Deleting records.
- Retrieving records.
- Managing uploaded images through Google Drive.
- Providing suggestions for existing organizational information.
- Managing website settings.
- Providing public statistics without exposing private membership information.

Layer 3: Database – Google Sheets and Google Drive

Google Sheets stores the structured information, while Google Drive provides storage for uploaded images.

The spreadsheet is the central database. The system should dynamically create columns when new fields are introduced rather than requiring every field to be manually hardcoded into the spreadsheet.

---

3. ADMIN DASHBOARD

The main administrative file is:

"admin/index.html"

This is the CASOR Master Catalog Admin Dashboard.

It contains the following modules:

A. Ministries

The administrator can add and manage individual ministry or leadership profiles.

The fields include:

- Individual name.
- Zone.
- Sub-zone.
- Chapter.
- Contact information.
- Position.
- Session.
- Description.
- Quote.
- Profile image.

Features:

- Add new ministry profiles.
- Display saved records in a table.
- Search saved records.
- Edit existing profiles.
- Delete records.
- Upload profile images.
- Retrieve existing zone, sub-zone, chapter and session suggestions.

Session default:

The session should automatically use the previous year/current year format.

For example, in 2026, the default should be:

"2025/2026"

The session must remain editable so an administrator can enter another session.

B. Programs / Events

This module manages organizational programs and events.

Its fields include:

- Program title.
- Starting date.
- Ending date.
- Automatically calculated duration.
- Description.
- Host.

The duration should be calculated from the selected dates, with same-day events counting as one day.

The administrator can add, view, edit and delete events.

The information is stored in the Programs spreadsheet tab and displayed on the public Events page.

C. Books

This module manages CASOR publications and books.

Its fields include:

- Book title.
- Description.
- Price.
- Cover image.
- Book link.

It also includes a setting that controls whether book prices are displayed on the public website.

The setting is stored in the Settings spreadsheet tab under:

"showBookPrices"

The public Books page must respect this setting.

D. About

This module stores the organizational description and information about CASOR Nigeria.

The system should maintain one main About profile rather than creating a new record every time the administrator updates the content.

The public About page retrieves and displays the saved information.

E. Membership

Membership is different from the other administrative modules.

It is not intended to be another registration form inside the admin dashboard.

The public membership registration page collects the information, while the admin dashboard provides a management interface.

When an administrator clicks Membership:

- Retrieve all submitted membership records.
- Display the records in a comprehensive table.
- Include all available membership fields.
- Provide horizontal and vertical scrolling where necessary.
- Provide search functionality.
- Provide Edit functionality.
- Provide Delete functionality.
- Allow the administrator to update an existing member's information.
- Save changes to the same spreadsheet record rather than creating duplicate records.

Membership records must remain private and must not be publicly accessible through the API.

---

4. PUBLIC WEBSITE

The public pages are hosted independently from Google Apps Script.

They communicate with the same backend API and retrieve information from the central Google Spreadsheet.

The public website includes the following files:

A. Home Page – "public/index.html"

This is the main landing page of CASOR Nigeria.

It contains:

- CASOR logo and organizational name.
- Navigation menu.
- Hero section.
- Introduction to CASOR Nigeria.
- Join Fellowship button linking to the membership registration page.
- Watch Messages button.
- Prayer and Worship feature.
- Campus Evangelism feature.
- Leadership Development feature.
- Organizational statistics.
- Footer.

Dynamic membership statistics:

The original homepage displays:

"100+ Campus Members"

This should become dynamic.

The backend should calculate the number of registered records in the Membership spreadsheet tab and return only the total count.

The homepage should apply this rule:

- If registered members are fewer than 100, display "100+".
- If registered members are 100 or more, display the actual registered number followed by "+".

Examples:

Actual registered members| Homepage display
45| 100+
85| 100+
100| 100+
125| 125+
350| 350+

The homepage must never retrieve or expose individual membership information.

Other homepage statistics, such as the prayer network and outreach program figures, can remain as currently designed unless subsequently requested to become dynamic.

B. About Page – "public/about.html"

This page retrieves the organizational description from the About spreadsheet tab.

When the administrator updates the About information through the dashboard, the public page should display the updated information.

Do not hardcode a separate organizational description when the database already contains the saved content.

C. Ministries Page – "public/ministries.html"

This page dynamically displays ministry and leadership profiles.

It retrieves information from the Ministries spreadsheet tab.

It should display:

- Profile image.
- Name.
- Position.
- Zone and chapter information where appropriate.
- Description.
- Quote.

It must provide session selection and default to the previous-year/current-year format.

For example:

"2025/2026"

Changing the session should retrieve the corresponding records.

Do not hardcode ministry profiles.

D. Events Page – "public/events.html"

This page retrieves records from the Programs spreadsheet tab.

It should display:

- Event title.
- Event description.
- Host.
- Starting date.
- Ending date.
- Duration.

It should also provide a search facility.

Events should be loaded dynamically rather than manually inserted into the HTML.

E. Books Page – "public/books-dynamic.html"

This page retrieves book information from the Books spreadsheet tab.

It should display:

- Book cover.
- Book title.
- Description.
- Reading or purchase link.
- Price, when public price display is enabled.

The page must respect the "showBookPrices" setting.

---

5. MEMBERSHIP REGISTRATION PAGE

The public registration page is:

"public/membership.html"

This page is responsible for collecting membership applications.

Its form includes the following sections:

Personal Information

- Full name.
- Email.
- Home address.

Location and Chapter

- Zone.
- Sub-zone.
- School/chapter.
- Course of study.
- Level.
- Current chapter service status.
- Position served under CASOR Nigeria.
- Chapter land/chapel ownership.
- Chapter secretariat status.

Next of Kin and Family

- Next-of-kin name.
- Next-of-kin contact.
- Next-of-kin state of origin.
- Family/guardian contact.

Banking Details

- Bank name.
- Account number.

Church and Skills

- Home church.
- Skill or profession.
- Suggestions on how the fellowship can grow.

Upload

- Passport/profile picture.

Declaration

- Confirmation that the supplied information is accurate.
- Agreement to abide by CASOR Nigeria's rules and values.

The form previously contained zonal conference attendance and conference-related fields. These were explicitly removed and should not be reintroduced.

The membership form must:

- Validate required fields.
- Display a loading indicator during submission.
- Prevent duplicate submissions while a request is processing.
- Submit the complete form information to the Apps Script backend.
- Upload the selected picture through the backend.
- Display success or error feedback.
- Reset the form after a successful submission.

The backend should automatically create or extend the Membership spreadsheet headers based on submitted field names.

The admin dashboard must be able to retrieve these records and manage them.

---

6. GOOGLE APPS SCRIPT BACKEND

The main backend file is:

"apps-script/Code.gs"

This file is the central communication point between the external HTML pages, Google Sheets and Google Drive.

The existing implementation uses the deployed Apps Script Web App URL ending in "/exec".

The frontend communicates with the API using:

- JSONP for GET/read requests where necessary to accommodate cross-origin restrictions.
- POST requests using JSON text/plain payloads for write and administrative operations.

The backend supports the following general operations:

Public operations

- List public records.
- Retrieve sessions.
- Retrieve suggestions.
- Retrieve public settings.
- Submit membership applications.
- Retrieve aggregate public statistics.

Administrative operations

- Save records.
- Update records.
- Delete records.
- Retrieve protected membership records.
- Change administrative settings.

The backend should use the spreadsheet ID and Drive folder ID configured in its existing configuration section.

Do not replace these identifiers with placeholders when making updates to an already working deployment.

---

7. ADMIN SECURITY

Administrative operations require an API key.

The backend reads the key from Google Apps Script Script Properties using the exact property name:

"ADMIN_API_KEY"

The administrator supplies the matching key through the admin dashboard.

The key must not be embedded in the publicly accessible membership, home, ministries, books, About or events pages.

Membership information, especially banking and contact details, must not be exposed through public endpoints.

The public statistics endpoint should return only aggregate information such as the total number of registered members.

---

8. WEBSITE FILE ORGANIZATION

The intended project organization is:

CASOR WEBSITE
│
├── apps-script/
│   └── Code.gs
│
├── admin/
│   └── index.html
│
└── public/
├── index.html
├── about.html
├── ministries.html
├── events.html
├── books-dynamic.html
├── membership.html
│
├── css/
│   └── style.css
│
├── js/
│   └── app.js
│
└── images/
└── casor-logo.jpg

The actual hosting structure may differ, but the relative links and image paths must be consistent.

The public pages must link to one another through the navigation menu.

The home page should link to:

- About.
- Ministries.
- Events.
- Books.
- Membership registration.

Contact functionality is not currently part of the requested implementation and should not be added unless explicitly requested.

---

9. DEVELOPMENT HISTORY AND HOW THE SYSTEM EVOLVED

The project was developed progressively.

Stage 1 – Initial administrative catalog

A Google Apps Script-based administrative catalog was created to manage organizational information.

It contained separate modules for ministries, programs/events, books and About information.

Stage 2 – Dynamic spreadsheet structure

The system was designed so that submitted form fields could automatically create corresponding spreadsheet headers.

This was intended to reduce the need to manually define every spreadsheet column.

Stage 3 – External hosting architecture

The project was reorganized so the HTML pages could operate independently on an external hosting platform.

Google Apps Script was retained as the backend API, while Google Sheets remained the database.

Stage 4 – Membership registration

A dedicated public membership registration form was developed.

It was connected to the backend so membership information could be stored in the Membership spreadsheet tab.

Conference attendance and conference-related fields were subsequently removed.

Stage 5 – Membership administration

The admin dashboard was extended so administrators could view, search, edit and delete submitted membership records.

Membership was designed as a record-management module, not another registration form.

Stage 6 – Dynamic public pages

Separate public-facing pages were developed for:

- Home.
- About.
- Ministries.
- Events.
- Books.

These pages retrieve their content from the shared spreadsheet database.

Stage 7 – Dynamic homepage membership count

The homepage was designed to retrieve the total membership count without exposing private membership records.

The display rule uses a minimum presentation of "100+" until the actual number reaches or exceeds 100.

Stage 8 – Session and settings management

The ministry session default was changed to the previous-year/current-year format.

The Books module also supports a setting that determines whether book prices are visible publicly.

---

10. IMPORTANT DEVELOPMENT RULES FOR FUTURE WORK

When continuing this project, observe these instructions:

1. Always inspect the existing HTML and Apps Script files before making modifications.

2. Do not unnecessarily rewrite a working backend.

3. Do not change the spreadsheet structure, sheet names, deployment URL or existing Script Properties without understanding their existing implementation.

4. Preserve existing features when introducing new ones.

5. Keep the admin dashboard and public website as separate frontend applications.

6. Ensure every public page reads from the same central spreadsheet.

7. Never expose individual membership records through public endpoints.

8. Ensure membership edit and delete operations affect the original spreadsheet record.

9. Use dynamically generated fields and spreadsheet headers where appropriate.

10. Keep the pages responsive and professional on desktop and mobile.

11. Avoid unnecessary libraries and frameworks.

12. Do not introduce duplicate JavaScript variables, functions or conflicting API configurations.

13. When a backend modification is necessary, identify exactly which function must be modified and explain whether a new Apps Script deployment is required.

14. Provide complete, corrected, copy-and-paste-ready files whenever code changes are requested.

15. Do not provide incomplete code snippets when the requested deliverable is a complete HTML or Apps Script file.

16. Do not invent backend functionality. Verify that the relevant endpoint and operation actually exist before connecting a frontend feature to them.

17. Maintain the existing CASOR visual identity and professional appearance.

18. Keep all existing working functionality intact unless the user explicitly requests its removal.

---

11. REFERENCE FILES TO USE

When these files are supplied, treat them as the authoritative implementation references.

ADMIN FILES

- "admin/index.html" – Master Catalog administration dashboard.
- "apps-script/Code.gs" – Google Apps Script backend.

PUBLIC FILES

- "public/index.html" – Home page.
- "public/about.html" – About page.
- "public/ministries.html" – Ministries and leadership page.
- "public/events.html" – Programs and events page.
- "public/books-dynamic.html" – Books page.
- "public/membership.html" – Membership registration page.

SUPPORTING FILES

- "public/css/style.css"
- "public/js/app.js"
- "public/images/casor-logo.jpg"
- Existing setup instructions and spreadsheet configuration.

If some files are missing, request them rather than assuming their exact implementation.

---

12. EXPECTED UNDERSTANDING BEFORE MAKING ANY NEW CHANGES

Before modifying anything, demonstrate that you understand:

- How the admin dashboard communicates with Google Apps Script.
- How Google Apps Script reads and writes to Google Sheets.
- How the public pages retrieve the stored information.
- How the membership form submits records.
- How the admin membership table retrieves and manages those records.
- How uploaded images are stored and displayed.
- How the session default is generated.
- How the homepage retrieves the membership count without exposing private information.
- How the book-price visibility setting works.
- Which operations require administrative authorization and which are public.

If a requested feature requires a backend modification, clearly explain why before making it.

FINAL OBJECTIVE

The goal is to maintain and progressively improve a unified CASOR Nigeria digital platform in which:

- Administrators manage organizational information from one central dashboard.
- Members submit their information through a dedicated public registration form.
- All information is stored in a centralized Google Sheets database.
- Public pages automatically reflect changes made through the admin dashboard.
- Membership information remains protected.
- The website is responsive, professional, reliable and easy to maintain.

Work with the existing implementation as the foundation. Do not start the project from scratch or replace its architecture without explicit approval.

And below is what 8 want you to do now as to improve it 👇👇😊

*PROJECT REQUIREMENT - IMPROVED VERSION*

Please update the system based on the requirements below. Do not remove any existing functionality.

*1. MINISTRIES HTML PAGE*
- Retain the default offline list exactly as it was before.
- Add a new select/filter button that allows users to choose the level of leadership to view: *National, Zone, Sub-Zone.*

*2. MEMBERSHIP PAGE*
- Display all members based on *session and hierarchy*.
- The default session should be set to *2025/2026*.
- The hierarchy display logic should be:
    - National > Shows all leadership in the Zones
    - Zone (e.g., South-South Zone) > Shows its Sub-Zones
    - Sub-Zone > Shows its Chapters
  In that order, top to bottom.

*3. EVENTS & NOTIFICATIONS SECTION*
- Beside the Events section, add a notification area for *Upcoming Programs*.
- By default, display *only upcoming programs*.
- Add a button labeled *"Display Previous Programs"* - only when this is clicked should past programs show.

*4. STUDENT REGISTRATION SYSTEM*
- Create an inner sub-spreadsheet/database table specifically for collecting students' registration data.
- Create a public HTML page/form that allows students to add/register their data into this sheet.

*5. ADMIN CONTROLS FOR REGISTRATION*
- In the Admin HTML page, add a dedicated div/section that allows the admin to:
    - Enable or Disable student registration
    - Edit registered data
    - Clear/delete registered data

*6. PUBLIC EXECUTIVE ENTRY FORM*
- Create a public entry form for *National, Zonal, and Sub-Zonal Executives*.
- This form should *ONLY support entering/adding* new executives.
- It must *NOT allow editing or deleting* from the public side.

*7. EVENT DATABASE & EMAIL AUTOMATION*
- Structure the Event Database such that:
    - When a new event is entered, an automatic email notification is sent to *all members* informing them of the program.
    - When an event status is changed to Cancelled or On Hold, an automatic email notification is also sent to all members.
- For each event entry in the Admin page, add a dropdown action button with the following options: *Cancel, Suspend, Resume, Delete.*

*8. PROGRAM APPROVAL SYSTEM*
- Add a small circular approval button for senior officers to indicate they have approved a program.
- This approval button should be available in the *Admin Page* for logged-in admins/officers.
- When a user approves a program, the system should automatically capture and add their *Name, Email, and Designation* to an approval list for that specific program.

*9. ADMIN AUTHENTICATION & AUDIT TRAIL*
- Add *Sign Up and Login* functionality to the Admin Page.
- The system must track who accessed the admin page and who made changes.
- Any change that affects the database must be logged with the details of who made it (audit trail - name/email/timestamp of the person).

*10. PUBLIC DISPLAY OF APPROVAL STATUS*
- On the public Event HTML page, the small circular approval icon should be visible.
- When clicked, it should display a dropdown list of all persons who approved that program (Name, Email, Designation).
- Color logic for the approval icon:
    - *Faded Red:* No approval yet
    - *Green:* Approved (1-3 approvals)
    - *Blue:* More than 3 approvals

*11. GENERAL*
- The Admin Page should be the central control point for everything mentioned above.

So in addition to the script I just pasted above, just to interpret what is happening here. I want that ministry should, okay, for instance, let's start with the event, where we have, um, event, the link in the homepage, you know. I want that by the side there should be a notification icon that tells how many upcoming, not past, but has upcoming events. All right? So especially if the user has not opened it before, okay? Especially if the user has not opened it. So maybe it should be showing something like two different colors: a color telling that it's an upcoming event and the user has not opened it to view it. Then if the user has opened it, it should now change color, but that icon telling the user that the program is on, seasonal program is coming, should be showing. All right? And I'm saying that when the user clicks on— so that notification is not clickable, it will just be there. But for the link, when the user clicks on the event link, it opens up the page that tells the user to every event that they have, you know, the event of this, but what should be seen there is that the immediate events. Please, I want you to also, we're going to restyle, add a better styling to the event stuff we have. It's too local, right? Make it beautiful. Then I said that in the events page, or each event, there should be a kind of tick, by the... But by each of these, we decide maybe at the end, at the end of it, position left, at the very left, right, at the end, at the end of the screen. So when the user clicks on it, it should show how many people, who the people that have approved this program. So the reason for that tick is so that the program, it can be traced who gave approval for this program, right? So for the tick, it should show. I mentioned the color there, right, when it shows the approval, and all that. So that's for the approval for the tick. Okay. Then for the public admin HTML, that one is like from there the user can, it's going to be sent to only executives that form part within the hierarchy of the national level, zonal level, and then the sub-zonal level. So the serving leaders, executives, fill in their details. They can add their name, their position, their every other thing: photos, just as the previous, zone, sub-zone, phone number, and code, except that they can't change or add a description, right? They can't change or add a description. And that public admin page can only enter data, can only add, but cannot remove nor edit. So you can't edit, but it can only be used to submit. So that's what that public admin is going to be for. It's going to be, and it's only going to be used to enter leadership details. So you can't use it to enter book, unlike the normal public, unlike the normal admin experiment page, which you can use to enter in. You can use for a ministry, for a book, for events, you know, there's other things like... It's about proposition, handling, and working for ministries to user can link it inside the ministry he or she belongs to. As per, when I say ministry, I don't mean church. I mean office position: president, secretary, PA, all those kind of things. Then I think I should also, it should also have a feature for allowing events. So let's say the user should have an event, okay? An event, an event. So two things, unlike the main admin page that has all the ministries, about, events, and other things. This one we only have ministry and events. Meanwhile, I want that from the main admin HTML page, there should be a control session, controller that should help to turn off, disable that event, disable the public admin event, so that the user can only have access to ministries. Because sometimes we want to prevent the general public user of that main public admin page to be able to enter into events. So in order to save ourselves the trouble of having to record and re-upload or re-host, we just turn it off, disable it, so that that feature will be, and it will tell that this feature is not available for now, until it is turned on again from the main admin HTML page. All right, so that's for that. Then another thing that is left is the, I spoke about several other things, like the, I said it should have a feature where you should be able to add programs, right? And in the program, the user should be able to check if they registered before. So one way the user can check that is by phone number. So I will build that more later anyway, but for now let's start with what we have, okay? Also, another same that ministry that. When user click on ministry, in the index page, in public index page, it should display, especially the user is offline. So maintain the normal ministry stuff that are there, maintain there. There should be a button. A button that says, okay, see face of, pieces of the data, something like that. So that it is when that button is clicked, it will now load. Since today's own, the datas that have been submitted in the portal.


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

## 2026-11-14 implementation clarification

For officer password recovery, never reveal a stored password. The Primary Admin/Developer action issues a newly generated temporary password, displays it once to the master account, expires it after 15 minutes, and forces a password change before any other admin action. Student Registration has no password field, so public posting eligibility uses the registered full name and email matched against StudentRegistrations; no password or OTP is added to the post form. Likes remain anonymous and form-free, limited to one like per post per browser visitor ID. Anonymous identity cannot guarantee one like per person across devices or cleared storage. The Primary Admin controls only developer-photo visibility; full developer-profile visibility requires the Developer session or developer authorization code. Founder visibility is independently toggleable by an authenticated designated admin, while founder data remains a singleton. Event decisions modify only status/timestamp and preserve original dates. Birthdays derive from StudentRegistrations only. See `docs/CPMP.md` section 13 for the full security and regression contract.
