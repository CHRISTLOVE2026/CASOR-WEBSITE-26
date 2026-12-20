# Deployment checklist

1. Back up the current Apps Script project, master spreadsheet and hosted website files.
2. Compare the packaged `apps-script/Code.gs` with the live script before replacing anything. Preserve any owner-only custom functions not represented in this package.
3. Verify Script Properties: `MASTER_SPREADSHEET_ID`, `MASTER_DRIVE_FOLDER_ID`, `PRIMARY_ADMIN_EMAIL`, existing admin properties and developer access hash/salt.
4. Verify `CONFIG.MODULES` tab names against the existing spreadsheet. Do not rename existing tabs or clear data.
5. Run `setupCatalogSheets()` only after confirming the configured spreadsheet and backup.
6. Run the ministry-position initializer only after reviewing the source catalogue and confirming duplicate-safe behavior.
7. Configure/rotate developer access with `configureCasorDeveloperAccessCode()` and keep the raw code private.
8. If sending email, merge `https://www.googleapis.com/auth/script.send_mail` into the existing manifest `oauthScopes`; do not overwrite other scopes. Run the authorization helper as script owner and approve access.
9. Upload the official logo in Admin → Platform settings → Global site logo.
10. Configure developer profile details and visibility in the admin/developer-only editor.
11. Verify student registration, executive portal and executive event toggles.
12. Update the existing web app via Deploy → Manage deployments → Edit → New version. Preserve deployment ID, URL, execution identity and access policy.
13. Upload all root public pages plus `css/`, `js/`, and `admin/` to the same hosting layout; preserve relative paths.
14. Smoke-test public home, ministry fallback, live leadership hierarchy, events, books, About, membership form, student form, executive entry, member account and admin login.
15. Test event create/cancel/on-hold/suspend/resume/delete, approval capture/display, audit log and notification email warnings.
16. Confirm public endpoints never return private membership/student/admin/audit data.


## Ministerial Staff and student-registration migration
- Back up the master spreadsheet before deployment.
- Replace the Apps Script project code with the updated `apps-script/Code.gs` and deploy a new version of the existing web app.
- In the Apps Script editor, run `setupCatalogSheets()` once and authorize it. This creates the `MinisterialStaff` tab if it is missing and preserves existing tabs/records.
- Confirm the `Ministry Positions` tab still contains its office titles and descriptions. The admin and Executive Entry position inputs use it as a suggestion source while allowing custom titles.
- Test one Student Executive submission and one Ministerial Staff submission. Confirm the first lands in `Ministries` and the second in `MinisterialStaff`.
- Test student registration with an existing Membership email/phone and with a new student. Confirm both save to `StudentRegistrations`; matched entries record a Membership link, while unmatched entries remain available as student records.
- Test image upload permissions in the configured Google Drive folder.


## Developer master account (new continuation feature)
1. In Apps Script → Project Settings → Script Properties, add `CASOR_DEVELOPER_SETUP_EMAIL`, `CASOR_DEVELOPER_SETUP_PASSWORD` (minimum 16 characters), and optionally `CASOR_DEVELOPER_SETUP_NAME`.
2. Run `configureDeveloperMasterAccountFromProperties()` once from the Apps Script editor and authorize it. The helper stores a salted password hash and deletes the temporary plaintext setup properties.
3. Sign in to the admin dashboard using this developer email/password. The developer is a separate master role and is not an ordinary designated officer.
4. The existing developer profile authorization code (`CASOR_DEVELOPER_ACCESS_HASH` and `CASOR_DEVELOPER_ACCESS_SALT`) remains separate. The signed-in developer master account can save the developer profile and toggle full visibility directly; other accounts must supply the developer authorization code. Only the primary administrator can hide/show the developer photograph; only the developer authorization can hide/show the entire profile.
5. Never store or email an existing password. For a designated officer who has forgotten theirs, the primary administrator or developer can request an expiring reset code to the officer's registered email.

## Birthday and founder additions
- `setupCatalogSheets()` now creates the dedicated `Founder` tab and a clearly marked placeholder profile if the tab is empty. The founder profile is a singleton and is edited, not repeatedly added. It is hidden by default until the profile is completed and enabled in Platform settings.
- Student registration requires `dateOfBirth`; birthday data is calculated from `StudentRegistrations`, not a new birthday sheet.
- Upload the reusable birthday artwork in Admin → Platform settings → Birthday design template. The Birthday page combines the template and selected student portrait in the browser for download. Cross-origin Drive image restrictions may prevent canvas export on some browser/Drive configurations; verify after deployment.


Upload the new `birthdays.html` page to the same public hosting directory as the other HTML pages. Deploy the updated `apps-script/Code.gs` as a new version of the existing web app (preserve the deployment ID and `/exec` URL), and ensure the Drive scope is authorized for image upload/read. The existing master spreadsheet receives a `Founder` tab when `setupCatalogSheets()` is run; no birthday tab is needed.


## 14 November 2026 — additional smoke tests
- Verify `Founder` tab is created by `setupCatalogSheets()` in the backed-up master spreadsheet. Confirm it has one placeholder row only; edit that row in Admin → Founder Profile and verify a second row is not created.
- Verify Student Registration requires DOB and stores `dateOfBirth` in `StudentRegistrations`. Test birthdays on today, tomorrow, and days 2–7 using test records; remove test records after verification.
- Upload a birthday template and verify profile-photo enlargement, original download and generated graphic download on the hosted Birthday page.
- Test anonymous post read/like without any authorization panel. Like the same post twice from one browser and confirm the second request is rejected/already liked. Repeat from a separate browser only to understand the browser-identity limitation.
- Test post submission with matching StudentRegistrations email/name, case-only differences, wrong email, wrong name and a Membership-only record. Only the StudentRegistrations match should pass.
- Test event Cancel / Hold / Suspend / Deny / Resume against a test event with dates and another test event without dates. Confirm decisions do not modify dates; Resume uses the original dates for countdown.
- Test ordinary designated officer invitation and confirm the invitee inherits the inviter's role. Confirm ordinary officer cannot call adminList, edit/delete another officer, or issue temporary passwords.
- As Primary Admin and Developer, issue a temporary password to a test officer. Confirm it is visible only once in the response/status message, expires after 15 minutes, and forces password change before any other admin action.
- Confirm ordinary notices disappear after about 10 seconds and invitation-code messages remain up to five minutes or until navigating to another admin module.
- Confirm Primary Admin can change only developer-photo visibility; Developer can change full-profile visibility; another account without developer code is rejected; a different account with the developer code follows the documented authorization rule.
- Keep the production spreadsheet and Drive folder backed up. These tests should first use a test deployment/test spreadsheet; do not use fabricated IDs or overwrite live data without owner approval.
