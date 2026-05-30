import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Searchbar } from 'react-native-paper';
import { spacing } from '../theme/theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export const SearchBarComponent: React.FC<SearchBarProps> = ({
  value, onChangeText, placeholder = 'Search...',
}) => (
  <View style={styles.container}>
    <Searchbar
      placeholder={placeholder}
      onChangeText={onChangeText}
      value={value}
      style={styles.searchbar}
      inputStyle={styles.input}
      elevation={1}
    />
  </View>
);

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  searchbar: { borderRadius: 12, backgroundColor: '#FFFFFF' },
  input: { fontSize: 14 },
});
