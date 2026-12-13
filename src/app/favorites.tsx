import React, { useMemo } from 'react';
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
import { Header } from '@/components/ui/Header';
import { EmptyState, InlineError } from '@/components/ui/StateView';
import { WorkSilhouette } from '@/components/ui/WorkSilhouette';
import { SCREEN_COPY } from '@/data/copy';
import { HALL_BY_ID, WORK_BY_ID } from '@/data/exhibition';
import { useVisitStore } from '@/store/visit-store';
import {
  colors,
  fonts,
  lineHeight,
  radius,
  space,
  type,
} from '@/theme/tokens';
import { Work } from '@/types';

export default function FavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const favoriteWorkIds = useVisitStore((s) => s.favoriteWorkIds);
  const route = useVisitStore((s) => s.route);
  const storageError = useVisitStore((s) => s.storageError);

  const toggleFavorite = useVisitStore((s) => s.toggleFavorite);
  const retryPersist = useVisitStore((s) => s.retryPersist);

  const favoriteWorks = useMemo(
    () =>
      favoriteWorkIds
        .map((workId) => WORK_BY_ID[workId])
        .filter((item): item is Work => Boolean(item)),
    [favoriteWorkIds]
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(route ? '/route' : '/catalog');
    }
  };

  const handleExitAction = () => {
    router.replace(route ? '/route' : '/catalog');
  };

  const exitLabel = route
    ? SCREEN_COPY.favorites.toRoute
    : SCREEN_COPY.favorites.toCatalog;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <Header
            showBack
            onBack={handleBack}
            title={SCREEN_COPY.favorites.title}
            subtitle={SCREEN_COPY.favorites.subtitle}
          />
        </View>

        {storageError ? (
          <View style={styles.errorWrap}>
            <InlineError
              title={SCREEN_COPY.states.storageError.title}
              text={SCREEN_COPY.states.storageError.text}
              actionLabel={SCREEN_COPY.states.storageError.action}
              onAction={() => void retryPersist()}
            />
          </View>
        ) : null}

        {favoriteWorks.length === 0 ? (
          <View style={styles.centerContent}>
            <EmptyState
              icon="bookmark"
              title={SCREEN_COPY.favorites.emptyTitle}
              text={SCREEN_COPY.favorites.emptyText}
              actionLabel={exitLabel}
              onAction={handleExitAction}
            />
          </View>
        ) : (
          <>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.listCard}>
                {favoriteWorks.map((work, index) => {
                  const hall = HALL_BY_ID[work.hallId];
                  const isLast = index === favoriteWorks.length - 1;

                  return (
                    <View
                      key={work.id}
                      style={[styles.row, isLast && styles.rowLast]}
                    >
                      <Pressable
                        onPress={() =>
                          router.push({
                            pathname: '/work/[id]',
                            params: { id: work.id },
                          })
                        }
                        accessibilityRole="button"
                        accessibilityLabel={`Открыть карточку «${work.title}», зал ${hall?.number ?? ''}`}
                        style={({ pressed }) => [
                          styles.rowMain,
                          pressed && styles.rowPressed,
                        ]}
                      >
                        <WorkSilhouette
                          workNumber={work.number}
                          width={52}
                          aspectRatio={4 / 5}
                          borderRadius={radius.sm}
                        />
                        <View style={styles.rowInfo}>
                          <Text style={styles.rowTitle} numberOfLines={1}>
                            {work.title}
                          </Text>
                          <Text style={styles.rowMeta} numberOfLines={1}>
                            {`№ ${work.number} · зал ${hall?.number ?? ''}`}
                          </Text>
                        </View>
                      </Pressable>

                      <Pressable
                        onPress={() => toggleFavorite(work.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Убрать «${work.title}» из избранного`}
                        style={({ pressed }) => [
                          styles.removeBtn,
                          pressed && styles.removeBtnPressed,
                        ]}
                      >
                        <Text style={styles.removeBtnText}>
                          {SCREEN_COPY.favorites.remove}
                        </Text>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </ScrollView>

            <View
              style={[
                styles.footer,
                { paddingBottom: Math.max(insets.bottom + space.l, space.xl) },
              ]}
            >
              <Button title={exitLabel} onPress={handleExitAction} fullWidth />
            </View>
          </>
        )}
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
    paddingBottom: space.m,
  },
  errorWrap: {
    paddingHorizontal: space.xl,
    paddingBottom: space.m,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: space.xl,
    paddingBottom: space.xl,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  row: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingRight: space.s,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowMain: {
    flex: 1,
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    paddingVertical: space.s,
    paddingLeft: space.l,
    paddingRight: space.s,
  },
  rowPressed: {
    backgroundColor: colors.accentSoft,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: fonts.semibold,
    fontSize: type.h3,
    lineHeight: lineHeight.h3,
    color: colors.ink,
  },
  rowMeta: {
    fontFamily: fonts.mono,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
  },
  removeBtn: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: space.m,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnPressed: {
    backgroundColor: colors.accentSoft,
  },
  removeBtnText: {
    fontFamily: fonts.medium,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.accentStrong,
  },
  footer: {
    paddingHorizontal: space.xl,
    paddingTop: space.m,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.canvas,
  },
});
