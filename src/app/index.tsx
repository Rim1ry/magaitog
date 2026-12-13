import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FormaLogo, TopographicPattern } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { InlineError } from '@/components/ui/StateView';
import { formatMinutes, SCREEN_COPY } from '@/data/copy';
import { ACTIVE_EXHIBITION, EXHIBITION_BY_ID } from '@/data/exhibition';
import {
  getElapsedMinutes,
  hasActiveVisit,
  useVisitStore,
} from '@/store/visit-store';
import { colors, fonts, lineHeight, radius, space, type } from '@/theme/tokens';

export default function StartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const hydrated = useVisitStore((s) => s.hydrated);
  const storageError = useVisitStore((s) => s.storageError);
  const retryPersist = useVisitStore((s) => s.retryPersist);
  const exhibitionId = useVisitStore((s) => s.exhibitionId);
  const route = useVisitStore((s) => s.route);
  const completedWorkIds = useVisitStore((s) => s.completedWorkIds);
  const activeVisit = useVisitStore(hasActiveVisit);
  const elapsedMinutes = useVisitStore(getElapsedMinutes);

  const paddingTop = Math.max(insets.top + space.m, space.xxxl);
  const paddingBottom = insets.bottom + space.l;

  if (!hydrated) {
    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop, paddingBottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.brandRow}>
            <Skeleton width={26} height={26} borderRadius={6} />
            <Skeleton width={64} height={14} borderRadius={4} />
          </View>

          <View style={styles.heroSkeleton}>
            <Skeleton width="78%" height={36} borderRadius={radius.sm} />
            <Skeleton width="52%" height={36} borderRadius={radius.sm} />
            <Skeleton
              width="86%"
              height={18}
              borderRadius={4}
              style={styles.skeletonGap}
            />
          </View>

          <Skeleton
            width="100%"
            height={52}
            borderRadius={radius.md}
            style={styles.ctaSkeleton}
          />

          <View style={styles.catalogSkeletons}>
            <Skeleton width="100%" height={116} borderRadius={radius.lg} />
            <Skeleton width="100%" height={84} borderRadius={radius.lg} />
          </View>
        </View>
      </ScrollView>
    );
  }

  const exhibition = EXHIBITION_BY_ID[exhibitionId] ?? ACTIVE_EXHIBITION;
  const totalStops = route?.stops.length ?? 0;
  const completedCount = completedWorkIds.length;
  const progressRatio = totalStops > 0 ? completedCount / totalStops : 0;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop, paddingBottom },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        <View style={styles.brandRow}>
          <FormaLogo size={26} color={colors.ink} />
          <Text style={styles.brandText}>{SCREEN_COPY.start.brand}</Text>
        </View>

        <View style={styles.heroBlock}>
          <Text style={styles.displayTitle}>{SCREEN_COPY.start.title}</Text>
          <Text style={styles.subtitle}>{SCREEN_COPY.start.subtitle}</Text>
        </View>

        <View style={styles.primaryWrap}>
          <Button
            title={SCREEN_COPY.start.primaryAction}
            onPress={() => router.push('/catalog')}
            variant="primary"
            fullWidth
          />
        </View>

        {activeVisit && (
          <Card
            onPress={() => router.push('/route')}
            style={styles.resumeCard}
            accessibilityLabel={`${SCREEN_COPY.start.resumeTitle}. ${exhibition.title}. ${completedCount} из ${totalStops}`}
          >
            <View style={styles.resumeTop}>
              <View style={styles.resumeInfo}>
                <Text style={styles.resumeKicker}>
                  {SCREEN_COPY.start.resumeTitle}
                </Text>
                <Text style={styles.resumeTitle} numberOfLines={2}>
                  {exhibition.title}
                </Text>
                <Text style={styles.resumeMeta}>
                  {`${completedCount} из ${totalStops} · ${formatMinutes(elapsedMinutes)}`}
                </Text>
              </View>
              <View style={styles.resumeArrow}>
                <Icon
                  name="chevronRight"
                  size={18}
                  color={colors.accentStrong}
                  strokeWidth={2}
                />
              </View>
            </View>

            <View style={styles.resumeProgress}>
              <ProgressBar progress={progressRatio} />
            </View>
          </Card>
        )}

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

        <View style={styles.patternWrap}>
          <TopographicPattern height={170} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerPlace}>{SCREEN_COPY.start.footerPlace}</Text>
          <Text style={styles.footerHours}>{SCREEN_COPY.start.footerHours}</Text>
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
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: space.m,
  },
  brandText: {
    fontFamily: fonts.medium,
    fontSize: type.micro,
    lineHeight: lineHeight.micro,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: colors.ink,
  },
  heroBlock: {
    marginTop: space.xxl,
    gap: space.m,
  },
  displayTitle: {
    fontFamily: fonts.bold,
    fontSize: type.display,
    lineHeight: lineHeight.display,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
  },
  primaryWrap: {
    marginTop: space.xxl,
  },
  resumeCard: {
    marginTop: space.l,
    gap: space.m,
  },
  resumeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  resumeInfo: {
    flex: 1,
    gap: space.xs,
  },
  resumeKicker: {
    fontFamily: fonts.medium,
    fontSize: type.micro,
    lineHeight: lineHeight.micro,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.accentStrong,
  },
  resumeTitle: {
    fontFamily: fonts.semibold,
    fontSize: type.h3,
    lineHeight: lineHeight.h3,
    color: colors.ink,
  },
  resumeMeta: {
    fontFamily: fonts.mono,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
  },
  resumeArrow: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resumeProgress: {
    marginTop: 2,
  },
  errorWrap: {
    marginTop: space.l,
  },
  patternWrap: {
    marginTop: space.xl,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: space.xxl,
    gap: 6,
  },
  footerPlace: {
    fontFamily: fonts.medium,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    letterSpacing: 0.12,
    color: colors.ink3,
  },
  footerHours: {
    fontFamily: fonts.regular,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink3,
  },
  heroSkeleton: {
    marginTop: space.xxl,
    gap: space.s,
  },
  skeletonGap: {
    marginTop: space.xs,
  },
  ctaSkeleton: {
    marginTop: space.xxl,
  },
  catalogSkeletons: {
    marginTop: space.l,
    gap: space.m,
  },
});
