import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TopographicPattern } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Header } from '@/components/ui/Header';
import { SCREEN_COPY } from '@/data/copy';
import { EXHIBITIONS } from '@/data/exhibition';
import { colors, fonts, lineHeight, radius, space, type } from '@/theme/tokens';

export default function CatalogScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const openExhibition = (id: string) => {
    router.push(`/exhibition/${id}`);
  };

  const playableExhibitions = EXHIBITIONS.filter((item) => item.playable);
  const demoExhibitions = EXHIBITIONS.filter((item) => !item.playable);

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
          title={SCREEN_COPY.catalog.title}
          showBack
          onBack={handleBack}
        />

        <Text style={styles.subtitle}>{SCREEN_COPY.catalog.subtitle}</Text>

        <View style={styles.list}>
          {playableExhibitions.map((exhibition) => (
            <Card
              key={exhibition.id}
              onPress={() => openExhibition(exhibition.id)}
              style={styles.activeCard}
              accessibilityLabel={`${exhibition.title}. ${exhibition.statusLabel}. ${exhibition.meta}`}
            >
              <TopographicPattern
                height={156}
                showAccentDot
                style={styles.cover}
              />

              <View style={styles.cardBody}>
                <View style={styles.statusRow}>
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>
                      {exhibition.statusLabel}
                    </Text>
                  </View>
                  <Text style={styles.metaMono}>{exhibition.meta}</Text>
                </View>

                <Text style={styles.activeTitle}>{exhibition.title}</Text>
                <Text style={styles.cardSubtitle}>{exhibition.subtitle}</Text>
                <Text style={styles.cardShort}>{exhibition.short}</Text>

                <View style={styles.cardAction}>
                  <Button
                    title={SCREEN_COPY.catalog.openAction}
                    onPress={() => openExhibition(exhibition.id)}
                    variant="primary"
                    fullWidth
                  />
                </View>
              </View>
            </Card>
          ))}

          {demoExhibitions.map((exhibition) => (
            <Card
              key={exhibition.id}
              onPress={() => openExhibition(exhibition.id)}
              style={styles.demoCard}
              accessibilityLabel={`${exhibition.title}. ${exhibition.statusLabel}. ${exhibition.meta}`}
            >
              <View style={styles.statusRow}>
                <View style={styles.demoBadge}>
                  <Text style={styles.demoBadgeText}>
                    {exhibition.statusLabel}
                  </Text>
                </View>
                <Text style={styles.metaMono}>{exhibition.meta}</Text>
              </View>

              <Text style={styles.demoTitle}>{exhibition.title}</Text>
              <Text style={styles.cardSubtitle}>{exhibition.subtitle}</Text>
              <Text style={styles.cardShort}>{exhibition.short}</Text>

              <View style={styles.cardAction}>
                <Button
                  title={SCREEN_COPY.catalog.demoAction}
                  onPress={() => openExhibition(exhibition.id)}
                  variant="secondary"
                  fullWidth
                />
              </View>
            </Card>
          ))}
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
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
  },
  list: {
    gap: space.l,
  },
  activeCard: {
    padding: space.l,
    gap: space.l,
  },
  cover: {
    borderRadius: radius.md,
  },
  cardBody: {
    gap: space.s,
  },
  demoCard: {
    gap: space.s,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.s,
  },
  activeBadge: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  activeBadgeText: {
    fontFamily: fonts.medium,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.accentStrong,
  },
  demoBadge: {
    backgroundColor: colors.canvas,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  demoBadgeText: {
    fontFamily: fonts.medium,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink3,
  },
  metaMono: {
    fontFamily: fonts.mono,
    fontSize: type.cap,
    lineHeight: lineHeight.cap,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
  },
  activeTitle: {
    fontFamily: fonts.bold,
    fontSize: type.h2,
    lineHeight: lineHeight.h2,
    letterSpacing: -0.2,
    color: colors.ink,
    marginTop: space.xs,
  },
  demoTitle: {
    fontFamily: fonts.semibold,
    fontSize: type.h3,
    lineHeight: lineHeight.h3,
    color: colors.ink,
    marginTop: space.xs,
  },
  cardSubtitle: {
    fontFamily: fonts.medium,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
  },
  cardShort: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
  },
  cardAction: {
    marginTop: space.s,
  },
});
