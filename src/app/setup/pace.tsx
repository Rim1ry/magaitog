import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/ui/Header';
import { EmptyState } from '@/components/ui/StateView';
import {
  formatMinutes,
  formatWorks,
  PACE_COPY,
  SCREEN_COPY,
} from '@/data/copy';
import { estimateRoutePreview } from '@/lib/route-engine';
import { useVisitStore } from '@/store/visit-store';
import { colors, fonts, lineHeight, radius, space, type } from '@/theme/tokens';
import { PaceId } from '@/types';

const PACE_OPTIONS: PaceId[] = ['fast', 'calm', 'deep'];

export default function SetupPaceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const settings = useVisitStore((s) => s.settings);
  const occupancy = useVisitStore((s) => s.occupancy);
  const unavailableWorkIds = useVisitStore((s) => s.unavailableWorkIds);
  const setPace = useVisitStore((s) => s.setPace);
  const buildAndStartRoute = useVisitStore((s) => s.buildAndStartRoute);

  const preview = useMemo(
    () => estimateRoutePreview(settings, occupancy, unavailableWorkIds),
    [settings, occupancy, unavailableWorkIds]
  );

  const hasEmptyPreview = preview.workCount === 0;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/setup/interests');
    }
  };

  const handleBuildRoute = () => {
    if (hasEmptyPreview) return;
    buildAndStartRoute();
    router.replace('/route');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: insets.top + space.m,
          paddingBottom: insets.bottom + space.l,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        <Header
          title={SCREEN_COPY.setupPace.stepLabel}
          showBack
          onBack={handleBack}
          step={{ current: 3, total: 3 }}
        />

        <View style={styles.headingBlock}>
          <Text style={styles.title}>{SCREEN_COPY.setupPace.title}</Text>
          <Text style={styles.hint}>{SCREEN_COPY.setupPace.hint}</Text>
        </View>

        <View style={styles.optionsList} accessibilityRole="radiogroup">
          {PACE_OPTIONS.map((paceId) => {
            const selected = settings.pace === paceId;
            const copy = PACE_COPY[paceId];

            return (
              <Pressable
                key={paceId}
                onPress={() => setPace(paceId)}
                accessibilityRole="radio"
                accessibilityLabel={`${copy.label}. ${copy.short}. ${copy.description}`}
                accessibilityState={{ checked: selected }}
                style={({ pressed }) => [
                  styles.paceCard,
                  selected ? styles.paceCardSelected : styles.paceCardUnselected,
                  pressed && !selected && styles.paceCardPressed,
                ]}
              >
                <View style={styles.paceHeader}>
                  <View style={styles.paceTitleRow}>
                    <Text
                      style={[
                        styles.paceLabel,
                        selected && styles.paceLabelSelected,
                      ]}
                    >
                      {copy.label}
                    </Text>
                    <Text
                      style={[
                        styles.paceShort,
                        selected && styles.paceShortSelected,
                      ]}
                    >
                      {copy.short}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.radioOuter,
                      selected && styles.radioOuterSelected,
                    ]}
                  >
                    {selected && <View style={styles.radioInner} />}
                  </View>
                </View>

                <Text style={styles.paceDescription}>{copy.description}</Text>
              </Pressable>
            );
          })}
        </View>

        {hasEmptyPreview && (
          <View style={styles.emptyCard}>
            <EmptyState
              icon="interest"
              title={SCREEN_COPY.states.emptyInterests.title}
              text={SCREEN_COPY.states.emptyInterests.text}
              actionLabel={SCREEN_COPY.states.emptyInterests.action}
              onAction={() => router.replace('/setup/interests')}
            />
          </View>
        )}

        <View style={styles.bottomZone}>
          {!hasEmptyPreview && (
            <View style={styles.previewRow}>
              <Text style={styles.previewText}>
                {`Итог: ${formatWorks(preview.workCount)} · примерно ${formatMinutes(preview.totalMinutes)}`}
              </Text>
            </View>
          )}
          <Button
            title={SCREEN_COPY.setupPace.buildAction}
            onPress={handleBuildRoute}
            variant="primary"
            disabled={hasEmptyPreview}
            fullWidth
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: space.xl,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    gap: space.l,
  },
  headingBlock: {
    marginTop: space.xs,
    gap: space.s,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: type.h1,
    lineHeight: lineHeight.h1,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
  },
  optionsList: {
    gap: space.m,
  },
  paceCard: {
    minHeight: 76,
    borderRadius: radius.md,
    padding: space.l,
    gap: space.xs,
  },
  paceCardUnselected: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line2,
  },
  paceCardSelected: {
    backgroundColor: colors.accentSoft,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  paceCardPressed: {
    backgroundColor: colors.accentSoft,
  },
  paceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  paceTitleRow: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: space.s,
  },
  paceLabel: {
    fontFamily: fonts.semibold,
    fontSize: type.h3,
    lineHeight: lineHeight.h3,
    color: colors.ink,
  },
  paceLabelSelected: {
    color: colors.accentStrong,
  },
  paceShort: {
    fontFamily: fonts.mono,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
  },
  paceShortSelected: {
    color: colors.accentStrong,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.line2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  radioOuterSelected: {
    borderColor: colors.accent,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  paceDescription: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
  },
  bottomZone: {
    marginTop: 'auto',
    paddingTop: space.xxl,
    gap: space.m,
  },
  previewRow: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space.l,
    paddingVertical: space.m,
  },
  previewText: {
    fontFamily: fonts.mono,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
    fontVariant: ['tabular-nums'],
  },
});
