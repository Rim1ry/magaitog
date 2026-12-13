import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Header } from '@/components/ui/Header';
import { EmptyState } from '@/components/ui/StateView';
import { INTEREST_COPY, SCREEN_COPY } from '@/data/copy';
import { ALL_INTERESTS } from '@/data/exhibition';
import { useVisitStore } from '@/store/visit-store';
import { colors, fonts, lineHeight, radius, space, type } from '@/theme/tokens';

export default function SetupInterestsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const selectedInterests = useVisitStore((s) => s.settings.interests);
  const toggleInterest = useVisitStore((s) => s.toggleInterest);
  const selectAllInterests = useVisitStore((s) => s.selectAllInterests);
  const clearInterests = useVisitStore((s) => s.clearInterests);

  const allSelected = selectedInterests.length === ALL_INTERESTS.length;
  const noneSelected = selectedInterests.length === 0;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/setup/time');
    }
  };

  const selectedSummary = selectedInterests
    .map((id) => {
      const item = INTEREST_COPY[id];
      const lowerHint =
        item.hint.charAt(0).toLowerCase() + item.hint.slice(1);
      return `${item.label} — ${lowerHint}`;
    })
    .join(' ');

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
          title={SCREEN_COPY.setupInterests.stepLabel}
          showBack
          onBack={handleBack}
          step={{ current: 2, total: 3 }}
        />

        <View style={styles.headingBlock}>
          <Text style={styles.title}>{SCREEN_COPY.setupInterests.title}</Text>
          <Text style={styles.hint}>{SCREEN_COPY.setupInterests.hint}</Text>
        </View>

        <View style={styles.chipsWrap}>
          {ALL_INTERESTS.map((interestId) => {
            const copy = INTEREST_COPY[interestId];
            return (
              <Chip
                key={interestId}
                label={copy.label}
                selected={selectedInterests.includes(interestId)}
                onPress={() => toggleInterest(interestId)}
                accessibilityHint={copy.hint}
              />
            );
          })}
        </View>

        <Pressable
          onPress={allSelected ? clearInterests : selectAllInterests}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.toggleAllBtn,
            pressed && styles.toggleAllPressed,
          ]}
        >
          <Text style={styles.toggleAllText}>
            {allSelected
              ? SCREEN_COPY.setupInterests.clearAll
              : SCREEN_COPY.setupInterests.selectAll}
          </Text>
        </Pressable>

        {noneSelected && (
          <View style={styles.emptyCard}>
            <EmptyState
              icon="interest"
              title={SCREEN_COPY.states.emptyInterests.title}
              text={SCREEN_COPY.states.emptyInterests.text}
              actionLabel={SCREEN_COPY.setupInterests.selectAll}
              onAction={selectAllInterests}
            />
          </View>
        )}

        <View style={styles.bottomZone}>
          {!noneSelected && (
            <Text style={styles.summaryText}>{selectedSummary}</Text>
          )}
          <Button
            title={SCREEN_COPY.setupInterests.next}
            onPress={() => router.push('/setup/pace')}
            variant="primary"
            disabled={noneSelected}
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
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: space.xs,
  },
  toggleAllBtn: {
    minHeight: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingVertical: space.s,
    paddingRight: space.m,
    borderRadius: radius.sm,
  },
  toggleAllPressed: {
    opacity: 0.75,
  },
  toggleAllText: {
    fontFamily: fonts.medium,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.accentStrong,
    textDecorationLine: 'underline',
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
    gap: 14,
  },
  summaryText: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
  },
});
