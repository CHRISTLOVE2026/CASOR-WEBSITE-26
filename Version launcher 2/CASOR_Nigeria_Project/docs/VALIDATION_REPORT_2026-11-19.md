# CASOR Nigeria — Targeted Change Validation

Date: 19 November 2026
Baseline: `CASOR_Nigeria_Targeted_Integration_Fixes_2026-11-15.zip`

## Changes in this package

1. Executive Entry eligibility text and high-visibility notice updated.
2. Event form remains hidden until Student Executive or Ministerial Staff is selected. It is displayed below the chosen personal-details form only when the existing `executiveEventsEnabled` public setting is true and the executive portal itself is enabled.
3. Founder API returns the latest singleton record, including the seeded placeholder. Visibility remains governed by the existing `founderVisible` setting, defaulting to true. About page no longer filters the placeholder out. Founder photo and details are side by side; CASOR logo is a fallback only when there is no profile image URL.
4. Homepage navigation includes a direct link to the existing admin login page (`admin/index.html`).

## Static checks performed

- `node --check` on `apps-script/Code.gs`: passed.
- `node --check` on `js/app.js`: passed.
- 25 inline JavaScript blocks across HTML pages checked with Node: passed, 0 failures.
- Existing API endpoint and page paths retained.
- Source originals retained unchanged from baseline.

## Not tested live

No live Apps Script execution, Google Sheets reads/writes, Drive image access, external hosting deployment, or mobile browser end-to-end test was performed. After deploying, verify:

- Admin > Site Settings > Founder profile visibility on/off, then refresh About page.
- Admin > Site Settings > Executive Entry and Executive Event Submission toggles.
- Select Student Executive and then Ministerial Staff; confirm the event form appears below each selected form only when enabled.
- Open Admin Login from the public homepage and confirm the existing login screen appears.
