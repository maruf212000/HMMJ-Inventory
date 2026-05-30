import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Button, ActivityIndicator } from 'react-native-paper';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/src/contexts/AuthContext';
import { useCounter } from '@/src/contexts/CounterContext';
import { subscribeToEventStats, subscribeToAllOrders } from '@/src/services/orderService';
import { subscribeToProducts } from '@/src/services/productService';
import { DashboardCard } from '@/src/components/DashboardCard';
import { brandColors, spacing } from '@/src/theme/theme';
import { formatCurrency, formatNumber } from '@/src/utils/formatters';
import type { Product, Order } from '@/src/types';

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const { counters } = useCounter();
  const [stats, setStats] = useState({ totalRevenue: 0, totalSavings: 0 });
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubs = [
      subscribeToEventStats(setStats),
      subscribeToProducts((p) => { setProducts(p); setLoading(false); }),
      subscribeToAllOrders(setOrders),
    ];
    return () => unsubs.forEach(u => u());
  }, []);

  const handleLogout = async () => { await logout(); router.replace('/'); };

  const lowStockCount = products.filter(p => p.stockCount < 10).length;
  const outOfStockCount = products.filter(p => p.stockCount === 0).length;
  const activeCounters = counters.filter(c => c.isActive).length;

  // Per-counter breakdown
  const counterBreakdown = counters.map(c => {
    const counterOrders = orders.filter(o => o.counterId === c.id);
    const revenue = counterOrders.reduce((s, o) => s + o.totalAmount, 0);
    return { id: c.id, name: c.name, orders: counterOrders.length, revenue };
  });

  // Items Analysis
  const itemAnalysis = products.map(product => {
    let soldQty = 0;
    let revenue = 0;
    orders.forEach(order => {
      const itemInOrder = order.items.find(i => i.productId === product.id);
      if (itemInOrder) {
        soldQty += itemInOrder.qty;
        revenue += (itemInOrder.sellPrice * itemInOrder.qty);
      }
    });
    return {
      id: product.id,
      name: product.name,
      stockCount: product.stockCount,
      soldQty,
      revenue,
    };
  }).sort((a, b) => b.soldQty - a.soldQty); // Sort by most sold


  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={brandColors.purple} /></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Admin Dashboard</Text>
          <Text style={styles.subGreeting}>Welcome, {user?.name}</Text>
        </View>
        <Button mode="text" onPress={handleLogout} textColor={brandColors.red} compact>Logout</Button>
      </View>

      {/* Key Metrics */}
      <View style={styles.row}>
        <DashboardCard title="Total Revenue" value={formatCurrency(stats.totalRevenue)} icon="cash" iconColor={brandColors.blue} iconBg="#E3F2FD" />
        <DashboardCard title="Community Savings" value={formatCurrency(stats.totalSavings)} icon="heart" iconColor={brandColors.green} iconBg="#E8F5E9" />
      </View>

      <View style={styles.row}>
        <DashboardCard title="Total Orders" value={formatNumber(orders.length)} icon="receipt" iconColor={brandColors.purple} iconBg="#F3E5F5" />
        <DashboardCard title="Total Products" value={formatNumber(products.length)} icon="cube" iconColor="#F57C00" iconBg="#FFF3E0" />
      </View>

      <View style={styles.row}>
        <DashboardCard title="Low Stock" value={lowStockCount.toString()} icon="alert-circle" iconColor={brandColors.red} iconBg="#FFEBEE" subtitle={`${outOfStockCount} out of stock`} />
        <DashboardCard title="Active Counters" value={`${activeCounters}/${counters.length}`} icon="storefront" iconColor={brandColors.blue} iconBg="#E3F2FD" />
      </View>

      {/* Counter Breakdown */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md, marginBottom: 4 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#212121' }}>Sales by Counter</Text>
        <Button mode="text" compact onPress={() => router.push({ pathname: '/(counter)/orders', params: { counterId: 'all' } })}>View All Orders</Button>
      </View>
      {counterBreakdown.map(cb => (
        <TouchableOpacity key={cb.name} style={styles.counterRow} onPress={() => router.push({ pathname: '/(counter)/orders', params: { counterId: cb.id } })}>
          <View style={styles.counterDot} />
          <View style={styles.counterInfo}>
            <Text style={styles.counterName}>{cb.name}</Text>
            <Text style={styles.counterOrders}>{cb.orders} orders</Text>
          </View>
          <Text style={styles.counterRevenue}>{formatCurrency(cb.revenue)}</Text>
        </TouchableOpacity>
      ))}

      {/* Low Stock Alerts */}
      {lowStockCount > 0 && (
        <>
          <Text style={styles.sectionTitle}>⚠️ Low Stock Alerts</Text>
          {products.filter(p => p.stockCount < 10).slice(0, 10).map(p => (
            <View key={p.id} style={styles.alertRow}>
              <Text style={styles.alertName} numberOfLines={1}>{p.name}</Text>
              <Text style={[styles.alertCount, p.stockCount === 0 && { color: brandColors.red }]}>
                {p.stockCount === 0 ? 'OUT OF STOCK' : `${p.stockCount} left`}
              </Text>
            </View>
          ))}
        </>
      )}

      {/* Items Analysis */}
      <Text style={styles.sectionTitle}>Items Analysis</Text>
      {itemAnalysis.map(item => (
        <View key={item.id} style={styles.itemAnalysisRow}>
          <View style={styles.itemAnalysisInfo}>
            <Text style={styles.itemAnalysisName}>{item.name}</Text>
            <Text style={styles.itemAnalysisStats}>
              Sold: {item.soldQty}  |  Left: {item.stockCount}
            </Text>
          </View>
          <Text style={styles.itemAnalysisRevenue}>{formatCurrency(item.revenue)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  greeting: { fontSize: 22, fontWeight: '800', color: '#212121' },
  subGreeting: { fontSize: 14, color: '#757575' },
  row: { flexDirection: 'row', gap: spacing.md },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#212121', marginTop: spacing.md },
  counterRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    padding: spacing.md, borderRadius: 12, gap: spacing.sm,
  },
  counterDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: brandColors.blue },
  counterInfo: { flex: 1 },
  counterName: { fontSize: 14, fontWeight: '600', color: '#212121' },
  counterOrders: { fontSize: 12, color: '#757575' },
  counterRevenue: { fontSize: 16, fontWeight: '700', color: brandColors.blue },
  alertRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#FFF', padding: spacing.md, borderRadius: 10,
  },
  alertName: { flex: 1, fontSize: 13, color: '#424242' },
  alertCount: { fontSize: 13, fontWeight: '700', color: '#F57C00' },
  itemAnalysisRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    padding: spacing.md, borderRadius: 12, gap: spacing.sm, marginTop: spacing.sm,
  },
  itemAnalysisInfo: { flex: 1 },
  itemAnalysisName: { fontSize: 14, fontWeight: '600', color: '#212121' },
  itemAnalysisStats: { fontSize: 12, color: '#757575', marginTop: 2 },
  itemAnalysisRevenue: { fontSize: 16, fontWeight: '700', color: brandColors.green },
});
