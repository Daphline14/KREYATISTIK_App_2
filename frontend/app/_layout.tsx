import { Stack } from "expo-router";
import { AuthProvider } from "../src/auth";
import { CartProvider } from "../src/cart";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="welcome" />
            <Stack.Screen name="login" />
            <Stack.Screen name="register-artisan" />
            <Stack.Screen name="register-buyer" />
            <Stack.Screen name="otp" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="product/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="artisan/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="checkout" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="order-success" />
            <Stack.Screen name="dashboard" />
            <Stack.Screen name="my-products" />
            <Stack.Screen name="atis" options={{ animation: "slide_from_bottom" }} />
            <Stack.Screen name="settings" />
          </Stack>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
