import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback,
  StatusBar,
  Platform,
  Animated,
  PanResponder,
  InteractionManager,
  BackHandler,
} from 'react-native';
import { useTheme } from '@/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface BottomSheetProps {
  isVisible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  height?: number;
  showHandle?: boolean;
  enableSwipeDown?: boolean;
  snapPoints?: number[]; // Array of snap points as percentages (e.g., [25, 50, 75])
  backdropOpacity?: number;
  animationDuration?: number;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isVisible,
  onClose,
  children,
  title,
  height = SCREEN_HEIGHT * 0.6,
  showHandle = true,
  enableSwipeDown = true,
  snapPoints,
  backdropOpacity = 0.5,
  animationDuration = 300,
}) => {
  const { theme, isDark } = useTheme();
  
  // Animation values
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacityAnim = useRef(new Animated.Value(0)).current;
  const currentSnapPointIndex = useRef(0);
  
  // Store previous status bar styles to restore later
  const prevStatusBarStyle = useRef<'default' | 'light-content' | 'dark-content'>(
    isDark ? 'light-content' : 'dark-content'
  );
  const prevStatusBarBgColor = useRef(theme.colors.primary);

  // Calculate snap points in pixels
  const snapPointsInPixels = useRef<number[]>([]);
  
  useEffect(() => {
    if (snapPoints && snapPoints.length > 0) {
      snapPointsInPixels.current = snapPoints.map(point => SCREEN_HEIGHT - (point / 100) * SCREEN_HEIGHT);
    } else {
      snapPointsInPixels.current = [SCREEN_HEIGHT - height];
    }
  }, [snapPoints, height]);

  // Pan responder for gesture handling
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => enableSwipeDown,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return enableSwipeDown && Math.abs(gestureState.dy) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        const currentPosition = snapPointsInPixels.current[currentSnapPointIndex.current];
        const newPosition = currentPosition + gestureState.dy;
        
        // Only allow downward movement and don't go above the topmost snap point
        if (newPosition >= snapPointsInPixels.current[0]) {
          translateY.setValue(newPosition);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        const currentPosition = snapPointsInPixels.current[currentSnapPointIndex.current] + gestureState.dy;
        const velocity = gestureState.vy;

        // If dragged down too far or with high velocity, close the sheet
        if (currentPosition > SCREEN_HEIGHT * 0.7 || velocity > 1.5) {
          closeSheet();
          return;
        }

        // Find the closest snap point
        let closestSnapPointIndex = 0;
        let closestDistance = Math.abs(currentPosition - snapPointsInPixels.current[0]);

        snapPointsInPixels.current.forEach((point, index) => {
          const distance = Math.abs(currentPosition - point);
          if (distance < closestDistance) {
            closestDistance = distance;
            closestSnapPointIndex = index;
          }
        });

        // Animate to the closest snap point
        currentSnapPointIndex.current = closestSnapPointIndex;
        Animated.spring(translateY, {
          toValue: snapPointsInPixels.current[closestSnapPointIndex],
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }).start();
      },
    })
  ).current;

  // Handle hardware back button on Android
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isVisible) {
        closeSheet();
        return true;
      }
      return false;
    });

    return () => backHandler.remove();
  }, [isVisible]);

  // Save current status bar state before changing it
  const saveStatusBarState = () => {
    if (Platform.OS === 'android') {
      // For Android, we need to check if the theme-based style is currently active
      // This is a simplification since we can't directly query the current style
      prevStatusBarStyle.current = isDark ? 'light-content' : 'dark-content';
      prevStatusBarBgColor.current = theme.colors.primary;
    }
    // iOS doesn't need background color management
  };

  // Update status bar when BottomSheet visibility changes
  const updateStatusBar = (visible: boolean) => {
    if (visible) {
      // When BottomSheet opens, use light-content style with dark overlay background
      StatusBar.setBarStyle('light-content', true);
      if (Platform.OS === 'android') {
        StatusBar.setBackgroundColor('rgba(0,0,0,0.5)', true);
      }
    } else {
      // When BottomSheet closes, restore previous status bar style
      StatusBar.setBarStyle(prevStatusBarStyle.current, true);
      if (Platform.OS === 'android') {
        StatusBar.setBackgroundColor(prevStatusBarBgColor.current, true);
      }
    }
  };

  // Open the sheet with animation
  const openSheet = () => {
    // Save current status bar state before changing it
    saveStatusBarState();
    
    // Update status bar immediately for seamless transition
    updateStatusBar(true);
    
    // Set sheet to initial position first
    translateY.setValue(SCREEN_HEIGHT);
    
    // Run animation after interactions complete for smoother rendering
    InteractionManager.runAfterInteractions(() => {
      const targetPosition = snapPointsInPixels.current[0]; // Start at the first (topmost) snap point
      currentSnapPointIndex.current = 0;
      
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: targetPosition,
          duration: animationDuration,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacityAnim, {
          toValue: backdropOpacity,
          duration: animationDuration,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  // Close the sheet with animation
  const closeSheet = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT,
        duration: animationDuration,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacityAnim, {
        toValue: 0,
        duration: animationDuration,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Restore status bar style after animation completes
      updateStatusBar(false);
      onClose();
    });
  };

  // Run animation when visibility changes
  useEffect(() => {
    if (isVisible) {
      openSheet();
    }
  }, [isVisible]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Restore status bar style when component unmounts if it's visible
      if (isVisible) {
        updateStatusBar(false);
      }
    };
  }, [isVisible]);

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: 'flex-end',
      zIndex: 9999,
      elevation: 9999,
    },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 9998,
      elevation: 9998,
    },
    container: {
      backgroundColor: theme.colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      height: SCREEN_HEIGHT,
      paddingTop: showHandle ? 20 : 16,
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: -4,
      },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 20,
      zIndex: 10000,
    },
    handle: {
      width: 40,
      height: 4,
      backgroundColor: theme.colors.border,
      borderRadius: 2,
      alignSelf: 'center',
      marginBottom: 16,
    },
    titleContainer: {
      paddingHorizontal: 24,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    title: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.text,
      textAlign: 'center',
    },
    content: {
      flex: 1,
      paddingTop: title ? 16 : 0,
    },
  });

  if (!isVisible) return null;

  return (
    <Modal
      visible={true}
      transparent
      animationType="none"
      presentationStyle="overFullScreen"
      statusBarTranslucent={true}
      onRequestClose={closeSheet}
      hardwareAccelerated={true}
    >
      <View style={styles.overlay}>
        <TouchableWithoutFeedback onPress={closeSheet}>
          <Animated.View
            style={[
              styles.backdrop,
              {
                opacity: backdropOpacityAnim,
                backgroundColor: `rgba(0, 0, 0, ${backdropOpacity})`,
              },
            ]}
          />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ translateY }],
            },
          ]}
          {...(enableSwipeDown ? panResponder.panHandlers : {})}
        >
          {showHandle && (
            <TouchableOpacity
              style={styles.handle}
              onPress={() => {
                // Toggle between first and last snap point when handle is tapped
                if (snapPointsInPixels.current.length > 1) {
                  const nextIndex = currentSnapPointIndex.current === 0 
                    ? snapPointsInPixels.current.length - 1 
                    : 0;
                  currentSnapPointIndex.current = nextIndex;
                  
                  Animated.spring(translateY, {
                    toValue: snapPointsInPixels.current[nextIndex],
                    useNativeDriver: true,
                    tension: 100,
                    friction: 8,
                  }).start();
                }
              }}
            />
          )}
          
          {title && (
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{title}</Text>
            </View>
          )}
          
          <View style={styles.content}>
            {children}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};
