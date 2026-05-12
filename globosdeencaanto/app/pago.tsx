import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function PagoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { tituloDirecto, precioDirecto, imagenDirecto } = params;

  const [productos, setProductos] = useState([]);
  const [tarjeta, setTarjeta] = useState('');
  const [expiracion, setExpiracion] = useState('');
  const [cvv, setCvv] = useState('');
  const [nombreTitular, setNombreTitular] = useState('');

  const abrirRedSocial = (url: string) => {
    Linking.openURL(url).catch((err) => 
      console.error("No se pudo cargar la página", err)
    );
  };

  const PRODUCT_IMAGES: { [key: string]: any } = {
    'cajas.png': require('../assets/images/cajas.png'),
    'globos.png': require('../assets/images/globos.png'),
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const carritoData = await AsyncStorage.getItem('pedidos_admin');
    let lista = carritoData ? JSON.parse(carritoData) : [];
    
    if (lista.length === 0 && tituloDirecto) {
      lista.push({
        id: `DIR-${Date.now()}`,
        nombre: tituloDirecto,
        precio: precioDirecto,
        imagen: imagenDirecto,
        cantidad: 1,
        frase: '',
        colores: ''
      });
    }
    setProductos(lista);
  };

  const actualizarProducto = (id: string, campo: string, valor: any) => {
    const nuevaLista = productos.map(item => {
      if (item.id === id) return { ...item, [campo]: valor };
      return item;
    });
    setProductos(nuevaLista);
  };

  const totalPagar = productos.reduce((acc, item) => acc + (parseFloat(item.precio) * item.cantidad), 0);

  const procesarPagoFinal = async () => {
    if (!tarjeta || !expiracion || !cvv || !nombreTitular) {
      Alert.alert("Atención", "Por favor llena los datos de tu tarjeta.");
      return;
    }

    try {
      const historicoAdmin = await AsyncStorage.getItem('pedidos_finalizados');
      const listaFinal = historicoAdmin ? JSON.parse(historicoAdmin) : [];

      const nuevaOrden = {
        transaccionId: `ORD-${Date.now()}`,
        fecha: new Date().toLocaleString(),
        cliente: nombreTitular,
        productos: productos,
        total: totalPagar
      };

      listaFinal.unshift(nuevaOrden);
      await AsyncStorage.setItem('pedidos_finalizados', JSON.stringify(listaFinal));
      await AsyncStorage.removeItem('pedidos_admin');

      Alert.alert("¡Éxito!", "Pedido completado con éxito.", [
        { text: "OK", onPress: () => router.replace('/inicio') }
      ]);
    } catch (e) {
      Alert.alert("Error", "No se pudo procesar el pago.");
    }
    
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Image source={require('../assets/images/flecha.png')} style={styles.iconBack} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 35 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* LISTA DE PRODUCTOS */}
        {productos.map((item) => (
          <View key={item.id} style={styles.resumenCard}>
            <View style={styles.itemFila}>
              <Image source={PRODUCT_IMAGES[item.imagen] || require('../assets/images/cajas.png')} style={styles.imgMiniatura} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.txtProducto}>{item.nombre}</Text>
                <Text style={styles.txtPrecio}>${item.precio}</Text>
              </View>
              <View style={styles.qtyRow}>
                <TouchableOpacity onPress={() => actualizarProducto(item.id, 'cantidad', Math.max(1, item.cantidad - 1))} style={styles.btnQty}><Text>-</Text></TouchableOpacity>
                <Text style={styles.qtyText}>{item.cantidad}</Text>
                <TouchableOpacity onPress={() => actualizarProducto(item.id, 'cantidad', item.cantidad + 1)} style={styles.btnQty}><Text>+</Text></TouchableOpacity>
              </View>
            </View>
            <TextInput style={styles.inputPequeno} placeholder="Frase..." value={item.frase} onChangeText={(txt) => actualizarProducto(item.id, 'frase', txt)} />
            <TextInput style={styles.inputPequeno} placeholder="Colores..." value={item.colores} onChangeText={(txt) => actualizarProducto(item.id, 'colores', txt)} />
          </View>
        ))}

        <Text style={styles.totalLabel}>Total: ${totalPagar} mxn</Text>

        {/* DATOS DE TARJETA */}
        <View style={styles.formCard}>
          <TextInput style={styles.input} placeholder="Titular" value={nombreTitular} onChangeText={setNombreTitular} />
          <TextInput style={styles.input} placeholder="Número de tarjeta" keyboardType="numeric" maxLength={16} value={tarjeta} onChangeText={setTarjeta} />
          <View style={styles.row}>
            <TextInput style={[styles.input, { flex: 1, marginRight: 5 }]} placeholder="MM/AA" value={expiracion} onChangeText={setExpiracion} />
            <TextInput style={[styles.input, { flex: 1, marginLeft: 5 }]} placeholder="CVV" secureTextEntry maxLength={3} value={cvv} onChangeText={setCvv} />
          </View>
        </View>

        <TouchableOpacity style={styles.btnPagar} onPress={procesarPagoFinal}>
          <Text style={styles.btnText}>Pagar Ahora</Text>
        </TouchableOpacity>
      </ScrollView>
      

      {/* BARRA DE NAVEGACIÓN INFERIOR */}
      <View style={styles.bottomNav}>
              <TouchableOpacity onPress={() => router.push('/carrito')}>
                <Image source={require('../assets/images/carrito.png')} style={styles.icon40} />
              </TouchableOpacity>
      
              <View style={{ flex: 1 }} />
      
              <View style={styles.socialIcons}>
                <TouchableOpacity onPress={() => abrirRedSocial('https://www.facebook.com/globosdencanto/?locale=es_LA')}>
                  <Image source={require('../assets/images/facebook.png')} style={styles.icon30} />
                </TouchableOpacity>
      
                <TouchableOpacity onPress={() => abrirRedSocial('https://www.instagram.com/globosdencanto/')}>
                  <Image source={require('../assets/images/ig.png')} style={styles.icon30} />
                </TouchableOpacity>
      
                <TouchableOpacity onPress={() => abrirRedSocial('https://www.tiktok.com/@globosdencanto')}>
                  <Image source={require('../assets/images/tiktok.png')} style={styles.icon30} />
                </TouchableOpacity>
              </View>
            </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  iconBack: { width: 30, height: 30 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  scroll: { padding: 20, paddingBottom: 100 },
  resumenCard: { backgroundColor: '#F9F9F9', padding: 12, borderRadius: 10, marginBottom: 15 },
  itemFila: { flexDirection: 'row', alignItems: 'center' },
  imgMiniatura: { width: 50, height: 50, borderRadius: 5 },
  txtProducto: { fontWeight: 'bold' },
  txtPrecio: { color: '#E67474' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnQty: { backgroundColor: '#DDD', width: 22, height: 22, borderRadius: 4, alignItems: 'center' },
  qtyText: { fontWeight: 'bold' },
  inputPequeno: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#DDD', padding: 5, borderRadius: 5, marginTop: 5, fontSize: 12 },
  totalLabel: { fontSize: 18, fontWeight: 'bold', textAlign: 'right', marginVertical: 10 },
  formCard: { backgroundColor: '#FDF2F2', padding: 15, borderRadius: 10 },
  input: { backgroundColor: '#FFF', padding: 10, borderRadius: 6, borderWidth: 1, borderColor: '#FDC1C1', marginBottom: 8 },
  row: { flexDirection: 'row' },
  btnPagar: { backgroundColor: '#E67474', padding: 15, borderRadius: 10, marginTop: 20, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold' },
  
  // ESTILOS NAVEGACIÓN
  bottomNav: {
    height: 55,
    backgroundColor: '#E67474',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  socialIcons: { flexDirection: 'row', gap: 10 },
  icon40: { width: 40, height: 40 },
  icon30: { width: 30, height: 30 },
});