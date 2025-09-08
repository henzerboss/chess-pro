// Файл: App.tsx (Обновленный)
import 'react-native-gesture-handler';
import 'src/services/i18n';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as StoreReview from 'expo-store-review';
import i18next from 'i18next';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import UpdateModal from 'src/components/UpdateModal'; // ИМПОРТ МОДАЛЬНОГО ОКНА
import { AppDarkTheme, AppLightTheme } from 'src/constants/Themes';
import { ThemeProvider, useTheme } from 'src/contexts/ThemeContext';
import GameScreen from 'src/screens/GameScreen';
import HomeScreen from 'src/screens/HomeScreen';
import RulesScreen from 'src/screens/RulesScreen';
import SettingsScreen from 'src/screens/SettingsScreen';
import StatsScreen from 'src/screens/StatsScreen';
import { checkStoreForUpdate, openStore } from 'src/services/storeUpdateService'; // ИМПОРТ СЕРВИСА ОБНОВЛЕНИЙ

export type RootStackParamList = {
  Home: undefined;
  Game: { variant: string; mode: 'ai' | '2p'; difficulty?: 'beginner' | 'casual' | 'club' | 'expert' | 'grandmaster'; };
  Settings: undefined;
  Rules: { variant: string };
  Stats: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const checkAndRequestReview = async () => {
  try {
    const hasRated = await AsyncStorage.getItem('hasRated');
    if (hasRated === 'true') return;

    const sessionCountStr = await AsyncStorage.getItem('sessionCount');
    let sessionCount = sessionCountStr ? parseInt(sessionCountStr, 10) : 0;
    sessionCount++;

    const shouldShow = sessionCount === 3 || (sessionCount > 3 && (sessionCount - 3) % 10 === 0);

    if (shouldShow && (await StoreReview.isAvailableAsync())) {
      StoreReview.requestReview();
      await AsyncStorage.setItem('hasRated', 'true');
    }

    await AsyncStorage.setItem('sessionCount', sessionCount.toString());
  } catch (error) {
    console.error('Ошибка при запросе оценки:', error);
  }
};

function AppContent() {
  const { colorScheme, isThemeLoading } = useTheme();
  const [isLanguageLoading, setIsLanguageLoading] = useState(true);
  // НОВОЕ СОСТОЯНИЕ ДЛЯ УПРАВЛЕНИЯ МОДАЛЬНЫМ ОКНОМ
  const [updateInfo, setUpdateInfo] = useState<{ isNeeded: boolean; storeUrl?: string }>({
    isNeeded: false,
  });

  useEffect(() => {
    const loadSettings = async () => {
      const savedLanguage = await AsyncStorage.getItem('user-language');
      if (savedLanguage) {
        await i18next.changeLanguage(savedLanguage);
      }
      setIsLanguageLoading(false);
      checkAndRequestReview();

      // ПРОВЕРКА ОБНОВЛЕНИЯ ПРИ ЗАПУСКЕ
      const updateCheckResult = await checkStoreForUpdate();
      if (updateCheckResult.isNeeded) {
        setUpdateInfo(updateCheckResult);
      }
    };
    loadSettings();
  }, []);

  const theme = colorScheme === 'dark' ? AppDarkTheme : AppLightTheme;

  if (isThemeLoading || isLanguageLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    // Оборачиваем в React.Fragment, чтобы добавить модальное окно
    <>
      <NavigationContainer theme={theme}>
        <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
        <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Game" component={GameScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="Rules" component={RulesScreen} />
          <Stack.Screen name="Stats" component={StatsScreen} />
        </Stack.Navigator>
      </NavigationContainer>

      {/* ДОБАВЛЕНО МОДАЛЬНОЕ ОКНО ОБНОВЛЕНИЯ */}
      <UpdateModal
        visible={updateInfo.isNeeded}
        onClose={() => setUpdateInfo({ isNeeded: false })}
        onUpdate={() => {
          if (updateInfo.storeUrl) {
            openStore(updateInfo.storeUrl);
          }
          setUpdateInfo({ isNeeded: false });
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

