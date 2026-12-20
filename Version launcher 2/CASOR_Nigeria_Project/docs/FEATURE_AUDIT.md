# CASOR Nigeria feature audit — updated package

## Authoritative file roles
- `admin/index.html`: first uploaded `index(2).html`, administrator dashboard.
- `index.html`: second uploaded `index(3).html`, public homepage.
- `apps-script/Code.gs`: backend copied from the previous working handoff package, extended in this update.
- `Mins.html`: dynamic leadership hierarchy.
- `ministries.html`: original static/offline ministry/leadership list retained, with level selector and live override.
- Shared `css/style.css` and `js/app.js`.

## Backend and data map
| API / function | Purpose | Data |
|---|---|---|
| `doGet?action=list` | Public catalogue reads; blocks private modules | Ministries, MinistryDescriptions, Programs, Books, About |
| `doGet?action=stats` | Aggregate-only membership count | Membership IDs only |
| `doGet?action=publicSettings` | Public portal toggles, logo and developer profile | Settings |
| `doGet?action=approvals` | Event approval details | ProgramApprovals |
| `doGet?action=chapterMembers` | Names for selected chapter only | Membership |
| `doPost?action=membershipSubmit` | New public membership application | Membership |
| `doPost?action=studentSubmit` | New student registration, if enabled | StudentRegistrations |
| `doPost?action=executiveSubmit` | Add-only leadership entry | Ministries |
| `doPost?action=executiveEventSubmit` | Event submission when enabled | Programs |
| Authenticated `list/save/delete` | Admin CRUD | Authorized modules |
| `eventStatus` / `approve` | Event status and approval | Programs / ProgramApprovals |
| `auditList` | Primary-admin-only audit review | AuditLog |
| `logoUpdate`, `setting`, `developerProfileSave` | Platform configuration | Drive / Settings / Script Properties |

## Feature status after this update
| Feature | Status | Notes |
|---|---|---|
| Admin/public index separation | Working in package | Admin and homepage kept separate |
| Central API URL preservation | Present | Live endpoint response not verified |
| Admin designated login/activation/reset | Present in code | Requires live email and admin account test |
| Role-based permissions | Present in backend | Live role test required |
| Ministry positions management | Present | `level` metadata field added for explicit classification |
| Offline ministry list | Preserved | Copied from supplied original and retained as fallback |
| Ministry level selector | Implemented | Live filter requires explicit level metadata |
| National → Zone → Sub-Zone → Chapter hierarchy | Present | Default changed to 2025/2026; live records must be checked |
| Chapter-specific public member names | Present | Endpoint limits returned data to names |
| Public membership form → Membership sheet | Backend bridge added | Live submission/Drive upload not tested |
| Conference fields removed from membership form | Checked | No conference field remains in current membership page |
| Student registration public form | Present | Live registration setting not tested |
| Student admin list/edit/delete | Added to admin dashboard | Requires role with students permission |
| Executive entry add-only | Present | Backend strips public descriptions/quotes |
| Executive event toggle | Present | Requires live settings test |
| Event status and email notification | Present in backend | Mail authorization and delivery not tested |
| Event action dropdown | Added | Cancel, On Hold, Suspend, Resume, Delete |
| Program approvals | Present | Public API now returns email with name/designation |
| Circular approval color states | Added | Depends on live approval rows |
| Audit trail | Added primary-admin read view | Audit events depend on actual actions; live test required |
| Homepage upcoming notification | Added | Non-clickable; unread/seen state uses local browser storage |
| Homepage membership counter | Present | Aggregate-only; live count unverified |
| Developer profile section | Present | Requires developer code/profile configuration |
| Global logo loader/fallback | Present | Official logo asset was not supplied |
| Books price setting | Present | Live setting behavior unverified |
| About singleton | Present in backend/UI | Live sheet behavior unverified |

## Known limitations / dependencies
- Official CASOR logo image was not supplied; the shared lettermark fallback is used until admin uploads the real logo.
- Developer profile name, designation, description and photo were not supplied; section stays hidden until configured.
- The live spreadsheet ID, Drive folder ID, active Script Properties, admin account and manifest were not independently verified in this environment.
- No Apps Script deployment, Google Sheet, Drive or MailApp authorization was available for live end-to-end testing.
- Ministry position level classification must be populated explicitly for National/Zone/Sub-Zone filtering; no level was guessed from office names.
- Exact homepage “see faces/pieces of data” interaction was interpreted as a “View Leadership Profiles” link. Ask the owner if a different preview is intended.
- The proposed phone-number lookup for checking prior event registration was deferred by the owner and is not implemented.

## 2026-11-13 final defense refinements
- Password visibility: member account, administrator sign-in/reset/change, developer access code, and post sign-in now have working Show/Hide controls.
- Leadership entry: Student Executive and Ministerial Staff categories are separated in both the public Executive Entry portal and administrator dashboard.
- Ministerial Staff: saved in the dedicated `MinisterialStaff` tab; the staff form intentionally has no Chapter field.
- Position entry: office names are suggested from `Ministry Positions` and remain free-text fields so new positions can be entered without changing the catalogue first.
- Student registration: combined Institution/Campus + CASOR Chapter field, mandatory session, removed Study Level, profile image upload.
- Student/member relationship: student registration matches Membership by email or phone and stores a link to the existing membership record; chapter-member lookup uses Membership as primary source and StudentRegistrations as fallback.
- Leadership TS display: National, Zone and Sub-Zone Training Secretary profiles are sourced from MinisterialStaff; legacy chapter-level Training Secretary profiles can still be displayed from Ministries.


## Follow-up implementation audit — continuation batch

The following are now present in the edited source package (static/source review only; live Apps Script behavior is not verified):
- Posts: anonymous read and browser-visitor one-time like; posting checks case-normalized full name + email against StudentRegistrations, without a separate password/OTP form.
- Events: status-only write path bypasses schedule-date validation; event page calculates time remaining / today / passed.
- Officers: any signed-in officer can invite with role inheritance; primary/developer-only officer listing and management; master-only temporary password issuance with forced change; separate developer master login setup helper.
- Developer visibility: separate primary-only photo visibility and developer-code-only full-profile visibility.
- Founder: singleton `Founder` tab, admin module, upload field, About page display and visibility setting.
- Birthdays: required student DOB, public next-seven-day grouping, photo modal/download, admin template upload and browser-side image composition using a restricted Apps Script image-data endpoint.

Items requiring deployment/owner verification: run `setupCatalogSheets()` to create the Founder tab and placeholder; configure the developer master account Script Properties and run its setup helper; authorize Drive/Mail scopes as applicable; verify real sheet headers/records, email delivery, Drive permissions, hosted pages and live admin role behavior.


## 2026-11-14 — Follow-up source audit after security corrections

| Area | Source-level status | Evidence / limitation |
|---|---|---|
| Guest post read/like | Present in source | `posts.html` calls `posts`/`postLike`; backend stores one like per visitor ID + post ID under a script lock. This is browser-level, not person-level enforcement. |
| Registered-student posting | Present in source | `createPublicPost_` requires matching `StudentRegistrations` email + normalized full name; no password/OTP is asked because the registration form has no password field. |
| Event decisions | Present in source | `changeEventStatus_` writes status and `updatedAt` only. Resume maps to Active. Dates are not required by the status endpoint. |
| Event countdown | Present in source | Active events calculate from existing end/start date; non-Active statuses show countdown paused; Resume restores calculation from original dates. |
| Officer invitations | Present in source | Any active officer can invite; non-master invite inherits inviter role. Master accounts can invite ordinary allowed roles. |
| Officer directory / edit / delete / temporary password | Server-side restricted in source | `adminList`, `adminUpdateOfficer`, `adminDeleteOfficer`, and temporary-password issuance require Primary Admin or Developer. |
| Temporary password recovery | Present in source | `issueAdminTemporaryPassword_` replaces the password with a random 15-minute credential, discloses it once to the master caller, and forces change before other admin actions. Existing password hash is never revealed. |
| Admin-property enumeration | Corrected in source | Directory listing now matches only the 40-hex account-property key format, excluding reset/rate-limit property keys. |
| Founder profile | Present in source | Dedicated Founder tab, singleton saver, file upload, admin edit table, public About display and visibility toggle. Placeholder is hidden until completed. |
| Developer visibility | Present in source | Primary role can control photo only; full profile requires Developer session or developer authorization code. |
| Birthdays | Present in source | Student DOB is required; birthday data is derived from StudentRegistrations; page groups Today–7 days and supports photo/template composition. |

All rows above describe code paths only. No live spreadsheet, Drive, email or deployed Apps Script behavior was tested in this environment.
