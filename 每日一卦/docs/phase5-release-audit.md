# Phase 5 Release Audit

Date: 2026-05-11
Version: 1.1.0
APK: `apps/android-ui/android/app/build/outputs/apk/release/yilan-1.1.0-release.apk`

## Quality Gates

| Gate | Result |
| --- | --- |
| `npm run build` | Passed |
| `npm test` | Passed: 1002 tests |
| `npm run test:coverage` | Passed: all TS packages above 85% line coverage |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed with 0 errors; existing warnings remain |
| `npx cap sync` | Passed |
| `gradlew assembleRelease` | Passed |

Coverage summary:

| Package | Line Coverage |
| --- | ---: |
| `@yilan/iching` | 95.27% |
| `@yilan/bazi` | 93.73% |
| `@yilan/tarot` | 99.37% |
| `@yilan/ziwei` | 95.10% |
| `@yilan/astrology` | 97.05% |

## Security

| Check | Result |
| --- | --- |
| XSS scan | No runtime `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, or `new Function` use found outside documentation/generated artifacts. |
| DOM rendering | App UI uses `safeDom.html` with escaped interpolations and `replaceChildren`. |
| Android backup | `allowBackup=false`, `fullBackupContent=false` confirmed in packaged APK manifest. |
| Network cleartext | `usesCleartextTraffic=false` confirmed in packaged APK manifest. |
| Release signing secrets | Gradle reads signing values from `YILAN_RELEASE_*` environment variables or Gradle properties; no literal signing passwords are committed. |
| Supabase RLS | `app_storage` is scoped by `auth.uid()` and `user_id`; anonymous sign-ins must be enabled so public anon keys do not grant shared table access. |

## Accessibility

| Check | Result |
| --- | --- |
| Main landmarks | `main` and `nav` are present; navigation has an accessible label. |
| Active navigation | Current tab writes `aria-current="page"`. |
| Form labels | Date/time/select/text controls in browse, settings, bazi, tarot, ziwei, and quick ask flows have labels or `aria-label`. |
| Dynamic feedback | Toast uses `role="status"` and `aria-live="polite"`. |
| Modal semantics | Detail sheet uses `role="dialog"`, `aria-modal`, `aria-labelledby`, and toggles `aria-hidden`. |
| Keyboard access | Non-native interactive cards/chips/settings support `Enter` and `Space`. |

Browser automation note: the in-app Browser connection timed out during local verification. Static DOM checks and production build checks were used instead.

## Performance

| Metric | Result |
| --- | --- |
| APK size | 3.37 MiB (3.53 MB), below the 30 MB target. |
| Web assets | 1.63 MB total in `apps/android-ui/dist`; main JS gzip size 176.06 KB, CSS gzip size 8.48 KB. |
| Release signing | Verified with APK Signature Scheme v1 and v2; one signer. |
| Runtime device metrics | No connected Android device or AVD was available (`adb devices` returned an empty list), so cold-start and memory measurements were not device-measured in this workspace. |

## Release Notes

The release APK is built and signed at:

`apps/android-ui/android/app/build/outputs/apk/release/yilan-1.1.0-release.apk`

Use JDK 17 for Android builds. In this workspace the successful build used:

`apps/android-ui/android-tools/jdk17/jdk-17.0.19+10`
