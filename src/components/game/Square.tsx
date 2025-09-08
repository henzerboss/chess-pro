// Файл: src/components/game/Square.tsx (Обновленный)
import React from 'react';
import { ImageBackground, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from 'src/hooks/useThemeColors';

interface SquareProps {
  isLight: boolean;
  onPress: () => void;
  isHighlighted: boolean;
  isHintStart?: boolean; // Новое свойство для начала подсказки
  isHintEnd?: boolean;   // Новое свойство для конца подсказки
  children?: React.ReactNode;
}

export default function Square({ isLight, onPress, isHighlighted, isHintStart, isHintEnd, children }: SquareProps) {
  const colors = useThemeColors();
  const lightTexture = require('src/assets/images/wood_light.png');
  const darkTexture = require('src/assets/images/wood_dark.png');
  const texture = isLight ? lightTexture : darkTexture;

  return (
    <TouchableOpacity onPress={onPress} style={styles.square}>
      <ImageBackground source={texture} style={styles.bgImage}>
        <View
          style={[
            styles.content,
            isHighlighted && { backgroundColor: colors.highlight },
            isHintEnd && { backgroundColor: colors.highlight, opacity: 0.7 },
            isHintStart && { borderColor: colors.accent, borderWidth: 3 },
          ]}
        >
          {children}
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  square: {
    flex: 1,
    aspectRatio: 1,
  },
  bgImage: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});