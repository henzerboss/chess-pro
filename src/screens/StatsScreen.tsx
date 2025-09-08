// src/screens/StatsScreen.tsx
import { useFocusEffect } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Header from 'src/components/Header';
import { useThemeColors } from 'src/hooks/useThemeColors';
import { Stats, StatsManager } from 'src/services/StatsManager';

type DiffId =
  | 'easy' | 'medium' | 'hard'
  | 'beginner' | 'casual' | 'club' | 'expert' | 'grandmaster';

const DIFFICULTY_ORDER: DiffId[] = [
  // новые уровни
  'beginner', 'casual', 'club', 'expert', 'grandmaster',
  // совместимость со старыми ключами
  'easy', 'medium', 'hard',
];

function formatDuration(sec?: number): string {
  if (sec == null) return '';
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export default function StatsScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [stats, setStats] = useState<Stats>({});

  useFocusEffect(
    React.useCallback(() => {
      (async () => {
        const data = await StatsManager.loadStats();
        setStats(data || {});
      })();
    }, [])
  );

  const variants: string[] = useMemo(() => Object.keys(stats || {}), [stats]);

  const cardBg =
    (colors as any).card ??
    (colors as any).surface ??
    'rgba(0,0,0,0.04)';

  // есть ли вообще хоть какие-то сыгранные партии
  const hasAnyData = useMemo(() => {
    for (const v of variants) {
      const variantStats = (stats as any)[v] || {};
      for (const d of Object.keys(variantStats)) {
        const s = variantStats[d];
        if (!s) continue;
        const total = (s.wins ?? 0) + (s.losses ?? 0) + (s.draws ?? 0);
        if (total > 0) return true;
        // если решишь в будущем показывать рекорд вообще без игр — раскомментируй:
        // if (typeof s.bestTimeSec === 'number') return true;
      }
    }
    return false;
  }, [variants, stats]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom', 'left', 'right']}>
      <Header showBackButton />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>{t('stats_title')}</Text>

        {!hasAnyData && (
          <Text style={{ textAlign: 'center', color: colors.text, opacity: 0.7, marginTop: 8 }}>
            {t('stats_empty', { defaultValue: 'Пока нет сыгранных партий.' })}
          </Text>
        )}

        {variants.map((variant) => {
          const variantStats = (stats as any)[variant];
          if (!variantStats) return null;

          // сложности по заданному порядку — покажем только те, что есть
          const presentDiffs = DIFFICULTY_ORDER.filter((id) => !!variantStats[id]);

          // если у варианта нет ни одной строки с играми — пропустить
          const hasRows = presentDiffs.some((id) => {
            const s = variantStats[id];
            const total = (s?.wins ?? 0) + (s?.losses ?? 0) + (s?.draws ?? 0);
            return total > 0;
          });
          if (!hasRows) return null;

          // локализованное имя варианта (variant_classic / variant_blitz / variant_rapid ...)
          const variantTitle = t(`variant_${variant}`, { defaultValue: variant });

          return (
            <View key={variant} style={[styles.card, { backgroundColor: cardBg, borderColor: colors.border }]}>
              <Text style={[styles.variantTitle, { color: colors.text }]}>{variantTitle}</Text>

              {presentDiffs.map((diff) => {
                const s = variantStats[diff];
                if (!s) return null;
                const total = (s.wins ?? 0) + (s.losses ?? 0) + (s.draws ?? 0);
                if (total === 0) return null;

                // лейбл сложности: сначала пробуем новый ключ, потом старые
                const diffLabel =
                  t(`difficulty_${diff}`, {
                    defaultValue:
                      diff === 'easy' ? t('difficulty_easy')
                      : diff === 'medium' ? t('difficulty_medium')
                      : diff === 'hard' ? t('difficulty_hard')
                      : (diff as string),
                  });

                const best = formatDuration(s.bestTimeSec);
                const hasBest = !!best;

                return (
                  <View key={diff} style={styles.diffRow}>
                    <Text style={[styles.diffLabel, { color: colors.text }]}>{diffLabel}:</Text>

                    <View style={styles.rightCol}>
                      <Text style={styles.statsText}>
                        <Text style={styles.winText}>{s.wins ?? 0}</Text>{' / '}
                        <Text style={styles.lossText}>{s.losses ?? 0}</Text>{' / '}
                        <Text style={[styles.drawText, { color: colors.text }]}>{s.draws ?? 0}</Text>
                      </Text>

                      {hasBest && (
                        <Text style={[styles.bestText, { color: colors.text }]}>
                          ⏱ {t('stats_best_time', { defaultValue: 'Рекорд' })}: {best}
                        </Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  card: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  variantTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  diffRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 6,
    gap: 10,
  },
  diffLabel: {
    fontSize: 15,
    flexShrink: 0,
  },
  rightCol: {
    alignItems: 'flex-end',
  },
  statsText: {
    fontSize: 15,
    fontWeight: '700',
  },
  bestText: {
    marginTop: 2,
    fontSize: 13,
    opacity: 0.8,
  },
  winText: { color: '#4CAF50' },
  lossText: { color: '#F44336' },
  drawText: {},
});
