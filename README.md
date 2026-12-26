# EZ Split

**Less Math. More Memories.**

EZ Split is a mobile expense-splitting application built with React Native, Expo, and TypeScript. It helps friends manage shared group expenses, track individual balances, and split bills effortlessly.

---

## Project Overview

EZ Split is structured around two primary modes:

1. **Group Expenses** — Manage groups, members, shared expenses, and simplified settlements.
2. **Quick Split** — Calculate equal expense shares instantly for one-off bills.

This repository currently implements **Phase 1: Project Foundation**, focusing on clean architecture, a dark-first fintech design system, reusable UI components, currency formatting foundation (defaulting to INR), and four-tab navigation.

---

## Technology Stack

- **React Native** (`0.88.2`)
- **Expo** (`~58.1.5`)
- **TypeScript** (`~6.0.3`, strict mode)
- **Expo Router** (`~58.1.2`) — File-based routing with a custom dark bottom tab bar
- **@expo/vector-icons** — Ionicons for navigation and UI icons
- **@react-native-async-storage/async-storage** — Installed for upcoming local-first persistence
- **react-native-safe-area-context** — Device safe-area handling across Android & iOS

---

## Installation Instructions

1. **Prerequisites**
   - Node.js (LTS recommended)
   - npm
   - Expo Go on Android/iOS, or an Android Emulator / iOS Simulator

2. **Install dependencies**

   ```bash
   cd EZSplit
   npm install
   ```

---

## Development Commands

```bash
# Start the Expo development server
npx expo start

# Start directly on Android
npx expo start --android

# Start directly on iOS
npx expo start --ios

# Run TypeScript typechecking
npx tsc --noEmit

# Run Expo ESLint checks
npx expo lint
```

---

## Folder Structure

```text
EZSplit/
├── app.json                    # Expo configuration (dark UI style, splash, icons)
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration (@/* path alias)
└── src/
    ├── app/                    # Expo Router routes
    │   ├── _layout.tsx         # Root Tabs navigator & dark theme provider
    │   ├── index.tsx           # Home tab route
    │   ├── groups.tsx          # Groups tab route
    │   ├── quick-split.tsx     # Quick Split tab route
    │   └── profile.tsx         # Profile tab route
    ├── components/             # Reusable UI components
    │   ├── AppHeader.tsx
    │   ├── BottomTabBar.tsx
    │   ├── CustomButton.tsx
    │   ├── EmptyState.tsx
    │   ├── ScreenContainer.tsx
    │   └── SummaryCard.tsx
    ├── constants/              # Design system tokens
    │   ├── layout.ts           # Spacing, radii, touch targets, layout bounds
    │   └── theme.ts            # Dark fintech color palette & typography scale
    ├── data/                   # Separated visual preview mock data
    │   └── mockData.ts
    ├── screens/                # Screen implementations
    │   ├── GroupsScreen.tsx
    │   ├── HomeScreen.tsx
    │   ├── ProfileScreen.tsx
    │   └── QuickSplitScreen.tsx
    ├── types/                  # Shared TypeScript interfaces & types
    │   └── index.ts
    └── utils/                  # Utilities
        └── formatCurrency.ts   # Intl-based INR currency formatter (₹1,250.00)
```

---

## Current Implementation Status (Phase 1)

- [x] Dark fintech design system (`#101311` background, `#1B211D` surface, `#A3E635` lime accent)
- [x] Reusable UI primitives (`ScreenContainer`, `AppHeader`, `CustomButton`, `SummaryCard`, `EmptyState`, `BottomTabBar`)
- [x] Four-tab Expo Router navigation (`Home`, `Groups`, `Quick Split`, `Profile`) with `lazy: false`
- [x] Four polished placeholder screens with safe-area support
- [x] INR currency formatting utility via `Intl.NumberFormat` with safe fallback
- [x] `@react-native-async-storage/async-storage` installed for future local persistence

---

## Upcoming Development Phases

- **Phase 2:** Group creation, member management, and AsyncStorage local persistence
- **Phase 3:** Expense logging, split rules (equal, exact, percentage), and balance calculation
- **Phase 4:** Debt simplification / settlement algorithm and settlement history
- **Phase 5:** Quick Split live calculation, rounding options, and shareable summaries
