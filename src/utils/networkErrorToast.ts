// src/utils/networkErrorToast.ts
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// Lazy import to avoid circular deps
const showNetworkErrorToast = (t: (key: string, fallback: string) => string, error: any) => {
  if (
    error &&
    typeof error.message === 'string' &&
    error.message.includes('Network error. Please check your internet connection.')
  ) {
    import('./toast').then(({ showToast }) => {
      showToast({
        type: 'error',
        message: t('common.networkError', 'Network error. Please check your internet connection.'),
      });
    });
  }
};

export const useNetworkErrorToast = (error: any) => {
  const { t } = useTranslation();
  useEffect(() => {
    showNetworkErrorToast(t, error);
  }, [error, t]);
};
