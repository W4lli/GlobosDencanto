import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert, FlatList, Image, Modal, Platform, SafeAreaView, ScrollView,
  StyleSheet, Text, TextInput, TouchableOpacity, View
} from 'react-native';
import initialProducts from '../constants/products.json';

const PRODUCT_IMAGES: { [key: string]: any } = {
  'cajas.png':  require('../assets/images/cajas.png'),
  'globos.png': require('../assets/images/globos.png'),
};

export default function AdminCatalogo() {
  const router = useRouter();
  const [products, setProducts]           = useState<any[]>([]);
  const [modalVisible, setModalVisible]   = useState(false);
  const [editando, setEditando]           = useState<any>(null);
  const [formNombre, setFormNombre]       = useState('');
  const [formPrecio, setFormPrecio]       = useState('');
  const [formDetalle, setFormDetalle]     = useState('');
  const [formImagen, setFormImagen]       = useState('');
  const [imagenesLocales, setImagenesLocales] = useState<string[]>([]);

  useEffect(() => {
    loadProducts();
    cargarImagenesDeStorage();
  }, []);

  // ─── Productos ────────────────────────────────────────────
  const loadProducts = async () => {
    try {
      const saved = await AsyncStorage.getItem('@catalogo_data');
      if (saved) {
        setProducts(JSON.parse(saved));
      } else {
        setProducts(initialProducts);
        await AsyncStorage.setItem('@catalogo_data', JSON.stringify(initialProducts));
      }
    } catch (e) {
      Alert.alert("Error", "No se pudieron cargar los productos");
    }
  };

  const saveAndRefresh = async (lista: any[]) => {
    setProducts([...lista]);
    await AsyncStorage.setItem('@catalogo_data', JSON.stringify(lista));
  };

  // ─── Imágenes — guardadas en AsyncStorage como base64 ─────
  // En web y móvil funciona igual sin expo-file-system
  const cargarImagenesDeStorage = async () => {
    try {
      const saved = await AsyncStorage.getItem('@imagenes_catalogo');
      if (saved) setImagenesLocales(JSON.parse(saved));
    } catch (e) {
      setImagenesLocales([]);
    }
  };

  const agregarImagenDesdeGaleria = async () => {
    try {
      if (Platform.OS !== 'web') {
        const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permiso.granted) {
          Alert.alert("Permiso denegado", "Necesitas permitir el acceso a la galería.");
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
        base64: true, // guardamos como base64 para que funcione en web y móvil
      });

      if (result.canceled || !result.assets[0]) return;

      const asset = result.assets[0];
      // Usamos la URI directamente — funciona en móvil
      // En web usamos base64
      const uriParaGuardar = Platform.OS === 'web'
        ? `data:image/jpeg;base64,${asset.base64}`
        : asset.uri;

      const nuevasImagenes = [...imagenesLocales, uriParaGuardar];
      setImagenesLocales(nuevasImagenes);
      await AsyncStorage.setItem('@imagenes_catalogo', JSON.stringify(nuevasImagenes));
      setFormImagen(uriParaGuardar);

    } catch (e) {
      Alert.alert("Error", "No se pudo cargar la imagen");
      console.error(e);
    }
  };

  const borrarImagenLocal = (uri: string) => {
    Alert.alert("Eliminar imagen", "¿Eliminar esta imagen?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar", style: "destructive",
        onPress: async () => {
          const nuevas = imagenesLocales.filter(i => i !== uri);
          setImagenesLocales(nuevas);
          await AsyncStorage.setItem('@imagenes_catalogo', JSON.stringify(nuevas));
          if (formImagen === uri) setFormImagen('');
        }
      }
    ]);
  };

  // ─── Modal ────────────────────────────────────────────────
  const abrirModalNuevo = () => {
    setEditando(null);
    setFormNombre('');
    setFormPrecio('');
    setFormDetalle('');
    setFormImagen('');
    cargarImagenesDeStorage();
    setModalVisible(true);
  };

  const abrirModalEditar = (item: any) => {
    setEditando(item);
    setFormNombre(item.nombre);
    setFormPrecio(String(item.precio));
    setFormDetalle(item.detalle ?? '');
    setFormImagen(item.imagen ?? '');
    cargarImagenesDeStorage();
    setModalVisible(true);
  };

  const guardar = async () => {
    if (!formNombre.trim() || !formPrecio.trim()) {
      Alert.alert("Error", "Nombre y precio son obligatorios");
      return;
    }
    if (isNaN(parseFloat(formPrecio))) {
      Alert.alert("Error", "El precio debe ser un número válido");
      return;
    }

    let nuevaLista: any[];
    if (editando) {
      nuevaLista = products.map((p: any) =>
        p.id === editando.id
          ? { ...p, nombre: formNombre.trim(), precio: parseFloat(formPrecio), detalle: formDetalle.trim(), imagen: formImagen }
          : p
      );
    } else {
      const nuevo = {
        id:      Date.now().toString(),
        nombre:  formNombre.trim(),
        precio:  parseFloat(formPrecio),
        detalle: formDetalle.trim(),
        imagen:  formImagen
      };
      nuevaLista = [...products, nuevo];
    }

    await saveAndRefresh(nuevaLista);
    setModalVisible(false);
  };

  const eliminarProducto = useCallback((id: string) => {
  Alert.alert("Eliminar", "¿Eliminar este producto?", [
    { text: "Cancelar", style: "cancel" },
    {
      text: "Eliminar", 
      style: "destructive",
      onPress: async () => {
        // Log para depurar:
        console.log("Eliminando producto con ID:", id);
        
        const filtrados = products.filter((p: any) => p.id !== id);
        
        // Verifica si el filtro realmente quitó algo
        console.log("Productos restantes:", filtrados.length);
        
        await saveAndRefresh(filtrados);
      }
    }
  ]);
}, [products]);

  const resetearCatalogo = async () => {
  // Borra todo el array de productos inmediatamente
  await saveAndRefresh([]);
};

  const getImageSource = (imagen: string) => {
    if (!imagen) return require('../assets/images/cajas.png');
    if (imagen.startsWith('data:') || imagen.startsWith('file://') || imagen.startsWith('content://'))
      return { uri: imagen };
    return PRODUCT_IMAGES[imagen] || require('../assets/images/cajas.png');
  };

  // ─── Render ───────────────────────────────────────────────
  const renderItem = ({ item }: any) => (
    <View style={styles.itemRow}>
      <Image source={getImageSource(item.imagen)} style={styles.itemImage} />
      <View style={{ flex: 1 }}>
        <Text style={styles.itemName}>{item.nombre}</Text>
        <Text style={styles.itemPrice}>${item.precio}</Text>
        {item.detalle ? <Text style={styles.itemDetalle} numberOfLines={1}>{item.detalle}</Text> : null}
      </View>
      <TouchableOpacity style={styles.editBtn} onPress={() => abrirModalEditar(item)}>
        <Text style={styles.editBtnText}>Editar</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.deleteBtn} onPress={() => eliminarProducto(item.id)}>
        <Text style={styles.deleteBtnText}>Eliminar</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Catálogo</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={styles.pedidosBtn} onPress={() => router.push('/admin/admin_pedidos')}>
            <Text style={styles.pedidosBtnText}>Pedidos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetBtn} onPress={resetearCatalogo}>
            <Text style={styles.resetBtnText}>Resetear</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addBtn} onPress={abrirModalNuevo}>
            <Text style={styles.addBtnText}>+ Añadir</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* LISTA */}
      <FlatList
        data={products}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
        ListEmptyComponent={<Text style={styles.empty}>Sin productos</Text>}
      />

      {/* MODAL */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {editando ? 'Editar producto' : 'Nuevo producto'}
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>

              <Text style={styles.inputLabel}>Nombre <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={styles.input}
                value={formNombre}
                onChangeText={setFormNombre}
                placeholder="Ej: Globos de látex"
              />

              <Text style={styles.inputLabel}>Precio <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={styles.input}
                value={formPrecio}
                onChangeText={setFormPrecio}
                keyboardType="numeric"
                placeholder="Ej: 150.00"
              />

              <Text style={styles.inputLabel}>Descripción</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                value={formDetalle}
                onChangeText={setFormDetalle}
                placeholder="Describe el producto..."
                multiline
                numberOfLines={3}
              />

              {/* Sección imágenes */}
              <View style={styles.seccionImagenHeader}>
                <Text style={styles.inputLabel}>Imagen</Text>
                <TouchableOpacity style={styles.btnAgregarImagen} onPress={agregarImagenDesdeGaleria}>
                  <Text style={styles.btnAgregarImagenText}>+ Agregar de galería</Text>
                </TouchableOpacity>
              </View>

              {imagenesLocales.length === 0 ? (
                <View style={styles.sinImagenesBox}>
                  <Text style={styles.sinImagenesText}>No hay imágenes guardadas</Text>
                  <Text style={styles.sinImagenesHint}>Toca "Agregar de galería" para subir una</Text>
                </View>
              ) : (
                <>
                  <View style={styles.imageGrid}>
                    {imagenesLocales.map((uri, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[styles.imageOption, formImagen === uri && styles.imageOptionSelected]}
                        onPress={() => setFormImagen(uri)}
                        onLongPress={() => borrarImagenLocal(uri)}
                      >
                        <Image source={{ uri }} style={styles.imageOptionImg} />
                        {formImagen === uri && (
                          <View style={styles.checkBadge}>
                            <Text style={styles.checkText}>✓</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={styles.hintText}>Mantén presionada una imagen para eliminarla</Text>
                </>
              )}

              {formImagen ? (
                <View style={styles.previewContainer}>
                  <Text style={styles.inputLabel}>Vista previa</Text>
                  <Image source={getImageSource(formImagen)} style={styles.previewImage} resizeMode="contain" />
                  <TouchableOpacity onPress={() => setFormImagen('')}>
                    <Text style={styles.quitarImagen}>Quitar selección</Text>
                  </TouchableOpacity>
                </View>
              ) : null}

            </ScrollView>

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnCancelarText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnGuardar} onPress={guardar}>
                <Text style={styles.btnGuardarText}>Guardar</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:             { flex: 1, backgroundColor: '#F4F4F4' },
  header:                { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#FFF', borderBottomWidth: 0.5, borderBottomColor: '#EEE' },
  title:                 { fontSize: 22, fontWeight: 'bold' },
  pedidosBtn:            { backgroundColor: '#FFF3E0', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#FFB74D' },
  pedidosBtnText:        { color: '#E65100', fontWeight: 'bold' },
  resetBtn:              { backgroundColor: '#F0F0F0', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  resetBtnText:          { color: '#666', fontWeight: 'bold' },
  addBtn:                { backgroundColor: '#E67474', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addBtnText:            { color: '#FFF', fontWeight: 'bold' },
  itemRow:               { backgroundColor: '#FFF', padding: 12, borderRadius: 10, flexDirection: 'row', alignItems: 'center', marginBottom: 10, elevation: 2, gap: 10 },
  itemImage:             { width: 52, height: 52, borderRadius: 8, resizeMode: 'contain', backgroundColor: '#F9F9F9' },
  itemName:              { fontSize: 15, fontWeight: '600' },
  itemPrice:             { color: 'green', marginTop: 2, fontSize: 13 },
  itemDetalle:           { color: '#999', fontSize: 11, marginTop: 2 },
  editBtn:               { backgroundColor: '#EEF4FF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  editBtnText:           { color: '#4A90E2', fontWeight: 'bold', fontSize: 12 },
  deleteBtn:             { backgroundColor: '#FFEDED', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  deleteBtnText:         { color: 'red', fontWeight: 'bold', fontSize: 12 },
  empty:                 { textAlign: 'center', marginTop: 50, color: '#999' },
  modalOverlay:          { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalBox:              { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '92%' },
  modalTitle:            { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  inputLabel:            { fontSize: 12, color: '#666', marginBottom: 4, marginTop: 6 },
  required:              { color: '#E67474' },
  input:                 { borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 10, marginBottom: 10, fontSize: 15 },
  inputMultiline:        { height: 80, textAlignVertical: 'top' },
  seccionImagenHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 10 },
  btnAgregarImagen:      { backgroundColor: '#FFF1F1', borderWidth: 1, borderColor: '#E67474', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  btnAgregarImagenText:  { color: '#E67474', fontWeight: 'bold', fontSize: 12 },
  sinImagenesBox:        { alignItems: 'center', paddingVertical: 20, backgroundColor: '#FAFAFA', borderRadius: 10, marginBottom: 10 },
  sinImagenesText:       { color: '#BBB', fontSize: 14, fontWeight: '600' },
  sinImagenesHint:       { color: '#CCC', fontSize: 12, marginTop: 4 },
  imageGrid:             { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 6 },
  imageOption:           { width: 76, height: 76, borderRadius: 10, borderWidth: 1.5, borderColor: '#DDD', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAFAFA' },
  imageOptionSelected:   { borderColor: '#E67474', backgroundColor: '#FFF1F1' },
  imageOptionImg:        { width: 64, height: 64, borderRadius: 8, resizeMode: 'cover' },
  checkBadge:            { position: 'absolute', top: 4, right: 4, backgroundColor: '#E67474', borderRadius: 10, width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  checkText:             { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
  hintText:              { color: '#CCC', fontSize: 11, textAlign: 'center', marginBottom: 10 },
  previewContainer:      { alignItems: 'center', marginVertical: 10, padding: 12, backgroundColor: '#FAFAFA', borderRadius: 12 },
  previewImage:          { width: 110, height: 110, borderRadius: 10 },
  quitarImagen:          { color: '#E67474', fontSize: 12, marginTop: 8 },
  modalBtns:             { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 12 },
  btnCancelar:           { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#DDD' },
  btnCancelarText:       { color: '#666' },
  btnGuardar:            { backgroundColor: '#E67474', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  btnGuardarText:        { color: '#FFF', fontWeight: 'bold' },
});