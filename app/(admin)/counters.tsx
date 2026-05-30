import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, TextInput, Button, Surface, IconButton, Dialog, Portal } from 'react-native-paper';
import { useCounter } from '@/src/contexts/CounterContext';
import { createCounter, updateCounter, deleteCounter, releaseCounter } from '@/src/services/counterService';
import { subscribeToAllOrders } from '@/src/services/orderService';
import type { Order } from '@/src/types';
import { EmptyState } from '@/src/components/EmptyState';
import { brandColors, spacing } from '@/src/theme/theme';
import { Ionicons } from '@expo/vector-icons';

export default function CountersScreen() {
  const { counters } = useCounter();
  const [showDialog, setShowDialog] = useState(false);
  const [newName, setNewName] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const unsub = subscribeToAllOrders(setOrders);
    return () => unsub();
  }, []);

  const openCreate = () => { setEditId(null); setNewName(''); setShowDialog(true); };
  const openEdit = (id: string, name: string) => { setEditId(id); setNewName(name); setShowDialog(true); };

  const handleSave = useCallback(async () => {
    if (!newName.trim()) return;
    setLoading(true);
    try {
      if (editId) {
        await updateCounter(editId, newName);
      } else {
        await createCounter(newName);
      }
      setShowDialog(false);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save.');
    } finally {
      setLoading(false);
    }
  }, [editId, newName]);

  const handleDelete = useCallback((id: string, name: string) => {
    Alert.alert('Delete Counter', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try { await deleteCounter(id); }
          catch (err: any) { Alert.alert('Error', err.message); }
        },
      },
    ]);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Manage Counters</Text>
        <Button mode="contained" onPress={openCreate} icon="plus" compact style={styles.addBtn}>
          Add Counter
        </Button>
      </View>

      {counters.length === 0 ? (
        <EmptyState icon="storefront-outline" title="No Counters" message="Create counters for billing" />
      ) : (
        <FlatList
          data={counters}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Surface style={styles.card} elevation={1}>
              <View style={styles.row}>
                <View style={styles.iconCircle}>
                  <Ionicons name="storefront" size={24} color={brandColors.blue} />
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.status}>
                    {item.isActive ? `Active · ${item.currentUserName || 'Unknown'}` : 'Available'}
                  </Text>
                  <Text style={styles.orders}>Orders: {orders.filter(o => o.counterId === item.id).length}</Text>
                </View>
                {item.isActive && (
                  <IconButton icon="lock-open" size={20} iconColor="#F57C00" onPress={async () => await releaseCounter(item.id)} />
                )}
                <IconButton icon="pencil" size={20} onPress={() => openEdit(item.id, item.name)} />
                <IconButton icon="delete" size={20} iconColor={brandColors.red} onPress={() => handleDelete(item.id, item.name)} />
              </View>
            </Surface>
          )}
        />
      )}

      <Portal>
        <Dialog visible={showDialog} onDismiss={() => setShowDialog(false)} style={{ borderRadius: 8 }}>
          <Dialog.Title>{editId ? 'Edit Counter' : 'New Counter'}</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Counter Name" value={newName} onChangeText={setNewName} mode="outlined" placeholder="e.g. Counter 1, Hall A" />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDialog(false)}>Cancel</Button>
            <Button onPress={handleSave} loading={loading} disabled={loading || !newName.trim()}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg },
  title: { fontSize: 18, fontWeight: '700', color: '#212121' },
  addBtn: { borderRadius: 12 },
  list: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  card: { borderRadius: 12, padding: spacing.md, backgroundColor: '#FFF' },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconCircle: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#E3F2FD', alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#212121' },
  status: { fontSize: 12, color: '#757575' },
  orders: { fontSize: 12, color: '#9E9E9E' },
});
