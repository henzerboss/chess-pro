// src/screens/RulesScreen.tsx
import { RouteProp } from '@react-navigation/native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Header from 'src/components/Header';
import { useThemeColors } from 'src/hooks/useThemeColors';
import { RootStackParamList } from '../../App';

type RulesScreenRouteProp = RouteProp<RootStackParamList, 'Rules'>;
type Props = { route: RulesScreenRouteProp };

// Компонент одного раздела
const RuleSection = ({ title, text }: { title: string; text: string }) => {
  const colors = useThemeColors();
  if (!text) return null;
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.sectionText, { color: colors.text }]}>{text}</Text>
    </View>
  );
};

export default function RulesScreen({ route }: Props) {
  const { variant } = route.params; // classic | blitz | rapid | 50move | chess
  const colors = useThemeColors();
  const { t } = useTranslation();

  // Локализованное имя варианта
  const variantName = t(`variant_${variant}`, { defaultValue: String(variant) });

  // Хелпер: берём ключ для конкретного варианта, иначе — фоллбек
  const tr = (primaryKey: string, fallbackKey: string) =>
    t(primaryKey, { defaultValue: t(fallbackKey) });

  // intro для варианта (если задан)
  const intro =
    t(`rules_${variant}_intro`, {
      defaultValue: '', // если нет интро — просто скрываем блок
    }) ||
    // обратная совместимость с вашими черновыми ключами
    (variant === 'blitz'
      ? t('rules_blitz_win', { defaultValue: '' })
      : variant === 'rapid'
      ? t('rules_rapid_win', { defaultValue: '' })
      : '');

  // Для детальных секций сейчас базовые шахматные правила одинаковые для всех вариантов,
  // поэтому используем rules_chess_* как фоллбек. Если добавите rules_<variant>_* — они подхватятся.
  const board = tr(`rules_${variant}_board`, 'rules_chess_board');
  const movement = tr(`rules_${variant}_movement`, 'rules_chess_movement');
  const capture = tr(`rules_${variant}_capture`, 'rules_chess_capture');
  const king = tr(`rules_${variant}_king`, 'rules_chess_king');
  const win = tr(`rules_${variant}_win`, 'rules_chess_win');

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      edges={['bottom', 'left', 'right']}
    >
      <Header showBackButton />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('rules_title', { variant: variantName })}
        </Text>

        {/* Шапка про конкретный формат (если есть текст) */}
        {intro ? (
          <View style={[styles.introBox, { borderColor: colors.border }]}>
            <Text style={[styles.introText, { color: colors.text }]}>{intro}</Text>
          </View>
        ) : null}

        <RuleSection title={t('rules_section_board')} text={board} />
        <RuleSection title={t('rules_section_movement')} text={movement} />
        <RuleSection title={t('rules_section_capture')} text={capture} />
        <RuleSection title={t('rules_section_king')} text={king} />
        <RuleSection title={t('rules_section_win')} text={win} />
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
    marginBottom: 20,
    textAlign: 'center',
  },
  introBox: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  introText: {
    fontSize: 15,
    lineHeight: 22,
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 16,
    lineHeight: 24,
  },
});
