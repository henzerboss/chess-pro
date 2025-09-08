import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CountryFlag from 'react-native-country-flag';
import { useThemeColors } from 'src/hooks/useThemeColors';

export interface VariantOption {
  id: string;
  name: string;
  countryCode?: string;
  icon?: React.ReactNode;
}

interface VariantSelectorProps {
  options: VariantOption[];
  selectedValue: string;
  onValueChange: (value: string) => void;
}

export default function VariantSelector({ options, selectedValue, onValueChange }: VariantSelectorProps) {
  const colors = useThemeColors();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {options.map((option) => {
        const isSelected = selectedValue === option.id;
        return (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
              isSelected && { borderColor: colors.accent, backgroundColor: colors.highlight }
            ]}
            onPress={() => onValueChange(option.id)}
          >
            <View style={styles.iconContainer}>
              {option.countryCode ? (
                <CountryFlag isoCode={option.countryCode} size={32} style={styles.flag} />
              ) : (
                option.icon
              )}
            </View>
            <Text style={[styles.text, { color: colors.text }]}>{option.name}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 10,
  },
  card: {
    width: 110,
    height: 110,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'space-around',
    marginHorizontal: 5,
    paddingVertical: 15,
    paddingHorizontal: 5,
  },
  iconContainer: {
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  flag: {
    borderRadius: 5,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});