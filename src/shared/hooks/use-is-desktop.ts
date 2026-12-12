import { useSyncExternalStore } from "react";
import { useWindowDimensions } from "react-native";

export const DESKTOP_BREAKPOINT = 1024;
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/**
 * Retorna `null` no servidor e no primeiro render do cliente,
 * para o HTML da hidratação ser idêntico nos dois lados.
 */
export function useIsDesktop(): boolean | null {
  const { width } = useWindowDimensions();
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);

  if (!mounted) return null;
  return width >= DESKTOP_BREAKPOINT;
}
