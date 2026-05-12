import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Linking,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import initialProducts from '../constants/products.json';

const { width } = Dimensions.get('window');
const columnWidth = (width - 40) / 3;

// Diccionario para imágenes estáticas del proyecto
const PRODUCT_IMAGES: { [key: string]: any } = {
  'cajas.png':  require('../assets/images/cajas.png'),
  'globos.png': require('../assets/images/globos.png'),
};

export default function InicioActivity() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);

  // Lógica para determinar el origen de la imagen (Local vs Admin)
  const getImageSource = (imagen: string) => {
    if (!imagen) return require('../assets/images/cajas.png');

    // Si es una cadena Base64 o una ruta de archivo (galería/admin)
    if (
      imagen.startsWith('data:') || 
      imagen.startsWith('file://') || 
      imagen.startsWith('content://')
    ) {
      return { uri: imagen };
    }

    // Si es una referencia de texto del JSON (ej: "cajas.png")
    return PRODUCT_IMAGES[imagen] || require('../assets/images/cajas.png');
  };

  // Recarga productos cada vez que el usuario vuelve a esta pantalla
  useFocusEffect(
    useCallback(() => {
      const cargarProductos = async () => {
        try {
          const guardados = await AsyncStorage.getItem('@catalogo_data');
          if (guardados) {
            setProducts(JSON.parse(guardados));
          } else {
            // Primera vez: inicializa desde el JSON
            setProducts(initialProducts);
            await AsyncStorage.setItem('@catalogo_data', JSON.stringify(initialProducts));
          }
        } catch (e) {
          setProducts(initialProducts);
        }
      };
      cargarProductos();
    }, [])
  );

  const abrirRedSocial = (url: string) => {
    Linking.openURL(url).catch((err) =>
      console.error("No se pudo cargar la página", err)
    );
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => {
        router.push({
          pathname: '/detalle',
          params: {
            nombre:  item.nombre,
            precio:  item.precio.toString(),
            imagen:  item.imagen  ?? '',
            detalle: item.detalle ?? ''
          }
        });
      }}
    >
      <Image
        source={getImageSource(item.imagen)} // Lógica corregida
        style={styles.productImage}
      />
      <Text style={styles.productName} numberOfLines={2}>{item.nombre}</Text>
      <Text style={styles.productPrice}>${item.precio}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.logoContainerCenter}>
          <Image
            source={require('../assets/images/dencanto.png')}
            style={styles.imgLogoHeader}
            resizeMode="contain"
          />
        </View>
        <View style={{ width: 60 }} />
        <TouchableOpacity style={styles.btnUser} onPress={() => router.push('/perfil')}>
          <Image source={require('../assets/images/usuario.png')} style={styles.icon60} />
        </TouchableOpacity>
      </View>

      <View style={styles.headerShadow} />

      {/* LISTA DE PRODUCTOS */}
      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        numColumns={3}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hay productos disponibles</Text>
          </View>
        }
      />

      {/* BARRA INFERIOR */}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    height: 80,
    backgroundColor: '#FFFFFF',
    position: 'relative',
  },
  logoContainerCenter: {
    position: 'absolute',
    left: 0, right: 0, top: 16, bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: -1,
  },
  imgLogoHeader:   { width: 120, height: 60 },
  btnUser:         { width: 60, height: 60, padding: 5 },
  icon60:          { width: '100%', height: '100%' },
  headerShadow:    { height: 4, backgroundColor: '#000', opacity: 0.1, elevation: 10 },
  listContent:     { paddingHorizontal: 8, paddingTop: 8 },
  productCard: {
    width: columnWidth,
    height: columnWidth * 1.3,
    margin: 4,
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  productImage: {
    width: '90%',
    height: '60%',
    borderRadius: 8,
    marginBottom: 5,
    resizeMode: 'contain',
  },
  productName: {
    fontWeight: 'bold',
    fontSize: 11,
    textAlign: 'center',
    height: 30,
  },
  productPrice: {
    color: '#4CAF50',
    fontWeight: 'bold',
    fontSize: 12,
  },
  emptyContainer: { flex: 1, alignItems: 'center', marginTop: 60 },
  emptyText:      { color: '#999', fontSize: 14 },
  bottomNav: {
    height: 55,
    backgroundColor: '#E67474',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  socialIcons: { flexDirection: 'row', gap: 10 },
  icon40:      { width: 40, height: 40 },
  icon30:      { width: 30, height: 30 },
});