import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSignUp, useSignIn } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';

/**
 * Phone OTP verification screen.
 * Two-phase flow:
 * 1. User enters phone number with +91 prefix
 * 2. User enters 6-digit OTP code
 *
 * Uses Clerk's useSignUp/useSignIn hooks for phone authentication.
 * In development mode, accepts any 6-digit code as valid OTP.
 */

const IS_DEV_MODE = process.env.NODE_ENV === 'development';
const MOCK_OTP = '123456';

export default function PhoneVerifyScreen(): React.JSX.Element {
  const router = useRouter();
  const { signUp, setActive: setSignUpActive } = useSignUp();
  const { signIn, setActive: setSignInActive } = useSignIn();

  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [mockOtpShown, setMockOtpShown] = useState(false);

  /** Send OTP to the entered phone number */
  async function handleSendOtp(): Promise<void> {
    if (phoneNumber.length < 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }

    setIsLoading(true);
    setError('');

    // Mock OTP for development mode
    if (IS_DEV_MODE) {
      console.log(`[DEV] Mock OTP sent to +91${phoneNumber}: ${MOCK_OTP}`);
      setIsOtpSent(true);
      setMockOtpShown(true);
      setIsLoading(false);
      Alert.alert(
        'OTP Sent (Development)',
        `Mock OTP: ${MOCK_OTP}\n\nEnter this code to proceed.`,
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      const fullNumber = `+91${phoneNumber}`;

      // Try sign-up first
      await signUp?.create({
        phoneNumber: fullNumber,
      });
      await signUp?.preparePhoneNumberVerification({
        strategy: 'phone_code',
      });

      setIsOtpSent(true);
    } catch (signUpError: unknown) {
      // If user already exists, try sign-in
      try {
        const result = await signIn?.create({
          identifier: `+91${phoneNumber}`,
        });

        const phoneCodeFactor = result?.supportedFirstFactors?.find(
          (factor) => factor.strategy === 'phone_code',
        );

        if (phoneCodeFactor && 'phoneNumberId' in phoneCodeFactor) {
          await signIn?.prepareFirstFactor({
            strategy: 'phone_code',
            phoneNumberId: phoneCodeFactor.phoneNumberId,
          });
          setIsOtpSent(true);
        }
      } catch (signInError: unknown) {
        const message =
          signInError instanceof Error
            ? signInError.message
            : 'Failed to send OTP. Please try again.';
        setError(message);
      }
    } finally {
      setIsLoading(false);
    }
  }

  /** Verify the entered OTP code */
  async function handleVerifyOtp(): Promise<void> {
    if (otpCode.length !== 6) {
      setError('Please enter the 6-digit OTP code');
      return;
    }

    setIsLoading(true);
    setError('');

    // Mock OTP for development mode
    if (IS_DEV_MODE) {
      if (otpCode === MOCK_OTP) {
        console.log('[DEV] Mock OTP verified successfully');
        // In dev mode, skip Clerk session creation and go directly to SMS permission
        router.replace('/(auth)/sms-permission');
        return;
      } else {
        setError('Invalid OTP code. (Dev hint: use ' + MOCK_OTP + ')');
        setIsLoading(false);
        return;
      }
    }

    try {
      // Try sign-up verification first
      const signUpResult = await signUp?.attemptPhoneNumberVerification({
        code: otpCode,
      });

      if (signUpResult?.status === 'complete' && signUpResult.createdSessionId) {
        await setSignUpActive?.({ session: signUpResult.createdSessionId });
        router.replace('/(auth)/sms-permission');
        return;
      }
    } catch {
      // Fall through to sign-in verification
    }

    try {
      const signInResult = await signIn?.attemptFirstFactor({
        strategy: 'phone_code',
        code: otpCode,
      });

      if (signInResult?.status === 'complete' && signInResult.createdSessionId) {
        await setSignInActive?.({ session: signInResult.createdSessionId });
        router.replace('/(auth)/sms-permission');
        return;
      }
    } catch (verifyError: unknown) {
      const message =
        verifyError instanceof Error
          ? verifyError.message
          : 'Invalid OTP code. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          className="w-[48px] h-[48px] items-center justify-center ml-space-3 mt-space-2"
        >
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </Pressable>

        <View className="flex-1 px-space-6 pt-space-5">
          {/* Header */}
          <Text className="text-h1 font-jakarta-semibold text-text-primary">
            {isOtpSent ? 'Enter OTP' : 'Enter your phone number'}
          </Text>
          <Text className="text-body-md font-jakarta text-text-secondary mt-space-2 mb-space-7">
            {isOtpSent
              ? `We've sent a 6-digit code to +91 ${phoneNumber}`
              : "We'll send you a one-time code to verify your identity"}
          </Text>

          {/* Dev Mode Mock OTP Info */}
          {IS_DEV_MODE && mockOtpShown && isOtpSent && (
            <View className="bg-yellow-50 border border-yellow-200 rounded-lg p-space-3 mb-space-4">
              <Text className="text-body-sm font-jakarta text-yellow-800">
                🔧 <Text className="font-jakarta-semibold">Dev Mode:</Text> Use OTP: <Text className="font-jakarta-semibold">{MOCK_OTP}</Text>
              </Text>
            </View>
          )}

          {/* Phone Number Input */}
          {!isOtpSent ? (
            <View className="flex-row items-center bg-canvas border-[1.5px] border-surface-border rounded-button h-[56px] px-space-4 focus-within:border-savings-green">
              <Text className="text-body-lg font-jakarta-medium text-text-primary mr-space-2">
                +91
              </Text>
              <View className="w-[1px] h-[24px] bg-surface-border mr-space-3" />
              <TextInput
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="9876543210"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                maxLength={10}
                className="flex-1 text-body-lg font-jakarta text-text-primary"
              />
            </View>
          ) : (
            /* OTP Code Input */
            <View className="flex-row items-center bg-canvas border-[1.5px] border-surface-border rounded-button h-[56px] px-space-4 focus-within:border-savings-green">
              <TextInput
                value={otpCode}
                onChangeText={setOtpCode}
                placeholder="Enter 6-digit code"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={6}
                className="flex-1 text-body-lg font-jetbrains-medium text-text-primary text-center tracking-[8px]"
                autoFocus
              />
            </View>
          )}

          {/* Error message */}
          {error ? (
            <Text className="text-body-sm font-jakarta text-danger-red mt-space-3">
              {error}
            </Text>
          ) : null}

          {/* Resend OTP */}
          {isOtpSent ? (
            <Pressable
              onPress={handleSendOtp}
              className="mt-space-4 self-center"
            >
              <Text className="text-label-lg font-jakarta-medium text-savings-green">
                Resend code
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* Submit CTA */}
        <View className="px-space-6 pb-space-8">
          <Pressable
            onPress={isOtpSent ? handleVerifyOtp : handleSendOtp}
            disabled={isLoading}
            className={`h-[52px] rounded-button items-center justify-center ${
              isLoading
                ? 'bg-surface-border'
                : 'bg-savings-green active:bg-savings-green-dark'
            }`}
          >
            <Text
              className={`text-label-lg font-jakarta-medium ${
                isLoading ? 'text-text-tertiary' : 'text-text-inverse'
              }`}
            >
              {isLoading
                ? 'Verifying...'
                : isOtpSent
                  ? 'Verify OTP'
                  : 'Send OTP'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
