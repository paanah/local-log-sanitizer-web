# SOC Log Sanitizer

A fast, local-first desktop application for Security Operations Center (SOC) analysts.
It detects sensitive data in investigation logs and incident text, allowing human-in-the-loop review before deterministic pseudonymization (e.g. `USER_01`, `IP_02`).

**Zero cloud calls. Zero telemetry. 100% Offline.**

## Features

- **Automatic Candidate Detection**: Finds IPs, emails, UUIDs, hostnames, domains, paths, and tokens.
- **Human-in-the-Loop Review**: Suggestion panel to approve, ignore, or edit tokens.
- **Manual Marking**: Right-click context menu to mark arbitrary text as a specific entity.
- **Deterministic Replacement**: `alice` always gets mapped to `USER_01`, keeping analytical value intact.
- **Smart Formatting Preservation**: Protects log keys (JSON keys, key=value, HTTP headers) so only values are touched. Overlapping spans are resolved safely.
- **Privacy-First**: Runs entirely in the browser JS engine (or Tauri wrapper), with no remote APIs.
- **Export**: Copy sanitized plain text to clipboard or export to a `.txt` file.

## Built With

- **Vite** + **React**
- **TypeScript**
- **Zustand** (State Management)
- **Vitest** (Unit Testing)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16+)
- npm (or yarn / pnpm)

### Setup & Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open your browser to `http://localhost:5173`.

### Running Tests

```bash
# Run unit tests
npm run test
```

## How to Package for Desktop

This project is built as a highly responsive web application, but it is architected to be effortlessly wrapped into a standalone desktop executable using **[Tauri](https://tauri.app/)** or **Electron**.

Since all dependencies are client-side and there is no backend server required, you can compile the static assets:

```bash
# Build static assets
npm run build
```

Then serve the `dist/` folder via your preferred desktop wrapper framework.

## Privacy Notice

This application handles highly sensitive investigation data.
It is explicitly designed to **never** make external network requests.
All processing happens synchronously in the local JavaScript runtime. Mappings are kept entirely in memory and are discarded when the app is refreshed, unless explicitly exported by the user.
