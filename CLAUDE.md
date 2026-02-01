# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI Follow-up Helper is a Chrome extension built with Svelte 5 that helps users select text from AI chat responses (ChatGPT, Claude, etc.) and compose follow-up questions. Selected text and comments are collected into a markdown format that can be copied back to the AI.

## Commands

```bash
pnpm install      # Install dependencies
pnpm build        # Build extension to dist/
pnpm dev          # Development mode with hot reload
pnpm lint         # Run ESLint
pnpm test         # Run unit tests (vitest)
pnpm test:watch   # Run unit tests in watch mode
pnpm test:e2e     # Run Playwright e2e tests
```

After building, load `dist/` as an unpacked extension in Chrome (chrome://extensions/).

## Architecture

### Extension Structure

- **Content Script** (`src/content/`): Injected into web pages, handles text selection and UI overlay
  - Uses Shadow DOM to isolate styles from host page
  - `App.svelte` is the main component managing state
  - Components: `FloatingButton`, `InlineCommentInput`, `CommentsPanel`

- **Popup** (`src/popup/`): Extension popup UI (secondary, main features are in content script)

- **Background** (`src/background/`): Service worker for badge updates

- **Shared** (`src/shared/`):
  - `store.ts` - In-memory store for follow-up items (not persisted)
  - `messages.ts` - Chrome message types and type guards
  - `types.ts` - TypeScript interfaces

- **i18n** (`src/i18n/`): Translations (EN/ZH) using Svelte stores for reactivity

### Key Patterns

- Svelte 5 runes (`$state`, `$derived`, `$effect`) for reactivity
- Shadow DOM isolation for content script UI
- `stopPropagation()` on mouse events to prevent interference with host page selection
- Theme and locale preferences stored in localStorage

### Build System

- Vite + @crxjs/vite-plugin for Chrome extension bundling
- Manifest defined in `manifest.json`
- Unit tests in `tests/unit/`, e2e in `tests/e2e/`
