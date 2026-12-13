import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/ui/Header';
import { formatMinutes, SCREEN_COPY } from '@/data/copy';
import { MINUTES_OPTIONS } from '@/data/exhibition';
import { useVisitStore } from '@/store/visit-store';
import { colors, fonts, lineHeight, radius, space, type } from '@/theme/tokens';

export default function SetupTimeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const selectedMinutes = useVisitStore((s) => s.settings.minutes);
  const setMinutes = useVisitStore((s) => s.setMinutes);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/exhibition/silence-of-forms');
    }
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
          title={SCREEN_COPY.setupTime.stepLabel}
          showBack
          onBack={handleBack}
          step={{ current: 1, total: 3 }}
        />

        <View style={styles.headingBlock}>
          <Text style={styles.title}>{SCREEN_COPY.setupTime.title}</Text>
          <Text style={styles.hint}>{SCREEN_COPY.setupTime.hint}</Text>
        </View>

        <View style={styles.grid} accessibilityRole="radiogroup">
          {MINUTES_OPTIONS.map((option) => {
            const selected = selectedMinutes === option;
            const label = formatMinutes(option);
            return (
              <Pressable
                key={option}
                onPress={() => setMinutes(option)}
                accessibilityRole="radio"
                accessibilityLabel={label}
                accessibilityState={{ checked: selected }}
                style={({ pressed }) => [
                  styles.tile,
                  selected ? styles.tileSelected : styles.tileUnselected,
                  pressed && !selected && styles.tilePressed,
                ]}
              >
                <Text
                  style={[
                    styles.tileNumber,
                    selected && styles.tileNumberSelected,
                  ]}
                >
                  {option}
                </Text>
                <Text
                  style={[
                    styles.tileUnit,
                    selected && styles.tileUnitSelected,
                  ]}
                >
                  минут
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.bottomZone}>
          <Button
            title={SCREEN_COPY.setupTime.next}
            onPress={() => router.push('/setup/interests')}
            variant="primary"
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
    gap: space.xl,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.m,
  },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    minWidth: 140,
    minHeight: 72,
    borderRadius: radius.md,
    paddingHorizontal: space.l,
    paddingVertical: space.l,
    justifyContent: 'center',
    gap: 2,
  },
  tileUnselected: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line2,
  },
  tileSelected: {
    backgroundColor: colors.accentSoft,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  tilePressed: {
    backgroundColor: colors.accentSoft,
  },
  tileNumber: {
    fontFamily: fonts.mono,
    fontSize: type.h2,
    lineHeight: lineHeight.h2,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  tileNumberSelected: {
    color: colors.accentStrong,
  },
  tileUnit: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
  },
  tileUnitSelected: {
    fontFamily: fonts.medium,
    color: colors.accentStrong,
  },
  bottomZone: {
    marginTop: 'auto',
    paddingTop: space.xxl,
  },
});
