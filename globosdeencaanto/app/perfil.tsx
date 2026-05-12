import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function PerfilScreen() {
  const router = useRouter();
  const [nombreUsuario, setNombreUsuario] = useState('Cargando...');

  useEffect(() => {
    const obtenerUsuario = async () => {
      try {
        const valorGuardado = await AsyncStorage.getItem('sesion_usuario');
        if (valorGuardado) {
          setNombreUsuario(valorGuardado);
        } else {
          setNombreUsuario('Usuario');
        }
      } catch (error) {
        setNombreUsuario('Error');
      }
    };
    obtenerUsuario();
  }, []);

  // VERIFICA ESTA FUNCIÓN
  const manejarCierreSesion = async () => {
  console.log("Botón presionado"); 
  try {
    await AsyncStorage.removeItem('sesion_usuario');
    router.replace('/');
  } catch (e) {
    console.error(e);
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Image source={require('../assets/images/flecha.png')} style={styles.iconBack} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Perfil</Text>
        <View style={{ width: 30 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.profileCard}>
          <Image 
            source={require('../assets/images/usuario.png')} 
            style={styles.avatar} 
          />
          <Text style={styles.userName}>{nombreUsuario}</Text>
        </View>

        {/* REVISA QUE EL ONPRESS ESTÉ AQUÍ */}
        <TouchableOpacity 
          style={styles.btnLogout} 
          onPress={manejarCierreSesion} // <--- Sin paréntesis aquí
        >
          <Text style={styles.btnLogoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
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
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0'
  },
  iconBack: { width: 30, height: 30 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  content: { flex: 1, padding: 20, alignItems: 'center' },
  profileCard: { alignItems: 'center', marginTop: 40 },
  avatar: { width: 120, height: 120, borderRadius: 60, marginBottom: 20 },
  userName: { fontSize: 26, fontWeight: 'bold', color: '#333' },
  btnLogout: { 
    marginTop: 'auto', 
    width: '100%', 
    padding: 18, 
    backgroundColor: '#FFF1F1',
    borderRadius: 12, 
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FFCDD2'
  },
  btnLogoutText: { color: '#E67474', fontWeight: 'bold', fontSize: 16 }
});