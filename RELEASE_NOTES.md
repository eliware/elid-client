# Release Notes

## 17.0.0 — 2026-12-06

### Changed

- Use default exports for internal client modules and keep the package API stable.
- Update dependencies and repository conventions for Eliware Test 17.0.0.
- Align the package identity with repository record E-1041.
- Use `@eliware/common/log` for logger imports and types.
- Remove obsolete shared operations guidance and application responsibility notes.

## 15.0.2 — 2026-10-30

### Added

- Added safe operation debug records through `@eliware/log`.

### Changed

- Updated runtime dependencies to `@eliware/log` 15.0.1 and `jose` 6.2.14.

### Fixed

- Reject ID Tokens when `exp` is at or before the current time. Ignore clock tolerance for expiration.

## 15.0.1 — 2026-10-28

### Added

Initial baseline for the EliD server-side OAuth and OpenID Connect client package.
