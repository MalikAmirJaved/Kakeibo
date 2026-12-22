# Tech stack

Personal budget app (Kakeibo). Offline-only. No login. No server.

## Core

| Layer | Choice | Notes |
|-------|--------|-------|
| Framework | Expo (managed) + React Native | Mobile app |
| Language | TypeScript | Strict preferred |
| Styling | Uniwind + Tailwind CSS v4 | `src/global.css` + `className` |
| Navigation | React Navigation | Native stack; Home hub (no tabs) |
| Local DB | expo-sqlite | Only persistence layer |
| State | Zustand | App data + refresh |
| Forms | React Hook Form | Add expense |
| Dates | date-fns | Month ranges, formatting |
| Date/time UI | Large in-app calendar + native clock | Date sheet, then system time picker; no typed dates |
| Icons | @expo/vector-icons | Tab icons |
| Backup files | expo-file-system + expo-sharing + expo-document-picker | Local JSON export/import |
| App lock | expo-local-authentication | Phone fingerprint, face, PIN, or pattern |

## Installed versions

| Package | Version |
|---------|---------|
| expo | ~58.1.4 |
| react | 19.3.0 |
| react-native | 0.88.2 |
| uniwind | ^1.14.1 |
| tailwindcss | ^4.3.5 |
| expo-sqlite | ~58.0.19 |
| expo-file-system | ~58.0.18 |
| expo-sharing | ~58.0.24 |
| expo-document-picker | ~58.0.5 |
| expo-local-authentication | ~58.0.3 |
| zustand | ^5.1.0 |
| react-hook-form | ^7.94.0 |
| date-fns | ^4.4.0 |
| @react-native-community/datetimepicker | 9.2.1 |
| @react-navigation/native | ^7.5.4 |
| @react-navigation/native-stack | ^7.21.3 |
| react-native-screens | ~4.31.0 |
| react-native-safe-area-context | ~5.11.1 |


## Explicitly out of scope

- Auth / login
- Backend / API / cloud database
- Redux
- NativeWind (use Uniwind instead)
- Server sync
- Expo Router (using React Navigation)
