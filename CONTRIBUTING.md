# Contributing to Codexus LMS

Thank you for helping build the number one learning platform.

## Workflow

1. Create a branch from `main`.
2. Run `npm install` and `npm run dev`.
3. Make your change and add or update tests in `server/tests`.
4. Run `npm test` and `npm run build`. Both must pass.
5. Open a pull request with a clear description and screenshots for visual changes.

## Guidelines

* Keep API input validated with Zod and SQL parameterized.
* Enforce permissions on the server, never only in the interface.
* Reuse the components in `client/src/components` and the tokens in `client/src/styles/global.css`.
* Write interface text in plain, friendly English.
