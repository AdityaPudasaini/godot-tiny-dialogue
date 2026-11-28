# Tiny Dialogue v0.1.0

First release: a small, text-first dialogue system for Godot 4. Write conversations in plain `.dlg` files, drop in one runner node and the default dialogue box, and you have branching dialogue in about ten minutes.

![demo](demo.gif)

## What's included
- **Plain-text dialogue files** that diff cleanly in git: labels, speaker lines, choices, variables, conditions and jumps.
- **`DialogueRunner`**: one node, two main methods (`start`, `advance`/`choose`) and three signals (`line_shown`, `choices_offered`, `dialogue_ended`).
- **Variables** you can set and read from game code with `set_variable` and `get_variable`.
- **Default dialogue box** with a typewriter effect, keyboard/gamepad/mouse choices and an Input Map action (`dialogue_advance`). It is only a listener, so you can replace it with your own scene.
- **Helpful parse errors**: `file:line: message`, with unknown labels caught at import time.
- **Examples and docs**: a guard conversation demo, a shopkeeper dialogue, getting-started guide, syntax and API reference, custom UI guide.

## Good to know
- The `.dlg` syntax is **experimental** and may change before v1.0.
- A line directly followed by a `choice` is shown together with its options.
- Variables persist between conversations on the same runner.
- Not in v0.1: theming hooks, save/load, syntax highlighting, localization, graph editor, portraits (see the roadmap).

## Requirements
Godot 4.x. Tested on Godot 4.7 (GUT 9.7.1 for the unit tests). Earlier 4.x versions are untested; reports welcome.

## Install
Copy `addons/tiny_dialogue/` into your project, or download from the Godot Asset Library, then enable the plugin in Project Settings > Plugins. See `docs/getting-started.md`.

## Feedback
Bugs and ideas welcome as GitHub issues. Requests outside the v0.1 scope are logged for v0.2.
