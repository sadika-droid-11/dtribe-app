# DTribe Mobile App

A comprehensive React Native + Expo mobile application built with TypeScript, featuring a robust multi-screen flow with authentication, tab navigation, drawer navigation, theming, dark mode, localization, and deep linking.

## Features

### 🔐 Pre-Authentication Flow
- **Welcome Screen** - App introduction with branding
- **Onboarding Screen** - Interactive carousel showcasing app features
- **Mobile Number Entry** - Phone number input with validation
- **OTP Verification** - 6-digit code verification with resend functionality
- **Location Enable** - Location permission request
- **Account Creation** - User profile setup
- **Get Started** - Onboarding completion

### 🔓 Post-Authentication Flow
- **Bottom Tab Navigation** with 4 primary tabs:
  - **Home** - Welcome dashboard with nearby recommendations
  - **Explore** - Search and discover places/events with categories
  - **Profile** - User profile management and activity
  - **Settings** - App configuration and account management
- **Hamburger Drawer Menu** - Global navigation accessible from each tab
- **Stack Navigation** within tabs for deeper flows

### 🌐 Additional Features

#### 🎨 Theming & Dark Mode
- Custom theming system with light/dark modes
- Automatic system preference detection
- Manual theme toggle in settings
- Consistent design tokens (colors, spacing, typography)

#### 🌍 Localization (i18n)
- Multi-language support (English, Spanish)
- Automatic device locale detection
- Dynamic language switching
- Comprehensive translation coverage

#### 🔗 Deep Linking
- URL-based navigation
- Expo Linking integration
- Proper route configuration

#### ♿ Accessibility
- Screen reader support
- Semantic UI elements
- Proper color contrast
- Touch target sizing

## Technology Stack

- **React Native** - Cross-platform mobile development
- **Expo** - Development platform and tools
- **TypeScript** - Type safety and better development experience
- **React Navigation** - Navigation library (Stack, Tab, Drawer)
- **React Native Paper** - Material Design components
- **React Native Reanimated** - Smooth animations
- **React Native Gesture Handler** - Touch interactions
- **React Native Reanimated Carousel** - Onboarding carousel
- **React i18next** - Internationalization
- **Expo Localization** - Device locale detection
- **Expo Location** - Location services
- **AsyncStorage** - Local data persistence

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.tsx
│   ├── Header.tsx
│   ├── Input.tsx
│   ├── LoadingScreen.tsx
│   └── index.ts
├── context/            # React Context providers
│   ├── AuthContext.tsx
│   └── index.ts
├── localization/       # i18n configuration and translations
│   ├── en.ts
│   ├── es.ts
│   ├── i18n.ts
│   └── index.ts
├── navigation/         # Navigation configuration
│   ├── AuthNavigator.tsx
│   ├── TabNavigator.tsx
│   ├── DrawerNavigator.tsx
│   ├── DrawerContent.tsx
│   ├── RootNavigator.tsx
│   └── index.ts
├── screens/           # Screen components
│   ├── auth/          # Authentication screens
│   │   ├── WelcomeScreen.tsx
│   │   ├── OnboardingScreen.tsx
│   │   ├── MobileEntryScreen.tsx
│   │   ├── OTPVerificationScreen.tsx
│   │   ├── LocationEnableScreen.tsx
│   │   ├── AccountCreationScreen.tsx
│   │   ├── GetStartedScreen.tsx
│   │   └── index.ts
│   ├── main/          # Main app screens
│   │   ├── HomeScreen.tsx
│   │   ├── ExploreScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── index.ts
│   └── index.ts
├── theme/             # Theming system
│   ├── themes.ts
│   ├── ThemeProvider.tsx
│   └── index.ts
├── types/             # TypeScript type definitions
│   └── index.ts
└── utils/             # Utility functions
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Expo CLI (`npm install -g @expo/cli`)
- Expo Go app on your mobile device (for testing)

### Installation

1. **Clone and navigate to the project**
   ```bash
   cd dtribe-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   - Scan QR code with Expo Go app (iOS/Android)
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Press `w` for web browser

### Available Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run in web browser
- `npm run build` - Build production bundle

## Key Features Implementation

### Authentication Flow
- Context-based state management
- AsyncStorage for persistence
- Form validation and error handling
- Smooth navigation transitions

### Navigation Architecture
- Nested navigator structure (Stack → Drawer → Tabs)
- Type-safe navigation with TypeScript
- Deep linking configuration
- Gesture-based interactions

### Theming System
- Context provider pattern
- Dynamic theme switching
- Consistent design tokens
- Platform-adaptive styles

### Localization
- Device locale detection
- Persistent language preference
- Real-time language switching
- Comprehensive translation coverage

## Design Patterns

- **Context Pattern** - Global state management
- **Provider Pattern** - Theme and auth providers
- **Compound Components** - Reusable UI components
- **Render Props** - Flexible component composition
- **Hook Pattern** - Custom hooks for logic reuse

## Development Guidelines

### Code Style
- TypeScript strict mode enabled
- Consistent naming conventions
- Component-based architecture
- Separation of concerns

### File Organization
- Feature-based folder structure
- Index files for clean imports
- Type definitions centralized
- Reusable components extracted

### State Management
- React Context for global state
- Local state for component-specific data
- AsyncStorage for persistence
- Proper error handling

## Future Enhancements

- [ ] Push notifications
- [ ] Social media authentication
- [ ] Real-time chat functionality
- [ ] Advanced search and filtering
- [ ] Offline support
- [ ] Analytics integration
- [ ] Automated testing setup
- [ ] CI/CD pipeline

## Contributing

1. Follow the established project structure
2. Maintain TypeScript type safety
3. Add proper error handling
4. Include accessibility features
5. Test on multiple devices
6. Update documentation

## License

This project is created for demonstration purposes.
