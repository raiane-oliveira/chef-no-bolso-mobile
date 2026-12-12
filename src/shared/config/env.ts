import Constants from "expo-constants";
import { Platform } from "react-native";
import { z } from "zod";

const schema = z.object({
  EXPO_PUBLIC_APP_TITLE: z.string().min(1).optional(),
  EXPO_PUBLIC_API_URL: z.url().optional(),
});
const parsed = schema.safeParse({
  EXPO_PUBLIC_APP_TITLE: process.env.EXPO_PUBLIC_APP_TITLE || undefined,
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL || undefined,
});
if (!parsed.success) throw new Error("Variáveis de ambiente inválidas: " + z.prettifyError(parsed.error));
export const env = parsed.data;

function localApiUrl() {
  if (Platform.OS === "web") {
    const hostname = typeof window !== "undefined" ? window.location.hostname : "localhost";
    return "http://" + hostname + ":3333";
  }
  // Expo Go em LAN: backend no mesmo computador que o Metro.
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    try {
      const hostname = new URL("http://" + hostUri).hostname;
      if (!hostname.endsWith(".exp.direct")) return "http://" + hostname + ":3333";
    } catch { /* usa o endereço padrão abaixo */ }
  }
  return Platform.OS === "android" ? "http://10.0.2.2:3333" : "http://localhost:3333";
}
export const API_URL = (env.EXPO_PUBLIC_API_URL ?? localApiUrl()).replace(/\/+$/, "");
