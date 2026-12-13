import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/components/ui/Icons';
import { colors, fonts, radius } from '@/theme/tokens';

export interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityHint?: string;
}

export function Chip({
  label,
  selected,
  onPress,
  accessibilityHint,
}: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        pressed && (selected ? styles.chipSelectedPressed : styles.chipPressed),
      ]}
    >
      {selected && (
        <View style={styles.iconWrap}>
          <Icon
            name="check"
            size={14}
            color={colors.accentStrong}
            strokeWidth={2.4}
          />
        </View>
      )}
      <Text style={[styles.label, selected && styles.labelSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line2,
    backgroundColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  chipSelected: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  chipPressed: {
    backgroundColor: colors.surface,
  },
  chipSelectedPressed: {
    opacity: 0.88,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink2,
  },
  labelSelected: {
    fontFamily: fonts.semibold,
    color: colors.accentStrong,
  },
});
