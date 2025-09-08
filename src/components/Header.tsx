import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeColors } from 'src/hooks/useThemeColors';
import { RootStackParamList } from '../../App';

interface HeaderProps {
  showBackButton?: boolean;
}

type NavigationProps = StackNavigationProp<RootStackParamList>;

export default function Header({ showBackButton = false }: HeaderProps) {
  const colors = useThemeColors();
  const navigation = useNavigation<NavigationProps>();
  const insets = useSafeAreaInsets();

  return (
    <View style={[
      styles.container,
      { paddingTop: insets.top + 10, paddingBottom: 10 }
    ]}>
      {showBackButton ? (
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={28} color={colors.text} />
        </TouchableOpacity>
      ) : (
        // ИЗМЕНЕНИЕ: Иконка графика заменена на иконку кубка
        <TouchableOpacity onPress={() => navigation.navigate('Stats')}>
          <Feather name="award" size={24} color={colors.text} />
        </TouchableOpacity>
      )}
      <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
        <Feather name="settings" size={24} color={colors.text} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    width: '100%',
  },
});
