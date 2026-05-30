import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { spacing } from '../theme/theme';

interface DashboardCardProps {
  title: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  subtitle?: string;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title, value, icon, iconColor, iconBg, subtitle,
}) => (
  <Surface style={styles.card} elevation={2}>
    <View style={[styles.iconContainer, { backgroundColor: iconBg }]}>
      <Ionicons name={icon} size={24} color={iconColor} />
    </View>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.value}>{value}</Text>
    {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
  </Surface>
);

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: spacing.lg, backgroundColor: '#FFF', flex: 1, minWidth: 140, gap: 6 },
  iconContainer: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  title: { fontSize: 12, color: '#757575', fontWeight: '500' },
  value: { fontSize: 22, fontWeight: '800', color: '#212121' },
  subtitle: { fontSize: 11, color: '#9E9E9E' },
});
