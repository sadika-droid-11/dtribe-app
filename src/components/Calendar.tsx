import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Calendar as RNCalendar } from 'react-native-calendars';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme';
import { ResponsiveIcon } from './ResponsiveIcon';
import { Typography } from './Typography';
import { Button } from './Button';
import { createTypographyStyles } from '@/utils';

interface CalendarProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (date: string) => void;
  error?: string;
  maxDate?: string;
}

export const Calendar: React.FC<CalendarProps> = ({
  label,
  placeholder,
  value,
  onChange,
  error,
  maxDate,
}) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const typographyStyles = createTypographyStyles(theme);
  const [showPicker, setShowPicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [calendarKey, setCalendarKey] = useState(0);
  const [forceRefresh, setForceRefresh] = useState(0);
  const [currentDate, setCurrentDate] = useState(
    value ? value : new Date().toISOString().split('T')[0]
  );

  // Force calendar to re-render when currentDate changes
  useEffect(() => {
    setCalendarKey(prev => prev + 1);
    setForceRefresh(prev => prev + 1);
  }, [currentDate]);

  // Handle status bar color changes when modal is shown/hidden
  useEffect(() => {
    if (showPicker) {
      StatusBar.setBackgroundColor(theme.colors.background, true);
      StatusBar.setBarStyle(theme.colors.text === theme.colors.background ? 'light-content' : 'dark-content', true);
    } else {
      // Reset to default status bar when modal is closed
      StatusBar.setBackgroundColor('transparent', true);
      StatusBar.setBarStyle(theme.colors.text === theme.colors.background ? 'light-content' : 'dark-content', true);
    }
  }, [showPicker, theme.colors.background, theme.colors.text]);

  // Cleanup effect to reset status bar on unmount
  useEffect(() => {
    return () => {
      StatusBar.setBackgroundColor('transparent', true);
    };
  }, []);

  const styles = StyleSheet.create({
    container: {
      marginBottom: theme.spacing.md,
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
    modalContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.text === theme.colors.background ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
      backgroundColor: theme.colors.background,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.lg,
      width: '95%',
      maxWidth: 420,
      maxHeight: '85%',
      ...theme.shadows.large,
    },
    modalButton: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.primary,
      minWidth: 80,
      alignItems: 'center',
    },
    cancelButton: {
      backgroundColor: theme.colors.surface,
    },
    confirmButton: {
      backgroundColor: theme.colors.primary,
    },
    monthYearHeader: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
    },
    monthYearButton: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.sm,
    },
    pickerContainer: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.md,
      maxHeight: 200,
    },
    pickerGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    pickerItem: {
      width: '30%',
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.xs,
      borderRadius: theme.borderRadius.sm,
      alignItems: 'center',
      marginBottom: theme.spacing.xs,
    },
    yearPickerItem: {
      width: '22%',
    },
    selectedPickerItem: {
      backgroundColor: theme.colors.primary,
    },
  });

  const formatDisplayDate = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const handleDayPress = (day: any) => {
    onChange(day.dateString);
    setShowPicker(false);
  };

  const handleCancel = () => {
    setShowPicker(false);
    setShowMonthPicker(false);
    setShowYearPicker(false);
  };

  const handleMonthChange = (month: any) => {
    setCurrentDate(month.dateString);
  };

  const handleMonthSelect = (monthIndex: number) => {
    const currentDateObj = new Date(currentDate);
    const currentYear = currentDateObj.getFullYear();
    
    // Always use day 1 to ensure valid date
    const newDate = new Date(currentYear, monthIndex, 1);
    const newDateString = newDate.toISOString().split('T')[0];
    
    setCurrentDate(newDateString);
    setShowMonthPicker(false);
    
    // Force complete re-render by updating both keys
    setTimeout(() => {
      setCalendarKey(prev => prev + 1);
      setForceRefresh(prev => prev + 1);
    }, 50);
  };

  const handleYearSelect = (year: number) => {
    const currentDateObj = new Date(currentDate);
    const currentMonth = currentDateObj.getMonth();
    
    // Always use day 1 to ensure valid date
    const newDate = new Date(year, currentMonth, 1);
    const newDateString = newDate.toISOString().split('T')[0];
    
    setCurrentDate(newDateString);
    setShowYearPicker(false);
    
    // Force complete re-render
    setTimeout(() => {
      setCalendarKey(prev => prev + 1);
      setForceRefresh(prev => prev + 1);
    }, 50);
  };

  const getCurrentMonth = () => {
    return new Date(currentDate).getMonth();
  };

  const getCurrentYear = () => {
    return new Date(currentDate).getFullYear();
  };

  const getMonths = () => {
    return [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
  };

  const getYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear - 50; year <= currentYear + 10; year++) {
      years.push(year);
    }
    return years;
  };

  const getMaxDate = () => {
    if (maxDate) {
      return maxDate;
    }
    return new Date().toISOString().split('T')[0]; // Today in YYYY-MM-DD format
  };

  const getCalendarTheme = () => ({
    backgroundColor: theme.colors.background,
    calendarBackground: theme.colors.background,
    textSectionTitleColor: theme.colors.textSecondary,
    selectedDayBackgroundColor: theme.colors.primary,
    selectedDayTextColor: '#000000',
    todayTextColor: theme.colors.primary,
    dayTextColor: theme.colors.text,
    textDisabledColor: theme.colors.textSecondary,
    dotColor: theme.colors.primary,
    selectedDotColor: '#000000',
    arrowColor: theme.colors.primary,
    disabledArrowColor: theme.colors.textSecondary,
    monthTextColor: theme.colors.text,
    indicatorColor: theme.colors.primary,
    textDayFontWeight: theme.typography.fontWeights.regular as any,
    textMonthFontWeight: theme.typography.fontWeights.semiBold as any,
    textDayHeaderFontWeight: theme.typography.fontWeights.medium as any,
    textDayFontSize: theme.typography.fontSizes.md,
    textMonthFontSize: theme.typography.fontSizes.lg,
    textDayHeaderFontSize: theme.typography.fontSizes.sm,
    'stylesheet.calendar.header': {
      header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingLeft: 10,
        paddingRight: 10,
        marginTop: 6,
        alignItems: 'center',
      },
      week: {
        marginTop: 7,
        flexDirection: 'row',
        justifyContent: 'space-around',
      },
      dayHeader: {
        marginTop: 2,
        marginBottom: 7,
        width: 32,
        textAlign: 'center',
        fontSize: theme.typography.fontSizes.sm,
        fontWeight: theme.typography.fontWeights.medium,
        color: theme.colors.textSecondary,
      },
    },
    'stylesheet.calendar.main': {
      container: {
        paddingLeft: 5,
        paddingRight: 5,
        backgroundColor: theme.colors.background,
      },
      week: {
        marginTop: 2,
        marginBottom: 2,
        flexDirection: 'row',
        justifyContent: 'space-around',
      },
    },
  });

  return (
    <View style={styles.container}>
      <Typography 
        variant="labelLarge" 
        style={{ marginBottom: theme.spacing.sm }}
      >
        {label}
      </Typography>
      <TouchableOpacity 
        style={styles.touchable} 
        onPress={() => setShowPicker(true)}
      >
        <Typography 
          variant="bodyMedium"
          style={{ 
            color: value ? theme.colors.text : theme.colors.textSecondary 
          }}
        >
          {value ? formatDisplayDate(value) : placeholder}
        </Typography>
        <ResponsiveIcon 
          name="calendar" 
          size={20} 
          color={theme.colors.textSecondary} 
        />
      </TouchableOpacity>
      {error && (
        <Typography 
          variant="error" 
          style={{ marginTop: theme.spacing.xs }}
        >
          {error}
        </Typography>
      )}

      <Modal
        visible={showPicker}
        transparent
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <StatusBar 
          backgroundColor={theme.colors.background}
          barStyle={theme.colors.text === '#FFFFFF' ? 'light-content' : 'dark-content'}
          translucent={false}
        />
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Typography 
              variant="h3" 
              style={{ 
                textAlign: 'center',
                marginBottom: theme.spacing.lg 
              }}
            >
              {t('auth.calendar.selectDate') || 'Select Date'}
            </Typography>
            
            {/* Month/Year Header */}
            <View style={styles.monthYearHeader}>
              <TouchableOpacity 
                style={styles.monthYearButton}
                onPress={() => {
                  setShowMonthPicker(!showMonthPicker);
                  setShowYearPicker(false);
                }}
              >
                <Typography 
                  variant="h3" 
                  style={{ color: theme.colors.primary }}
                >
                  {getMonths()[getCurrentMonth()]}
                </Typography>
              </TouchableOpacity>
              <Typography 
                variant="h3" 
                style={{ 
                  color: theme.colors.primary,
                  marginHorizontal: theme.spacing.sm 
                }}
              >
                {' '}
              </Typography>
              <TouchableOpacity 
                style={styles.monthYearButton}
                onPress={() => {
                  setShowYearPicker(!showYearPicker);
                  setShowMonthPicker(false);
                }}
              >
                <Typography 
                  variant="h3" 
                  style={{ color: theme.colors.primary }}
                >
                  {getCurrentYear()}
                </Typography>
              </TouchableOpacity>
            </View>

            {/* Month Picker */}
            {showMonthPicker && (
              <View style={styles.pickerContainer}>
                <View style={styles.pickerGrid}>
                  {getMonths().map((month, index) => (
                    <TouchableOpacity
                      key={month}
                      style={[
                        styles.pickerItem,
                        getCurrentMonth() === index && styles.selectedPickerItem
                      ]}
                      onPress={() => handleMonthSelect(index+1)}
                    >
                      <Typography 
                        variant="bodyMedium"
                        style={[
                          { textAlign: 'center' },
                          getCurrentMonth() === index && { 
                            color: '#000000',
                            fontWeight: '600' as const
                          }
                        ]}
                      >
                        {month.substr(0, 3)}
                      </Typography>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Year Picker */}
            {showYearPicker && (
              <View style={styles.pickerContainer}>
                <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={styles.pickerGrid}>
                    {getYears().map((year) => (
                      <TouchableOpacity
                        key={year}
                        style={[
                          styles.pickerItem,
                          styles.yearPickerItem,
                          getCurrentYear() === year && styles.selectedPickerItem
                        ]}
                        onPress={() => handleYearSelect(year)}
                      >
                        <Typography 
                          variant="bodyMedium"
                          style={[
                            { textAlign: 'center' },
                            getCurrentYear() === year && { 
                              color: '#000000',
                              fontWeight: '600' as const
                            }
                          ]}
                        >
                          {year}
                        </Typography>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            )}
            <RNCalendar
              key={`calendar-${calendarKey}-${forceRefresh}-${currentDate}-${getCurrentMonth()}-${getCurrentYear()}`}
              onDayPress={handleDayPress}
              current={currentDate}
              onMonthChange={handleMonthChange}
              markedDates={value ? {
                [value]: {
                  selected: true,
                  selectedColor: theme.colors.primary,
                  selectedTextColor: '#000000'
                }
              } : {}}
              maxDate={getMaxDate()}
              theme={getCalendarTheme()}
              hideExtraDays={true}
              firstDay={1}
              enableSwipeMonths={false}
              showWeekNumbers={false}
              disableMonthChange={true}
              hideArrows={true}
              hideDayNames={false}
              monthFormat={''}
              renderHeader={() => null}
            />
                      <Button
                title= {t('auth.calendar.cancelDate') || 'Cancel'}
                onPress={handleCancel}
                fullWidth
                size="medium"
              />
          </View>
        </View>
      </Modal>
    </View>
  );
};
