import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function CarritoScreen() {
  const [items, setItems] = useState([]);
  const router = useRouter();

  // Recarga el carrito cada vez que la pantalla gana el foco
  useFocusEffect(
    useCallback(() => {
      cargarCarrito();
    }, [])
  );

  const cargarCarrito = async () => {
    try {
      const datos = await AsyncStorage.getItem('pedidos_admin');
      if (datos) {
        setItems(JSON.parse(datos));
      }
    } catch (error) {
      console.error("Error al cargar:", error);
    }
  };

  const actualizarItem = async (id: string, campo: string, valor: any) => {
    const nuevosItems = items.map(item => {
      if (item.id === id) {
        return { ...item, [campo]: valor };
      }
      return item;
    });
    setItems(nuevosItems);
    await AsyncStorage.setItem('pedidos_admin', JSON.stringify(nuevosItems));
  };

  const eliminarItem = async (id: string) => {
    const filtrados = items.filter(item => item.id !== id);
    setItems(filtrados);
    await AsyncStorage.setItem('pedidos_admin', JSON.stringify(filtrados));
  };

  // --- NUEVA FUNCIÓN: FINALIZAR PEDIDO ---
  const finalizarPedido = async () => {
  try {
    const carritoActual = await AsyncStorage.getItem('pedidos_admin');
    const itemsParaFinalizar = carritoActual ? JSON.parse(carritoActual) : [];

    if (itemsParaFinalizar.length === 0) {
      Alert.alert("Carrito vacío", "No hay productos para finalizar.");
      return;
    }

    const historicoAdmin = await AsyncStorage.getItem('pedidos_finalizados');
    const listaFinal = historicoAdmin ? JSON.parse(historicoAdmin) : [];

    const transaccion = {
      transaccionId: `ORD-${Date.now()}`,
      fechaPedido: new Date().toLocaleString(),
      productos: itemsParaFinalizar,
      estado: 'pendiente',
      totalVenta: itemsParaFinalizar.reduce(
        (acc, item) => acc + (parseFloat(item.precio) * item.cantidad), 0
      )
    };

    listaFinal.unshift(transaccion); // más reciente primero
    await AsyncStorage.setItem('pedidos_finalizados', JSON.stringify(listaFinal));
    await AsyncStorage.removeItem('pedidos_admin');
    setItems([]);

    Alert.alert(
      "¡Pedido Realizado!",
      "Tu pedido fue enviado.",
      [{ text: "OK", onPress: () => router.push('/inicio') }]
    );
  } catch (error) {
    Alert.alert("Error", "Hubo un problema al procesar el pedido.");
  }
};

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.nombre}>{item.nombre}</Text>
        <TouchableOpacity onPress={() => eliminarItem(item.id)}>
          <Text style={styles.deleteText}>Eliminar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.qtyRow}>
        <Text style={styles.label}>Cantidad:</Text>
        <TouchableOpacity 
          onPress={() => actualizarItem(item.id, 'cantidad', Math.max(1, item.cantidad - 1))}
          style={styles.btnSmall}
        ><Text>—</Text></TouchableOpacity>
        <Text style={styles.qtyText}>{item.cantidad}</Text>
        <TouchableOpacity 
          onPress={() => actualizarItem(item.id, 'cantidad', item.cantidad + 1)}
          style={styles.btnSmall}
        ><Text>+</Text></TouchableOpacity>
      </View>

      <Text style={styles.label}>Frase:</Text>
      <TextInput
        style={styles.input}
        value={item.frase}
        onChangeText={(text) => actualizarItem(item.id, 'frase', text)}
      />

      <Text style={styles.label}>Colores:</Text>
      <TextInput
        style={styles.input}
        value={item.colores}
        onChangeText={(text) => actualizarItem(item.id, 'colores', text)}
      />
      
      <Text style={styles.subtotal}>Subtotal: ${parseFloat(item.precio) * item.cantidad}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Confirmar Pedido</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
        ListEmptyComponent={<Text style={styles.empty}>No hay productos seleccionados</Text>}
      />

      {items.length > 0 && (
        <View style={styles.footer}>
          <TouchableOpacity style={styles.btnFinalizar} onPress={finalizarPedido}>
            <Text style={styles.btnText}>Finalizar Pedido</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { padding: 20, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center' },
  backBtn: { color: '#E67474', fontWeight: 'bold', marginRight: 20 },
  title: { fontSize: 22, fontWeight: 'bold' },
  card: { backgroundColor: '#FFF', padding: 15, marginBottom: 10, borderRadius: 12, elevation: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  nombre: { fontSize: 18, fontWeight: 'bold' },
  deleteText: { color: 'red', fontSize: 12 },
  label: { fontSize: 12, color: '#666', marginTop: 5 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 5 },
  btnSmall: { backgroundColor: '#EEE', padding: 5, borderRadius: 5, width: 30, alignItems: 'center' },
  qtyText: { fontSize: 16, fontWeight: 'bold' },
  input: { borderBottomWidth: 1, borderBottomColor: '#DDD', paddingVertical: 2, marginBottom: 5 },
  subtotal: { textAlign: 'right', fontWeight: 'bold', color: '#E67474' },
  footer: { padding: 20, backgroundColor: '#FFF' },
  btnFinalizar: { backgroundColor: '#E67474', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 18 },
  empty: { textAlign: 'center', marginTop: 50, color: '#999' }
});