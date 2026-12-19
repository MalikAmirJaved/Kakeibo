# Tech stack

Personal budget app (Kakeibo). Offline-only. No login. No server.

## Core

| Layer | Choice | Notes |
|-------|--------|-------|
| Framework | Expo (managed) + React Native | Mobile app |
| Language | TypeScript | Strict preferred |
| Styling | Uniwind + Tailwind CSS v4 | `src/global.css` + `className` |

| Navigation | React Navigation | Native stack + bottom tabs (not installed yet) |
| Local DB | expo-sqlite | Only persistence layer (not installed yet) |
| State | Zustand | Client/UI state (not installed yet) |
| Forms | React Hook Form | Add/edit expense & budget forms (not installed yet) |
| Dates | date-fns | Month ranges, formatting (not installed yet) |
| Icons | @expo/vector-icons | Built into Expo |

## Installed versions (scaffold)

| Package | Version |
|---------|---------|
| expo | ~58.1.4 |
| react | 19.3.0 |
| react-native | 0.88.2 |
| expo-status-bar | ~58.0.6 |
| typescript | ~6.0.3 |
| @types/react | ~19.3.0 |
| tailwindcss | ^4.3.5 |
| uniwind | ^1.14.1 |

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

## Still to install

- `@react-navigation/native`
- `@react-navigation/native-stack`
- `@react-navigation/bottom-tabs`
- `expo-sqlite`
- `zustand`
- `react-hook-form`
- `date-fns`
