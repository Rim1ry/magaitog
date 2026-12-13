import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '@/theme/tokens';

export type IconName =
  | 'back'
  | 'bookmark'
  | 'bookmarkFilled'
  | 'chevronRight'
  | 'check'
  | 'clock'
  | 'interest'
  | 'pace'
  | 'route'
  | 'map'
  | 'list'
  | 'work'
  | 'hall'
  | 'finish'
  | 'occupancy'
  | 'plus'
  | 'minus'
  | 'close'
  | 'alert';

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({
  name,
  size = 20,
  color = colors.ink,
  strokeWidth = 1.75,
}: IconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      {name === 'back' && <Path d="M15 6l-6 6 6 6" {...common} />}

      {name === 'chevronRight' && <Path d="M9 6l6 6-6 6" {...common} />}

      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7" {...common} />}

      {name === 'bookmark' && (
        <Path d="M6 4h12v16l-6-4.5L6 20z" {...common} />
      )}

      {name === 'bookmarkFilled' && (
        <Path
          d="M6 4h12v16l-6-4.5L6 20z"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={color}
        />
      )}

      {name === 'clock' && (
        <>
          <Circle cx={12} cy={12} r={8.5} {...common} />
          <Path d="M12 7.5v4.5l3 2" {...common} />
        </>
      )}

      {name === 'interest' && (
        <Path
          d="M12 3.5l2.2 6.3L20.5 12l-6.3 2.2L12 20.5l-2.2-6.3L3.5 12l6.3-2.2z"
          {...common}
        />
      )}

      {name === 'pace' && (
        <>
          <Path d="M4.5 16.5a8.5 8.5 0 0 1 15 0" {...common} />
          <Path d="M12 16l3.5-5" {...common} />
          <Circle cx={12} cy={16} r={1.2} fill={color} stroke="none" />
        </>
      )}

      {name === 'route' && (
        <>
          <Circle cx={6} cy={17.5} r={2.2} {...common} />
          <Circle cx={18} cy={6.5} r={2.2} {...common} />
          <Path
            d="M8.2 17.5H13a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h4.8"
            {...common}
          />
        </>
      )}

      {name === 'map' && (
        <>
          <Path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z" {...common} />
          <Path d="M9 4.5v13M15 6.5v13" {...common} />
        </>
      )}

      {name === 'list' && (
        <>
          <Path d="M8.5 7h11M8.5 12h11M8.5 17h11" {...common} />
          <Circle cx={4.8} cy={7} r={1.1} fill={color} stroke="none" />
          <Circle cx={4.8} cy={12} r={1.1} fill={color} stroke="none" />
          <Circle cx={4.8} cy={17} r={1.1} fill={color} stroke="none" />
        </>
      )}

      {name === 'work' && (
        <>
          <Rect x={5} y={4} width={14} height={16} rx={2} {...common} />
          <Rect x={8.5} y={7.5} width={7} height={9} rx={0.5} {...common} />
        </>
      )}

      {name === 'hall' && (
        <>
          <Rect x={4} y={5} width={16} height={14} rx={1.5} {...common} />
          <Path d="M10 5v5M14 19v-5M4 12h4" {...common} />
        </>
      )}

      {name === 'finish' && (
        <>
          <Circle cx={12} cy={12} r={8.5} {...common} />
          <Path d="M8.5 12.2l2.5 2.5 4.8-5.2" {...common} />
        </>
      )}

      {name === 'occupancy' && (
        <>
          <Circle cx={6} cy={6} r={2} {...common} />
          <Circle cx={12} cy={6} r={2} {...common} />
          <Circle cx={18} cy={6} r={2} {...common} />
          <Circle cx={6} cy={12} r={2} {...common} />
          <Circle cx={12} cy={12} r={2} {...common} />
          <Circle cx={18} cy={12} r={2} {...common} />
          <Circle cx={6} cy={18} r={2} {...common} />
          <Circle cx={12} cy={18} r={2} {...common} />
          <Circle cx={18} cy={18} r={2} {...common} />
        </>
      )}

      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...common} />}

      {name === 'minus' && <Path d="M5 12h14" {...common} />}

      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...common} />}

      {name === 'alert' && (
        <>
          <Circle cx={12} cy={12} r={8.5} {...common} />
          <Path d="M12 8v5" {...common} />
          <Circle cx={12} cy={16} r={0.95} fill={color} stroke="none" />
        </>
      )}
    </Svg>
  );
}
