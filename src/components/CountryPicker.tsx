import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Country } from '@/constants/countries';
import { useTheme } from '@/theme';
import { useSafeArea, getSafeAreaContainerStyles, createTypographyStyles } from '@/utils';
import { Typography } from './Typography';

interface CountryPickerProps {
  selectedCountry: Country;
  onSelectCountry: (country: Country) => void;
  countries: Country[];
  label?: string;
}

const CountryPicker: React.FC<CountryPickerProps> = ({
  selectedCountry,
  onSelectCountry,
  countries,
  label,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { theme } = useTheme();
  const insets = useSafeArea();
  const typographyStyles = createTypographyStyles(theme);

  const styles = StyleSheet.create({
    container: {
      marginBottom: theme.spacing.md,
      flex: 1,
    },
    pickerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.surface,
      minWidth: 110,
    },
    selectedCountryContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    selectedCountryFlag: {
      fontSize: theme.typography.fontSizes.md,
      marginRight: theme.spacing.xs,
    },
    selectedCountryDialCode: {
      fontSize: theme.typography.fontSizes.md,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.text,
      fontWeight: '400' as const,
      ...typographyStyles.bodyMedium,
    },
    chevronIcon: {
      marginLeft: theme.spacing.xs,
    },
    modalContainer: {
      flex: 1,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
    },
    modalTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: '600',
      color: theme.colors.text,
    },
    closeButton: {
      padding: theme.spacing.xs,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderBottomWidth: 1,
    },
    searchIcon: {
      marginRight: theme.spacing.sm,
    },
    searchInput: {
      flex: 1,
      height: 40,
      fontSize: theme.typography.fontSizes.md,
      paddingHorizontal: theme.spacing.sm,
      color: theme.colors.text,
    },
    countriesList: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    countryItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.sm,
      borderBottomWidth: 1,
    },
    countryFlag: {
      fontSize: 24,
      marginRight: theme.spacing.md,
      width: 32,
    },
    countryName: {
      flex: 1,
      fontSize: theme.typography.fontSizes.md,
    },
    countryDialCode: {
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: '500' as const,
      marginLeft: theme.spacing.sm,
      minWidth: 50,
      textAlign: 'right' as const,
    },
  });

  const filteredCountries = countries.filter(
    (country) =>
      country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      country.dialCode.includes(searchQuery) ||
      country.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderCountryItem = ({ item }: { item: Country }) => (
    <TouchableOpacity
      style={[styles.countryItem, { borderBottomColor: theme.colors.border }]}
      onPress={() => {
        onSelectCountry(item);
        setModalVisible(false);
        setSearchQuery(''); // Clear search when selecting
      }}
      activeOpacity={0.7}
    >
      <Text style={styles.countryFlag}>{item.flag}</Text>
      <Text style={[styles.countryName, { color: theme.colors.text }]}>{item.name}</Text>
      <Text style={[styles.countryDialCode, { color: theme.colors.textSecondary }]}>{item.dialCode}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {label && (
        <Typography 
          variant="labelLarge" 
          style={{ marginBottom: theme.spacing.sm }}
        >
          {label}
        </Typography>
      )}
      
      <TouchableOpacity
        style={styles.pickerButton}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
      >
        <View style={styles.selectedCountryContent}>
          <Text style={styles.selectedCountryFlag}>
            {selectedCountry.flag}
          </Text>
          <Text style={styles.selectedCountryDialCode}>
            {selectedCountry.dialCode}
          </Text>
        </View>
        <Ionicons 
          name="chevron-down" 
          size={16} 
          color={theme.colors.textSecondary} 
          style={styles.chevronIcon}
        />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={false}>
        <SafeAreaView
          style={[
            styles.modalContainer,
            { backgroundColor: theme.colors.background },
            getSafeAreaContainerStyles(insets),
          ]}
        >
          <View
            style={[
              styles.modalHeader,
              { borderBottomColor: theme.colors.border },
            ]}
          >
            <Text style={styles.modalTitle}>Select Country</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setModalVisible(false);
                setSearchQuery(''); // Clear search when closing
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          <View
            style={[
              styles.searchContainer,
              { 
                borderBottomColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
              },
            ]}
          >
            <Ionicons
              name="search"
              size={20}
              color={theme.colors.textSecondary}
              style={styles.searchIcon}
            />
            <TextInput
              style={[
                styles.searchInput,
                { 
                  color: theme.colors.text,
                  backgroundColor: 'transparent',
                }
              ]}
              placeholder="Search country"
              placeholderTextColor={theme.colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              clearButtonMode="while-editing"
            />
          </View>

          <FlatList
            data={filteredCountries}
            renderItem={renderCountryItem}
            keyExtractor={(item) => item.code}
            showsVerticalScrollIndicator={true}
            contentContainerStyle={styles.countriesList}
            keyboardShouldPersistTaps="handled"
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
};

export default CountryPicker;
