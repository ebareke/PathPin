import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Polygon, G } from 'react-native-svg';
import { colors } from '../theme';

/**
 * A directional arrow pointing toward a target. The arrow's rotation is the
 * target bearing minus the device heading, so it points the way to walk
 * relative to where the phone is currently aimed.
 */
export function CompassArrow({
  bearingDeg,
  headingDeg,
  size = 200,
  arrived = false,
}: {
  bearingDeg: number;
  headingDeg: number;
  size?: number;
  arrived?: boolean;
}) {
  const rotation = ((bearingDeg - headingDeg) % 360 + 360) % 360;
  const c = size / 2;
  const color = arrived ? colors.success : colors.accent;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={c} cy={c} r={c - 4} fill={colors.accentSoft} stroke={colors.border} strokeWidth={2} />
        {arrived ? (
          <Circle cx={c} cy={c} r={c * 0.32} fill={color} />
        ) : (
          <G rotation={rotation} origin={`${c}, ${c}`}>
            {/* Arrow head + tail forming a pin-like pointer */}
            <Polygon
              points={`${c},${c - size * 0.34} ${c - size * 0.16},${c + size * 0.06} ${c},${c - size * 0.04} ${c + size * 0.16},${c + size * 0.06}`}
              fill={color}
            />
            <Polygon
              points={`${c},${c + size * 0.3} ${c - size * 0.09},${c + size * 0.04} ${c},${c + size * 0.12} ${c + size * 0.09},${c + size * 0.04}`}
              fill={colors.textMuted}
            />
          </G>
        )}
      </Svg>
    </View>
  );
}
