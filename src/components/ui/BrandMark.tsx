import React from 'react';
import { DimensionValue, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { colors, radius } from '@/theme/tokens';

export interface FormaLogoProps {
  size?: number;
  color?: string;
}

export function FormaLogo({ size = 26, color = colors.ink }: FormaLogoProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      accessibilityRole="image"
      accessibilityLabel="ФОРМА"
    >
      <Rect
        x={2}
        y={2}
        width={60}
        height={60}
        rx={10}
        fill="none"
        stroke={color}
        strokeWidth={3}
      />
      <Path
        d="M32 12v40"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="square"
      />
      <Circle
        cx={32}
        cy={32}
        r={13}
        fill="none"
        stroke={color}
        strokeWidth={3}
      />
    </Svg>
  );
}

export interface TopographicPatternProps {
  width?: DimensionValue;
  height?: DimensionValue;
  showAccentDot?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function TopographicPattern({
  width = '100%',
  height = 170,
  showAccentDot = false,
  style,
}: TopographicPatternProps) {
  return (
    <View
      style={[
        styles.container,
        {
          width,
          height,
          backgroundColor: showAccentDot ? '#EFE8D9' : 'transparent',
          borderRadius: showAccentDot ? radius.xl : 0,
        },
        style,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 220"
        preserveAspectRatio="xMidYMid slice"
      >
        {showAccentDot && <Rect width={390} height={220} fill="#EFE8D9" />}
        <G
          fill="none"
          stroke="#D9D0BC"
          strokeWidth={1}
          opacity={showAccentDot ? 1 : 0.7}
        >
          <Path d="M-20 150 C 60 96, 130 176, 210 128 S 360 96, 420 140" />
          <Path d="M-20 168 C 60 114, 130 194, 210 146 S 360 114, 420 158" />
          <Path d="M-20 132 C 60 78, 130 158, 210 110 S 360 78, 420 122" />
          <Path d="M-20 186 C 60 132, 130 212, 210 164 S 360 132, 420 176" />
          <Path d="M-20 114 C 60 60, 130 140, 210 92 S 360 60, 420 104" />
          <Path d="M-20 96 C 60 42, 130 122, 210 74 S 360 42, 420 86" />
        </G>
        {showAccentDot && (
          <>
            <Circle cx={288} cy={82} r={7} fill={colors.accent} />
            <Circle
              cx={288}
              cy={82}
              r={15}
              fill="none"
              stroke={colors.accent}
              strokeWidth={1}
              opacity={0.45}
            />
          </>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});
