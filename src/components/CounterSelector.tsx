import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { brandColors, spacing } from '../theme/theme';
import type { Counter } from '../types';

interface CounterSelectorProps {
  counters: Counter[];
  currentUserId?: string;
  onSelect: (counterId: string) => void;
}

export const CounterSelector: React.FC<CounterSelectorProps> = ({
  counters, currentUserId, onSelect,
}) => {
  return (
    <View style={styles.grid}>
      {counters.map(counter => {
        const isOccupied = counter.isActive && counter.currentUserId !== currentUserId;
        const isMine = counter.isActive && counter.currentUserId === currentUserId;
        return (
          <TouchableOpacity
            key={counter.id}
            onPress={() => !isOccupied && onSelect(counter.id)}
            activeOpacity={isOccupied ? 1 : 0.7}
            style={styles.cardTouchable}
          >
            <Surface style={[styles.card, isMine && styles.cardMine, isOccupied && styles.cardOccupied]} elevation={isOccupied ? 0 : 3}>
              <View style={[styles.iconContainer, isMine && { backgroundColor: '#E8F5E9' }, isOccupied && { backgroundColor: '#EEE' }]}>
                <Ionicons name={isOccupied ? 'lock-closed' : 'storefront'} size={32} color={isOccupied ? '#BDBDBD' : isMine ? brandColors.green : brandColors.blue} />
              </View>
              <Text style={[styles.counterName, isOccupied && { color: '#9E9E9E' }]}>{counter.name}</Text>
              {isOccupied ? (
                <View style={styles.statusBadge}><Text style={styles.occupiedText}>{counter.currentUserName || 'In Use'}</Text></View>
              ) : isMine ? (
                <View style={[styles.statusBadge, { backgroundColor: '#E8F5E9' }]}><Text style={{ fontSize: 11, color: brandColors.green, fontWeight: '600' }}>Your Session</Text></View>
              ) : (
                <View style={[styles.statusBadge, { backgroundColor: '#E3F2FD' }]}><Text style={{ fontSize: 11, color: brandColors.blue, fontWeight: '600' }}>Available</Text></View>
              )}
            </Surface>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: spacing.md, gap: spacing.md },
  cardTouchable: { width: '47%', flexGrow: 1 },
  card: { borderRadius: 16, padding: spacing.xl, alignItems: 'center', backgroundColor: '#FFF', gap: spacing.sm },
  cardMine: { borderWidth: 2, borderColor: brandColors.green },
  cardOccupied: { backgroundColor: '#F5F5F5' },
  iconContainer: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#E3F2FD', alignItems: 'center', justifyContent: 'center' },
  counterName: { fontSize: 18, fontWeight: '700', color: '#212121', textAlign: 'center' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: '#FFF3E0' },
  occupiedText: { fontSize: 11, color: '#F57C00', fontWeight: '600' },
});
