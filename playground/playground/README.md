# Tiny Dialogue Playground

In-browser playground for Tiny Dialogue. Static site (Vite + TypeScript, no framework), deployed to GitHub Pages.

```
npm install
npm test          # Vitest: parser, runner, and parity with the GDScript addon
npm run dev       # local dev server
npm run build     # static output in dist/
```

`src/parser.ts` and `src/runner.ts` are ports of the addon's `dialogue_parser.gd` and `dialogue_runner.gd`. They must behave identically, including error messages. The shared samples in `../tests/samples` are run by both implementations (`../tests/test_parity.gd` and `tests/parity.test.ts`). When syntax changes: change the GDScript, update the samples, then update the TypeScript.

Status: Phases 1-3 (setup, parser, runner, interface). Share links, export/import, syntax highlighting and themes come in v0.2.
