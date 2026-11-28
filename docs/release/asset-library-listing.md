# Godot Asset Library listing (draft)

Fill these in on the submission form. Check the form's current fields before submitting, as they can change.

| Field | Value |
|---|---|
| Asset name | Tiny Dialogue |
| Category | Tools |
| Godot version | 4.7 |
| Version string | 0.1.0 |
| Repository host | GitHub |
| Repository URL | https://github.com/AdityaPudasaini/godot-tiny-dialogue |
| Issues URL | https://github.com/AdityaPudasaini/godot-tiny-dialogue/issues |
| Download commit | TODO: add after tagging v0.1.0 (see below) |
| Icon URL | https://raw.githubusercontent.com/AdityaPudasaini/godot-tiny-dialogue/main/docs/icon.png |
| License | MIT |

The repo is named `godot-tiny-dialogue` because an unrelated npm package called `tiny-dialogue` exists. The addon name and folder stay `Tiny Dialogue` / `tiny_dialogue`.

## Description (paste)
A lightweight, text-first dialogue system for Godot 4. Write branching conversations in plain .dlg text files that diff cleanly in git, add one DialogueRunner node and the included dialogue box, and you have a working conversation in about ten minutes.

Features: speaker lines, choices, variables, conditions, labels and jumps; a typewriter dialogue box with keyboard, gamepad and mouse support that you can swap for your own scene; helpful error messages with file and line numbers; example scenes and full docs.

Built for game jams and solo developers who want dialogue without a big framework. The .dlg syntax is experimental in v0.1.

## Previews
Add the demo GIF (docs/demo.gif) and one screenshot of the dialogue box with choices.

## Download packaging
`.gitattributes` marks docs/, tests/, examples/ and .github/ as export-ignore, so the download contains only `addons/`. Verify by downloading the tag as a zip before submitting.
