# DTribe App Documentation

This directory contains comprehensive documentation for the DTribe React Native application.

## Documentation Index

### 📁 Architecture & Organization
- **[Type Organization](./TYPE_ORGANIZATION.md)** - Complete guide to the organized type system
- **[API Integration](./API_INTEGRATION.md)** - React Query and API service layer documentation

### 🎨 UI & Design
- **[Components](./COMPONENTS.md)** - Component library and usage guidelines
- **[Typography](./TYPOGRAPHY.md)** - Typography system and text styling
- **[Common Styles](./COMMON_STYLES.md)** - Shared styling patterns and utilities

### 🔧 Development
- **[Layout System Rename](./LAYOUT_SYSTEM_RENAME.md)** - Layout system migration guide

## Quick Reference

### Getting Started
1. Review the [Type Organization](./TYPE_ORGANIZATION.md) for understanding the codebase structure
2. Check [API Integration](./API_INTEGRATION.md) for working with backend services
3. Refer to [Components](./COMPONENTS.md) for UI component usage

### For Developers
- **Type Imports**: Use specific module imports (e.g., `@/types/user` instead of `@/types`)
- **API Calls**: Use React Query hooks from `@/hooks/useAuth`
- **Styling**: Follow patterns in [Common Styles](./COMMON_STYLES.md)
- **Components**: Check [Components](./COMPONENTS.md) for available UI elements

### Architecture Overview

```
src/
├── types/           # Organized type definitions
│   ├── api/         # API response types
│   ├── auth/        # Authentication types
│   ├── navigation/  # React Navigation types
│   ├── theme/       # Theme system types
│   ├── user/        # User entity types
│   └── common/      # Shared types
├── services/        # API service layer
│   ├── api.ts       # Generic HTTP client
│   └── auth.ts      # Authentication APIs
├── hooks/           # React Query hooks
├── components/      # Reusable UI components
├── screens/         # Screen components
├── navigation/      # Navigation setup
├── theme/           # Theme configuration
├── context/         # React contexts
└── utils/           # Utility functions
```

## Contributing

When adding new documentation:

1. **Place files in this `docs/` directory**
2. **Update this index file** with the new documentation
3. **Follow the existing naming convention** (UPPERCASE_WITH_UNDERSCORES.md)
4. **Include examples and code snippets** where applicable
5. **Keep documentation up to date** with code changes

## Documentation Standards

### File Naming
- Use `UPPERCASE_WITH_UNDERSCORES.md` format
- Be descriptive but concise
- Group related docs with prefixes if needed

### Content Structure
- Start with a brief overview
- Include practical examples
- Add troubleshooting sections
- Provide migration guides for breaking changes

### Code Examples
- Use TypeScript for all code examples
- Include import statements
- Show both correct and incorrect usage where helpful
- Add comments explaining complex concepts

## Maintenance

This documentation should be updated whenever:
- New features are added
- APIs change
- Type structures are modified
- New patterns are established
- Breaking changes are introduced

---

For questions or suggestions about documentation, please refer to the project maintainers.
