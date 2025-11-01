import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';
import { SkeletonLoader, SkeletonCard, SkeletonGrid } from './SkeletonLoader';

interface HorizontalSkeletonListProps {
  itemCount?: number;
  itemWidth?: number | string;
  itemHeight?: number | string;
  itemBorderRadius?: number;
}

export const HorizontalSkeletonList: React.FC<HorizontalSkeletonListProps> = ({
  itemCount = 3,
  itemWidth = 200,
  itemHeight = 120,
  itemBorderRadius,
}) => {
  const { theme } = useTheme();
  
  return (
    <View style={styles.horizontalContainer}>
      {[...Array(itemCount)].map((_, index) => (
        <SkeletonCard
          key={index}
          width={itemWidth}
          height={itemHeight}
          borderRadius={itemBorderRadius || theme.borderRadius.md}
          style={{ marginRight: theme.spacing.md }}
        />
      ))}
    </View>
  );
};

interface CardGridSkeletonProps {
  numColumns?: number;
  numItems?: number;
  itemWidth?: string | number;
  itemHeight?: string | number;
  itemBorderRadius?: number;
}

export const CardGridSkeleton: React.FC<CardGridSkeletonProps> = ({
  numColumns = 2,
  numItems = 6,
  itemWidth = '47%',
  itemHeight = 160,
  itemBorderRadius,
}) => {
  const { theme } = useTheme();
  
  return (
    <SkeletonGrid
      numColumns={numColumns}
      numItems={numItems}
      itemWidth={itemWidth}
      itemHeight={itemHeight}
      itemBorderRadius={itemBorderRadius || theme.borderRadius.md}
      gap={theme.spacing.md}
    />
  );
};

const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
});
