# D&D Toolkit

A single React 19 app that brings the monster list, spell list, and character
sheet together behind a simple tool-selection page.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run build` to type-check and create a production build.

## Project structure

- `src/app`: application shell, navigation and shared account state.
- `src/features`: character sheets, monsters and spells, each with its own
  components, domain logic and feature-specific API code.
- `src/services`: Firebase initialization.
- `src/shared`: reusable UI, account dialogs and theme tokens.

The features use separate D&D API clients and retain scoped styles while
they are integrated into the application shell.

The theme preference applies to the whole toolkit. On first use, an existing
spell, monster, or character theme is adopted in that order if present.

## Firebase account features

All tools share one Firebase sign-in. Signing in or out in any tool applies
across the toolkit. Without configuration, tools remain available as guests.
To enable account features, put the Firebase settings in a local `.env.local`
file:

```dotenv
REACT_APP_API_KEY=
REACT_APP_AUTH_DOMAIN=
REACT_APP_PROJECT_ID=
REACT_APP_STORAGE_BUCKET=
REACT_APP_MESSAGING_SENDER_ID=
REACT_APP_APP_ID=
REACT_APP_MEASUREMENT_ID=
```

Do not commit `.env.local`. Saved spells use Firebase for signed-in accounts;
character sheets remain local to the browser and are not yet synced or
imported into an account. Guest spell selections are temporary. Both lists
also request spell and monster data from the D&D 5e API.
