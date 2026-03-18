# Local Log Sanitizer

A local-first sanitization tool for SOC analysts, security teams, IT engineers, and privacy-conscious technical users.

This application helps you review and sanitize raw logs, alerts, incident notes, command lines, support text, and structured technical data before sharing them with AI tools or third parties.

It combines:
- automatic sensitive-data detection,
- human-in-the-loop review,
- deterministic pseudonymization,
- and plain-text-safe output.

Example:
- `user@example.com` -> `EMAIL_01`
- `192.168.1.1` -> `IP_01`
- `corp.local\\j.doe` -> `DOMAIN_01\\USER_01`

**Zero cloud calls. Zero telemetry. 100% local processing.**

---

## Why this tool exists

Fully automatic sanitization is useful, but not always reliable enough for real-world investigation data.

This tool is designed around a safer workflow:

1. Paste raw text into the app
2. Let the app suggest likely sensitive values
3. Review, approve, ignore, or manually adjust replacements
4. Generate sanitized output with consistent replacements across the full text

This preserves technical meaning while reducing the risk of exposing customer-identifying data.

---

## Core Features

### Automatic Candidate Detection
Detects likely sensitive values such as:
- usernames
- hostnames
- domains / FQDNs
- emails
- IPv4 / IPv6
- UUIDs / GUIDs
- bearer/basic auth values
- cookies / session identifiers
- tokens / secrets
- file paths
- URL query parameters
- DOMAIN\user and UPN-like values

### Human-in-the-Loop Review
The app does not rely only on blind auto-replacement.

It provides a review workflow where the user can:
- approve suggestions
- ignore suggestions
- change the detected type
- adjust replacement behavior
- manually select text and mark it as sensitive

### Deterministic Replacement
Repeated values are replaced consistently across the full text.

Examples:
- the same username always becomes the same `USER_xx`
- the same hostname always becomes the same `HOST_xx`
- the same token always becomes the same `TOKEN_xx`

This keeps investigation context usable.

### Manual Marking and Scope Control
Users can manually mark selected text as:
- `USER`
- `HOST`
- `DOMAIN`
- `EMAIL`
- `IP`
- `TOKEN`
- `PATH`
- `FILE`
- `UUID`
- or `IGNORE`

Replacement scope can be applied as:
- this occurrence only
- all exact matches
- all normalized matches

### Flexible Workspace
The UI features fully resizable vertical and horizontal split panes. Dividers snap to sensible defaults on double-click, allowing you to easily optimize your screen real estate.

### Native Localization
The application offers native multi-language support (currently English and Azerbaijani), translating the full UI, including tooltips, context menus, and settings.

### Safe Formatting Preservation
The app is designed to preserve technical structure:
- log keys remain unchanged
- JSON keys are not modified
- HTTP headers stay readable
- key=value and key: value formats remain intact
- overlap handling avoids double replacement and corrupted output

### Plain Text Output
Sanitized output remains plain text.
The app does not introduce markdown formatting or mailto-style links.

### Privacy-First by Design
- no remote APIs
- no telemetry
- no background sync
- no hidden uploads
- all processing happens locally

---

## Typical Use Cases

This tool is especially useful for:
- SOC investigations
- incident response notes
- SIEM / EDR log review
- support escalations
- internal troubleshooting
- sharing sanitized examples with AI assistants
- preparing training or documentation data from sensitive technical text

---

## How It Works

### 1. Paste Raw Text
Paste logs, commands, alerts, JSON, HTTP traffic, or mixed technical text into the input editor.

### 2. Review Suggestions
The app highlights likely sensitive values and lists them in a suggestions panel.

### 3. Approve or Adjust
Approve, ignore, reclassify, or manually mark values before replacement.

### 4. Apply Sanitization
Generate sanitized output with deterministic tokens such as:
- `USER_01`
- `HOST_01`
- `TOKEN_01`
- `IP_01`

### 5. Copy or Export
Copy sanitized plain text or export it locally.

---

## Key Design Principles

- local-first
- analyst-controlled
- deterministic
- format-preserving
- plain-text-safe
- privacy-focused
- practical for real investigation workflows

---

## Built With

- **Vite**
- **React**
- **TypeScript**
- **Zustand**
- **Vitest**

If packaged as a desktop application, it can be wrapped using **Tauri**.

---

## Getting Started

### Prerequisites

- Node.js 16+
- npm (or yarn / pnpm)

### Install

    npm install

### Run in Development

    npm run dev

Then open:

    http://localhost:5173

### Run Tests

    npm run test

---

## Desktop Packaging

The project is designed to run fully locally and can be packaged as a desktop app using **Tauri**.

Typical build flow:

    npm run build

Then package the built app through your chosen desktop wrapper configuration.

---

## Privacy Notice

This application is intended for handling sensitive technical text.

All processing is local.
No data is sent to external services.
Mappings remain in local runtime memory unless the user explicitly exports them.

If you are working with customer data, incident data, or internal investigation notes, you remain in control of what is approved, replaced, copied, or exported.

---

## Current Focus

This project is built for trustworthy sanitization, not just aggressive automation.

The goal is to provide:
- strong automatic suggestions,
- safe manual control,
- and reliable sanitized output for real-world technical workflows.

---

## License

This project is licensed under the MIT License.
