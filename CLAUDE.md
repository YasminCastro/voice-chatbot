# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
yarn dev        # start dev server (HMR)
yarn build      # type-check + production build
yarn lint       # run ESLint
yarn preview    # preview production build locally
```

## Skills

For Vite-related tasks (config, plugins, build optimization, dev server), use the `/vite` skill.

For ML model tasks (text analysis/generation/translation, image classification/detection/segmentation, speech recognition, audio processing, multimodal AI, client-side browser inference), use the `/transformers-js` skill.

## Architecture

React + TypeScript + Vite app. Entry: `src/main.tsx` → `src/App.tsx`.

- `src/chatbot.ts` — chatbot logic module (imported by components, not a standalone script)
- `src/App.tsx` — root component, currently scaffold
- `index.html` — Vite entry point
- `vite.config.ts` — Vite config, uses `@vitejs/plugin-react` (Oxc transform)

TypeScript uses bundler mode (`moduleResolution: "bundler"`), strict unused locals/params enforced. No test runner configured yet.
