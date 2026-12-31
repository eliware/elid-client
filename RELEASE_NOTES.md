# Release Notes

## 27.0.2 — 2026-12-31

### Fixed

- Allow HTTP callbacks on `localhost` and `127.0.0.1`. Keep HTTPS for other hosts.
- Update the test dependency `glob` to `15.0.20`.
- Update `node-releases` to `2.0.72`.

## 27.0.1 — 2026-12-31

### Added

- Add issuer-discovered account actions for registration, password changes, and password recovery.
- Create account authorization requests with the existing S256 PKCE flow.

### Changed

- Keep standard sign-in available when an issuer does not advertise account actions.
- Set the package patch version to 27.0.1.

## 27.0.0 — 2026-12-27

### Changed

- Update `@eliware/common` and `@eliware/test` to 27.0.0.
- Report authorization denial callbacks as `authorization_error` before transaction checks.
- Accept IPv4-mapped IPv6 loopback URLs for local HTTP development.
- Reject ID Tokens with fractional `iat` or `exp` claims.

## 26.0.0 — 2026-12-25

### Changed

- Update runtime dependency `@eliware/common` to 26.0.0.
- Update development validation to `@eliware/test` 26.0.0.
- Use lowercase `elid` in project prose and package metadata.

## 25.0.1 — 2026-12-23

### Changed

- Update runtime dependency `@eliware/common` to 25.0.1 for CLI password and token redaction.

## 25.0.0 — 2026-12-22

### Changed

- Update runtime dependency `@eliware/common` to 25.0.0.

## 24.0.0 — 2026-12-20

### Changed

- Update runtime dependency `@eliware/common` to 24.0.0.

## 23.0.0 — 2026-12-20

### Changed

- Update runtime dependency `@eliware/common` to 23.0.0.

## 21.0.0 — 2026-12-19

### Changed

- Update runtime dependency `@eliware/common` to 21.0.0.

## 20.1.0 — 2026-12-17

### Changed

- Update runtime dependency `@eliware/common` to 20.1.0.

### Fixed

- Reject empty ID Tokens and refresh tokens in provider responses.

## 19.2.0 — 2026-12-16

### Changed

- Update runtime dependency `@eliware/common` to 19.2.0.

### Fixed

- Reject refreshed ID Tokens when the subject differs from the supplied prior identity.

## 19.0.0 — 2026-12-12

### Changed

- Update package metadata with the approved description and keywords.
- Update runtime dependency `@eliware/common` to 19.0.0.
- Clarify local loopback HTTP support and identify the methods that return a `TokenSet`.

## 18.0.0 — 2026-12-11

### Changed

- Update runtime dependencies to `@eliware/common` 18.0.0 and `jose` 6.3.1.
- Update development validation to `@eliware/test` 18.0.0.

## 17.0.0 — 2026-12-06

### Changed

- Use default exports for internal client methods while preserving the public package API.
- Replace `@eliware/log` with `@eliware/common/log` for runtime logging and logger types.
- Split client settings validation and HTTP response handling into focused modules.
- Clarify package contents, authorization transactions, callback errors, and token results.
- Remove obsolete shared operations and application responsibility guidance.
- Update runtime dependencies to `@eliware/common` 17.0.0 and `jose` 6.3.0.

### Fixed

- Reject ID Tokens when expiration occurs at or before the current time, without clock tolerance.
- Require the client ID in every ID Token audience, also when a token has multiple audiences.

## 15.0.2 — 2026-10-30

### Added

- Added safe operation debug records through `@eliware/log`.

### Changed

- Updated runtime dependencies to `@eliware/log` 15.0.1 and `jose` 6.2.14.

### Fixed

- Reject ID Tokens when `exp` is at or before the current time. Ignore clock tolerance for expiration.

## 15.0.1 — 2026-10-28

### Added

Initial baseline for the elid server-side OAuth and OpenID Connect client package.
