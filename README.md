# Local Terminal MVP

Open two independent local shells in one Electron window. Each desk uses your `$SHELL`, with `/bin/sh` as the fallback, and starts in the project directory when launched with `npm start`.

## Run locally

Use macOS or a Linux desktop and Node.js 22.12 or later.

```sh
npm install
npm start
```

Desk A opens first. Select Desk B to start its shell. Try `echo hello` in each desk, then type `exit` in Desk A. Its output stays visible and Desk B remains usable. Close the window to end the remaining shell sessions.

Run `npm test` from a desktop session for the two-desk smoke test. The [TODO](TODO.md) tracks the researcher UI and backend work.
