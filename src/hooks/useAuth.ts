import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { authService } from '@/services';
import { OTPGenerationResponse, OTPVerificationResponse } from '@/types';

/**
 * React Query hook for generating OTP
 */
export const useGenerateOTP = () => {
  return useMutation<OTPGenerationResponse, Error, string>({
    mutationFn: (mobileNumber: string) => authService.generateOTP(mobileNumber),
    onSuccess: (data) => {
      // OTP generation successful
    },
    onError: (error) => {
      // OTP generation failed
    },
  });
};

/**
 * React Query hook for verifying OTP and creating/authenticating account
 */
export const useVerifyOTP = () => {
  return useMutation<OTPVerificationResponse, Error, { mobileNumber: string; otp: string }>({
    mutationFn: ({ mobileNumber, otp }) => authService.verifyOTP(mobileNumber, otp),
    onSuccess: (data) => {
      // OTP verification successful
    },
    onError: (error) => {
      // OTP verification failed
    },
  });
};
