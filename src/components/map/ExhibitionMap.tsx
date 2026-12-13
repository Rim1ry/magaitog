import React, { useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, {
  Circle,
  G,
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { Icon } from '@/components/ui/Icons';
import { HALLS, WORK_BY_ID } from '@/data/exhibition';
import { occupancyColor, occupancyLabel } from '@/lib/occupancy';
import { colors, fonts, radius, space } from '@/theme/tokens';
import { OccupancySnapshot, RouteStop } from '@/types';

export interface ExhibitionMapProps {
  stops: RouteStop[];
  completedWorkIds: string[];
  currentWorkId: string | null;
  occupancy: Record<string, OccupancySnapshot>;
  onSelectWork: (workId: string) => void;
}

interface HallRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const HALL_RECTS: Record<string, HallRect> = {
  h1: { x: 8, y: 8, width: 150, height: 122 },
  h2: { x: 182, y: 8, width: 150, height: 122 },
  h4: { x: 8, y: 170, width: 150, height: 122 },
  h3: { x: 182, y: 170, width: 150, height: 122 },
};

const MIN_SCALE = 1;
const MAX_SCALE = 2.4;
const ZOOM_STEP = 0.4;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getTouchDistance(
  t0: { pageX: number; pageY: number },
  t1: { pageX: number; pageY: number }
): number {
  const dx = t0.pageX - t1.pageX;
  const dy = t0.pageY - t1.pageY;
  return Math.hypot(dx, dy);
}

export function ExhibitionMap({
  stops,
  completedWorkIds,
  currentWorkId,
  occupancy,
  onSelectWork,
}: ExhibitionMapProps) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const scaleRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const sizeRef = useRef({ width: 320, height: 280 });
  const gestureStartRef = useRef({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    pinchDistance: 0,
  });

  const clampOffset = (nextX: number, nextY: number, targetScale: number) => {
    const maxX = ((targetScale - 1) * sizeRef.current.width) / 2;
    const maxY = ((targetScale - 1) * sizeRef.current.height) / 2;
    return {
      x: clamp(nextX, -maxX, maxX),
      y: clamp(nextY, -maxY, maxY),
    };
  };

  const applyTransform = (nextScale: number, nextOffset?: { x: number; y: number }) => {
    const clampedScale = Number(clamp(nextScale, MIN_SCALE, MAX_SCALE).toFixed(2));
    const targetOffset =
      clampedScale <= 1
        ? { x: 0, y: 0 }
        : clampOffset(
            nextOffset ? nextOffset.x : offsetRef.current.x,
            nextOffset ? nextOffset.y : offsetRef.current.y,
            clampedScale
          );
    scaleRef.current = clampedScale;
    offsetRef.current = targetOffset;
    setScale(clampedScale);
    setOffset(targetOffset);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (evt) =>
        evt.nativeEvent.touches.length === 2,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        if (evt.nativeEvent.touches.length === 2) {
          return true;
        }
        return (
          scaleRef.current > 1 &&
          (Math.abs(gestureState.dx) > 4 || Math.abs(gestureState.dy) > 4)
        );
      },
      onPanResponderGrant: (evt) => {
        const touches = evt.nativeEvent.touches;
        gestureStartRef.current = {
          scale: scaleRef.current,
          offsetX: offsetRef.current.x,
          offsetY: offsetRef.current.y,
          pinchDistance:
            touches.length === 2 ? getTouchDistance(touches[0], touches[1]) : 0,
        };
      },
      onPanResponderMove: (evt, gestureState) => {
        const touches = evt.nativeEvent.touches;
        if (touches.length === 2) {
          const dist = getTouchDistance(touches[0], touches[1]);
          if (gestureStartRef.current.pinchDistance > 0) {
            const ratio = dist / gestureStartRef.current.pinchDistance;
            applyTransform(gestureStartRef.current.scale * ratio);
          } else {
            gestureStartRef.current.pinchDistance = dist;
          }
          return;
        }
        if (scaleRef.current > 1) {
          applyTransform(scaleRef.current, {
            x: gestureStartRef.current.offsetX + gestureState.dx,
            y: gestureStartRef.current.offsetY + gestureState.dy,
          });
        }
      },
    })
  ).current;

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      sizeRef.current = { width, height };
    }
  };

  const completedSet = useMemo(
    () => new Set(completedWorkIds),
    [completedWorkIds]
  );

  const stopPoints = useMemo(() => {
    return stops
      .map((stop) => {
        const work = WORK_BY_ID[stop.workId];
        if (!work) return null;
        return { stop, work };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [stops]);

  const routePathD = useMemo(() => {
    if (stopPoints.length < 2) return '';
    return stopPoints
      .map(
        ({ work }, index) =>
          `${index === 0 ? 'M' : 'L'}${work.mapX} ${work.mapY}`
      )
      .join(' ');
  }, [stopPoints]);

  const currentPoint = useMemo(() => {
    if (!currentWorkId) return null;
    return stopPoints.find((item) => item.work.id === currentWorkId) ?? null;
  }, [currentWorkId, stopPoints]);

  const badgeLayout = useMemo(() => {
    if (!currentPoint) return null;
    const { mapX, mapY } = currentPoint.work;
    const placeBelow = mapY < 66;
    const badgeWidth = 68;
    const badgeHeight = 20;
    const badgeX = clamp(mapX - badgeWidth / 2, 12, 340 - badgeWidth - 12);
    const badgeY = placeBelow ? mapY + 18 : mapY - 34;
    const lineStartY = placeBelow ? mapY + 11 : badgeY + badgeHeight;
    const lineEndY = placeBelow ? badgeY : mapY - 11;
    return {
      badgeX,
      badgeY,
      badgeWidth,
      badgeHeight,
      lineX: mapX,
      lineStartY,
      lineEndY,
    };
  }, [currentPoint]);

  return (
    <View
      style={styles.frame}
      accessibilityLabel="План выставки"
    >
      <View
        style={styles.canvasWrap}
        onLayout={handleLayout}
        {...panResponder.panHandlers}
      >
        <View
          style={[
            styles.svgTransform,
            {
              width: '100%',
              height: '100%',
              transform: [
                { translateX: offset.x },
                { translateY: offset.y },
                { scale },
              ],
            },
          ]}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 340 300"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* 4 зала */}
            {HALLS.map((hall) => {
              const rect = HALL_RECTS[hall.id];
              if (!rect) return null;
              const hallOcc = occupancy[hall.id];
              const occDotColor = hallOcc
                ? occupancyColor(hallOcc.level)
                : colors.ink3;
              const occText = hallOcc ? occupancyLabel(hallOcc.level) : '';
              const labelText = `ЗАЛ ${hall.number} · ${hall.name.toUpperCase()}`;

              return (
                <G key={hall.id}>
                  <Rect
                    x={rect.x}
                    y={rect.y}
                    width={rect.width}
                    height={rect.height}
                    rx={6}
                    fill="#FFFDF8"
                    stroke={colors.line2}
                    strokeWidth={1}
                  />
                  <SvgText
                    x={rect.x + 12}
                    y={rect.y + 18}
                    fontSize={9}
                    fill={colors.ink3}
                    fontFamily={fonts.medium}
                    letterSpacing={1.2}
                  >
                    {labelText}
                  </SvgText>
                  {hallOcc ? (
                    <G>
                      <Circle
                        cx={rect.x + 15}
                        cy={rect.y + rect.height - 13}
                        r={3}
                        fill={occDotColor}
                      />
                      <SvgText
                        x={rect.x + 22}
                        y={rect.y + rect.height - 10}
                        fontSize={9}
                        fill={occDotColor}
                        fontFamily={fonts.medium}
                      >
                        {occText}
                      </SvgText>
                    </G>
                  ) : null}
                </G>
              );
            })}

            {/* Пунктирная линия маршрута */}
            {routePathD ? (
              <Path
                d={routePathD}
                fill="none"
                stroke={colors.line}
                strokeWidth={2}
                strokeDasharray="1 7"
                strokeLinecap="round"
              />
            ) : null}

            {/* Точки остановок маршрута */}
            {stopPoints.map(({ work }) => {
              const isCurrent = currentWorkId === work.id;
              const isCompleted = completedSet.has(work.id);

              return (
                <G
                  key={work.id}
                  onPress={() => onSelectWork(work.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Работа номер ${work.number}, ${work.title}`}
                >
                  {/* Невидимая тач-зона вокруг точки */}
                  <Circle
                    cx={work.mapX}
                    cy={work.mapY}
                    r={16}
                    fill="transparent"
                  />
                  {isCurrent ? (
                    <Circle
                      cx={work.mapX}
                      cy={work.mapY}
                      r={10}
                      fill={colors.surface}
                      stroke={colors.accent}
                      strokeWidth={3}
                    />
                  ) : isCompleted ? (
                    <Circle
                      cx={work.mapX}
                      cy={work.mapY}
                      r={6}
                      fill={colors.ink3}
                    />
                  ) : (
                    <Circle
                      cx={work.mapX}
                      cy={work.mapY}
                      r={5.5}
                      fill={colors.surface}
                      stroke={colors.line2}
                      strokeWidth={2}
                    />
                  )}
                </G>
              );
            })}

            {/* Бейдж «вы здесь» */}
            {badgeLayout ? (
              <G>
                <Rect
                  x={badgeLayout.badgeX}
                  y={badgeLayout.badgeY}
                  width={badgeLayout.badgeWidth}
                  height={badgeLayout.badgeHeight}
                  rx={10}
                  fill={colors.accentSoft}
                />
                <SvgText
                  x={badgeLayout.badgeX + badgeLayout.badgeWidth / 2}
                  y={badgeLayout.badgeY + 13.5}
                  fontSize={10}
                  fill={colors.accentStrong}
                  fontFamily={fonts.medium}
                  textAnchor="middle"
                >
                  вы здесь
                </SvgText>
                <Path
                  d={`M${badgeLayout.lineX} ${badgeLayout.lineStartY} L${badgeLayout.lineX} ${badgeLayout.lineEndY}`}
                  stroke={colors.accent}
                  strokeWidth={1.5}
                />
              </G>
            ) : null}
          </Svg>
        </View>
      </View>

      {/* Кнопки масштабирования */}
      <View style={styles.zoomControls}>
        <Pressable
          onPress={() => applyTransform(scale + ZOOM_STEP)}
          disabled={scale >= MAX_SCALE}
          accessibilityRole="button"
          accessibilityLabel="Увеличить карту"
          style={({ pressed }) => [
            styles.zoomBtn,
            scale >= MAX_SCALE && styles.zoomBtnDisabled,
            pressed && scale < MAX_SCALE && styles.zoomBtnPressed,
          ]}
        >
          <Icon
            name="plus"
            size={18}
            color={scale >= MAX_SCALE ? colors.ink3 : colors.ink}
          />
        </Pressable>

        <Pressable
          onPress={() => applyTransform(scale - ZOOM_STEP)}
          disabled={scale <= MIN_SCALE}
          accessibilityRole="button"
          accessibilityLabel="Уменьшить карту"
          style={({ pressed }) => [
            styles.zoomBtn,
            scale <= MIN_SCALE && styles.zoomBtnDisabled,
            pressed && scale > MIN_SCALE && styles.zoomBtnPressed,
          ]}
        >
          <Icon
            name="minus"
            size={18}
            color={scale <= MIN_SCALE ? colors.ink3 : colors.ink}
          />
        </Pressable>

        <Pressable
          onPress={() => applyTransform(1, { x: 0, y: 0 })}
          disabled={scale === 1 && offset.x === 0 && offset.y === 0}
          accessibilityRole="button"
          accessibilityLabel="Сбросить масштаб карты"
          style={({ pressed }) => [
            styles.zoomBtn,
            scale === 1 && offset.x === 0 && offset.y === 0 && styles.zoomBtnDisabled,
            pressed && scale > 1 && styles.zoomBtnPressed,
          ]}
        >
          <Text
            style={[
              styles.resetLabel,
              scale === 1 && offset.x === 0 && offset.y === 0 && styles.resetLabelDisabled,
            ]}
          >
            1:1
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
    minHeight: 240,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
  },
  canvasWrap: {
    flex: 1,
    padding: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  svgTransform: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomControls: {
    position: 'absolute',
    right: space.s,
    bottom: space.s,
    gap: 6,
  },
  zoomBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.raised,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomBtnPressed: {
    backgroundColor: colors.accentSoft,
  },
  zoomBtnDisabled: {
    backgroundColor: colors.surface,
    opacity: 0.65,
  },
  resetLabel: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  resetLabelDisabled: {
    color: colors.ink3,
  },
});
