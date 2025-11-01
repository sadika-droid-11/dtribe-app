# Automatic Logout Implementation - Testing Guide

## Overview
The application now automatically logs out users when authentication fails due to missing or invalid Bearer tokens. This feature ensures security by immediately removing access when API calls return 401 Unauthorized errors.

## Implementation Details

### 1. API Service Enhancement (`src/services/api.ts`)
- **Response Interceptor**: Detects 401 errors and triggers automatic logout
- **Logout Callback**: Registered by AuthContext to handle logout process
- **Token Management**: Automatic removal of invalid tokens

### 2. AuthContext Integration (`src/context/AuthContext.tsx`)
- **Auto-logout Handler**: Clears all authentication data while preserving onboarding status
- **Callback Registration**: Links with API service for seamless logout triggering

### 3. User Service Updates (`src/services/user.ts`)
- **Token Validation**: Checks for Bearer token before API calls
- **Error Propagation**: Allows 401 errors to bubble up for automatic handling

## Testing the Automatic Logout Feature

### Method 1: Manual Testing via Console

In the app, you can use the following console commands for testing:

```javascript
// Check current token status
global.testAuth.checkTokenStatus()

// Simulate token expiration by removing the Bearer token
global.testAuth.simulateTokenExpiration()

// Manually trigger authentication failure
global.testAuth.triggerAuthFailure()
```

### Method 2: Testing Flow

1. **Login to the app** through the normal flow (Mobile Entry → OTP Verification)
2. **Navigate to Account Creation screen** (if needed)
3. **Open browser console** or React Native debugger
4. **Run test command**:
   ```javascript
   global.testAuth.triggerAuthFailure()
   ```
5. **Observe the behavior**: User should be automatically logged out and redirected to login screen

### Method 3: Username Validation Testing

1. **Complete login flow** and reach Account Creation screen
2. **Manually remove the Bearer token**:
   ```javascript
   global.testAuth.simulateTokenExpiration()
   ```
3. **Try typing a username** to trigger availability check
4. **Expected result**: API call fails, automatic logout triggers

## Expected Behavior

When authentication fails:

1. ✅ **401 Error Detection**: API service detects unauthorized response
2. ✅ **Token Removal**: Invalid Bearer token is immediately removed
3. ✅ **Logout Trigger**: AuthContext logout function is called automatically
4. ✅ **Data Cleanup**: User data and tokens are cleared from AsyncStorage
5. ✅ **Navigation**: User is redirected to authentication flow
6. ✅ **State Preservation**: Onboarding completion status is maintained

## Console Output

You should see the following log messages during automatic logout:

```
🔐 Authentication failed - Bearer token missing or invalid
🔐 Bearer token was present but authentication failed - token likely expired or invalid
🔐 Handling authentication failure - removing token and triggering logout
🔐 Auth token removed from apiService
🔐 Auto-logout triggered by apiService due to authentication failure
🔐 Performing automatic logout due to authentication failure
✅ Auto-logout completed successfully
```

## Security Features

1. **Immediate Response**: Logout happens instantly on authentication failure
2. **Clean State**: All sensitive data is removed from device storage
3. **Session Integrity**: No partial authenticated states remain
4. **User Experience**: Smooth transition back to login without crashes

## Development Testing

For development and testing purposes, the following utilities are available:

- `testAuthUtils.triggerAuthFailure()` - Manually trigger logout
- `testAuthUtils.simulateTokenExpiration()` - Remove token to simulate expiration
- `testAuthUtils.checkTokenStatus()` - Check current authentication state

These utilities are only available in development mode (`__DEV__` = true).

## Production Considerations

In production, automatic logout will occur naturally when:
- JWT tokens expire on the server
- Server invalidates tokens due to security concerns
- Network issues cause authentication to fail
- Invalid tokens are detected by API endpoints

The system is designed to handle these scenarios gracefully without user intervention.
