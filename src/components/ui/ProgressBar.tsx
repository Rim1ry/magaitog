import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { MOTION, useReducedMotion } from '@/lib/motion';
import { colors, fonts, lineHeight, space, type } from '@/theme/tokens';

export interface ProgressBarProps {
  progress: number;
  label?: string;
  rightLabel?: string;
  height?: number;
}

export function ProgressBar({
  progress,
  label,
  rightLabel,
  height = 6,
}: ProgressBarProps) {
  const reducedMotion = useReducedMotion();
  const safeProgress = Number.isFinite(progress)
    ? Math.max(0, Math.min(1, progress))
    : 0;

  const anim = useRef(new Animated.Value(safeProgress)).current;

  useEffect(() => {
    if (reducedMotion) {
      anim.setValue(safeProgress);
      return;
    }

    const animation = Animated.spring(anim, {
      toValue: safeProgress,
      stiffness: MOTION.spring.stiffness,
      damping: MOTION.spring.damping,
      mass: MOTION.spring.mass,
      useNativeDriver: false,
    });
    animation.start();

    return () => {
      animation.stop();
    };
  }, [anim, reducedMotion, safeProgress]);

  const widthInterpolated = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={styles.wrap}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(safeProgress * 100),
      }}
    >
      {(label || rightLabel) && (
        <View style={styles.labelsRow}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {rightLabel ? <Text style={styles.rightLabel}>{rightLabel}</Text> : null}
        </View>
      )}
      <View style={[styles.track, { height }]}>
        <Animated.View style={[styles.fill, { width: widthInterpolated }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: space.s,
  },
  labelsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.m,
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
    flexShrink: 1,
  },
  rightLabel: {
    fontFamily: fonts.mono,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
  },
  track: {
    width: '100%',
    borderRadius: 99,
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: colors.accent,
  },
});
