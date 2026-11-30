# D&D Toolkit

A single React 19 app that brings the monster list, spell list, and character
sheet together behind a simple tool-selection page.

[Open D&D Toolkit](https://henek123.github.io/DnD-whole-project/)

## Run locally

```sh
npm install
npm run dev
```

Use `npm run build` to type-check and create a production build.
The project is migrating incrementally to TypeScript. Strict checking applies
to TypeScript files; JavaScript files are not yet type-checked.

With Node.js 24 or newer, run the character and API boundary tests with:

```sh
node --test src/features/characters/domain/characterSheet.test.js src/features/monsters/api/monsters.node.test.js src/features/spells/api/spells.node.test.js
```

## Deploy to GitHub Pages

1. In GitHub, open the repository's **Settings > Pages** and set the build
   source to **GitHub Actions**.
2. To enable account features, add the `REACT_APP_*` settings listed below as
   repository secrets under **Settings > Secrets and variables > Actions >
   Secrets**. They are not loaded from your local `.env` file.
3. Add your Pages hostname (for example, `henek123.github.io`) to Firebase
   Authentication's authorized domains.
4. Push to `main`, or run **Deploy to GitHub Pages** from the Actions tab. The
   workflow builds with the Pages base path and publishes the resulting site.

Although stored as GitHub secrets, Firebase web configuration is included in
the public browser build and can be seen by visitors. Never put private
credentials in these settings. Use Firebase Security Rules and appropriate API
key restrictions to protect your project. Without the configuration, the
deployed app runs as a guest. Browser-local character sheets and guest data are
not transferred from localhost to the deployed site.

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
