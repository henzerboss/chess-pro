import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useThemeColors } from 'src/hooks/useThemeColors';

interface ActionButtonProps {
  title: string;
  iconName: keyof typeof Feather.glyphMap;
  onPress: () => void;
}

export default function ActionButton({ title, iconName, onPress }: ActionButtonProps) {
  const colors = useThemeColors();

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <Feather name={iconName} size={24} color={colors.text} />
      <Text style={[styles.text, { color: colors.text }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    marginTop: 4,
    fontSize: 12,
  },
});
