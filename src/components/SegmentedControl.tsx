// Файл: src/components/SegmentedControl.tsx (Обновленный)
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'src/contexts/ThemeContext';
import { useThemeColors } from 'src/hooks/useThemeColors';

interface SegmentedControlProps {
  options: string[];
  selectedValue: string;
  onValueChange: (value: string) => void;
}

export default function SegmentedControl({
  options,
  selectedValue,
  onValueChange,
}: SegmentedControlProps) {
  const colors = useThemeColors();
  const { colorScheme } = useTheme();
  const isLight = colorScheme === 'light';

  return (
    <View style={[styles.container, { backgroundColor: isLight ? colors.border : colors.card, borderColor: colors.border }]}>
      {options.map((option) => {
        const isSelected = selectedValue === option;
        return (
          <TouchableOpacity
            key={option}
            style={[
              styles.segment,
              isSelected && { backgroundColor: isLight ? colors.primary : colors.primary},
            ]}
            onPress={() => onValueChange(option)}
          >
            <Text style={[
              styles.text,
              { color: isSelected ? (isLight ? colors.textButtons : colors.text) : colors.text }
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 10,
    overflow: 'hidden',
    width: '100%',
    borderWidth: 1,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
  },
});