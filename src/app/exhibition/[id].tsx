import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TopographicPattern } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Header } from '@/components/ui/Header';
import { Icon } from '@/components/ui/Icons';
import { EmptyState } from '@/components/ui/StateView';
import { SCREEN_COPY } from '@/data/copy';
import { EXHIBITION_BY_ID } from '@/data/exhibition';
import { colors, fonts, lineHeight, radius, space, type } from '@/theme/tokens';

export default function ExhibitionDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const [expanded, setExpanded] = useState(false);

  const exhibitionId = Array.isArray(id) ? id[0] : id;
  const exhibition = exhibitionId ? EXHIBITION_BY_ID[exhibitionId] : undefined;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/catalog');
    }
  };

  const containerPadding = {
    paddingTop: insets.top + space.m,
    paddingBottom: insets.bottom + space.l,
  };

  if (!exhibition) {
    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.scrollContent, containerPadding]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Header showBack onBack={handleBack} />
          <EmptyState
            icon="work"
            title={SCREEN_COPY.exhibition.notFoundTitle}
            text={SCREEN_COPY.exhibition.notFoundText}
            actionLabel={SCREEN_COPY.exhibition.backToCatalog}
            onAction={() => router.replace('/catalog')}
          />
        </View>
      </ScrollView>
    );
  }

  const visibleParagraphs = expanded
    ? exhibition.full
    : exhibition.full.slice(0, 1);
  const canToggleExpand = exhibition.full.length > 1;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.scrollContent, containerPadding]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        <Header
          showBack
          onBack={handleBack}
          right={
            <Pressable
              onPress={() => router.push('/favorites')}
              accessibilityRole="button"
              accessibilityLabel="Избранное"
              style={({ pressed }) => [
                styles.favBtn,
                pressed && styles.favBtnPressed,
              ]}
            >
              <Icon name="bookmark" size={20} color={colors.ink2} />
            </Pressable>
          }
        />

        <TopographicPattern height={190} showAccentDot style={styles.cover} />

        <View style={styles.titleBlock}>
          <Text style={styles.title}>{exhibition.title}</Text>
          <Text style={styles.meta}>{exhibition.meta}</Text>
          <Text style={styles.lead}>{exhibition.subtitle}</Text>
        </View>

        <View style={styles.descriptionBlock}>
          {visibleParagraphs.map((paragraph, index) => (
            <Text key={index} style={styles.paragraph}>
              {paragraph}
            </Text>
          ))}

          {canToggleExpand && (
            <Pressable
              onPress={() => setExpanded((prev) => !prev)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              style={({ pressed }) => [
                styles.expandBtn,
                pressed && styles.expandBtnPressed,
              ]}
            >
              <Text style={styles.expandText}>
                {expanded
                  ? SCREEN_COPY.exhibition.collapse
                  : SCREEN_COPY.exhibition.readMore}
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.highlightsBlock}>
          <Text style={styles.sectionKicker}>
            {SCREEN_COPY.exhibition.whatToSeeTitle}
          </Text>
          <View style={styles.bullets}>
            {exhibition.highlights.map((item, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.bottomZone}>
          {exhibition.playable ? (
            <Button
              title={SCREEN_COPY.exhibition.setupAction}
              onPress={() => router.push('/setup/time')}
              variant="primary"
              fullWidth
            />
          ) : (
            <View style={styles.demoFooter}>
              <Card style={styles.demoNoticeCard}>
                <Text style={styles.demoNoticeText}>
                  {SCREEN_COPY.exhibition.demoNotice}
                </Text>
              </Card>
              <Button
                title={SCREEN_COPY.exhibition.backToCatalog}
                onPress={() => router.replace('/catalog')}
                variant="secondary"
                fullWidth
              />
            </View>
          )}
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
  favBtn: {
    width: 44,
    height: 44,
    marginRight: -10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favBtnPressed: {
    backgroundColor: colors.accentSoft,
  },
  cover: {
    borderRadius: radius.xl,
  },
  titleBlock: {
    gap: space.s,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: type.h1,
    lineHeight: lineHeight.h1,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink3,
    fontVariant: ['tabular-nums'],
  },
  lead: {
    fontFamily: fonts.semibold,
    fontSize: type.h3,
    lineHeight: lineHeight.h3,
    color: colors.ink2,
    marginTop: space.xs,
  },
  descriptionBlock: {
    gap: space.m,
  },
  paragraph: {
    fontFamily: fonts.regular,
    fontSize: type.body,
    lineHeight: lineHeight.body,
    color: colors.ink2,
  },
  expandBtn: {
    minHeight: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingVertical: space.s,
    paddingRight: space.m,
    borderRadius: radius.sm,
  },
  expandBtnPressed: {
    opacity: 0.75,
  },
  expandText: {
    fontFamily: fonts.medium,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.accentStrong,
    textDecorationLine: 'underline',
  },
  highlightsBlock: {
    gap: space.s,
    marginTop: space.xs,
  },
  sectionKicker: {
    fontFamily: fonts.medium,
    fontSize: type.micro,
    lineHeight: lineHeight.micro,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.ink3,
  },
  bullets: {
    gap: space.s,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 2,
    backgroundColor: colors.accent,
    marginTop: 7,
  },
  bulletText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
  },
  bottomZone: {
    marginTop: 'auto',
    paddingTop: space.xxl,
  },
  demoFooter: {
    gap: space.m,
  },
  demoNoticeCard: {
    backgroundColor: colors.surface,
  },
  demoNoticeText: {
    fontFamily: fonts.regular,
    fontSize: type.bodyS,
    lineHeight: lineHeight.bodyS,
    color: colors.ink2,
  },
});
