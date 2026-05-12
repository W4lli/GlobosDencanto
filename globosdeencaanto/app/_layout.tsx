import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="inicio" />
      <Stack.Screen name="detalle" />
      <Stack.Screen name="carrito" />
      <Stack.Screen name="pago" />
      <Stack.Screen name="admin_catalogo" />
    </Stack>
  );
}