import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, TextInput, Button, Surface, IconButton, Dialog, Portal, SegmentedButtons } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { createUser, getUsers, deleteUser } from '@/src/services/authService';
import { EmptyState } from '@/src/components/EmptyState';
import { brandColors, spacing } from '@/src/theme/theme';

export default function UsersScreen() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [newPin, setNewPin] = useState('');
  const [newRole, setNewRole] = useState<'counter' | 'admin'>('counter');
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    const data = await getUsers();
    setUsers(data);
    setLoading(false);
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleCreate = async () => {
    if (!newId.trim() || !newName.trim() || !newPin.trim()) {
      Alert.alert('Missing Fields', 'All fields are required.');
      return;
    }
    setSaving(true);
    try {
      await createUser(newId, newName, newRole, newPin);
      setShowDialog(false);
      setNewId(''); setNewName(''); setNewPin(''); setNewRole('counter');
      loadUsers();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally { setSaving(false); }
  };

  const handleDelete = (docId: string, name: string) => {
    Alert.alert('Delete User', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteUser(docId); loadUsers(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Manage Users</Text>
        <Button mode="contained" onPress={() => setShowDialog(true)} icon="plus" compact style={styles.addBtn}>
          Add User
        </Button>
      </View>

      {users.length === 0 ? (
        <EmptyState icon="people-outline" title="No Users" message="Create user accounts for counter members" />
      ) : (
        <FlatList
          data={users}
          keyExtractor={item => item._docId || item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Surface style={styles.card} elevation={1}>
              <View style={styles.row}>
                <View style={[styles.iconCircle, item.role === 'admin' && { backgroundColor: '#F3E5F5' }]}>
                  <Ionicons name={item.role === 'admin' ? 'shield' : 'person'} size={20} color={item.role === 'admin' ? brandColors.purple : brandColors.blue} />
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.userId}>ID: {item.id} · {item.role}</Text>
                </View>
                <IconButton icon="delete" size={20} iconColor={brandColors.red} onPress={() => handleDelete(item._docId, item.name)} />
              </View>
            </Surface>
          )}
        />
      )}

      <Portal>
        <Dialog visible={showDialog} onDismiss={() => setShowDialog(false)} style={{ borderRadius: 8 }}>
          <Dialog.Title>New User</Dialog.Title>
          <Dialog.Content style={{ gap: 12 }}>
            <TextInput label="User ID" value={newId} onChangeText={setNewId} mode="outlined" autoCapitalize="none" />
            <TextInput label="Name" value={newName} onChangeText={setNewName} mode="outlined" />
            <TextInput label="PIN" value={newPin} onChangeText={setNewPin} mode="outlined" keyboardType="numeric" secureTextEntry maxLength={6} />
            <SegmentedButtons
              value={newRole}
              onValueChange={v => setNewRole(v as any)}
              buttons={[
                { value: 'counter', label: 'Counter' },
                { value: 'admin', label: 'Admin' },
              ]}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDialog(false)}>Cancel</Button>
            <Button onPress={handleCreate} loading={saving} disabled={saving}>Create</Button>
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
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E3F2FD', alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '600', color: '#212121' },
  userId: { fontSize: 12, color: '#757575' },
});
