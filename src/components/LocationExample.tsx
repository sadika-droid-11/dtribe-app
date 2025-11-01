import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useReverseGeocode, useCurrentLocationAddress, getAddressFromCoordinates } from '@/hooks';
import { useTheme } from '@/theme';
import { ResponsiveIcon } from '@/components';

export const LocationExample: React.FC = () => {
  const { theme } = useTheme();
  const [coordinates, setCoordinates] = useState<{lat: number; lng: number} | null>(null);

  // Example 1: Hook with manual coordinates
  const { address, loading, error, refetch } = useReverseGeocode(
    coordinates?.lat, 
    coordinates?.lng, 
    { enabled: true } // Auto-fetch when coordinates change
  );

  // Example 2: Hook for current location
  const {
    address: currentAddress,
    loading: currentLoading,
    error: currentError,
    getCurrentLocation,
  } = useCurrentLocationAddress();

  // Example coordinates (Hyderabad, India)
  const exampleCoordinates = {
    lat: 17.4065,
    lng: 78.4772,
  };

  const handleTestCoordinates = () => {
    setCoordinates(exampleCoordinates);
  };

  const handleGetCurrentLocation = async () => {
    try {
      await getCurrentLocation();
    } catch (err) {
      Alert.alert('Error', 'Failed to get current location');
    }
  };

  const handleDirectFetch = async () => {
    try {
      const address = await getAddressFromCoordinates(
        exampleCoordinates.lat,
        exampleCoordinates.lng
      );
      Alert.alert(
        'Address Found',
        address.formattedAddress || 'Address retrieved successfully'
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to fetch address');
    }
  };

  const styles = StyleSheet.create({
    container: {
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.background,
    },
    title: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.lg,
    },
    section: {
      marginBottom: theme.spacing.xl,
      padding: theme.spacing.md,
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.md,
    },
    sectionTitle: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.primary,
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      marginBottom: theme.spacing.sm,
    },
    buttonText: {
      color: theme.colors.background,
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.medium as any,
      marginLeft: theme.spacing.sm,
    },
    addressContainer: {
      backgroundColor: theme.colors.surface,
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.sm,
      marginTop: theme.spacing.md,
    },
    addressText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text,
      lineHeight: 20,
    },
    errorText: {
      color: theme.colors.error,
      fontSize: theme.typography.fontSizes.sm,
      marginTop: theme.spacing.sm,
    },
    loadingText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSizes.sm,
      fontStyle: 'italic',
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reverse Geocoding Examples</Text>

      {/* Example 1: Hook with manual coordinates */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. useReverseGeocode Hook</Text>
        <TouchableOpacity style={styles.button} onPress={handleTestCoordinates}>
          <ResponsiveIcon name="location" size={20} color={theme.colors.background} />
          <Text style={styles.buttonText}>Test Hyderabad Coordinates</Text>
        </TouchableOpacity>
        
        {loading && <Text style={styles.loadingText}>Loading address...</Text>}
        {error && <Text style={styles.errorText}>Error: {error}</Text>}
        {address && (
          <View style={styles.addressContainer}>
            <Text style={styles.addressText}>
              <Text style={{ fontWeight: 'bold' }}>Full Address:</Text> {address.formattedAddress}
            </Text>
            <Text style={styles.addressText}>
              <Text style={{ fontWeight: 'bold' }}>City:</Text> {address.city}
            </Text>
            <Text style={styles.addressText}>
              <Text style={{ fontWeight: 'bold' }}>Region:</Text> {address.region}
            </Text>
            <Text style={styles.addressText}>
              <Text style={{ fontWeight: 'bold' }}>Country:</Text> {address.country}
            </Text>
          </View>
        )}
      </View>

      {/* Example 2: Current location hook */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. useCurrentLocationAddress Hook</Text>
        <TouchableOpacity style={styles.button} onPress={handleGetCurrentLocation}>
          <ResponsiveIcon name="locate" size={20} color={theme.colors.background} />
          <Text style={styles.buttonText}>Get Current Location Address</Text>
        </TouchableOpacity>
        
        {currentLoading && <Text style={styles.loadingText}>Getting current location...</Text>}
        {currentError && <Text style={styles.errorText}>Error: {currentError}</Text>}
        {currentAddress && (
          <View style={styles.addressContainer}>
            <Text style={styles.addressText}>
              <Text style={{ fontWeight: 'bold' }}>Current Address:</Text> {currentAddress.formattedAddress}
            </Text>
          </View>
        )}
      </View>

      {/* Example 3: Direct function call */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. getAddressFromCoordinates Function</Text>
        <TouchableOpacity style={styles.button} onPress={handleDirectFetch}>
          <ResponsiveIcon name="download" size={20} color={theme.colors.background} />
          <Text style={styles.buttonText}>Direct Address Fetch</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
