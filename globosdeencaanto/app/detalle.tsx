import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

// Mapeo de imágenes para productos
const PRODUCT_IMAGES: { [key: string]: any } = {
  'cajas.png': require('../assets/images/cajas.png'),
  'globos.png': require('../assets/images/globos.png'),
};

export default function DetalleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { nombre, precio, imagen, detalle } = params;

  // Estados para la personalización y cantidad
  const [cantidad, setCantidad] = useState(1);
  const [frase, setFrase] = useState('');
  const [colores, setColores] = useState('');

  const incrementar = () => setCantidad(prev => prev + 1);
  const decrementar = () => { if (cantidad > 1) setCantidad(prev => prev - 1); };

  // Función para guardar el pedido en la "Base de Datos" (AsyncStorage)
  const guardarPedidoAdmin = async () => {
    try {
      const nuevoPedido = {
        id: Date.now().toString(),
        nombre,
        precio,
        cantidad,
        frase,
        colores,
        fecha: new Date().toLocaleString()
      };

      // Obtener pedidos existentes
      const almacenados = await AsyncStorage.getItem('pedidos_admin');
      const pedidos = almacenados ? JSON.parse(almacenados) : [];

      // Añadir el nuevo pedido
      pedidos.unshift(nuevoPedido);

      // Guardar lista actualizada
      await AsyncStorage.setItem('pedidos_admin', JSON.stringify(pedidos));

      Alert.alert("¡Enviado!", "Tu pedido personalizado ha sido registrado.");
      router.push('/inicio');
    } catch (error) {
      Alert.alert("Error", "No se pudo guardar el pedido personalizado.");
    }
  };

  return (
    <SafeAreaView style={styles.mainContainer}>
      {/* CABECERA */}
      <View style={styles.header}>
        <Image source={require('../assets/images/dencanto.png')} style={styles.logo} resizeMode="contain" />
        <TouchableOpacity onPress={() => router.back()}>
          <Image source={require('../assets/images/flecha.png')} style={styles.iconBack} />
        </TouchableOpacity>
      </View>

      <View style={styles.shadow} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* IMAGEN COMPLETA DEL PRODUCTO */}
        <View style={styles.cardContainer}>
          <Image 
            source={PRODUCT_IMAGES[imagen as string] || require('../assets/images/cajas.png')} 
            style={styles.imgProducto} 
            resizeMode="contain" 
          />
        </View>

        <Text style={styles.titulo}>{nombre}</Text>
        <Text style={styles.precio}>${precio} mxn</Text>
        <Text style={styles.descripcion}>{detalle}</Text>

        <View style={styles.divider} />

        {/* SELECTOR DE CANTIDAD */}
        <Text style={styles.labelCantidad}>Cantidad</Text>
        <View style={styles.quantityContainer}>
          <TouchableOpacity style={styles.qtyBtn} onPress={decrementar}>
            <Text style={styles.qtyBtnText}>—</Text>
          </TouchableOpacity>
          <Text style={styles.qtyText}>{cantidad}</Text>
          <TouchableOpacity style={styles.qtyBtn} onPress={incrementar}>
            <Text style={styles.qtyBtnText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* PANEL DE PERSONALIZACIÓN */}
        <View style={styles.personalizeBox}>
          <Text style={styles.personalizeTitle}>Personaliza tu producto</Text>
          
          <Text style={styles.inputLabel}>Ingresa la frase que deseas:</Text>
          <TextInput 
            style={[styles.input, styles.textArea]} 
            placeholder="Ej: Feliz cumpleaños!" 
            multiline 
            numberOfLines={3}
            value={frase}
            onChangeText={setFrase}
          />

          <Text style={styles.inputLabel}>Ingresa los colores que deseas:</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Ej: amarillo, rosa y blanco"
            value={colores}
            onChangeText={setColores}
          />
        </View>

        {/* ACCIONES */}
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={styles.btnAnadir} 
            onPress={guardarPedidoAdmin}
          >
            <Text style={styles.btnText}>Agregar al carrito</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.btnCheckout} 
            onPress={() => router.push({
              pathname: '/pago',
              params: { tituloDirecto: nombre, precioDirecto: precio }
            })}
          >
            <Text style={styles.btnText}>Checkout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, alignItems: 'center' },
  logo: { width: 120, height: 60 },
  iconBack: { width: 35, height: 35 },
  shadow: { height: 4, backgroundColor: '#000', opacity: 0.05 },
  scrollContent: { padding: 20 },
  cardContainer: { width: '100%', height: 300, backgroundColor: '#f9f9f9', borderRadius: 16, overflow: 'hidden' },
  imgProducto: { width: '100%', height: '100%' },
  titulo: { fontSize: 24, fontWeight: 'bold', marginTop: 15 },
  precio: { fontSize: 20, color: '#333', marginTop: 5 },
  descripcion: { marginTop: 10, fontSize: 14, color: '#666', lineHeight: 20 },
  divider: { height: 1, backgroundColor: '#EEE', marginVertical: 20 },
  labelCantidad: { fontSize: 14, color: '#888', marginBottom: 8 },
  quantityContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#CCC', 
    width: 120, 
    justifyContent: 'space-between',
    marginBottom: 25
  },
  qtyBtn: { padding: 10, width: 40, alignItems: 'center' },
  qtyBtnText: { fontSize: 18 },
  qtyText: { fontSize: 16, fontWeight: 'bold' },
  personalizeBox: { 
    backgroundColor: '#FBFBFB', 
    padding: 15, 
    borderRadius: 10, 
    borderWidth: 1, 
    borderColor: '#F0F0F0' 
  },
  personalizeTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  inputLabel: { fontSize: 14, color: '#555', marginBottom: 5 },
  input: { 
    backgroundColor: '#FFF', 
    borderWidth: 1, 
    borderColor: '#DDD', 
    borderRadius: 5, 
    padding: 10, 
    marginBottom: 15,
    textAlignVertical: 'top'
  },
  textArea: { height: 80 },
  buttonRow: { flexDirection: 'row', marginTop: 30, gap: 10, paddingBottom: 20 },
  btnAnadir: { flex: 1, height: 55, backgroundColor: '#FDC1C1', justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  btnCheckout: { flex: 1, height: 55, backgroundColor: '#E67474', justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  btnText: { fontWeight: 'bold', color: '#000' },
});