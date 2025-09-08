// src/components/game/GameOverModal.tsx
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useThemeColors } from 'src/hooks/useThemeColors';
import StyledButton from '../StyledButton';

interface GameOverModalProps {
  visible: boolean;
  winner: 'player1' | 'player2' | 'draw' | null;
  onRestart: () => void;
  onGoToMenu: () => void;
  /** Родитель обязан на него поставить setVisible(false) */
  onClose: () => void;
}

export default function GameOverModal({
  visible,
  winner,
  onRestart,
  onGoToMenu,
  onClose,
}: GameOverModalProps) {
  const colors = useThemeColors();
  const { t } = useTranslation();

  // Флаг: нажали «Главное меню», надо навигироваться ПОСЛЕ закрытия модалки
  const goToMenuRequestedRef = useRef(false);

  const getMessage = () => {
    if (!winner) return '';
    if (winner === 'draw') return t('game_over_draw');
    return t('game_over_player_wins', { player: t(winner) });
  };

  const handleGoToMenuPress = () => {
    // 1) помечаем намерение уйти в меню
    goToMenuRequestedRef.current = true;
    // 2) просим родителя закрыть модалку (visible=false)
    onClose();
    // На Android onDismiss может сработать не всегда — подстрахуемся таймером
    if (Platform.OS === 'android') {
      setTimeout(() => {
        if (goToMenuRequestedRef.current) {
          goToMenuRequestedRef.current = false;
          onGoToMenu();
        }
      }, 10);
    }
  };

  const handleDismiss = () => {
    // Для iOS (и новых RN на Android) — навигируемся ПОСЛЕ закрытия
    if (goToMenuRequestedRef.current) {
      goToMenuRequestedRef.current = false;
      onGoToMenu();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}   // свайп вниз/бек — закрыть корректно
      onDismiss={handleDismiss}  // iOS: навигация после закрытия
      presentationStyle="overFullScreen"
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.card }]}>
          {/* Кнопка закрытия (крестик) */}
          <Pressable
            onPress={onClose}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('close') ?? 'Close'}
            style={styles.closeBtn}
          >
            <Text style={[styles.closeTxt, { color: colors.text }]}>×</Text>
          </Pressable>

          <Text style={[styles.title, { color: colors.text }]}>{getMessage()}</Text>

          <View style={styles.buttonWrapper}>
            <StyledButton title={t('play_again')} onPress={onRestart} />
          </View>

          <View style={styles.buttonWrapper}>
            <StyledButton title={t('main_menu')} onPress={handleGoToMenuPress} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '80%',
    borderRadius: 20,
    padding: 30,
    paddingTop: 34, // чуть больше, чтобы крестик не наезжал на заголовок
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    position: 'relative',
  },
  // крестик
  closeBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeTxt: {
    fontSize: 26,
    lineHeight: 26,
    opacity: 0.9,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  buttonWrapper: {
    width: '100%',
    marginBottom: 15,
  },
});
