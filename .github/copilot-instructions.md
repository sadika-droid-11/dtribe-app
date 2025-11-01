<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# DTribe Mobile App - Copilot Instructions

## Project Overview
This is a React Native + Expo mobile application built with TypeScript featuring comprehensive authentication flows, tab navigation, drawer navigation, theming, dark mode, localization, and deep linking.

## Technology Stack
- React Native with Expo
- TypeScript for type safety
- React Navigation (Stack, Tabs, Drawer)
- React Native Paper for UI components
- React i18next for localization
- Context API for state management
- AsyncStorage for persistence

## Code Style & Architecture

### File Structure
- Follow the established feature-based folder structure
- Use index.ts files for clean imports
- Keep components modular and reusable
- Separate concerns (UI, logic, navigation, state)

### TypeScript Guidelines
- Always use TypeScript with strict mode
- Define proper interfaces and types in `src/types/`
- Use proper typing for React Navigation
- Avoid `any` types - prefer proper type definitions

### Component Guidelines
- Use functional components with hooks
- Follow the pattern: imports → types → component → styles
- Use StyleSheet.create for styles
- Implement proper error boundaries
- Include accessibility props (accessibilityLabel, accessibilityRole)

### State Management
- Use React Context for global state (Auth, Theme)
- Use local state for component-specific data
- Implement proper error handling with try-catch
- Use AsyncStorage for data persistence

### Navigation
- Use typed navigation props from React Navigation
- Follow the nested structure: Stack → Drawer → Tabs
- Implement deep linking with proper URL schemes
- Use proper screen options for theming

### Theming
- Use the established theme system in `src/theme/`
- Support both light and dark modes
- Use theme colors, spacing, and typography consistently
- Implement system preference detection

### Localization
- Use react-i18next for all user-facing text
- Add new translations to both `en.ts`
- Use proper key naming conventions (screen.section.element)
- Support RTL languages when needed

### Best Practices
- Implement loading states for async operations
- Add proper error handling with user-friendly messages
- Use proper form validation
- Implement accessibility features
- Test on both iOS and Android
- Use proper keyboard handling
- Implement proper safe area handling

## Common Patterns

### Screen Structure
```typescript
import React from 'react';
import { View, SafeAreaView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeProvider';

interface Props {
  navigation: NavigationProp;
}

export const ScreenName: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Screen content */}
    </SafeAreaView>
  );
};
```

### Custom Hook Pattern
```typescript
export const useCustomHook = () => {
  const [state, setState] = useState();

  useEffect(() => {
    // Effect logic
  }, []);

  return { state, actions };
};
```

### Error Handling
```typescript
const handleAction = async () => {
  try {
    setLoading(true);
    await asyncOperation();
  } catch (error) {
    Alert.alert('Error', 'User-friendly error message');
  } finally {
    setLoading(false);
  }
};
```

## When making changes:
1. Maintain existing code style and patterns
2. Update both language files for any new text
3. Use proper TypeScript types
4. Test theme switching (light/dark)
5. Ensure proper navigation flows
6. Add proper error handling
7. Include accessibility considerations
8. Update documentation if needed

## Common File Locations
- Components: `src/components/`
- Screens: `src/screens/auth/` or `src/screens/main/`
- Navigation: `src/navigation/`
- Types: `src/types/`
- Theme: `src/theme/`
- Localization: `src/localization/`
- Context: `src/context/`
