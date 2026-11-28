# Security Policy

TripDrop stores people's private photos, so security reports are taken seriously.

## Reporting a vulnerability

Please **do not** open a public issue. Use GitHub's
[private vulnerability reporting](https://github.com/anirbandasjoy/tripdrop/security/advisories/new)
with steps to reproduce and the impact you observed. You'll get a response within a few days, and credit in
the release notes if you'd like.

## Scope highlights

- Authentication and session handling (Better Auth, passkeys, 2FA, password reset)
- Authorization (member vs. super-admin permissions, photo ownership)
- Media access (previews, downloads, video streams, expiry enforcement)
- Upload validation (file signatures, size limits, direct-to-Cloudinary signing)

## Supported versions

Only the latest commit on `main` is supported.
