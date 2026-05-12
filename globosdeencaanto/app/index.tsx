import AsyncStorage from '@react-native-async-storage/async-storage'; // Importar AsyncStorage
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import database from '../constants/users.json';

export default function LoginScreen() {
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async () => { // Convertir a función asíncrona
    const foundUser = database.users.find(
      (u) => u.username === user && u.password === password
    );

    if (foundUser) {
      try {
        // --- AQUÍ GUARDAMOS EL USUARIO PARA QUE EL PERFIL LO LEA ---
        await AsyncStorage.setItem('sesion_usuario', user); 

        if (foundUser.role === 'admin') {
          Alert.alert("Acceso Admin", "Entrando como administrador...");
          router.replace('/admin_catalogo'); 
        } else {
          router.replace('/inicio'); 
        }
      } catch (error) {
        Alert.alert("Error", "No se pudo guardar la sesión");
      }
    } else {
      Alert.alert("Error", "Usuario o contraseña incorrectos");
    }
  };

  return (
    <SafeAreaView style={styles.mainContainer}>
      <Image 
        source={require('../assets/images/dencanto.png')} 
        style={styles.logoLogin}
        resizeMode="contain"
      />

      <Text style={styles.tvCuenta}>CUENTA</Text>

      <View style={styles.cardViewForm}>
        <View style={styles.linearLayout}>
          <TextInput
            style={styles.etUser}
            placeholder="Nombre de usuario"
            value={user}
            onChangeText={setUser}
            placeholderTextColor="#555555"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.etPassword}
            placeholder="Contraseña"
            secureTextEntry={true} 
            value={password}
            onChangeText={setPassword}
            placeholderTextColor="#555555"
          />
        </View>
      </View>

      <TouchableOpacity 
        style={styles.btnLoginAction} 
        onPress={handleLogin}
      >
        <Text style={styles.btnText}>Ingresar</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#E2D2D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLogin: {
    width: 200,
    height: 100,
    marginBottom: 20,
  },
  tvCuenta: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    letterSpacing: 1,
    marginBottom: 15,
  },
  cardViewForm: {
    width: '85%',
    backgroundColor: '#C0C0C0',
    padding: 20,
    borderRadius: 10,
  },
  linearLayout: {
    gap: 15,
  },
  etUser: {
    height: 50,
    backgroundColor: '#FDC1C1',
    paddingHorizontal: 15,
    color: '#000000',
    borderRadius: 5,
  },
  etPassword: {
    height: 50,
    backgroundColor: '#FDC1C1',
    paddingHorizontal: 15,
    color: '#000000',
    borderRadius: 5,
  },
  btnLoginAction: {
    width: '85%',
    height: 60,
    marginTop: 25,
    backgroundColor: '#FFFFFF', 
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    elevation: 3,
  },
  btnText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  }
});