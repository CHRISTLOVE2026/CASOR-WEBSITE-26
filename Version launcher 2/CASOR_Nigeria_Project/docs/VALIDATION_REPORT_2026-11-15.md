# CASOR Nigeria — 15 November 2026 targeted fixes

## Baseline and preservation
- Baseline: `CASOR_Nigeria_Scoped_Restoration_2026-11-14.zip`.
- Existing project directory and all 48 baseline archive entries retained; one validation report and CPMP addenda added.
- `source-originals/` was not edited.
- Existing Apps Script `/exec` endpoint, spreadsheet/Drive configuration mechanism, sheet names, and deployment identity were not changed.

## Implemented
1. Homepage Join Fellowship button now links to `membership.html`.
2. Membership form submits through the existing `membershipSubmit` API action to the existing `Membership` sheet/module. Added `attendConference` and `conference` fields. Existing fields, file upload, loader, duplicate-submit prevention, and notice behavior retained.
3. Founder visibility defaults to visible for a real Founder record unless the Settings sheet explicitly says `founderVisible=false`; About page rendering handles boolean/string visibility and a missing image URL without hiding the text profile.
4. Developer profile visibility precedence: once Developer explicitly enables the full profile, that choice overrides the Primary Admin's photo-only hide setting. Before an explicit Developer choice, the Primary Admin photo setting applies. Homepage now obeys the backend `photoVisible` value and does not override a hidden image with the local fallback.
5. Executive Entry UI stays closed unless backend settings confirm the portal is enabled. Executive event submission UI appears only when both portal and event submission are enabled. Homepage Executive Entry navigation is hidden when portal is disabled. Backend submission guards remain in place.
6. Community post mobile card/image sizing restored to the supplied large-card reference; removed the 105px mobile image cap and 360px card-width cap.
7. Shared JSONP timeout callback race fixed. A late response after the 12-second timeout now calls a harmless one-use callback rather than a deleted global, preventing `ReferenceError: casorShared... is not defined`.

## Validation results
- `node --check` on Apps Script `Code.gs`: PASS.
- `node --check` on `js/app.js`: PASS.
- Active inline JavaScript blocks across HTML pages: 15 checked, 0 syntax failures.
- Mocked backend contract assertions: 5 passed (Founder default-visible / explicit-hidden, Developer ON overrides admin photo-hide, Developer OFF hides full profile/photo, membership form fields route to `Membership`).
- Static membership API/route contract: PASS (`membershipSubmit` to existing CASOR `/exec`; no foreign Apps Script endpoint introduced).
- Static Executive Entry gates: PASS (portal gate and separate event gate in frontend; backend checks remain).
- ZIP integrity and baseline file inventory comparison: PASS.

## Not performed
- No live Apps Script deployment or Google authorization.
- No live Google Sheets write/read test, Drive image access test, MailApp test, or production browser/mobile E2E test.
- Existing live Founder record and its actual photo were not available for inspection here; public display requires that the real Founder row and image remain in the connected spreadsheet/Drive.

## Deployment note
The static website files and Apps Script backend both changed. The updated static project must be uploaded to the existing website host, and the updated `apps-script/Code.gs` must be copied into the existing Apps Script project and deployed as a new version of the existing web app deployment. The `/exec` deployment URL itself is preserved in the source.
