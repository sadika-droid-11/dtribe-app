import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Button } from '@/components';
import { useTheme } from '@/theme';
import { useGenerateOTP } from '@/hooks';
import { useTranslation } from 'react-i18next';

export const APITestComponent: React.FC = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [testNumber] = useState('8897043961'); // The test number from the API example
  const generateOTPMutation = useGenerateOTP();

  const testAPI = async () => {
    try {
      const response = await generateOTPMutation.mutateAsync(testNumber);
      
      
      Alert.alert(
        t('apiTest.resultTitle'),
        `${t('apiTest.status')} ${response.status}\n${t('apiTest.message')} ${response.message}\n${t('apiTest.otp')} ${response.data?.randomOTP}`,
        [{ text: t('apiTest.ok') }]
      );
    } catch (error) {
      Alert.alert(
        t('apiTest.errorTitle'),
        `${t('apiTest.errorMessage')} ${error instanceof Error ? error.message : String(error)}`
      );
    }
  };

  const styles = StyleSheet.create({
    container: {
      padding: 20,
      backgroundColor: theme.colors.surface,
      margin: 10,
      borderRadius: 8,
    },
    title: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 10,
      color: theme.colors.text,
    },
    testNumber: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginBottom: 15,
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('apiTest.title')}</Text>
      <Text style={styles.testNumber}>{t('apiTest.testNumber')} {testNumber}</Text>
      <Button
        title={generateOTPMutation.isPending ? t('apiTest.buttonLoading') : t('apiTest.buttonText')}
        onPress={testAPI}
        disabled={generateOTPMutation.isPending}
        loading={generateOTPMutation.isPending}
      />
    </View>
  );
};
