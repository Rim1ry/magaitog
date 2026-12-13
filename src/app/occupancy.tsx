import React, { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Header } from '@/components/ui/Header';
import { InlineError } from '@/components/ui/StateView';
import { SCREEN_COPY } from '@/data/copy';
import { HALLS } from '@/data/exhibition';
import { occupancyColor, occupancyLabel } from '@/lib/occupancy';
import { useVisitStore } from '@/store/visit-store';
import {
  colors,
  fonts,
  lineHeight,
  radius,
  space,
  type,
} from '@/theme/tokens';

export default function OccupancyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const occupancy = useVisitStore((s) => s.occupancy);
  const route = useVisitStore((s) => s.route);
  const storageError = useVisitStore((s) => s.storageError);

  const refreshOccupancy = useVisitStore((s) => s.refreshOccupancy);
  const applyAlternativeRoute = useVisitStore((s) => s.applyAlternativeRoute);
  const retryPersist = useVisitStore((s) => s.retryPersist);

  useEffect(() => {
    refreshOccupancy();
    const timer = setInterval(() => {
      refreshOccupancy();
    }, 30000);
    return () => clearInterval(timer);
  }, [refreshOccupancy]);

  const busiestHall = useMemo(() => {
    let topHall = HALLS[0];
    let topVal = -1;
    for (const hall of HALLS) {
      const val = occupancy[hall.id]?.value ?? 0;
      if (val > topVal) {
        topVal = val;
        topHall = hall;
      }
    }
    return { hall: topHall, value: Math.max(0, topVal) };
  }, [occupancy]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/route');
    }
  };

  const handleAlternative = () => {
    applyAlternativeRoute();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/route');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <Header
            showBack
            onBack={handleBack}
            title={SCREEN_COPY.occupancy.title}
          />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.subtitle}>
            {SCREEN_COPY.occupancy.subtitle}
          </Text>

          {storageError ? (
            <InlineError
              title={SCREEN_COPY.states.storageError.title}
              text={SCREEN_COPY.states.storageError.text}
              actionLabel={SCREEN_COPY.states.storageError.action}
              onAction={() => void retryPersist()}
            />
          ) : null}

          <View style={styles.hallsList}>
            {HALLS.map((hall) => {
              const snap = occupancy[hall.id] ?? {
                hallId: hall.id,
                value: 0,
                level: 'free' as const,
              };
              const levelColor = occupancyColor(snap.level);
              const levelText = occupancyLabel(snap.level);
              const fillPct = Math.max(4, Math.min(100, snap.value));

              return (
                <Card
                  key={hall.id}
                  style={styles.hallCard}
                  accessibilityLabel={`Зал ${hall.number}, ${hall.name}, ${levelText}, ${snap.value} процентов`}
                >
                  <View style={styles.hallTopRow}>
                    <Text style={styles.hallName}>
                      {`Зал ${hall.number} · ${hall.name}`}
                    </Text>
                    <View style={styles.hallStatusWrap}>
                      <Text
                        style={[styles.hallStatusLabel, { color: levelColor }]}
                      >
                        {levelText}
                      </Text>
                      <Text style={styles.hallPercent}>{`${snap.value}%`}</Text>
                    </View>
                  </View>

                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${fillPct}%`, backgroundColor: levelColor },
                      ]}
                    />
                  </View>
                </Card>
              );
            })}
          </View>

          <Text style={styles.explanation}>
            {`В зале ${busiestHall.hall.number} сейчас теснее всего (${busiestHall.value}%). Можно обойти его и вернуться позже: маршрут перестроится, а пройденные работы останутся на месте.`}
          </Text>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom + space.l, space.xl) },
          ]}
        >
          {route && route.stops.length > 0 ? (
            <>
              <Button
                title={SCREEN_COPY.occupancy.alternativeAction}
                onPress={handleAlternative}
                fullWidth
              />
              <Button
                title={SCREEN_COPY.occupancy.keepCurrentAction}
                onPress={handleBack}
                variant="ghost"
                fullWidth
              />
            </>
          ) : (
            <Button
              title={SCREEN_COPY.route.setupRouteAction}
              onPress={() => router.push('/setup/time')}
              fullWidth
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  headerWrap: {
    paddingHorizontal: space.xl,
    paddingTop: space.s,
    paddingBottom: space.s,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: space.xl,
    paddingTop: space.xs,
    paddingBottom: space.xxl,
    gap: space.l,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
  },
  hallsList: {
    gap: space.m,
  },
  hallCard: {
    minHeight: 76,
    justifyContent: 'center',
    gap: space.m,
    paddingVertical: space.l,
    paddingHorizontal: space.l,
  },
  hallTopRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.m,
    flexWrap: 'wrap',
  },
  hallName: {
    fontFamily: fonts.semibold,
    fontSize: type.body,
    lineHeight: 22,
    color: colors.ink,
    flexShrink: 1,
  },
  hallStatusWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.s,
  },
  hallStatusLabel: {
    fontFamily: fonts.medium,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
  },
  hallPercent: {
    fontFamily: fonts.mono,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  explanation: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
  },
  footer: {
    paddingHorizontal: space.xl,
    paddingTop: space.m,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.canvas,
    gap: space.xs,
  },
});
