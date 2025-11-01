import { apiService } from './api';
import { 
  OTPGenerationResponse, 
  OTPGenerationData, 
  OTPVerificationResponse,
  OTPVerificationRequest,
  OTPVerificationSuccessData,
  ApiResponse
} from '@/types';

export class AuthenticationService {
  /**
   * Generate OTP for the given mobile number
   * @param mobileNumber - The mobile number to generate OTP for
   * @returns Promise<OTPGenerationResponse>
   */
  async generateOTP(mobileNumber: string): Promise<OTPGenerationResponse> {
    try {
      // Clean the mobile number (remove spaces, dashes, etc.)
      const cleanMobileNumber = mobileNumber.replace(/\D/g, '');
      
      const response = await apiService.get<OTPGenerationData>(
        `/Authentication/GenerateOTP/${cleanMobileNumber}`
      );
      
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Verify OTP and create/authenticate account
   * @param mobileNumber - The mobile number
   * @param otp - The OTP to verify
   * @returns Promise<OTPVerificationResponse>
   */
  async verifyOTP(mobileNumber: string, otp: string): Promise<OTPVerificationResponse> {
    try {
      // Clean the mobile number (remove spaces, dashes, etc.)
      const cleanMobileNumber = mobileNumber.replace(/\D/g, '');
      const request = {
        mobileNumber: cleanMobileNumber,
        otp: otp
      };
      const response = await apiService.post<OTPVerificationSuccessData>(
        '/Authentication/VerifyOrCreateAccount',
        request
      );
      return response;
    } catch (error) {
      throw error;
    }
  }
}

// Create and export a singleton instance
export const authService = new AuthenticationService();
export default authService;
