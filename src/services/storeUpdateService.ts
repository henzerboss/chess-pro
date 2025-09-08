import { Linking, Platform } from 'react-native';
import VersionCheck from 'react-native-version-check-expo';

interface UpdateInfo { isNeeded: boolean; storeUrl?: string }

const ANDROID_PACKAGE = 'com.henzerboss.checkersPro';
const APP_STORE_ID   = '6749544544'; // числовой ID приложения в App Store (без "id")

export const checkStoreForUpdate = async (): Promise<UpdateInfo> => {
  try {
    const current = VersionCheck.getCurrentVersion() ?? '0.0.0';

    // Провайдеры без дефисов
    const provider = Platform.OS === 'ios' ? 'appStore' : 'playStore';

    // Если iOS-приложение ещё не опубликовано и ID неизвестен — смысла проверять нет
    if (Platform.OS === 'ios' && !APP_STORE_ID) return { isNeeded: false };

    const latest = await VersionCheck.getLatestVersion({
      provider,
      appID: Platform.OS === 'ios' ? APP_STORE_ID : undefined,
      packageName: Platform.OS === 'android' ? ANDROID_PACKAGE : undefined,
    });

    const need = await VersionCheck.needUpdate({ currentVersion: current, latestVersion: latest });

    if (need?.isNeeded) {
      const storeUrl = Platform.OS === 'ios'
        ? VersionCheck.getAppStoreUrl({ appID: APP_STORE_ID })
        : VersionCheck.getPlayStoreUrl({ packageName: ANDROID_PACKAGE });
      return { isNeeded: true, storeUrl };
    }
  } catch (e) {
    // Если приложение ещё не опубликовано, здесь будет 404/“package not found” — это ок
    console.warn('[storeUpdate] check failed:', e);
  }
  return { isNeeded: false };
};

// CHANGED: сделал открытие стора надёжным.
// - Android: пробуем market:// (откроет приложение Play Store), если нельзя — падаем на https://
// - iOS: пробуем itms-apps:// (откроет App Store напрямую), если нельзя — падаем на https://
// Раньше здесь просто вызывался Linking.openURL(storeUrl), что на части устройств давало «белый экран».
export const openStore = async (storeUrl?: string) => {
  try {
    if (Platform.OS === 'android') {
      const marketUrl = `market://details?id=${ANDROID_PACKAGE}`;
      const webUrl    = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
      const canMarket = await Linking.canOpenURL(marketUrl);
      await Linking.openURL(canMarket ? marketUrl : webUrl);
      return;
    }

    // iOS
    const itmsUrl = `itms-apps://itunes.apple.com/app/id${APP_STORE_ID}`;
    const webUrl  = `https://apps.apple.com/app/id${APP_STORE_ID}`;
    const canItms = await Linking.canOpenURL(itmsUrl);
    await Linking.openURL(canItms ? itmsUrl : (storeUrl ?? webUrl));
  } catch (e) {
    // Безопасный фолбэк на всякий случай
    if (Platform.OS === 'android') {
      const webUrl = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
      Linking.openURL(webUrl).catch(() => {});
    } else {
      const webUrl  = `https://apps.apple.com/app/id${APP_STORE_ID}`;
      Linking.openURL(webUrl).catch(() => {});
    }
  }
};