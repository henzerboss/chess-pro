// Файл: src/components/StyledButton.tsx
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useThemeColors } from 'src/hooks/useThemeColors';

interface StyledButtonProps {
  title: string;
  onPress: () => void;
}

export default function StyledButton({ title, onPress }: StyledButtonProps) {
  const colors = useThemeColors();

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: colors.accent }]}
      onPress={onPress}
    >
      <Text style={{fontWeight: 'bold', fontSize: 18, color: colors.textButtons}}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    width: '100%',
  }
});