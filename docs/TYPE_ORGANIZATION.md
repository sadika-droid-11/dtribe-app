# Type Organization Documentation

This document describes the organized type structure for the DTribe React Native application.

## Overview

Types are now organized into separate modules based on their domain/service area, making the codebase more maintainable and easier to navigate.

## Directory Structure

```
src/types/
├── index.ts              # Main export file (barrel exports)
├── api/
│   └── index.ts         # API-related types
├── auth/
│   └── index.ts         # Authentication types
├── navigation/
│   └── index.ts         # Navigation & routing types
├── theme/
│   └── index.ts         # Theme & styling types
├── user/
│   └── index.ts         # User entity types
└── common/
    └── index.ts         # Common/shared types
```

## Type Modules

### 1. API Types (`src/types/api/`)

**Purpose**: Base API response structures and error handling types

**Key Types**:
- `ApiResponse<T>`: Generic API response wrapper
- `ApiError`: Error structure for API responses
- `ApiSuccessResponse<T>`: Typed success response
- `ApiErrorResponse`: Typed error response

**Usage**:
```typescript
import { ApiResponse, ApiError } from '@/types/api';
```

### 2. Authentication Types (`src/types/auth/`)

**Purpose**: Authentication-related types for login, OTP, etc.

**Key Types**:
- `OTPGenerationData` & `OTPGenerationResponse`: OTP generation
- `OTPVerificationData` & `OTPVerificationResponse`: OTP verification
- `AuthState`: Authentication state management
- `LoginCredentials` & `LoginResponse`: Login flow types

**Usage**:
```typescript
import { OTPGenerationResponse, AuthState } from '@/types/auth';
```

### 3. Navigation Types (`src/types/navigation/`)

**Purpose**: React Navigation types for type-safe navigation

**Key Types**:
- `AuthStackParamList`: Authentication flow navigation
- `MainTabParamList`: Main app tab navigation
- `DrawerParamList`: Drawer navigation
- `RootStackParamList`: Root navigation
- `NavigationProp` & `ScreenProps`: Generic navigation types

**Usage**:
```typescript
import { AuthStackParamList, NavigationProp } from '@/types/navigation';
```

### 4. Theme Types (`src/types/theme/`)

**Purpose**: Theme system types for styling and theming

**Key Types**:
- `Theme`: Complete theme object structure
- `ThemeColors`, `ThemeSpacing`, `ThemeTypography`: Theme sub-objects
- `ThemeMode`: Theme mode ('light' | 'dark' | 'system')
- `ThemeContextType`: Theme context interface

**Usage**:
```typescript
import { Theme, ThemeMode, ThemeContextType } from '@/types/theme';
```

### 5. User Types (`src/types/user/`)

**Purpose**: User entity and profile-related types

**Key Types**:
- `User`: Core user entity
- `UserPreferences`: User settings and preferences
- `UserProfileUpdate`: Profile update payload
- `AuthenticatedUser`: User with authentication tokens

**Usage**:
```typescript
import { User, UserPreferences, AuthenticatedUser } from '@/types/user';
```

### 6. Common Types (`src/types/common/`)

**Purpose**: Shared types used across multiple modules

**Key Types**:
- `AppState`: Global application state
- `OnboardingSlide`: Onboarding flow types
- `Location`: Geographic location types
- `LoadingState`: Generic loading state
- `Pagination` & `ListResponse<T>`: Pagination types
- `BaseEntity`: Generic entity with timestamps
- `FormState<T>`: Generic form state management

**Usage**:
```typescript
import { AppState, Location, LoadingState } from '@/types/common';
```

## Import Patterns

### Specific Module Imports (Recommended)
```typescript
// Import from specific type modules
import { User } from '@/types/user';
import { ApiResponse } from '@/types/api';
import { AuthStackParamList } from '@/types/navigation';
import { Theme } from '@/types/theme';
```

### Barrel Imports (Legacy Support)
```typescript
// Import from main types index (still supported)
import { User, ApiResponse, AuthStackParamList, Theme } from '@/types';
```

## Migration Guide

### For Existing Code

1. **No immediate changes required**: The main `@/types` import still works
2. **Gradual migration**: Update imports to use specific modules as you work on files
3. **New code**: Use specific module imports for better clarity

### Example Migration

**Before**:
```typescript
import { User, ApiResponse, AuthStackParamList } from '@/types';
```

**After**:
```typescript
import { User } from '@/types/user';
import { ApiResponse } from '@/types/api';
import { AuthStackParamList } from '@/types/navigation';
```

## Benefits

### 1. **Better Organization**
- Types are grouped by domain/functionality
- Easier to find and maintain related types
- Clear separation of concerns

### 2. **Improved Developer Experience**
- Better IDE autocomplete and navigation
- Clearer import statements
- Reduced cognitive load when working with types

### 3. **Scalability**
- Easy to add new types to appropriate modules
- Reduced chance of naming conflicts
- Better support for tree-shaking

### 4. **Maintainability**
- Changes to one domain don't affect others
- Easier to refactor and update types
- Clear ownership of type definitions

## Best Practices

### 1. **Module Selection**
- Place types in the module most relevant to their usage
- When in doubt, use the `common` module for shared types

### 2. **Naming Conventions**
- Use descriptive names that indicate the type's purpose
- Prefix interfaces with 'I' only when necessary to avoid conflicts
- Use PascalCase for type names

### 3. **Documentation**
- Add JSDoc comments for complex types
- Include usage examples in type definitions
- Document breaking changes in type updates

### 4. **Dependencies**
- Minimize cross-module dependencies
- Use composition over inheritance for complex types
- Keep the dependency graph clean

## File Structure

Each module follows this structure:

```typescript
// src/types/[module]/index.ts

// Import dependencies (if any)
import { SomeDependency } from '../other-module';

// Define types specific to this module
export interface ModuleSpecificType {
  // ... properties
}

// Export all types
export * from './sub-types'; // if applicable
```

## Extending Types

### Adding New Types

1. **Determine the appropriate module**
2. **Add the type to the module's index.ts**
3. **Update the main types/index.ts if needed**
4. **Add documentation and examples**

### Example: Adding a new API type

```typescript
// src/types/api/index.ts
export interface PaginatedApiResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}
```

## Testing Types

Types should be tested for:
- Correct inheritance relationships
- Proper generic constraints
- Expected property availability

```typescript
// Example type test
type TestUser = User;
const user: TestUser = {
  id: '1',
  phoneNumber: '+1234567890',
  createdAt: new Date(),
  isProfileComplete: false,
};
```

## Troubleshooting

### Common Issues

1. **Circular Dependencies**
   - Solution: Move shared types to the `common` module
   - Use type imports (`import type`) when possible

2. **Missing Types**
   - Check if type was moved to a specific module
   - Update import statements accordingly

3. **Type Conflicts**
   - Use module-specific imports to avoid conflicts
   - Consider renaming types for clarity

### Getting Help

- Check the module-specific index.ts files for available types
- Use IDE "Go to Definition" to find type locations
- Refer to this documentation for organization patterns
