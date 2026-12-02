import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '../stores/authStore';

export function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const logout = useAuthStore((s) => s.logout);
  const refreshTokens = useAuthStore((s) => s.refreshTokens);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleRefresh = async () => {
    const next = await refreshTokens();
    setStatusMsg(next ? 'Token actualizado.' : 'No se pudo renovar el token.');
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Perfil y sesion</Text>
        <Text style={styles.row}>Usuario: {user?.username ?? 'Sesion activa'}</Text>
        <Text style={styles.row}>Correo: {user?.email ?? 'No disponible'}</Text>
        <Text style={styles.row}>
          Token: {accessToken ? `${accessToken.slice(0, 18)}...` : 'Sin token'}
        </Text>
        {statusMsg && <Text style={styles.info}>{statusMsg}</Text>}
        <Pressable style={styles.btn} onPress={() => { void handleRefresh(); }}>
          <Text style={styles.btnText}>Renovar token</Text>
        </Pressable>
        <Pressable style={styles.logout} onPress={() => { void logout(); }}>
          <Text style={styles.btnText}>Cerrar sesion</Text>
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5', justifyContent: 'center' },
  card: { backgroundColor: '#ffffff', borderRadius: 12, padding: 20, gap: 10 },
  title: { fontSize: 20, fontWeight: '700', color: '#111827' },
  row: { fontSize: 14, color: '#374151' },
  info: { fontSize: 13, color: '#1d4ed8', fontWeight: '500' },
  btn: { marginTop: 8, backgroundColor: '#2563eb', borderRadius: 8, paddingVertical: 11, alignItems: 'center' },
  logout: { backgroundColor: '#dc2626', borderRadius: 8, paddingVertical: 11, alignItems: 'center' },
  btnText: { color: '#ffffff', fontWeight: '600', fontSize: 14 },
});
