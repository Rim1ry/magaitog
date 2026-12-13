import React, { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, shadows, space } from '@/theme/tokens';

export interface BottomSheetProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function BottomSheet({ children, style }: BottomSheetProps) {
  return (
    <View style={[styles.sheet, shadows.sheet, style]}>
      <View
        style={styles.grabber}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.raised,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: 14,
    paddingHorizontal: space.xl,
    paddingBottom: 24,
    gap: space.m,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.line2,
    alignSelf: 'center',
    marginBottom: space.xs,
  },
});
