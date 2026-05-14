# Changelog

## 1.1.0 - 2026-05-11

### Added

- Added Phase 5 release audit documentation with quality gate, security, accessibility, and APK evidence.
- Added secure Supabase user scoping for `app_storage` through anonymous-authenticated `auth.uid()` ownership.

### Changed

- Hardened Android release configuration: signing credentials now come from Gradle properties or environment variables.
- Disabled Android app backup and cleartext traffic for the release manifest.
- Improved keyboard and screen-reader support for navigation, settings actions, form controls, favorites, history items, and tarot cards.

### Verified

- `npm run build`
- `npm test`
- `npm run test:coverage`
- `npm run typecheck`
- `npm run lint` (0 errors; existing warnings remain)
- `npx cap sync`
- `gradlew assembleRelease`
- `apksigner verify --verbose`
