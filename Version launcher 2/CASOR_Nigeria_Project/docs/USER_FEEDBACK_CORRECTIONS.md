# CASOR Nigeria — User Feedback Corrections

Date: 14 November 2026

## Explicit corrections based on the user's supplied reference image and feedback

1. **Developer profile layout:** portrait remains on the left and all profile text remains on the right at desktop and mobile widths. The previous mobile column-stacking rule was removed. The profile image and text sizes, spacing, padding, and line heights were reduced. The supplied screenshot portrait was cropped and installed as `images/developer-profile.jpg` for the local fallback.
2. **Developer profile content fallback:** when public profile settings are enabled but text settings are blank, the homepage uses the exact text shown in the user's reference: `OFUOMADEGA DIFFERENCE`, `DEVELOPER`, and `SOUTH-SOUTH ZONAL PRESIDENT / 2025/2026 SESSION`. Saved profile values still take precedence.
3. **Founder visibility:** when a complete non-placeholder Founder name and designation exist, the first public lookup now defaults visibility to on once, using `CASOR_FOUNDER_VISIBILITY_DEFAULTED` to avoid overriding later admin choices. A biography is displayed when present but is no longer a prerequisite to render the founder card. The admin editor selects the latest actual Founder row instead of blindly editing the first legacy placeholder row. The existing Founder visibility control remains available.
4. **Community posts:** feed width, card padding, gaps, image height, typography, and action-button dimensions have been reduced. Mobile cards are constrained to a narrower maximum width.
5. **Officer reset and invitation codes:** designated-officer reset codes are generated and returned to the authenticated administrator without an email call. The existing panel displays selectable text with a copy action for five minutes; the code itself expires after 15 minutes. Newly invited officers' activation codes are now displayed in the same selectable/copyable text panel for five minutes. No MailApp permission is required for either officer invitation or designated-officer reset.

## Deployment/runtime note

The source path for `adminCreateOfficer` calls `createDesignatedAdmin_`, which stores the officer and returns the activation code without calling `MailApp`. The designated-officer reset action similarly returns a code without calling `MailApp`. The reported `MailApp.sendEmail` authorization error therefore indicates the live deployment is executing a different/older backend version or a different action path. Redeploy the updated `Code.gs` to the existing deployment and verify the live endpoint is running this source. Other platform email functions (for example event notifications and member-account reset) remain separate and were not removed by this officer-flow correction.

## Validation boundary

Static source checks are performed on this package. Live Google Apps Script, Google Sheets, Drive image access, hosting, and browser end-to-end tests have not been performed from this environment. No Founder identity, biography, or photograph has been invented; a real non-placeholder Founder record must exist in the existing Founder data to display the correct person.
