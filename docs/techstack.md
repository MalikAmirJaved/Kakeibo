# Tech stack

Personal budget app (Kakeibo). Offline-only. No login. No server.

## Core

| Layer | Choice | Notes |
|-------|--------|-------|
| Framework | Expo (managed) + React Native | Mobile app |
| Language | TypeScript | Strict preferred |
| Styling | Uniwind + latest Tailwind CSS | Primary UI approach |
| Navigation | React Navigation | Native stack + bottom tabs |
| Local DB | expo-sqlite | Only persistence layer |
| State | Zustand | Client/UI state |
| Forms | React Hook Form | Add/edit expense & budget forms |
| Dates | date-fns | Month ranges, formatting |
| Icons | @expo/vector-icons | Built into Expo |

## Optional (later)

| Layer | Choice | When |
|-------|--------|------|
| Charts | react-native-gifted-charts | Monthly review / trends |
| PIN lock | expo-secure-store | Local unlock only (still no account) |
| Export / import | expo-file-system + expo-sharing | Backup JSON/CSV |

## Explicitly out of scope

- Auth / login
- Backend / API / cloud database
- Redux
- NativeWind (use Uniwind instead)
- Server sync

## Install targets (update when scaffolded)

Fill exact package versions after `npx create-expo-app` and installs:

- `expo`
- `react` / `react-native`
- `typescript`
- `uniwind` + `tailwindcss`
- `@react-navigation/native`
- `@react-navigation/native-stack`
- `@react-navigation/bottom-tabs`
- `expo-sqlite`
- `zustand`
- `react-hook-form`
- `date-fns`
