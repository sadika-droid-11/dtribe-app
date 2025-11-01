import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Theme } from '@/types';
import { View } from 'react-native-reanimated/lib/typescript/Animated';

export interface CommonStyles {
  // Container styles
  container: ViewStyle;
  safeContainer: ViewStyle;
  scrollContainer: ViewStyle;
  centeredContainer: ViewStyle;
  keyboardContainer: ViewStyle;
  
  // Content styles
  content: ViewStyle;
  centeredContent: ViewStyle;
  paddedContent: ViewStyle;
  scrollContent: ViewStyle;
  
  // Layout styles
  row: ViewStyle;
  rowCentered: ViewStyle;
  rowSpaceBetween: ViewStyle;
  column: ViewStyle;
  columnCentered: ViewStyle;
  
  // Header styles
  headerContainer: ViewStyle;
  headerCentered: ViewStyle;
  
  // Form styles
  formContainer: ViewStyle;
  inputContainer: ViewStyle;
  buttonContainer: ViewStyle;
  buttonRow: ViewStyle;
  
  // Card styles
  card: ViewStyle;
  cardElevated: ViewStyle;
  cardBordered: ViewStyle;
  
  // Spacing styles
  spacingXS: ViewStyle;
  spacingSM: ViewStyle;
  spacingMD: ViewStyle;
  spacingLG: ViewStyle;
  spacingXL: ViewStyle;
  
  // Margin styles
  marginTopXS: ViewStyle;
  marginTopSM: ViewStyle;
  marginTopMD: ViewStyle;
  marginTopLG: ViewStyle;
  marginTopXL: ViewStyle;
  marginBottomXS: ViewStyle;
  marginBottomSM: ViewStyle;
  marginBottomMD: ViewStyle;
  marginBottomLG: ViewStyle;
  marginBottomXL: ViewStyle;
  marginHorizontalXS: ViewStyle;
  marginHorizontalSM: ViewStyle;
  marginHorizontalMD: ViewStyle;
  marginHorizontalLG: ViewStyle;
  marginHorizontalXL: ViewStyle;
  marginVerticalXS: ViewStyle;
  marginVerticalSM: ViewStyle;
  marginVerticalMD: ViewStyle;
  marginVerticalLG: ViewStyle;
  marginVerticalXL: ViewStyle;
  
  // Padding styles
  paddingXS: ViewStyle;
  paddingSM: ViewStyle;
  paddingMD: ViewStyle;
  paddingLG: ViewStyle;
  paddingXL: ViewStyle;
  paddingHorizontalXS: ViewStyle;
  paddingHorizontalSM: ViewStyle;
  paddingHorizontalMD: ViewStyle;
  paddingHorizontalLG: ViewStyle;
  paddingHorizontalXL: ViewStyle;
  paddingVerticalXS: ViewStyle;
  paddingVerticalSM: ViewStyle;
  paddingVerticalMD: ViewStyle;
  paddingVerticalLG: ViewStyle;
  paddingVerticalXL: ViewStyle;
  
  // Border styles
  borderRadius: ViewStyle;
  borderRadiusSM: ViewStyle;
  borderRadiusMD: ViewStyle;
  borderRadiusLG: ViewStyle;
  borderRadiusXL: ViewStyle;
  
  // Shadow styles
  shadowSM: ViewStyle;
  shadowMD: ViewStyle;
  shadowLG: ViewStyle;
  
  // Position styles
  absolute: ViewStyle;
  absoluteTop: ViewStyle;
  absoluteBottom: ViewStyle;
  absoluteCenter: ViewStyle;
  
  // Flex styles
  flex1: ViewStyle;
  flexGrow: ViewStyle;
  flexShrink: ViewStyle;
  
  // Alignment styles
  alignCenter: ViewStyle;
  alignStart: ViewStyle;
  alignEnd: ViewStyle;
  justifyCenter: ViewStyle;
  justifyStart: ViewStyle;
  justifyEnd: ViewStyle;
  justifySpaceBetween: ViewStyle;
  justifySpaceAround: ViewStyle;
  justifySpaceEvenly: ViewStyle;

  iconItem: ViewStyle;
  iconLabel: TextStyle;
}

export const createCommonStyles = (theme: Theme): CommonStyles => {
  return StyleSheet.create({
    // Container styles
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    safeContainer: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContainer: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    centeredContainer: {
      flex: 1,
      backgroundColor: theme.colors.background,
      justifyContent: 'center',
      alignItems: 'center',
    },
    keyboardContainer: {
      flex: 1,
    },
    
    // Content styles
    content: {
      flex: 1,
      paddingHorizontal: theme.spacing.lg,
    },
    centeredContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
    },
    paddedContent: {
      flex: 1,
      padding: theme.spacing.lg,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: theme.spacing.lg,
    },
    
    // Layout styles
    row: {
      flexDirection: 'row',
    },
    rowCentered: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    rowSpaceBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    column: {
      flexDirection: 'column',
    },
    columnCentered: {
      flexDirection: 'column',
      alignItems: 'center',
    },
    
    // Header styles
    headerContainer: {
      marginBottom: theme.spacing.xl,
    },
    headerCentered: {
      marginBottom: theme.spacing.xl,
      alignItems: 'center',
    },
    
    // Form styles
    formContainer: {
      marginBottom: theme.spacing.xl,
    },
    inputContainer: {
      marginBottom: theme.spacing.md,
    },
    buttonContainer: {
      marginTop: theme.spacing.lg,
    },
    buttonRow: {
      flexDirection: 'row',
      gap: theme.spacing.md,
      marginTop: theme.spacing.lg,
    },
    
    // Card styles
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.lg,
    },
    cardElevated: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.lg,
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    cardBordered: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    
    // Spacing styles
    spacingXS: { gap: theme.spacing.xs },
    spacingSM: { gap: theme.spacing.sm },
    spacingMD: { gap: theme.spacing.md },
    spacingLG: { gap: theme.spacing.lg },
    spacingXL: { gap: theme.spacing.xl },
    
    // Margin styles
    marginTopXS: { marginTop: theme.spacing.xs },
    marginTopSM: { marginTop: theme.spacing.sm },
    marginTopMD: { marginTop: theme.spacing.md },
    marginTopLG: { marginTop: theme.spacing.lg },
    marginTopXL: { marginTop: theme.spacing.xl },
    marginBottomXS: { marginBottom: theme.spacing.xs },
    marginBottomSM: { marginBottom: theme.spacing.sm },
    marginBottomMD: { marginBottom: theme.spacing.md },
    marginBottomLG: { marginBottom: theme.spacing.lg },
    marginBottomXL: { marginBottom: theme.spacing.xl },
    marginHorizontalXS: { marginHorizontal: theme.spacing.xs },
    marginHorizontalSM: { marginHorizontal: theme.spacing.sm },
    marginHorizontalMD: { marginHorizontal: theme.spacing.md },
    marginHorizontalLG: { marginHorizontal: theme.spacing.lg },
    marginHorizontalXL: { marginHorizontal: theme.spacing.xl },
    marginVerticalXS: { marginVertical: theme.spacing.xs },
    marginVerticalSM: { marginVertical: theme.spacing.sm },
    marginVerticalMD: { marginVertical: theme.spacing.md },
    marginVerticalLG: { marginVertical: theme.spacing.lg },
    marginVerticalXL: { marginVertical: theme.spacing.xl },
    
    // Padding styles
    paddingXS: { padding: theme.spacing.xs },
    paddingSM: { padding: theme.spacing.sm },
    paddingMD: { padding: theme.spacing.md },
    paddingLG: { padding: theme.spacing.lg },
    paddingXL: { padding: theme.spacing.xl },
    paddingHorizontalXS: { paddingHorizontal: theme.spacing.xs },
    paddingHorizontalSM: { paddingHorizontal: theme.spacing.sm },
    paddingHorizontalMD: { paddingHorizontal: theme.spacing.md },
    paddingHorizontalLG: { paddingHorizontal: theme.spacing.lg },
    paddingHorizontalXL: { paddingHorizontal: theme.spacing.xl },
    paddingVerticalXS: { paddingVertical: theme.spacing.xs },
    paddingVerticalSM: { paddingVertical: theme.spacing.sm },
    paddingVerticalMD: { paddingVertical: theme.spacing.md },
    paddingVerticalLG: { paddingVertical: theme.spacing.lg },
    paddingVerticalXL: { paddingVertical: theme.spacing.xl },
    
    // Border styles
    borderRadius: { borderRadius: theme.borderRadius.sm },
    borderRadiusSM: { borderRadius: theme.borderRadius.sm },
    borderRadiusMD: { borderRadius: theme.borderRadius.md },
    borderRadiusLG: { borderRadius: theme.borderRadius.lg },
    borderRadiusXL: { borderRadius: theme.borderRadius.xl },
    
    // Shadow styles
    shadowSM: {
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    shadowMD: {
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    shadowLG: {
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 6.27,
      elevation: 10,
    },
    
    // Elevation styles
    elevationSM: {
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 1,
      },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    elevationMD: {
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    elevationLG: {
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 8,
    },
    
    // Position styles
    absolute: { position: 'absolute' },
    absoluteTop: { position: 'absolute', top: 0, left: 0, right: 0 },
    absoluteBottom: { position: 'absolute', bottom: 0, left: 0, right: 0 },
    absoluteCenter: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: [{ translateX: -50 }, { translateY: -50 }],
    },
    
    // Flex styles
    flex1: { flex: 1 },
    flexGrow: { flexGrow: 1 },
    flexShrink: { flexShrink: 1 },
    
    // Alignment styles
    alignCenter: { alignItems: 'center' },
    alignStart: { alignItems: 'flex-start' },
    alignEnd: { alignItems: 'flex-end' },
    justifyCenter: { justifyContent: 'center' },
    justifyStart: { justifyContent: 'flex-start' },
    justifyEnd: { justifyContent: 'flex-end' },
    justifySpaceBetween: { justifyContent: 'space-between' },
    justifySpaceAround: { justifyContent: 'space-around' },
    justifySpaceEvenly: { justifyContent: 'space-evenly' },

    iconItem: {
      alignItems: 'center',
      minWidth: 80,
      flexDirection: 'row',
      gap: theme.spacing.sm,
      justifyContent: 'center',
    },
    iconLabel: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text,
      textAlign: 'center',
    },
  });
};

// Hook to use layout styles
export const useLayout = (theme: Theme) => {
  return createCommonStyles(theme);
};
