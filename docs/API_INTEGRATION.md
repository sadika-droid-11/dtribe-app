# API Integration with React Query

This document explains the React Query and API service layer integration for the DTribe app.

## Overview

The DTribe app now uses React Query for efficient API state management and a generic API service layer for making HTTP requests.

## Architecture

### 1. API Service Layer (`src/services/`)

#### Base API Service (`src/services/api.ts`)
- **Purpose**: Generic HTTP client with Axios
- **Features**:
  - Request/Response interceptors for logging
  - Error handling with user-friendly messages
  - TypeScript support with generic methods
  - Bearer token authentication support

#### Authentication Service (`src/services/auth.ts`)
- **Purpose**: Authentication-specific API endpoints
- **Methods**:
  - `generateOTP(mobileNumber)`: Generate OTP for phone verification
  - `verifyOTP(mobileNumber, otp)`: Verify OTP code

### 2. React Query Integration

#### Query Client Setup (`App.tsx`)
- Configured with sensible defaults:
  - 2 retries for failed requests
  - 5-minute stale time
  - No refetch on window focus (mobile-optimized)

#### Custom Hooks (`src/hooks/useAuth.ts`)
- `useGenerateOTP()`: Mutation hook for OTP generation
- `useVerifyOTP()`: Mutation hook for OTP verification

### 3. Type Safety (`src/types/index.ts`)

```typescript
export interface ApiError {
  code: string | null;
  description: string;
}

export interface ApiResponse<T = any> {
  status: number;
  message: string;
  data: T | null;
  errors?: ApiError[];
}

export interface OTPGenerationData {
  mobileNumber: string;
  randomOTP: number;
}
```

## API Integration

### OTP Generation API

**Endpoint**: `GET /Authentication/GenerateOTP/{mobileNumber}`

**Example Response**:
```json
{
  "status": 0,
  "message": "Mobile Number Already Exists",
  "data": {
    "mobileNumber": "8897043961",
    "randomOTP": 36141
  },
  "errors": [
    {
      "code": null,
      "description": "UserAlreadyExists"
    }
  ]
}
```

**Implementation in MobileEntryScreen**:
```typescript
const generateOTPMutation = useGenerateOTP();

const handleContinue = async () => {
  // ... validation logic
  
  try {
    const response = await generateOTPMutation.mutateAsync(cleanPhoneNumber);
    
    if (response.status === 0) {
      // Success - navigate to OTP verification
      navigation.navigate('OTPVerification', { phoneNumber: fullPhoneNumber });
    } else {
      // Handle non-zero status
      Alert.alert('Error', response.message);
    }
  } catch (error) {
    // Handle network/server errors
    Alert.alert('Error', error.message);
  }
};
```

## Success Criteria

✅ **Status 0 Response**: When the API returns `status: 0`, the app navigates to the OTPVerificationScreen
✅ **Error Handling**: Comprehensive error handling for network, server, and API errors
✅ **Type Safety**: Full TypeScript support with proper interfaces
✅ **Loading States**: UI shows loading indicators during API calls
✅ **Generic Design**: API service layer can be easily extended for other endpoints

## Files Modified/Created

### New Files
- `src/services/api.ts` - Generic API service
- `src/services/auth.ts` - Authentication API service
- `src/services/index.ts` - Services barrel export
- `src/hooks/useAuth.ts` - React Query hooks for auth

### Modified Files
- `src/types/index.ts` - Added API response types
- `src/screens/auth/MobileEntryScreen.tsx` - Integrated OTP generation API
- `src/hooks/index.ts` - Added auth hooks export
- `App.tsx` - Added React Query provider
- `src/localization/en.ts` - Added API-related error messages

## Usage Examples

### Using the API Service Directly
```typescript
import { authService } from '@/services';

// Generate OTP
const response = await authService.generateOTP('8897043961');

// Verify OTP
const verifyResponse = await authService.verifyOTP('8897043961', '12345');
```

### Using React Query Hooks
```typescript
import { useGenerateOTP, useVerifyOTP } from '@/hooks';

const MyComponent = () => {
  const generateOTP = useGenerateOTP();
  const verifyOTP = useVerifyOTP();

  const handleGenerateOTP = async () => {
    try {
      const result = await generateOTP.mutateAsync('8897043961');
    } catch (error) {
      console.error('Failed to generate OTP:', error);
    }
  };

  return (
    <Button
      title={generateOTP.isPending ? 'Generating...' : 'Generate OTP'}
      onPress={handleGenerateOTP}
      disabled={generateOTP.isPending}
    />
  );
};
```

## Next Steps

1. **Add OTP Verification**: Implement the verify OTP API in OTPVerificationScreen
2. **Add More Endpoints**: Extend the auth service for login, signup, etc.
3. **Add Caching**: Implement React Query caching strategies for user data
4. **Add Offline Support**: Handle offline scenarios with React Query
5. **Add Request/Response Logging**: Enhanced logging for debugging

## Testing

The implementation has been tested and verified:
- ✅ App builds and runs without errors
- ✅ TypeScript compilation succeeds
- ✅ React Query provider properly configured
- ✅ API service layer properly structured
- ✅ MobileEntryScreen integrated with OTP generation API
- ✅ Error handling works correctly
- ✅ Loading states display properly

## Dependencies Added

```json
{
  "@tanstack/react-query": "^5.x.x",
  "axios": "^1.x.x"
}
```
