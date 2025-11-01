import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { getTheme, useTheme } from '@/theme';
import { ResponsiveIcon } from './ResponsiveIcon';
import { Typography } from './Typography';
import { Button } from './Button';
import { useTranslation } from 'react-i18next';
import { getFontFamily } from '@/utils';

export interface DropdownItem {
  id: number | string;
  label: string;
  value: string | number;
}

interface DropdownProps {
  label: string;
  placeholder: string;
  items: DropdownItem[];
  value?: string | number | (string | number)[];
  onChange: (value: string | number | (string | number)[]) => void;
  error?: string;
  multiple?: boolean;
  searchable?: boolean;
}

export const Dropdown: React.FC<DropdownProps> = ({
  label,
  placeholder,
  items,
  value,
  onChange,
  error,
  multiple = false,
  searchable = false,
}) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const styles = StyleSheet.create({
    container: {
      marginBottom: theme.spacing.md,
    },
    label: {
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: '500' as const,
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    touchable: {
      borderWidth: 1,
      borderColor: error ? theme.colors.error : theme.colors.border,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.background,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    selectedText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      flex: 1,
      fontFamily: getFontFamily('primary', 'regular'),
    },
    placeholderText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.textSecondary,
      flex: 1,  
      fontFamily: getFontFamily('primary', 'regular'),
    },
    errorText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.error,
      marginTop: theme.spacing.xs,
    },
    modalContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
      backgroundColor: theme.colors.background,
      borderRadius: theme.borderRadius.lg,
      width: '90%',
      maxWidth: 400,
      maxHeight: '70%',
    },
    modalHeader: {
      padding: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    modalTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: '600' as const,
      color: theme.colors.text,
      textAlign: 'center',
    },
    searchContainer: {
      padding: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    searchInput: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
    },
    listContainer: {
      maxHeight: 300,
    },
    item: {
      padding: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    itemText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      flex: 1,
      fontFamily: getFontFamily('primary', 'regular'),
    },
    selectedItem: {
      backgroundColor: theme.colors.primary + '20',
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      padding: theme.spacing.lg,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    modalButton: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
      borderRadius: theme.borderRadius.md,
      minWidth: 80,
      alignItems: 'center',
    },
    cancelButton: {
      backgroundColor: theme.colors.surface,
    },
    confirmButton: {
      backgroundColor: theme.colors.primary,
    },
    modalButtonText: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: '500' as const,
    },
    cancelButtonText: {
      color: theme.colors.text,
    },
    confirmButtonText: {
      color: '#000000',
    },
  });

  const filteredItems = searchable
    ? items.filter(item =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : items;

  const getDisplayText = () => {
    if (!value) return placeholder;
    
    if (multiple && Array.isArray(value)) {
      if (value.length === 0) return placeholder;
      if (value.length === 1) {
        const item = items.find(item => item.value === value[0]);
        return item?.label || placeholder;
      }
      return `${value.length} items selected`;
    } else {
      const item = items.find(item => item.value === value);
      return item?.label || placeholder;
    }
  };

  const isSelected = (itemValue: string | number) => {
    if (multiple && Array.isArray(value)) {
      return value.includes(itemValue);
    }
    return value === itemValue;
  };

  const handleItemPress = (itemValue: string | number) => {
    if (multiple) {
      const currentValues = Array.isArray(value) ? value : [];
      if (currentValues.includes(itemValue)) {
        onChange(currentValues.filter(v => v !== itemValue));
      } else {
        onChange([...currentValues, itemValue]);
      }
    } else {
      onChange(itemValue);
      setIsOpen(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setSearchQuery('');
  };

  const renderItem = ({ item }: { item: DropdownItem }) => (
    <TouchableOpacity
      style={[styles.item, isSelected(item.value) && styles.selectedItem]}
      onPress={() => handleItemPress(item.value)}
    >
      <Text style={styles.itemText}>{item.label}</Text>
      {isSelected(item.value) && (
        <ResponsiveIcon name="selected" size={20} color={theme.colors.success} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Typography 
        variant="labelLarge" 
        style={{ marginBottom: theme.spacing.sm }}
      >
        {label}
      </Typography>      
      <TouchableOpacity style={styles.touchable} onPress={() => setIsOpen(true)}>
        <Text style={value ? styles.selectedText : styles.placeholderText}>
          {getDisplayText()}
        </Text>
        <ResponsiveIcon 
          name={isOpen ? "chevron-up" : "chevron-down"} 
          size={20} 
          color={theme.colors.textSecondary} 
        />
      </TouchableOpacity>
      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{placeholder}</Text>
            </View>
            
            {searchable && (
              <View style={styles.searchContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search..."
                  placeholderTextColor={theme.colors.textSecondary}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
            )}
            
            <FlatList
              data={filteredItems}
              renderItem={renderItem}
              keyExtractor={item => item.id.toString()}
              style={styles.listContainer}
              showsVerticalScrollIndicator={false}
            />
            
            <View style={styles.modalButtons}>
               <Button
                              title= {t('common.cancel') || 'Cancel'}
                              onPress={handleClose}
                              fullWidth
                              size="medium"
                            />
              {multiple && (
                <TouchableOpacity style={[styles.modalButton, styles.confirmButton]} onPress={handleClose}>
                  <Text style={[styles.modalButtonText, styles.confirmButtonText]}>Done</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};
