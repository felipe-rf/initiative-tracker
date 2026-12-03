# D&D 5e Initiative Tracker

This project is a **Dungeons & Dragons 5th Edition initiative tracker** built with [React](https://react.dev/). It helps Dungeon Masters and players manage combat order efficiently during their sessions.

You can find it at https://felipe-rf.github.io/initiative-tracker

## Features

- Add, remove, and reorder combatants
- Track initiative rolls and turn order
- Simple and intuitive React-based interface

## Development checks

Install dependencies with `npm ci`, then run:

- `npm run lint` to check TypeScript and React code with ESLint
- `npm test` to run the automated tests once (`npm run test:watch` starts watch mode)
- `npm run build` to type-check and create the production build

Pull requests targeting `main` and pushes to `main` run these checks and an
`npm audit` dependency check that fails on high- or critical-severity
vulnerabilities. Dependabot checks npm and GitHub Actions dependencies weekly.
A separate CodeQL workflow analyzes JavaScript and TypeScript for security
issues on pull requests, pushes to `main`, and weekly.
