import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert, FlatList, SafeAreaView,
  StyleSheet, Text, TouchableOpacity, View
} from 'react-native';

export default function AdminPedidosScreen() {
  const [pedidos, setPedidos] = useState([]);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      cargarPedidos();
    }, [])
  );

  const cargarPedidos = async () => {
    try {
      const datos = await AsyncStorage.getItem('pedidos_finalizados');
      setPedidos(datos ? JSON.parse(datos) : []);
    } catch (e) {
      console.error(e);
    }
  };

  const cambiarEstado = async (transaccionId: string, nuevoEstado: string) => {
    const actualizados = pedidos.map(p =>
      p.transaccionId === transaccionId ? { ...p, estado: nuevoEstado } : p
    );
    setPedidos(actualizados);
    await AsyncStorage.setItem('pedidos_finalizados', JSON.stringify(actualizados));
  };

  const eliminarPedido = async (transaccionId: string) => {
    Alert.alert("Eliminar", "¿Eliminar este pedido del historial?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar", style: "destructive",
        onPress: async () => {
          const filtrados = pedidos.filter(p => p.transaccionId !== transaccionId);
          setPedidos(filtrados);
          await AsyncStorage.setItem('pedidos_finalizados', JSON.stringify(filtrados));
        }
      }
    ]);
  };

  const colorEstado = (estado: string) => {
    switch (estado ?? 'pendiente') {
      case 'pendiente':  return '#F5A623';
      case 'en proceso': return '#4A90E2';
      case 'completado': return '#27AE60';
      default:           return '#999';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Pedidos</Text>
      </View>

      <FlatList
        data={pedidos}
        keyExtractor={(item) => item.transaccionId}
        contentContainerStyle={{ padding: 10 }}
        ListEmptyComponent={
          <Text style={styles.empty}>No hay pedidos recibidos</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>

            <View style={styles.row}>
              <Text style={styles.orderId}>{item.transaccionId}</Text>
              <TouchableOpacity onPress={() => eliminarPedido(item.transaccionId)}>
                <Text style={styles.deleteText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.fecha}>{item.fechaPedido}</Text>

            {item.productos.map((p: any, i: number) => (
              <View key={i} style={styles.productoRow}>
                <Text style={styles.productoNombre}>• {p.nombre} x{p.cantidad}</Text>
                <Text style={styles.productoPrice}>
                  ${(parseFloat(p.precio) * p.cantidad).toFixed(2)}
                </Text>
              </View>
            ))}

            {item.productos.map((p: any, i: number) => (
              p.frase || p.colores ? (
                <View key={`extra-${i}`} style={styles.extras}>
                  {p.frase   && <Text style={styles.extraText}>💬 Frase: {p.frase}</Text>}
                  {p.colores && <Text style={styles.extraText}>🎨 Colores: {p.colores}</Text>}
                </View>
              ) : null
            ))}

            <Text style={styles.total}>Total: ${(item.totalVenta ?? 0).toFixed(2)}</Text>

            <View style={styles.estadoRow}>
              <Text style={[styles.estadoBadge, { backgroundColor: colorEstado(item.estado ?? 'pendiente') }]}>
                {(item.estado ?? 'pendiente').toUpperCase()}
              </Text>
              {['pendiente', 'en proceso', 'completado'].map(est => (
                (item.estado ?? 'pendiente') !== est && (
                  <TouchableOpacity
                    key={est}
                    style={styles.btnEstado}
                    onPress={() => cambiarEstado(item.transaccionId, est)}
                  >
                    <Text style={styles.btnEstadoText}>→ {est}</Text>
                  </TouchableOpacity>
                )
              ))}
            </View>

          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#F5F5F5' },
  header:         { padding: 20, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center' },
  backBtn:        { color: '#E67474', fontWeight: 'bold', marginRight: 20 },
  title:          { fontSize: 22, fontWeight: 'bold' },
  card:           { backgroundColor: '#FFF', padding: 15, marginBottom: 10, borderRadius: 12, elevation: 2 },
  row:            { flexDirection: 'row', justifyContent: 'space-between' },
  orderId:        { fontWeight: 'bold', color: '#E67474', fontSize: 15 },
  deleteText:     { color: 'red', fontSize: 12 },
  fecha:          { color: '#999', fontSize: 12, marginBottom: 8 },
  productoRow:    { flexDirection: 'row', justifyContent: 'space-between', marginLeft: 5 },
  productoNombre: { color: '#333' },
  productoPrice:  { color: '#333', fontWeight: 'bold' },
  extras:         { backgroundColor: '#FAFAFA', padding: 8, borderRadius: 8, marginTop: 5 },
  extraText:      { color: '#555', fontSize: 12 },
  total:          { fontWeight: 'bold', textAlign: 'right', marginTop: 8, fontSize: 16, color: '#E67474' },
  estadoRow:      { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  estadoBadge:    { color: '#FFF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, fontSize: 11, fontWeight: 'bold' },
  btnEstado:      { borderWidth: 1, borderColor: '#DDD', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  btnEstadoText:  { fontSize: 11, color: '#555' },
  empty:          { textAlign: 'center', marginTop: 50, color: '#999' }
});