import React, { useCallback, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
  Animated,
  PanResponder,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { WINDOW_HEIGHT } from '@/constants/config';

interface BottomSheetProps {
  isVisible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  height?: number | string;
  snapPoints?: number[];
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  backdropOpacity?: number;
  enableDragToClose?: boolean;
  enableBackdropPress?: boolean;
  animationDuration?: number;
}

const NewBottomSheet: React.FC<BottomSheetProps> = ({
  isVisible,
  onClose,
  children,
  height = '50%',
  snapPoints,
  style,
  contentStyle,
  backdropOpacity = 0.5,
  enableDragToClose = true,
  enableBackdropPress = true,
  animationDuration = 300,
}) => {
  const { theme } = useTheme();
  const themeColors = theme.colors;
  const translateY = useRef(new Animated.Value(WINDOW_HEIGHT)).current;
  const backdropOpacityAnim = useRef(new Animated.Value(0)).current;
  const currentSnapPoint = useRef(0);

  const calculateHeight = useCallback(() => {
    if (typeof height === 'number') {
      return height;
    } else if (typeof height === 'string' && height.endsWith('%')) {
      const percentage = parseInt(height, 10);
      return (percentage / 100) * WINDOW_HEIGHT;
    }

    return WINDOW_HEIGHT / 2;
  }, [height]);

  const sheetHeight = calculateHeight();

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => enableDragToClose,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return enableDragToClose && gestureState.dy > 0;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > sheetHeight * 0.3) {
          // Close the sheet if dragged more than 30% of its height
          closeSheet();
        } else if (snapPoints && snapPoints.length > 0) {
          // Find the closest snap point
          const currentPosition = gestureState.dy;
          const snapPointsInPixels = snapPoints.map(
            (point) => (point / 100) * WINDOW_HEIGHT
          );

          let closestSnapPoint = snapPointsInPixels[0];
          let closestDistance = Math.abs(currentPosition - closestSnapPoint);

          snapPointsInPixels.forEach((point) => {
            const distance = Math.abs(currentPosition - point);
            if (distance < closestDistance) {
              closestDistance = distance;
              closestSnapPoint = point;
            }
          });

          currentSnapPoint.current =
            snapPointsInPixels.indexOf(closestSnapPoint);

          Animated.spring(translateY, {
            toValue: closestSnapPoint,
            useNativeDriver: true,
            bounciness: 4,
          }).start();
        } else {
          // Snap back to the top
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 4,
          }).start();
        }
      },
    })
  ).current;

  const openSheet = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: animationDuration,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacityAnim, {
        toValue: backdropOpacity,
        duration: animationDuration,
        useNativeDriver: true,
      }),
    ]).start();
  }, [translateY, backdropOpacityAnim, backdropOpacity, animationDuration]);

  const closeSheet = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: WINDOW_HEIGHT,
        duration: animationDuration,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacityAnim, {
        toValue: 0,
        duration: animationDuration,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  }, [translateY, backdropOpacityAnim, onClose, animationDuration]);

  const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheetContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  dragIndicator: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: theme.colors.background,
    alignSelf: 'center',
    marginTop: 10,
  },
  contentContainer: {
    flex: 1,
    padding: 20,
  },
});

  useEffect(() => {
    if (isVisible) {
      openSheet();
    } else {
      translateY.setValue(WINDOW_HEIGHT);
      backdropOpacityAnim.setValue(0);
    }
  }, [isVisible, openSheet, translateY, backdropOpacityAnim]);

  if (!isVisible) return null;

  return (
    <Modal transparent visible={isVisible} animationType="none">
      <View style={styles.modalContainer}>
        <TouchableWithoutFeedback
          onPress={enableBackdropPress ? closeSheet : undefined}
        >
          <Animated.View
            style={[
              styles.backdrop,
              {
                opacity: backdropOpacityAnim,
                backgroundColor: themeColors.background,
              },
            ]}
          />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[
            styles.sheetContainer,
            {
              height: sheetHeight,
              transform: [{ translateY }],
              backgroundColor: themeColors.background,
              borderColor: themeColors.border,
            },
            style,
          ]}
          {...panResponder.panHandlers}
        >
          <View style={styles.dragIndicator} />
          <View style={[styles.contentContainer, contentStyle]}>
            {children}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default NewBottomSheet;
