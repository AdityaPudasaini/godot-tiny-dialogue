# Contributing

Thanks for helping! This addon aims to win on simplicity, so changes that keep the API small are the easiest to accept.

## Reporting bugs and ideas
Open an issue using the templates. For bugs, include a minimal `.dlg` file and your Godot version. Feature ideas are collected for later releases; v0.1 scope is fixed.

## Pull requests
- Keep them small and focused, and open an issue first for anything larger than a fix.
- Code style: GDScript with tabs, typed variables and function signatures where practical, no script warnings.
- Add or update tests in `tests/` (GUT) for parser and runner changes.
- Run the checks before opening a PR:
  ```
  godot --headless --import
  godot --headless -s tests/smoke.gd
  godot --headless -s addons/gut/gut_cmdln.gd -gdir=res://tests -gexit
  ```
- Update `CHANGELOG.md` and the docs in `docs/` if behavior changes.

## Scope
Out of scope for v0.1: graph editor, voice-over tools, localization tooling, Godot 3 support.
