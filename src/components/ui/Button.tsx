import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { useReducedMotion } from '@/lib/motion';
import { colors, fonts, radius } from '@/theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const reducedMotion = useReducedMotion();
  const isDisabled = disabled || loading;

  const dotColor =
    variant === 'primary' || variant === 'danger'
      ? disabled
        ? colors.ink3
        : colors.raised
      : variant === 'ghost'
        ? colors.accentStrong
        : colors.ink;

  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        variant === 'ghost' ? styles.ghostSize : styles.standardSize,
        fullWidth && styles.fullWidth,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        variant === 'danger' && styles.danger,
        disabled && (variant === 'ghost' ? styles.disabledGhost : styles.disabled),
        pressed &&
          !isDisabled &&
          (variant === 'secondary'
            ? styles.secondaryPressed
            : variant === 'ghost'
              ? styles.ghostPressed
              : variant === 'danger'
                ? styles.dangerPressed
                : styles.primaryPressed),
        pressed &&
          !isDisabled &&
          !reducedMotion &&
          (variant === 'primary' || variant === 'danger') &&
          styles.pressShift,
        style,
      ]}
    >
      {({ pressed }) => (
        <View style={styles.inner}>
          <Text
            style={[
              styles.label,
              variant === 'primary' && styles.primaryLabel,
              variant === 'secondary' && styles.secondaryLabel,
              variant === 'ghost' && styles.ghostLabel,
              variant === 'danger' && styles.dangerLabel,
              disabled && styles.disabledLabel,
              variant === 'ghost' && pressed && !isDisabled && styles.ghostUnderline,
              loading && styles.hiddenLabel,
            ]}
          >
            {title}
          </Text>
          {loading && (
            <View
              style={styles.dotsOverlay}
              accessibilityElementsHidden
              importantForAccessibility="no"
            >
              <View style={[styles.dot, { backgroundColor: dotColor }]} />
              <View style={[styles.dot, { backgroundColor: dotColor }]} />
              <View style={[styles.dot, { backgroundColor: dotColor }]} />
            </View>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  standardSize: {
    minHeight: 52,
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  ghostSize: {
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  fullWidth: {
    width: '100%',
  },
  primary: {
    backgroundColor: colors.ink,
  },
  primaryPressed: {
    backgroundColor: '#2B2823',
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line2,
  },
  secondaryPressed: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  ghostPressed: {
    backgroundColor: colors.accentSoft,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  dangerPressed: {
    backgroundColor: '#823B27',
  },
  disabled: {
    backgroundColor: colors.line,
    borderColor: colors.line,
  },
  disabledGhost: {
    backgroundColor: 'transparent',
  },
  pressShift: {
    transform: [{ translateY: 1 }],
  },
  inner: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.15,
    textAlign: 'center',
  },
  primaryLabel: {
    color: colors.raised,
  },
  secondaryLabel: {
    color: colors.ink,
  },
  ghostLabel: {
    color: colors.accentStrong,
    fontSize: 15,
    lineHeight: 20,
  },
  ghostUnderline: {
    textDecorationLine: 'underline',
  },
  dangerLabel: {
    color: colors.raised,
  },
  disabledLabel: {
    color: colors.ink3,
  },
  hiddenLabel: {
    opacity: 0,
  },
  dotsOverlay: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
