import { useAuthContext } from "@/features/auth/model/authentication-context";
import { SignUpCard } from "@/features/auth/ui/sign-up-card";
import { Screen } from "@/shared/ui/screen";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Text } from "react-native";

export default function RegisterScreen() {
  const { session } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (session) router.replace("/");
  }, [session, router]);

  if (session) return null;

  return (
    <Screen safeTop={false} className="items-center">
      <Text className="text-2xl font-semibold text-foreground">Cadastrar</Text>
      <SignUpCard />
    </Screen>
  );
}
