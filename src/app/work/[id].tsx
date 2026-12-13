import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Header } from '@/components/ui/Header';
import { Icon } from '@/components/ui/Icons';
import { EmptyState, InlineError } from '@/components/ui/StateView';
import { WorkSilhouette } from '@/components/ui/WorkSilhouette';
import { SCREEN_COPY } from '@/data/copy';
import { HALL_BY_ID, WORK_BY_ID } from '@/data/exhibition';
import { getNextStop, useVisitStore } from '@/store/visit-store';
import {
  colors,
  fonts,
  lineHeight,
  radius,
  space,
  type,
} from '@/theme/tokens';

export default function WorkDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const route = useVisitStore((s) => s.route);
  const completedWorkIds = useVisitStore((s) => s.completedWorkIds);
  const skippedWorkIds = useVisitStore((s) => s.skippedWorkIds);
  const unavailableWorkIds = useVisitStore((s) => s.unavailableWorkIds);
  const favoriteWorkIds = useVisitStore((s) => s.favoriteWorkIds);
  const storageError = useVisitStore((s) => s.storageError);

  const markCompleted = useVisitStore((s) => s.markCompleted);
  const skipWork = useVisitStore((s) => s.skipWork);
  const toggleFavorite = useVisitStore((s) => s.toggleFavorite);
  const finishVisit = useVisitStore((s) => s.finishVisit);
  const retryPersist = useVisitStore((s) => s.retryPersist);

  const nextStop = useVisitStore(getNextStop);

  const work = typeof id === 'string' ? WORK_BY_ID[id] : undefined;
  const hall = work ? HALL_BY_ID[work.hallId] : undefined;

  const isUnavailable = work ? unavailableWorkIds.includes(work.id) : false;
  const isCompleted = work ? completedWorkIds.includes(work.id) : false;
  const isFavorite = work ? favoriteWorkIds.includes(work.id) : false;
  const isNextOnRoute = work ? nextStop?.workId === work.id : false;

  const followingStop = useMemo(() => {
    if (!route || !work) return null;
    const completedSet = new Set(completedWorkIds);
    const skippedSet = new Set(skippedWorkIds);
    const unavailableSet = new Set(unavailableWorkIds);
    return (
      route.stops.find(
        (stop) =>
          stop.workId !== work.id &&
          !completedSet.has(stop.workId) &&
          !skippedSet.has(stop.workId) &&
          !unavailableSet.has(stop.workId)
      ) ?? null
    );
  }, [route, work, completedWorkIds, skippedWorkIds, unavailableWorkIds]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/route');
    }
  };

  if (!work) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.container}>
          <View style={styles.headerWrap}>
            <Header showBack onBack={handleBack} />
          </View>
          <View style={styles.centerContent}>
            <EmptyState
              icon="work"
              title="Экспонат не найден"
              text="Вернитесь к маршруту, чтобы выбрать доступную работу."
              actionLabel={SCREEN_COPY.workDetail.backToRoute}
              onAction={handleBack}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (isUnavailable) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.container}>
          <View style={styles.headerWrap}>
            <Header
              showBack
              onBack={handleBack}
              title={`№ ${work.number}`}
            />
          </View>
          <View style={styles.centerContent}>
            <EmptyState
              icon="alert"
              title={SCREEN_COPY.states.unavailableWork.title}
              text={SCREEN_COPY.states.unavailableWork.text}
              actionLabel={SCREEN_COPY.states.unavailableWork.action}
              onAction={handleBack}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const handlePrimaryNext = () => {
    if (!isCompleted) {
      markCompleted(work.id);
      return;
    }
    if (followingStop) {
      router.replace({
        pathname: '/work/[id]',
        params: { id: followingStop.workId },
      });
      return;
    }
    if (route && route.stops.length > 0) {
      finishVisit();
      router.push('/summary');
      return;
    }
    handleBack();
  };

  const handleSkip = () => {
    skipWork(work.id);
    if (followingStop) {
      router.replace({
        pathname: '/work/[id]',
        params: { id: followingStop.workId },
      });
    } else {
      handleBack();
    }
  };

  const primaryTitle = !isCompleted
    ? SCREEN_COPY.workDetail.markViewed
    : followingStop
      ? SCREEN_COPY.workDetail.nextOnRoute
      : route && route.stops.length > 0
        ? SCREEN_COPY.workDetail.toSummary
        : SCREEN_COPY.workDetail.backToRoute;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <Header
            showBack
            onBack={handleBack}
            title={`№ ${work.number}`}
            right={
              <Pressable
                onPress={() => toggleFavorite(work.id)}
                accessibilityRole="button"
                accessibilityLabel={
                  isFavorite
                    ? 'Убрать из избранного'
                    : SCREEN_COPY.workDetail.addFavorite
                }
                accessibilityState={{ selected: isFavorite }}
                style={({ pressed }) => [
                  styles.bookmarkBtn,
                  pressed && styles.bookmarkPressed,
                ]}
              >
                <Icon
                  name={isFavorite ? 'bookmarkFilled' : 'bookmark'}
                  size={20}
                  color={isFavorite ? colors.accentStrong : colors.ink}
                />
              </Pressable>
            }
          />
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

          <View style={styles.silhouetteWrap}>
            <WorkSilhouette
              workNumber={work.number}
              aspectRatio={4 / 5}
              width="100%"
              borderRadius={radius.lg}
            />
          </View>

          <View style={styles.metaBlock}>
            <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">
              {work.title}
            </Text>
            <Text style={styles.subtitle}>
              {`${work.author}, ${work.year} · ${work.material}`}
            </Text>
            {hall ? (
              <Text style={styles.hallLine}>
                {`Зал ${hall.number} · «${hall.name}»`}
              </Text>
            ) : null}
          </View>

          <Text style={styles.description}>{work.text}</Text>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom + space.l, space.xl) },
          ]}
        >
          {isCompleted ? (
            <View style={styles.viewedBadge}>
              <Icon name="check" size={16} color={colors.ok} />
              <Text style={styles.viewedBadgeText}>
                {SCREEN_COPY.workDetail.alreadyViewed}
              </Text>
            </View>
          ) : null}

          <Button
            title={primaryTitle}
            onPress={handlePrimaryNext}
            fullWidth
          />

          <View style={styles.secondaryRow}>
            <Pressable
              onPress={() => toggleFavorite(work.id)}
              accessibilityRole="button"
              accessibilityLabel={
                isFavorite
                  ? SCREEN_COPY.workDetail.inFavorite
                  : SCREEN_COPY.workDetail.addFavorite
              }
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.secondaryBtnPressed,
              ]}
            >
              <Text style={styles.secondaryLinkPrimary}>
                {isFavorite
                  ? SCREEN_COPY.workDetail.inFavorite
                  : SCREEN_COPY.workDetail.addFavorite}
              </Text>
            </Pressable>

            {!isCompleted && isNextOnRoute ? (
              <Pressable
                onPress={handleSkip}
                accessibilityRole="button"
                accessibilityLabel={SCREEN_COPY.workDetail.skipWork}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  pressed && styles.secondaryBtnPressed,
                ]}
              >
                <Text style={styles.secondaryLinkMuted}>
                  {SCREEN_COPY.workDetail.skipWork}
                </Text>
              </Pressable>
            ) : null}
          </View>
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
  centerContent: {
    flex: 1,
    justifyContent: 'center',
  },
  bookmarkBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookmarkPressed: {
    backgroundColor: colors.accentSoft,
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
  silhouetteWrap: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'flex-start',
  },
  metaBlock: {
    gap: space.xs,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: type.h1,
    lineHeight: lineHeight.h1,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
  },
  hallLine: {
    fontFamily: fonts.medium,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink3,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: type.body,
    lineHeight: lineHeight.body,
    color: colors.ink2,
    maxWidth: 520,
  },
  footer: {
    paddingHorizontal: space.xl,
    paddingTop: space.m,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.canvas,
    gap: space.s,
  },
  viewedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    paddingBottom: space.xs,
  },
  viewedBadgeText: {
    fontFamily: fonts.medium,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ok,
  },
  secondaryRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: space.l,
    flexWrap: 'wrap',
  },
  secondaryBtn: {
    minHeight: 44,
    paddingHorizontal: space.m,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  secondaryBtnPressed: {
    backgroundColor: colors.accentSoft,
  },
  secondaryLinkPrimary: {
    fontFamily: fonts.medium,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.accentStrong,
    textDecorationLine: 'underline',
  },
  secondaryLinkMuted: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
    textDecorationLine: 'underline',
  },
});
