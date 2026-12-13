import React, { useEffect, useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Header } from '@/components/ui/Header';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { InlineError } from '@/components/ui/StateView';
import { WorkSilhouette } from '@/components/ui/WorkSilhouette';
import {
  formatMinutes,
  formatWorks,
  getProgressSummaryCopy,
  SCREEN_COPY,
} from '@/data/copy';
import { WORK_BY_ID } from '@/data/exhibition';
import {
  getElapsedMinutes,
  getVisitedHallCount,
  useVisitStore,
} from '@/store/visit-store';
import {
  colors,
  fonts,
  lineHeight,
  radius,
  space,
  type,
} from '@/theme/tokens';
import { Work } from '@/types';

export default function SummaryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const route = useVisitStore((s) => s.route);
  const completedWorkIds = useVisitStore((s) => s.completedWorkIds);
  const favoriteWorkIds = useVisitStore((s) => s.favoriteWorkIds);
  const visitFinished = useVisitStore((s) => s.visitFinished);
  const storageError = useVisitStore((s) => s.storageError);

  const finishVisit = useVisitStore((s) => s.finishVisit);
  const retryPersist = useVisitStore((s) => s.retryPersist);

  const visitedHalls = useVisitStore(getVisitedHallCount);
  const elapsedMinutes = useVisitStore(getElapsedMinutes);

  useEffect(() => {
    if (!visitFinished) {
      finishVisit();
    }
  }, [visitFinished, finishVisit]);

  const totalCount = route ? route.stops.length : 16;
  const completedCount = useMemo(() => {
    if (!route) return completedWorkIds.length;
    const completedSet = new Set(completedWorkIds);
    return route.stops.filter((stop) => completedSet.has(stop.workId)).length;
  }, [route, completedWorkIds]);

  const recentFavorites = useMemo(
    () =>
      favoriteWorkIds
        .slice(-3)
        .reverse()
        .map((id) => WORK_BY_ID[id])
        .filter((work): work is Work => Boolean(work)),
    [favoriteWorkIds]
  );

  const progressRatio = totalCount > 0 ? completedCount / totalCount : 0;
  const summaryCopy = getProgressSummaryCopy(completedCount, totalCount);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <Header title={SCREEN_COPY.summary.title} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {storageError ? (
            <InlineError
              title={SCREEN_COPY.states.storageError.title}
              text={SCREEN_COPY.states.storageError.text}
              actionLabel={SCREEN_COPY.states.storageError.action}
              onAction={() => void retryPersist()}
            />
          ) : null}

          <View style={styles.heroBlock}>
            <Text style={styles.passedLabel}>
              {SCREEN_COPY.summary.passedLabel}
            </Text>
            <View style={styles.displayRow}>
              <Text style={styles.displayNumber}>{completedCount}</Text>
              <Text style={styles.displayTotal}>{` из ${totalCount}`}</Text>
            </View>
            <ProgressBar progress={progressRatio} height={8} />
            <Text style={styles.summaryText}>{summaryCopy}</Text>
          </View>

          <Card style={styles.metricsCard}>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>
                {SCREEN_COPY.summary.timeLabel}
              </Text>
              <Text style={styles.metricValue}>
                {formatMinutes(elapsedMinutes)}
              </Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>
                {SCREEN_COPY.summary.hallsLabel}
              </Text>
              <Text style={styles.metricValue}>{`${visitedHalls} из 4`}</Text>
            </View>
            <View style={[styles.metricRow, styles.metricRowLast]}>
              <Text style={styles.metricLabel}>
                {SCREEN_COPY.summary.savedCountLabel}
              </Text>
              <Text style={styles.metricValue}>
                {formatWorks(favoriteWorkIds.length)}
              </Text>
            </View>
          </Card>

          <View style={styles.savedSection}>
            <Text style={styles.sectionKicker}>
              {SCREEN_COPY.summary.savedTitle}
            </Text>
            {recentFavorites.length > 0 ? (
              <View style={styles.thumbsRow}>
                {recentFavorites.map((work) => (
                  <Pressable
                    key={work.id}
                    onPress={() =>
                      router.push({
                        pathname: '/work/[id]',
                        params: { id: work.id },
                      })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Открыть сохранённую работу № ${work.number} «${work.title}»`}
                    style={({ pressed }) => [
                      styles.thumbItem,
                      pressed && styles.thumbPressed,
                    ]}
                  >
                    <WorkSilhouette
                      workNumber={work.number}
                      width={88}
                      aspectRatio={4 / 5}
                      borderRadius={radius.sm}
                    />
                    <Text style={styles.thumbTitle} numberOfLines={1}>
                      {work.title}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text style={styles.emptySavedText}>
                Вы пока не сохранили ни одной работы.
              </Text>
            )}
          </View>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom + space.l, space.xl) },
          ]}
        >
          <Button
            title={SCREEN_COPY.summary.doneAction}
            onPress={() => router.replace('/catalog')}
            fullWidth
          />
          <Button
            title={SCREEN_COPY.summary.viewFavorites}
            onPress={() => router.push('/favorites')}
            variant="ghost"
            fullWidth
          />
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
    paddingTop: space.m,
    paddingBottom: space.xxl,
    gap: space.xxl,
  },
  heroBlock: {
    gap: space.m,
  },
  passedLabel: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
  },
  displayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  displayNumber: {
    fontFamily: fonts.bold,
    fontSize: type.display,
    lineHeight: lineHeight.display,
    letterSpacing: -0.6,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  displayTotal: {
    fontFamily: fonts.medium,
    fontSize: 20,
    lineHeight: 26,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
  },
  summaryText: {
    fontFamily: fonts.regular,
    fontSize: type.body,
    lineHeight: lineHeight.body,
    color: colors.ink2,
  },
  metricsCard: {
    paddingVertical: space.xs,
    paddingHorizontal: space.l,
  },
  metricRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: space.m,
  },
  metricRowLast: {
    borderBottomWidth: 0,
  },
  metricLabel: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink2,
  },
  metricValue: {
    fontFamily: fonts.mono,
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  savedSection: {
    gap: space.m,
  },
  sectionKicker: {
    fontFamily: fonts.medium,
    fontSize: type.micro,
    lineHeight: lineHeight.micro,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.ink3,
  },
  thumbsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.m,
  },
  thumbItem: {
    width: 88,
    gap: space.xs,
  },
  thumbPressed: {
    opacity: 0.75,
  },
  thumbTitle: {
    fontFamily: fonts.medium,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink2,
  },
  emptySavedText: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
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
