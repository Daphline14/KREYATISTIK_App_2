import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

export const api = axios.create({ baseURL: `${BASE}/api`, timeout: 20000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function setToken(token: string | null) {
  if (token) await AsyncStorage.setItem("token", token);
  else await AsyncStorage.removeItem("token");
}

export const COLORS = {
  primary: "#E67E22",
  primaryDark: "#D35400",
  secondary: "#6E4B3A",
  secondaryDark: "#5A3A2A",
  accent: "#000000",
  bg: "#FAFAF9",
  surface: "#FFFFFF",
  text: "#1C1917",
  textMuted: "#57534E",
  border: "#E7E5E4",
  error: "#EF4444",
  success: "#22C55E",
};

export const LOGO_URL =
  "https://customer-assets.emergentagent.com/job_e835053c-c17b-4f54-ba09-fe68dda6299b/artifacts/y1eea8pz_Logo%20orijinal%20KREYAT.png";
