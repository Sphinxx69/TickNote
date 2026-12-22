# TickNote

Minimalist ambient standby display with a large clock, current date, and smart recurring notes that automatically appear on scheduled days.

Live site: https://sphinxx69.github.io/TickNote/

No account, no backend, no tracking. Everything runs in the browser and persists locally in `localStorage`.

## Features

- **3 Clock Faces:** Swiss Digital (sliding numerals), Mechanical Flip (split-flap cards), and Technical Mono (with a minute progress hairline).
- **3 Themes:** Obsidian (default dark), OLED Night (true black with dim amber-red text), and Swiss Paper (minimal light).
- **Smart Recurring Notes:** Schedule notes for every day, specific weekdays (for example, Every Monday), a monthly day (1 to 31, clamped to the last day of shorter months), or a one-time date.
- **Per-Occurrence Checkoff:** Completing a recurring note marks only today's local date (`YYYY-MM-DD`). It reappears unchecked on the next scheduled day.
- **Live Midnight Rollover:** Today's notes automatically refresh at `00:00` without reloading the page.
- **True Standby Mode:** Controls fade out after 4 seconds of inactivity (cursor hides in fullscreen) and return immediately on any mouse move, touch, or keypress.
- **Hardware Protection:** Built-in Screen Wake Lock toggle and optional OLED burn-in shift (`+/-4px` every 3 minutes, active automatically in OLED Night).

## How to Use

### Add a Recurring Note (Example: Every Monday)

1. Open the live site in your browser.
2. Click the `+` button in the top-right toolbar (or press `N`).
3. Enter your note text (for example, `Review weekly tasks`).
4. Select **Weekdays** and leave only **M** selected.
5. Optionally add a 24-hour time hint (`09:00`) or pin the note.
6. Click **Create**.

The note will automatically appear every Monday and stay hidden on other days. To preview what is scheduled for any day of the week, open the Schedule Manager (`M`) or click any letter in the `M T W T F S S` strip under the date.

### Use as a Standby Display

- **Fullscreen:** Click the expand icon or press `F`. Controls and cursor auto-hide after 4 seconds.
- **Clock Focus Mode:** Click the panel toggle icon to collapse the notes column and center the clock with a compact pending note counter.
- **Keep Screen Awake:** Toggle **Screen Wake Lock** from the top bar (sun icon) or inside **Settings** (`S`). Supported browsers re-acquire the lock when returning to the tab.
- **Dark Room / OLED Mode:** Switch to **OLED Night** (`T` cycles themes). Burn-in pixel shifting is enabled automatically in this theme.

### Install as a Standalone App (PWA)

TickNote includes a web manifest and vector icon for borderless fullscreen use:

- **Chrome / Edge (Desktop):** Click the install icon in the address bar and confirm.
- **iOS (Safari):** Tap Share, then **Add to Home Screen**.
- **Android (Chrome):** Open the browser menu and tap **Install app** or **Add to Home Screen**.

### Backup and Privacy

All notes and preferences are stored only in your browser's `localStorage` under the versioned key `ticknote:v1:state`. Nothing is sent to a server.

To move data between devices or keep a copy, open **Settings** (`S`) and use **Export JSON** (`ticknote-backup.json`) or **Import JSON** (validated before loading).

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `N` | Open new note form |
| `M` | Open Schedule Manager |
| `S` | Open Settings |
| `F` | Toggle Fullscreen |
| `T` | Cycle themes (Obsidian, OLED Night, Swiss Paper) |
| `Esc` | Close open panel |

## Local Development

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```

Production output is generated in `dist/` with relative asset paths (`base: './'`) for direct deployment to GitHub Pages.
