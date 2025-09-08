// src/screens/SettingsScreen.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import * as StoreReview from 'expo-store-review';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Linking,
  Modal,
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
import { useTheme } from 'src/contexts/ThemeContext';
import { useThemeColors } from 'src/hooks/useThemeColors';

/** === ВАЖНО: укажите точные источники ===
 * STOCKFISH_JS_SRC_URL — ваш публичный URL с исходниками именно той версии stockfish.js,
 * которую вы распространяете (форк/релиз/тарболл commit-точно) + ваши правки/скрипты сборки.
 */
const STOCKFISH_JS_REPO = 'https://github.com/nmrugg/stockfish.js';
const STOCKFISH_JS_SRC_URL = 'https://github.com/evsi-store/stockfish.js/tree/<your-commit-or-tag>'; // ← замените на ваш точный commit/tag
const STOCKFISH_UPSTREAM = 'https://stockfishchess.org/';
const GPL3_URL = 'https://www.gnu.org/licenses/gpl-3.0.html';

const DEVELOPER_SITE = 'https://evsi.store';
const DEV_EMAIL = 'mailto:support@evsi.store?subject=Chess%20Pro%20GPL%20Source%20Offer';

// Иконки: Font Awesome Free
const FA_LICENSE = 'https://fontawesome.com/license/free';
// Обвязка RNVI
const RNVI_LICENSE = 'https://github.com/oblador/react-native-vector-icons/blob/master/LICENSE';

const SettingsRow = ({ label, children }: { label: string, children: React.ReactNode }) => {
  const colors = useThemeColors();
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      {children}
    </View>
  );
};

export default function SettingsScreen() {
  const colors = useThemeColors();
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [licensesVisible, setLicensesVisible] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('user-theme').then(savedTheme => {
      if (savedTheme) setTheme(savedTheme as any);
    });
  }, []);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    AsyncStorage.setItem('user-theme', newTheme);
  };

  const languages = [
    { label: 'English', value: 'en', countryCode: 'GB' },
    { label: 'Русский', value: 'ru', countryCode: 'RU' },
    { label: 'Español', value: 'es', countryCode: 'ES' },
    { label: 'Italiano', value: 'it', countryCode: 'IT' },
    { label: 'Português', value: 'pt', countryCode: 'PT' },
    { label: 'Français', value: 'fr', countryCode: 'FR' },
    { label: 'Deutsch', value: 'de', countryCode: 'DE' },
    { label: '中文', value: 'zh', countryCode: 'CN' },
  ];

  const changeLanguage = (langCode: string) => {
    i18n.changeLanguage(langCode);
    AsyncStorage.setItem('user-language', langCode);
  };

  const open = (url: string) => Linking.openURL(url);
  const handleFeedback = () => open('mailto:support@evsi.store?subject=Chess%20Pro%20Feedback');
  const handleRateApp = async () => { if (await StoreReview.isAvailableAsync()) StoreReview.requestReview(); };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom', 'left', 'right']}>
      <Header showBackButton />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>{t('settings_title')}</Text>

        <SettingsRow label={t('settings_language')}>
          <View style={[styles.pickerContainer, { backgroundColor: colors.card }]}>
            <Picker
              selectedValue={i18n.language}
              onValueChange={changeLanguage}
              style={{ color: colors.text }}
            >
              {languages.map(lang => (
                <Picker.Item
                  key={lang.value}
                  label={`${
                    lang.countryCode === 'GB' ? '🇬🇧' :
                    lang.countryCode === 'RU' ? '🇷🇺' :
                    lang.countryCode === 'ES' ? '🇪🇸' :
                    lang.countryCode === 'IT' ? '🇮🇹' :
                    lang.countryCode === 'PT' ? '🇵🇹' :
                    lang.countryCode === 'FR' ? '🇫🇷' :
                    lang.countryCode === 'DE' ? '🇩🇪' : '🇨🇳'
                  }  ${lang.label}`}
                  value={lang.value}
                />
              ))}
            </Picker>
          </View>
        </SettingsRow>

        <SettingsRow label={t('settings_theme')}>
          <SegmentedControl
            options={[t('settings_theme_light'), t('settings_theme_dark'), t('settings_theme_system')]}
            selectedValue={theme === 'light' ? t('settings_theme_light') : theme === 'dark' ? t('settings_theme_dark') : t('settings_theme_system')}
            onValueChange={(value) => {
              if (value === t('settings_theme_light')) handleThemeChange('light');
              else if (value === t('settings_theme_dark')) handleThemeChange('dark');
              else handleThemeChange('system');
            }}
          />
        </SettingsRow>

        <View style={styles.buttonContainer}>
          <StyledButton title={t('settings_feedback')} onPress={handleFeedback} />
        </View>
        <View style={styles.buttonContainer}>
          <StyledButton title={t('settings_rate_app')} onPress={handleRateApp} />
        </View>

        {/* Текстовая ссылка на лицензии */}
        <View style={styles.linkRow}>
          <Pressable onPress={() => setLicensesVisible(true)} hitSlop={8}>
            <Text style={[styles.linkText, { color: colors.text }]}>
              {t('settings_licenses', 'Licenses & Credits')}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Модалка: Licenses & Credits */}
      <Modal
        visible={licensesVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLicensesVisible(false)}
        presentationStyle="overFullScreen"
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Licenses & Credits</Text>

              {/* App / Dev */}
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Developer</Text>
              <Text style={[styles.p, { color: colors.text }]}>
                App by <Text style={styles.bold}>evsi.store</Text> (© {new Date().getFullYear()}).{' '}
                Website: <Text style={styles.link} onPress={() => open(DEVELOPER_SITE)}>evsi.store</Text> •{' '}
                Support: <Text style={styles.link} onPress={() => open('mailto:support@evsi.store')}>support@evsi.store</Text>
              </Text>

              {/* Engine: stockfish.js (GPL-3.0) */}
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Chess Engine</Text>
              <Text style={[styles.p, { color: colors.text }]}>
                This app bundles <Text style={styles.bold}>stockfish.js</Text> (by nmrugg) — a WebWorker/JS port of Stockfish.{' '}
                Repository: <Text style={styles.link} onPress={() => open(STOCKFISH_JS_REPO)}>{STOCKFISH_JS_REPO.replace('https://','')}</Text>.{' '}
                License: <Text style={styles.link} onPress={() => open(GPL3_URL)}>GPL-3.0</Text>.
              </Text>
              <Text style={[styles.p, { color: colors.text }]}>
                Corresponding Source for the exact version used in this app:{' '}
                <Text style={styles.link} onPress={() => open(STOCKFISH_JS_SRC_URL)}>
                  {STOCKFISH_JS_SRC_URL.replace('https://','')}
                </Text>
                . Includes our loader/patches and build instructions.
              </Text>
              <Text style={[styles.p, { color: colors.text }]}>
                Upstream engine: <Text style={styles.link} onPress={() => open(STOCKFISH_UPSTREAM)}>stockfishchess.org</Text>.
              </Text>
              <Text style={[styles.pSmall, { color: colors.text, opacity: 0.8 }]}>
                A written offer for the corresponding source is also available via email at support@evsi.store (valid for at least 3 years).
              </Text>

              {/* Icons: Font Awesome Free */}
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Icons / UI Glyphs</Text>
              <Text style={[styles.p, { color: colors.text }]}>
                <Text style={styles.bold}>Font Awesome Free</Text> via <Text style={styles.bold}>@expo/vector-icons</Text>.{' '}
                Licenses: Icons — CC BY 4.0, Fonts — SIL OFL 1.1, Code — MIT.{' '}
                Details: <Text style={styles.link} onPress={() => open(FA_LICENSE)}>{FA_LICENSE.replace('https://','')}</Text>.
              </Text>
              <Text style={[styles.p, { color: colors.text }]}>
                Wrapper <Text style={styles.bold}>react-native-vector-icons</Text> — MIT:{' '}
                <Text style={styles.link} onPress={() => open(RNVI_LICENSE)}>{RNVI_LICENSE.replace('https://','')}</Text>
              </Text>

              <View style={{ height: 8 }} />
              <StyledButton title="Close" onPress={() => setLicensesVisible(false)} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingBottom: 40 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
  row: { marginBottom: 25 },
  label: { fontSize: 18, fontWeight: '500', marginBottom: 10 },
  pickerContainer: { borderRadius: 10, borderWidth: 1, borderColor: 'transparent', overflow: 'hidden' },
  buttonContainer: { marginTop: 20 },

  linkRow: { marginTop: 16, alignItems: 'center' },
  linkText: { fontSize: 16, textDecorationLine: 'underline', opacity: 0.9 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalCard: { width: '100%', maxWidth: 720, borderRadius: 16, overflow: 'hidden' },
  modalContent: { padding: 20, gap: 8 },
  modalTitle: { fontSize: 22, fontWeight: '800', marginBottom: 6 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 10, marginBottom: 2 },
  p: { fontSize: 14, lineHeight: 20 },
  pSmall: { fontSize: 12, lineHeight: 18 },
  bold: { fontWeight: '700' },
  link: { textDecorationLine: 'underline' },
});
