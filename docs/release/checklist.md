# v0.1.0 release checklist

## Verify
- [x] `godot --headless --import` then `godot --headless -s tests/smoke.gd` prints the guard conversation and `met_guard = true`
- [x] Open the project in the editor; no errors on load; `examples/guard_demo.tscn` plays through (typing, skip, choices, restart)
- [ ] Rude path: choose "None of your business" first, then talk again after having met the guard
- [x] 11/11 GUT tests pass locally (Godot 4.7, GUT 9.7.1)
- [ ] Commit `addons/gut` to the repo and confirm the workflow passes in CI (uses Godot 4.7.0; if the action cannot fetch it, check setup-godot's supported versions)
- [ ] Time one new user through `docs/getting-started.md` (target under 10 minutes)
- [x] Record tested Godot version (4.7) in README, release notes and Asset Library listing

## Prepare
- [x] Final name: Tiny Dialogue; repo name `godot-tiny-dialogue`
- [ ] Record `docs/demo.gif`
- [ ] Replace YOUR-USERNAME in `asset-library-listing.md`
- [ ] Update `CHANGELOG.md`: move Unreleased to `0.1.0` with the date
- [ ] Confirm `plugin.cfg` version is `0.1.0`
- [ ] Download the tag zip and confirm it contains only `addons/`

## Release
- [ ] Tag `v0.1.0`
- [ ] Publish GitHub release using `release-notes-v0.1.0.md`, attach the demo GIF
- [ ] Submit to the Godot Asset Library using `asset-library-listing.md`
- [ ] Post in Godot community channels with the GIF and a link
- [ ] Watch issues; answer within a few days
