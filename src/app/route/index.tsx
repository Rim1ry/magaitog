import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExhibitionMap } from '@/components/map/ExhibitionMap';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/ui/Header';
import { Icon } from '@/components/ui/Icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import {
  ConfirmModal,
  EmptyState,
  InlineError,
} from '@/components/ui/StateView';
import { WorkSilhouette } from '@/components/ui/WorkSilhouette';
import {
  formatMinutes,
  formatWorks,
  SCREEN_COPY,
} from '@/data/copy';
import { HALL_BY_ID, WORK_BY_ID, WORKS } from '@/data/exhibition';
import {
  getNextStop,
  getVisitedHallCount,
  useVisitStore,
} from '@/store/visit-store';
import {
  colors,
  fonts,
  lineHeight,
  radius,
  shadows,
  space,
  type,
} from '@/theme/tokens';
import { RouteViewMode } from '@/types';

const VIEW_OPTIONS: { value: RouteViewMode; label: string }[] = [
  { value: 'map', label: SCREEN_COPY.route.mapTab },
  { value: 'list', label: SCREEN_COPY.route.listTab },
];

export default function RouteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const route = useVisitStore((s) => s.route);
  const completedWorkIds = useVisitStore((s) => s.completedWorkIds);
  const skippedWorkIds = useVisitStore((s) => s.skippedWorkIds);
  const unavailableWorkIds = useVisitStore((s) => s.unavailableWorkIds);
  const routeViewMode = useVisitStore((s) => s.routeViewMode);
  const occupancy = useVisitStore((s) => s.occupancy);
  const storageError = useVisitStore((s) => s.storageError);

  const setRouteViewMode = useVisitStore((s) => s.setRouteViewMode);
  const markCompleted = useVisitStore((s) => s.markCompleted);
  const skipWork = useVisitStore((s) => s.skipWork);
  const addWork = useVisitStore((s) => s.addWork);
  const removeWork = useVisitStore((s) => s.removeWork);
  const finishVisit = useVisitStore((s) => s.finishVisit);
  const refreshOccupancy = useVisitStore((s) => s.refreshOccupancy);
  const retryPersist = useVisitStore((s) => s.retryPersist);

  const nextStop = useVisitStore(getNextStop);
  const visitedHalls = useVisitStore(getVisitedHallCount);

  const [finishModalVisible, setFinishModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);

  useEffect(() => {
    refreshOccupancy();
    const timer = setInterval(() => {
      refreshOccupancy();
    }, 30000);
    return () => clearInterval(timer);
  }, [refreshOccupancy]);

  const completedSet = useMemo(
    () => new Set(completedWorkIds),
    [completedWorkIds]
  );
  const skippedSet = useMemo(() => new Set(skippedWorkIds), [skippedWorkIds]);
  const unavailableSet = useMemo(
    () => new Set(unavailableWorkIds),
    [unavailableWorkIds]
  );

  const completedInRoute = useMemo(() => {
    if (!route) return 0;
    return route.stops.filter((stop) => completedSet.has(stop.workId)).length;
  }, [route, completedSet]);

  const availableToAdd = useMemo(() => {
    const inRouteIds = new Set(route?.stops.map((s) => s.workId) ?? []);
    return WORKS.filter(
      (work) => !inRouteIds.has(work.id) && !unavailableSet.has(work.id)
    );
  }, [route, unavailableSet]);

  const nextWork = nextStop ? WORK_BY_ID[nextStop.workId] : undefined;
  const nextHall = nextWork ? HALL_BY_ID[nextWork.hallId] : undefined;

  const hasAnyCompleted = completedWorkIds.length > 0;

  const handleBack = () => {
    router.replace('/');
  };

  const handleOpenWork = (workId: string) => {
    router.push({ pathname: '/work/[id]', params: { id: workId } });
  };

  const handleFinishRequest = () => {
    setFinishModalVisible(true);
  };

  const handleGoToSummary = () => {
    setFinishModalVisible(false);
    finishVisit();
    router.push('/summary');
  };

  const headerRight = (
    <View style={styles.headerActions}>
      <Pressable
        onPress={() => router.push('/favorites')}
        accessibilityRole="button"
        accessibilityLabel="Избранное"
        style={({ pressed }) => [
          styles.iconAction,
          pressed && styles.iconActionPressed,
        ]}
      >
        <Icon name="bookmark" size={20} color={colors.ink} />
      </Pressable>
      <Pressable
        onPress={() => router.push('/occupancy')}
        accessibilityRole="button"
        accessibilityLabel="Загруженность залов"
        style={({ pressed }) => [
          styles.iconAction,
          pressed && styles.iconActionPressed,
        ]}
      >
        <Icon name="occupancy" size={20} color={colors.ink} />
      </Pressable>
      <Pressable
        onPress={handleFinishRequest}
        accessibilityRole="button"
        accessibilityLabel="Завершить визит"
        style={({ pressed }) => [
          styles.iconAction,
          pressed && styles.iconActionPressed,
        ]}
      >
        <Icon name="finish" size={20} color={colors.ink} />
      </Pressable>
    </View>
  );

  if (!route) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.container}>
          <View style={styles.topSection}>
            <Header
              showBack
              onBack={handleBack}
              title={SCREEN_COPY.route.title}
              right={headerRight}
            />
          </View>
          <View style={styles.centerContent}>
            <EmptyState
              icon="route"
              title={SCREEN_COPY.route.noRouteTitle}
              text={SCREEN_COPY.route.noRouteText}
              actionLabel={SCREEN_COPY.route.setupRouteAction}
              onAction={() => router.push('/setup/time')}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (route.stops.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.container}>
          <View style={styles.topSection}>
            <Header
              showBack
              onBack={handleBack}
              title={SCREEN_COPY.route.title}
              right={headerRight}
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
          <View style={styles.centerContent}>
            <EmptyState
              icon="interest"
              title={SCREEN_COPY.states.emptyInterests.title}
              text={SCREEN_COPY.states.emptyInterests.text}
              actionLabel={SCREEN_COPY.states.emptyInterests.action}
              onAction={() => router.push('/setup/interests')}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const totalStops = route.stops.length;
  const progressRatio = totalStops > 0 ? completedInRoute / totalStops : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.topSection}>
          <Header
            showBack
            onBack={handleBack}
            title={SCREEN_COPY.route.title}
            right={headerRight}
          />
          {storageError ? (
            <InlineError
              title={SCREEN_COPY.states.storageError.title}
              text={SCREEN_COPY.states.storageError.text}
              actionLabel={SCREEN_COPY.states.storageError.action}
              onAction={() => void retryPersist()}
            />
          ) : null}
          <SegmentedControl
            options={VIEW_OPTIONS}
            value={routeViewMode}
            onChange={setRouteViewMode}
          />
        </View>

        {routeViewMode === 'map' ? (
          <View style={styles.mapModeWrap}>
            <View style={styles.mapBody}>
              <View style={styles.mapContainer}>
                <ExhibitionMap
                  stops={route.stops}
                  completedWorkIds={completedWorkIds}
                  currentWorkId={nextStop?.workId ?? null}
                  occupancy={occupancy}
                  onSelectWork={handleOpenWork}
                />
              </View>

              <ProgressBar
                progress={progressRatio}
                label={`Пройдено ${completedInRoute} из ${totalStops}`}
                rightLabel={`${visitedHalls} из 4 залов`}
              />
            </View>

            <BottomSheet
              style={{
                paddingBottom: Math.max(insets.bottom + space.l, space.xxl),
              }}
            >
              {nextStop && nextWork ? (
                <>
                  <View style={styles.sheetTopRow}>
                    <View style={styles.sheetTitleWrap}>
                      <Text style={styles.sheetTitle} numberOfLines={2}>
                        {`Дальше: № ${nextWork.number} «${nextWork.title}»`}
                      </Text>
                      <Text style={styles.sheetMeta}>
                        {`Зал ${nextHall?.number ?? ''} · ${formatMinutes(nextStop.minutes)}`}
                      </Text>
                    </View>
                    <Text style={styles.sheetBadge}>{`№${nextWork.number}`}</Text>
                  </View>

                  <Button
                    title={SCREEN_COPY.route.viewedAction}
                    onPress={() => markCompleted(nextWork.id)}
                    fullWidth
                  />

                  <View style={styles.sheetLinksRow}>
                    <Pressable
                      onPress={() => handleOpenWork(nextWork.id)}
                      accessibilityRole="button"
                      accessibilityLabel={SCREEN_COPY.route.openCardAction}
                      style={({ pressed }) => [
                        styles.sheetLinkBtn,
                        pressed && styles.sheetLinkPressed,
                      ]}
                    >
                      <Text style={styles.sheetLinkPrimary}>
                        {SCREEN_COPY.route.openCardAction}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => skipWork(nextWork.id)}
                      accessibilityRole="button"
                      accessibilityLabel={SCREEN_COPY.route.skipAction}
                      style={({ pressed }) => [
                        styles.sheetLinkBtn,
                        pressed && styles.sheetLinkPressed,
                      ]}
                    >
                      <Text style={styles.sheetLinkMuted}>
                        {SCREEN_COPY.route.skipAction}
                      </Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.sheetTitleWrap}>
                    <Text style={styles.sheetTitle}>
                      {SCREEN_COPY.route.routeDoneTitle}
                    </Text>
                    <Text style={styles.sheetDoneText}>
                      {SCREEN_COPY.route.routeDoneText}
                    </Text>
                  </View>
                  <Button
                    title={SCREEN_COPY.route.toSummaryAction}
                    onPress={handleGoToSummary}
                    fullWidth
                  />
                </>
              )}
            </BottomSheet>
          </View>
        ) : (
          <View style={styles.listModeWrap}>
            <ScrollView
              style={styles.listScroll}
              contentContainerStyle={styles.listScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.listSubtitle}>
                {`${formatWorks(totalStops)} · примерно ${formatMinutes(route.totalMinutes)}`}
              </Text>

              <View style={styles.listCard}>
                {route.stops.map((stop, index) => {
                  const work = WORK_BY_ID[stop.workId];
                  if (!work) return null;
                  const hall = HALL_BY_ID[work.hallId];
                  const isDone = completedSet.has(stop.workId);
                  const isCurrent = nextStop?.workId === stop.workId;
                  const isSkipped = !isDone && skippedSet.has(stop.workId);

                  const statusLabel = isDone
                    ? SCREEN_COPY.route.statusDone
                    : isCurrent
                      ? SCREEN_COPY.route.statusCurrent
                      : isSkipped
                        ? SCREEN_COPY.route.statusSkipped
                        : SCREEN_COPY.route.statusNext;

                  const isLast = index === route.stops.length - 1;

                  return (
                    <View
                      key={stop.workId}
                      style={[
                        styles.stopRow,
                        isCurrent && styles.stopRowCurrent,
                        isLast && styles.stopRowLast,
                      ]}
                    >
                      <Pressable
                        onPress={() => handleOpenWork(work.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`${statusLabel}. № ${work.number} ${work.title}, зал ${hall?.number ?? ''}, ${formatMinutes(stop.minutes)}`}
                        style={({ pressed }) => [
                          styles.stopMainBtn,
                          pressed && styles.stopMainPressed,
                        ]}
                      >
                        <View style={styles.stopMarker}>
                          {isDone ? (
                            <Icon name="check" size={16} color={colors.ok} />
                          ) : isCurrent ? (
                            <View style={styles.currentDot} />
                          ) : (
                            <View style={styles.futureDot} />
                          )}
                        </View>

                        <Text style={styles.stopNumber}>{`${work.number}.`}</Text>

                        <View style={styles.stopTextCol}>
                          <Text
                            style={[
                              styles.stopTitle,
                              isDone && styles.stopTitleDone,
                            ]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            {work.title}
                          </Text>
                          <Text
                            style={[
                              styles.stopStatus,
                              isCurrent && styles.stopStatusCurrent,
                            ]}
                            numberOfLines={1}
                          >
                            {`${statusLabel} · зал ${hall?.number ?? ''}`}
                          </Text>
                        </View>

                        <Text style={styles.stopTime}>{`${stop.minutes} мин`}</Text>
                      </Pressable>

                      {!isDone ? (
                        <Pressable
                          onPress={() => removeWork(work.id)}
                          accessibilityRole="button"
                          accessibilityLabel={`Убрать «${work.title}» из маршрута`}
                          style={({ pressed }) => [
                            styles.removeStopBtn,
                            pressed && styles.removeStopPressed,
                          ]}
                        >
                          <Icon name="minus" size={18} color={colors.ink3} />
                        </Pressable>
                      ) : null}
                    </View>
                  );
                })}
              </View>

              {availableToAdd.length > 0 ? (
                <View style={styles.addBtnWrap}>
                  <Button
                    title={`+ ${SCREEN_COPY.route.addWorkAction}`}
                    onPress={() => setAddModalVisible(true)}
                    variant="secondary"
                    fullWidth
                  />
                </View>
              ) : null}
            </ScrollView>

            <View
              style={[
                styles.listFooter,
                { paddingBottom: Math.max(insets.bottom + space.l, space.xl) },
              ]}
            >
              {nextStop && nextWork ? (
                <>
                  <Button
                    title={SCREEN_COPY.route.continueAction}
                    onPress={() => handleOpenWork(nextWork.id)}
                    fullWidth
                  />
                  <Button
                    title={SCREEN_COPY.route.finishAction}
                    onPress={handleFinishRequest}
                    variant="ghost"
                    fullWidth
                  />
                </>
              ) : (
                <Button
                  title={SCREEN_COPY.route.toSummaryAction}
                  onPress={handleGoToSummary}
                  fullWidth
                />
              )}
            </View>
          </View>
        )}
      </View>

      {hasAnyCompleted ? (
        <ConfirmModal
          visible={finishModalVisible}
          title={SCREEN_COPY.states.confirmFinish.title}
          text={SCREEN_COPY.states.confirmFinish.text}
          confirmLabel={SCREEN_COPY.states.confirmFinish.confirm}
          cancelLabel={SCREEN_COPY.states.confirmFinish.cancel}
          onConfirm={handleGoToSummary}
          onCancel={() => setFinishModalVisible(false)}
        />
      ) : (
        <ConfirmModal
          visible={finishModalVisible}
          title={SCREEN_COPY.states.visitNotStarted.title}
          text={SCREEN_COPY.states.visitNotStarted.text}
          confirmLabel={SCREEN_COPY.states.visitNotStarted.action}
          cancelLabel={SCREEN_COPY.route.toSummaryAction}
          onConfirm={() => setFinishModalVisible(false)}
          onCancel={handleGoToSummary}
        />
      )}

      <Modal
        visible={addModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setAddModalVisible(false)}
            accessibilityLabel="Закрыть список работ"
          />
          <View
            style={[
              styles.addModalSheet,
              shadows.modal,
              { paddingBottom: Math.max(insets.bottom + space.l, space.xl) },
            ]}
            accessibilityViewIsModal
          >
            <View style={styles.addModalHeader}>
              <View style={styles.addModalTitleWrap}>
                <Text style={styles.addModalTitle}>
                  {SCREEN_COPY.route.addWorkAction}
                </Text>
                <Text style={styles.addModalSub}>
                  {`Доступно за пределами маршрута: ${availableToAdd.length}`}
                </Text>
              </View>
              <Pressable
                onPress={() => setAddModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Закрыть"
                style={({ pressed }) => [
                  styles.iconAction,
                  pressed && styles.iconActionPressed,
                ]}
              >
                <Icon name="close" size={20} color={colors.ink} />
              </Pressable>
            </View>

            <ScrollView
              style={styles.addModalList}
              showsVerticalScrollIndicator={false}
            >
              {availableToAdd.map((work) => {
                const hall = HALL_BY_ID[work.hallId];
                return (
                  <Pressable
                    key={work.id}
                    onPress={() => {
                      addWork(work.id);
                      setAddModalVisible(false);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Добавить работу № ${work.number} ${work.title}`}
                    style={({ pressed }) => [
                      styles.addWorkRow,
                      pressed && styles.addWorkRowPressed,
                    ]}
                  >
                    <WorkSilhouette
                      workNumber={work.number}
                      width={44}
                      aspectRatio={4 / 5}
                      borderRadius={radius.sm}
                    />
                    <View style={styles.addWorkInfo}>
                      <Text style={styles.addWorkTitle} numberOfLines={1}>
                        {`№ ${work.number} · ${work.title}`}
                      </Text>
                      <Text style={styles.addWorkMeta} numberOfLines={1}>
                        {`Зал ${hall?.number ?? ''} · ${work.material}`}
                      </Text>
                    </View>
                    <View style={styles.addWorkPlus}>
                      <Icon name="plus" size={18} color={colors.accentStrong} />
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  topSection: {
    paddingHorizontal: space.xl,
    paddingTop: space.s,
    paddingBottom: space.m,
    gap: space.m,
  },
  errorWrap: {
    paddingHorizontal: space.xl,
    paddingBottom: space.m,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
  },
  iconAction: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionPressed: {
    backgroundColor: colors.accentSoft,
  },
  mapModeWrap: {
    flex: 1,
    justifyContent: 'space-between',
  },
  mapBody: {
    flex: 1,
    paddingHorizontal: space.xl,
    paddingBottom: space.l,
    gap: space.m,
  },
  mapContainer: {
    flex: 1,
    minHeight: 220,
  },
  sheetTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space.m,
  },
  sheetTitleWrap: {
    flex: 1,
    gap: space.xs,
  },
  sheetTitle: {
    fontFamily: fonts.semibold,
    fontSize: type.h2,
    lineHeight: lineHeight.h2,
    letterSpacing: -0.2,
    color: colors.ink,
  },
  sheetMeta: {
    fontFamily: fonts.mono,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
  },
  sheetBadge: {
    fontFamily: fonts.mono,
    fontSize: type.micro,
    lineHeight: lineHeight.micro,
    color: colors.ink3,
    paddingTop: space.xs,
    fontVariant: ['tabular-nums'],
  },
  sheetDoneText: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
  },
  sheetLinksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.s,
  },
  sheetLinkBtn: {
    minHeight: 44,
    paddingHorizontal: space.s,
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  sheetLinkPressed: {
    backgroundColor: colors.accentSoft,
  },
  sheetLinkPrimary: {
    fontFamily: fonts.medium,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.accentStrong,
    textDecorationLine: 'underline',
  },
  sheetLinkMuted: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
    textDecorationLine: 'underline',
  },
  listModeWrap: {
    flex: 1,
  },
  listScroll: {
    flex: 1,
  },
  listScrollContent: {
    paddingHorizontal: space.xl,
    paddingBottom: space.xl,
    gap: space.m,
  },
  listSubtitle: {
    fontFamily: fonts.mono,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
  },
  listCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  stopRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingRight: space.xs,
  },
  stopRowCurrent: {
    backgroundColor: colors.accentSoft,
  },
  stopRowLast: {
    borderBottomWidth: 0,
  },
  stopMainBtn: {
    flex: 1,
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: space.l,
    paddingRight: space.s,
    paddingVertical: space.s,
    gap: space.s,
  },
  stopMainPressed: {
    backgroundColor: colors.accentSoft,
  },
  stopMarker: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentDot: {
    width: 10,
    height: 10,
    borderRadius: 99,
    backgroundColor: colors.accent,
  },
  futureDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: colors.line2,
    backgroundColor: colors.surface,
  },
  stopNumber: {
    fontFamily: fonts.mono,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
    flexShrink: 0,
  },
  stopTextCol: {
    flex: 1,
    gap: 2,
  },
  stopTitle: {
    fontFamily: fonts.medium,
    fontSize: type.body,
    lineHeight: 21,
    color: colors.ink,
  },
  stopTitleDone: {
    color: colors.ink3,
  },
  stopStatus: {
    fontFamily: fonts.regular,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink3,
  },
  stopStatusCurrent: {
    fontFamily: fonts.medium,
    color: colors.accentStrong,
  },
  stopTime: {
    fontFamily: fonts.mono,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
    flexShrink: 0,
  },
  removeStopBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeStopPressed: {
    backgroundColor: colors.line,
  },
  addBtnWrap: {
    marginTop: space.xs,
  },
  listFooter: {
    paddingHorizontal: space.xl,
    paddingTop: space.m,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.canvas,
    gap: space.s,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(28, 26, 23, 0.36)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  addModalSheet: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '75%',
    backgroundColor: colors.raised,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: space.xl,
    paddingHorizontal: space.xl,
    gap: space.m,
  },
  addModalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space.m,
  },
  addModalTitleWrap: {
    flex: 1,
    gap: space.xs,
  },
  addModalTitle: {
    fontFamily: fonts.semibold,
    fontSize: type.h2,
    lineHeight: lineHeight.h2,
    color: colors.ink,
  },
  addModalSub: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
  },
  addModalList: {
    flexGrow: 0,
  },
  addWorkRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    paddingVertical: space.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  addWorkRowPressed: {
    backgroundColor: colors.accentSoft,
  },
  addWorkInfo: {
    flex: 1,
    gap: 2,
  },
  addWorkTitle: {
    fontFamily: fonts.medium,
    fontSize: type.body,
    lineHeight: 22,
    color: colors.ink,
  },
  addWorkMeta: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
  },
  addWorkPlus: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
