# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-05

### Added

- First version of the ekey bionyx integration: up to 5 named ekey functions, each a device with a binary event sensor, fed by the ekey bionyx webhooks relayed through Gladys Plus.
- Scene trigger "Fingerprint recognized", scene action "Get a function's webhook URL", configuration button "Show webhook URLs" and dashboard widget "ekey functions".
- English, French, German and Spanish manifest texts and documentation, and a new cover image.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The demo devices, the weather example and their tests from the template.

[Unreleased]: https://github.com/gboulvin/gladys-ekey-bionyx/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-ekey-bionyx/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-ekey-bionyx/releases/tag/v1.1.0
