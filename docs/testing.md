# Testing

## Device

- User has an **ADB Android emulator** available.
- After UI or functionality changes, the agent should **run and verify on the emulator** — do not only assume it works.

## What to verify after changes

1. **UI / UX** — layout, spacing, tap targets, readability
2. **Functionality** — add/edit/delete flows, month summary, navigation
3. **Simplicity** — screen still feels simple and clear

## UX standard

- Simple, clear, user-friendly
- Avoid clutter, jargon, and extra steps
- Primary actions obvious (e.g. add expense)
- Empty states explain what to do next

## How (when app exists)

Typical flow:

1. Start Metro / Expo
2. Install or open app on emulator via ADB / Expo
3. Exercise the changed screens manually
4. Fix issues found before calling the task done
