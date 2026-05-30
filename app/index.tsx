import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Text, TextInput, Button, Surface, Snackbar } from 'react-native-paper';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';
import { brandColors, spacing } from '@/src/theme/theme';

export default function LoginScreen() {
  const { login, isLoading, isAuthenticated, user } = useAuth();
  const [userId, setUserId] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        router.replace('/(admin)/dashboard');
      } else {
        router.replace('/(counter)/select-counter');
      }
    }
  }, [isAuthenticated, user]);

  const handleLogin = async () => {
    if (!userId.trim() || !pin.trim()) {
      setError('Please enter both User ID and PIN');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const success = await login(userId.trim(), pin.trim());
      if (!success) {
        setError('Invalid User ID or PIN');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Image
          source={require('../assets/images/icon.png')}
          style={styles.loadingLogo}
          contentFit="contain"
        />
        <Text style={styles.loadingText}>HMMJ Store</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header with gradient effect */}
        <View style={styles.headerSection}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../assets/images/icon.png')}
              style={styles.logo}
              contentFit="contain"
            />
          </View>
          <Text style={styles.appName}>HMMJ Store</Text>
          <Text style={styles.subtitle}>Education Committee</Text>
          <Text style={styles.tagline}>Community Stationery Fair</Text>
        </View>

        {/* Login Form */}
        <Surface style={styles.formCard} elevation={3}>
          <Text style={styles.formTitle}>Sign In</Text>
          <Text style={styles.formSubtitle}>Enter your credentials to continue</Text>

          <TextInput
            label="User ID"
            value={userId}
            onChangeText={setUserId}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="account" />}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInput
            label="PIN"
            value={pin}
            onChangeText={setPin}
            mode="outlined"
            style={styles.input}
            left={<TextInput.Icon icon="lock" />}
            secureTextEntry
            keyboardType="numeric"
            maxLength={6}
          />

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.loginButton}
            contentStyle={styles.loginButtonContent}
            labelStyle={styles.loginButtonLabel}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </Surface>

        {/* Footer */}
        <Text style={styles.footer}>
          Halai Memon Moti Jamat, Ahmedabad
        </Text>
      </ScrollView>

      <Snackbar
        visible={!!error}
        onDismiss={() => setError('')}
        duration={3000}
        style={styles.snackbar}
      >
        {error}
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', gap: 16 },
  loadingLogo: { width: 80, height: 80 },
  loadingText: { fontSize: 24, fontWeight: '800', color: brandColors.blue },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  headerSection: { alignItems: 'center', marginBottom: spacing.xxl },
  logoContainer: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: brandColors.blue, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 12, elevation: 8,
    marginBottom: spacing.lg,
  },
  logo: { width: 80, height: 80 },
  appName: { fontSize: 28, fontWeight: '800', color: brandColors.blue, letterSpacing: 1 },
  subtitle: { fontSize: 16, fontWeight: '600', color: brandColors.green, marginTop: 4 },
  tagline: { fontSize: 13, color: '#757575', marginTop: 4 },
  formCard: {
    borderRadius: 20, padding: spacing.xl, backgroundColor: '#FFFFFF', gap: spacing.md,
  },
  formTitle: { fontSize: 22, fontWeight: '700', color: '#212121' },
  formSubtitle: { fontSize: 14, color: '#757575', marginBottom: spacing.sm },
  input: { backgroundColor: '#FFFFFF' },
  loginButton: { marginTop: spacing.sm, borderRadius: 12 },
  loginButtonContent: { height: 52 },
  loginButtonLabel: { fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  footer: { textAlign: 'center', color: '#9E9E9E', fontSize: 12, marginTop: spacing.xxl },
  snackbar: { backgroundColor: brandColors.red },
});
