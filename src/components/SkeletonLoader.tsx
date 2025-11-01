import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';

interface SkeletonLoaderProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
}) => {
  const { theme } = useTheme();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: width as any,
          height: height as any,
          borderRadius,
          backgroundColor: theme.colors.border,
        },
        { opacity },
        style,
      ]}
    />
  );
};

interface SkeletonCardProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  width = '100%',
  height = 100,
  borderRadius = 8,
  style,
}) => {
  return (
    <View style={[{ width: width as any, height: height as any }, style]}>
      <SkeletonLoader 
        width="100%" 
        height="100%" 
        borderRadius={borderRadius} 
      />
    </View>
  );
};

interface SkeletonGridProps {
  numColumns?: number;
  numItems?: number;
  itemWidth?: number | string;
  itemHeight?: number | string;
  itemBorderRadius?: number;
  itemStyle?: ViewStyle;
  containerStyle?: ViewStyle;
  gap?: number;
}

export const SkeletonGrid: React.FC<SkeletonGridProps> = ({
  numColumns = 2,
  numItems = 6,
  itemWidth = '47%',
  itemHeight,
  itemBorderRadius = 8,
  itemStyle,
  containerStyle,
  gap = 16,
}) => {
  const { theme } = useTheme();
  
  const renderItems = () => {
    const items = [];
    for (let i = 0; i < numItems; i++) {
      items.push(
        <SkeletonCard
          key={i}
          width={itemWidth}
          height={itemHeight || 160}
          borderRadius={itemBorderRadius}
          style={{
            ...styles.gridItem,
            marginBottom: gap,
            ...(itemStyle || {})
          }}
        />
      );
    }
    return items;
  };

  return (
    <View 
      style={[
        styles.gridContainer, 
        { 
          gap: gap / 2,
          padding: theme.spacing.xs 
        }, 
        containerStyle
      ]}
    >
      {renderItems()}
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    overflow: 'hidden',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    marginHorizontal: '1.5%',
  },
});
