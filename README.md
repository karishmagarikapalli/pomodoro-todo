# Pomodoro Timer & Todo List

A small React + TypeScript + Vite app that combines a Pomodoro timer with a todo list.

**Live app:** https://karishmagarikapalli.github.io/pomodoro-todo/

## Features

- **Pomodoro timer** with Work, Short Break, and Long Break modes. After each work session it
  switches to a short break, and to a long break every _N_ pomodoros.
- **Todo list linked to the timer:** pick a task to work on, give it a pomodoro estimate, and
  completed work sessions are counted against it.
- **Tags:** create colored tags, attach them to tasks, and filter the task list by tag.
- **Settings:** work, short break, and long break durations, plus the long break interval.
- **Sound toggle:** a short chime plays when a session ends. It is generated with the Web Audio
  API, so there is no audio file to download.
- **Saved in your browser:** tasks, tags, settings, and the completed pomodoro count are stored
  in `localStorage`.
- **Offline support:** the production build registers a service worker that caches the app's
  files as they load. Once you have opened the app online twice (the first visit installs the
  service worker), it keeps working offline.

## Privacy

Your data never leaves your browser. There is no backend and no account. Data is stored in your
browser's `localStorage` for this site, so it doesn't sync between devices or browsers. Clearing
site data deletes it.

## Development

Requires Node.js and [pnpm](https://pnpm.io/).

```bash
pnpm install
pnpm dev        # start the Vite dev server
pnpm run lint   # run ESLint
```

The service worker is only registered in production builds, so it never caches files during
development.

## Build

```bash
pnpm run build    # type-check (tsc -b) and build to dist/
pnpm run preview  # serve dist/ at http://localhost:4173/pomodoro-todo/
```

The app is built with `base: '/pomodoro-todo/'` (see `vite.config.ts`) so that it works on
GitHub Pages.

## Deploy

```bash
pnpm run deploy
```

This runs `predeploy` (a production build) and then publishes `dist/` to the `gh-pages` branch
with [`gh-pages`](https://github.com/tschaub/gh-pages). GitHub Pages serves the site from that
branch.
