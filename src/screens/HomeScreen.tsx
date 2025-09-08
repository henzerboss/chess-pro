// src/screens/HomeScreen.tsx
import { FontAwesome5 } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Image,
  LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Header from 'src/components/Header';
import SegmentedControl from 'src/components/SegmentedControl';
import StyledButton from 'src/components/StyledButton';
import { useThemeColors } from 'src/hooks/useThemeColors';
import { RootStackParamList } from '../../App';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;
type Props = { navigation: HomeScreenNavigationProp };

type DifficultyId = 'beginner' | 'casual' | 'club' | 'expert' | 'grandmaster';
type VariantId = 'classic' | 'blitz' | 'rapid';

function IconLabel({
  icon,
  text,
  color,
}: {
  icon: keyof typeof FontAwesome5.glyphMap;
  text: string;
  color: string;
}) {
  return (
    <View style={styles.iconLabelRow} accessibilityRole="header">
      <FontAwesome5 name={icon} size={14} color={color} style={{ marginRight: 8 }} />
      <Text style={[styles.label, { color }]}>{text}</Text>
    </View>
  );
}

function SegRow({
  options,
  value,
  onChange,
  colors,
}: {
  options: { id: string; text: string }[];
  value: string;
  onChange: (id: string) => void;
  colors: ReturnType<typeof useThemeColors>;
}) {
  const containerBg =
    (colors as any).card ?? (colors as any).surface ?? 'rgba(0,0,0,0.06)';
  const onPrimary = (colors as any).onPrimary ?? colors.textButtons;

  return (
    <View
      style={[
        styles.segRow,
        { borderColor: colors.border, backgroundColor: containerBg },
      ]}
    >
      {options.map((opt, idx) => {
        const active = value === opt.id;
        const isLast = idx === options.length - 1;
        return (
          <Pressable
            key={opt.id}
            accessibilityRole="button"
            onPress={() => onChange(opt.id)}
            style={({ pressed }) => [
              styles.segBtn,
              !isLast && {
                borderRightWidth: StyleSheet.hairlineWidth,
                borderRightColor: colors.border,
              },
              { backgroundColor: active ? colors.primary : containerBg },
              pressed && { opacity: 0.9 },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.segText,
                { color: active ? onPrimary : colors.text },
              ]}
            >
              {opt.text}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function HomeScreen({ navigation }: Props) {
  const colors = useThemeColors();
  const { t } = useTranslation();

  // режим и сложность
  const [mode, setMode] = useState<'ai' | '2p'>('ai');
  const [difficulty, setDifficulty] = useState<DifficultyId>('beginner');
  const [variant, setVariant] = useState<VariantId>('classic'); // по умолчанию классика

  // опции режима
  const modeOptions: string[] = useMemo(
    () => [t('mode_ai'), t('mode_2p')],
    [t]
  );
  const selectedModeLabel: string = mode === 'ai' ? modeOptions[0] : modeOptions[1];

  // варианты игры
  const variantOptions = useMemo(
    () => [
      { id: 'classic', text: t('variant_classic') },
      { id: 'blitz', text: t('variant_blitz') },
      { id: 'rapid', text: t('variant_rapid') },
    ],
    [t]
  );

  // все уровни сложности
  const allDiff: { id: DifficultyId; text: string }[] = useMemo(
    () => [
      { id: 'beginner', text: t('difficulty_beginner') },
      { id: 'casual', text: t('difficulty_casual') },
      { id: 'club', text: t('difficulty_club') },
      { id: 'expert', text: t('difficulty_expert') },
      { id: 'grandmaster', text: t('difficulty_grandmaster') },
    ],
    [t]
  );

  const [wrapWidth, setWrapWidth] = useState<number>(0);
  const onWrapLayout = useCallback((e: LayoutChangeEvent) => {
    setWrapWidth(e.nativeEvent.layout.width);
  }, []);

  const MIN_SEG_WIDTH = 92;
  const needTwoRows = wrapWidth > 0 ? wrapWidth < MIN_SEG_WIDTH * 5 : false;

  const row1 = needTwoRows ? allDiff.slice(0, 3) : allDiff;
  const row2 = needTwoRows ? allDiff.slice(3) : [];

  const handleStartGame = () => {
    navigation.navigate('Game', {
      variant,
      mode,
      difficulty,
    });
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      // главное изменение: не учитываем top, чтобы не было двойного отступа
      edges={['left', 'right', 'bottom']}
    >
      <Header />

      <ScrollView
        contentContainerStyle={styles.container}
        // и на iOS отключим автодовставку инсетов внутри ScrollView
        contentInsetAdjustmentBehavior={Platform.OS === 'ios' ? 'never' : 'automatic'}
        automaticallyAdjustContentInsets={false}
      >
        {/* Иконка приложения над названием */}
        <View style={styles.logoWrap} accessible accessibilityLabel="App logo">
          <Image
            source={require('../../assets/images/icon.png')}
            style={styles.logo}
          />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          {t('home_title')}
        </Text>

        {/* режим игры */}
        <View style={styles.optionGroup}>
          <IconLabel icon="robot" text={t('home_game_mode')} color={colors.text} />
          <View style={styles.segmentedControlWrapper}>
            <SegmentedControl
              options={modeOptions}
              selectedValue={selectedModeLabel}
              onValueChange={(value: string) => {
                if (value === modeOptions[0]) setMode('ai');
                else setMode('2p');
              }}
            />
          </View>
        </View>

        {/* выбор варианта */}
        <View style={styles.optionGroup}>
          <IconLabel icon="chess-board" text={t('home_variant')} color={colors.text} />
          <SegRow
            options={variantOptions}
            value={variant}
            onChange={(id) => setVariant(id as VariantId)}
            colors={colors}
          />
        </View>

        {/* сложность (только ИИ) */}
        {mode === 'ai' && (
          <View style={styles.optionGroup} onLayout={onWrapLayout}>
            <IconLabel icon="tachometer-alt" text={t('home_difficulty')} color={colors.text} />

            <SegRow
              options={row1}
              value={difficulty}
              onChange={(id) => setDifficulty(id as DifficultyId)}
              colors={colors}
            />
            {needTwoRows && <View style={{ height: 10 }} />}
            {needTwoRows && (
              <SegRow
                options={row2}
                value={difficulty}
                onChange={(id) => setDifficulty(id as DifficultyId)}
                colors={colors}
              />
            )}
          </View>
        )}

        <View style={styles.buttonContainer}>
          <StyledButton
            title={t('home_play_button')}
            onPress={handleStartGame}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 0, paddingBottom: 40 },

  logoWrap: {
    alignItems: 'center',
    marginTop: 16,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },

  title: {
    fontSize: 48,
    fontWeight: 'bold',
    marginVertical: 28,
    textAlign: 'center',
  },

  optionGroup: { width: '100%', marginBottom: 26 },
  iconLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginLeft: 20,
  },
  label: { fontSize: 16, fontWeight: '600' },
  segmentedControlWrapper: { paddingHorizontal: 20 },

  segRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: {
    fontSize: 14,
    fontWeight: '600',
  },

  buttonContainer: {
    width: '100%',
    marginTop: 'auto',
    paddingTop: 20,
    paddingHorizontal: 20,
  },
});
