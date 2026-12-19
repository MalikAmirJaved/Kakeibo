# Testing

## Device

- Preferred emulator: **Medium_Phone_API_37.0** (Kakeibo Metro on **8082**)
- Do **not** touch ecommerce Metro **8081** / **Pixel_10_Pro_XL** when working on Kakeibo
- Never use `expo start --android` with multiple emulators — it can open the wrong device. Use `adb -s <Medium_Phone serial>` only.
- Never close/kill Medium_Phone or Pixel emulators. If Metro restart is needed, stop only the **8082** Metro/Node process, then `expo start --port 8082` (no `--android`).
- After UI or functionality changes, the agent should **run and verify on the emulator** — do not only assume it works.
- If Metro / Expo is already running: **do not start another server** — reuse it and refresh/reload the app.
- With multiple emulators, target Medium_Phone_API_37.0 explicitly (`adb -s <serial>`).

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
