# v0.1.0 release checklist

## Verify
- [ ] `godot --headless --import` then `godot --headless -s tests/smoke.gd` prints the guard conversation and `met_guard = true`
- [ ] Open the project in the editor; no errors on load; `examples/guard_demo.tscn` plays through (typing, skip, choices, restart)
- [ ] Rude path: choose "None of your business" first, then talk again after having met the guard
- [ ] Vendor GUT into `addons/gut`; enable the GUT step in `.github/workflows/test.yml`; tests pass locally and in CI
- [ ] Time one new user through `docs/getting-started.md` (target under 10 minutes)
- [ ] Record tested Godot version in README, release notes and Asset Library listing

## Prepare
- [ ] Choose the final name; rename `addons/tiny_dialogue`, `plugin.cfg`, the `res://addons/tiny_dialogue/...` paths and the docs
- [ ] Record `docs/demo.gif`
- [ ] Update `CHANGELOG.md`: move Unreleased to `0.1.0` with the date
- [ ] Confirm `plugin.cfg` version is `0.1.0`
- [ ] Download the tag zip and confirm it contains only `addons/`

## Release
- [ ] Tag `v0.1.0`
- [ ] Publish GitHub release using `release-notes-v0.1.0.md`, attach the demo GIF
- [ ] Submit to the Godot Asset Library using `asset-library-listing.md`
- [ ] Post in Godot community channels with the GIF and a link
- [ ] Watch issues; answer within a few days
