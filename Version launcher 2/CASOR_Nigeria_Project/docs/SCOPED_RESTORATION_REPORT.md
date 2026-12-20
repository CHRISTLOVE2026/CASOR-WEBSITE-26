# CASOR Nigeria — Scoped Restoration Report

## Requested scope
1. Restore community post sizing to the earlier full-size presentation.
2. Restore the Founder profile on the About page and make it publicly visible by default when a real Founder record exists.
3. Set About-page body text to white on the dark blue background.
4. Leave the Developer profile layout unchanged.

## Files intentionally changed
- `posts.html`: restored sizing rules only; retained current form and JavaScript behavior.
- `about.html`: Founder card rendering and About text contrast.
- `apps-script/Code.gs`: Founder public-record selection and default visibility behavior; explicit admin visibility choice remains supported.
- `CPMP.md`: appended this scoped change record.

## Not changed in this pass
- Developer profile layout.
- Officer invitation/reset workflow.
- Events, registration, memberships, posts backend, permissions, spreadsheet schema, Drive folder, deployment ID, or API endpoint.

## Validation
Static syntax and archive checks are performed before packaging. Live Google Sheets/Drive and hosted-page behavior require deployment and cannot be certified from this local build. A real Founder name/designation/photo must exist in the existing Founder record; the code does not fabricate personal details.
