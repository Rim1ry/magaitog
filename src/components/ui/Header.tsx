import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/components/ui/Icons';
import { colors, fonts, lineHeight, space, type } from '@/theme/tokens';

export interface HeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  right?: ReactNode;
  step?: { current: number; total: number };
}

export function Header({
  title,
  subtitle,
  showBack = false,
  onBack,
  right,
  step,
}: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        {showBack && (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Назад"
            hitSlop={4}
            style={({ pressed }) => [
              styles.backBtn,
              pressed && styles.backBtnPressed,
            ]}
          >
            <Icon name="back" size={22} color={colors.ink} strokeWidth={2} />
          </Pressable>
        )}
        {(title || subtitle) && (
          <View style={styles.titleWrap}>
            {title ? (
              <Text
                style={step ? styles.stepTitle : styles.title}
                numberOfLines={2}
              >
                {title}
              </Text>
            ) : null}
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={2}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        )}
      </View>

      {(step || right) && (
        <View style={styles.right}>
          {step && (
            <View
              style={styles.dots}
              accessibilityLabel={`Шаг ${step.current} из ${step.total}`}
            >
              {Array.from({ length: step.total }).map((_, idx) => {
                const active = idx < step.current;
                return (
                  <View
                    key={idx}
                    style={[styles.dot, active && styles.dotActive]}
                  />
                );
              })}
            </View>
          )}
          {right}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
  },
  backBtn: {
    width: 44,
    height: 44,
    marginLeft: -10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnPressed: {
    backgroundColor: colors.accentSoft,
  },
  titleWrap: {
    flexShrink: 1,
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.15,
    color: colors.ink,
  },
  stepTitle: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink3,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 18,
    height: 3,
    borderRadius: 99,
    backgroundColor: colors.line2,
  },
  dotActive: {
    backgroundColor: colors.accent,
  },
});
