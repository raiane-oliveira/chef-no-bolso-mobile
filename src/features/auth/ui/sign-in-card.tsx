import { apiRequest } from "@/shared/api/client";
import type { Role } from "@/shared/lib/shared-types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, TextInputInstance, View } from "react-native";
import { useAuthContext } from "../model/authentication-context";
import { AppText } from "@/shared/ui/app-text";

export function SignInCard() {
  const { handleLogin } = useAuthContext();
  const router = useRouter();
  const passwordRef = useRef<TextInputInstance>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (isPending) return;

    setError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError("Informe seu email e sua senha.");
      return;
    }

    setIsPending(true);

    try {
      const data = await apiRequest<{ token: string; user: { role: Role } }>("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      await handleLogin({
        accessToken: data.token,
        role: data.user.role,
      });

      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Card className="w-full max-w-sm rounded-md">
      <CardHeader>
        <CardTitle>Entre na sua conta</CardTitle>
        <CardDescription>
          Identifique-se para ter acesso aos seus pedidos
        </CardDescription>
      </CardHeader>

      <CardContent>
        <View className="gap-6">
          <View className="gap-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={email}
              onChangeText={setEmail}
              placeholder="johndoe@exemplo.com"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
          </View>

          <View className="gap-2">
            <View className="flex-row items-center">
              <Label>Senha</Label>
              <AppText className="ml-auto text-sm text-foreground underline">
                Esqueceu sua senha?
              </AppText>
            </View>
            <Input
              ref={passwordRef}
              type="password"
              value={password}
              onChangeText={setPassword}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
          </View>

          {error ? (
            <AppText className="text-sm text-destructive">{error}</AppText>
          ) : null}
        </View>
      </CardContent>

      <CardFooter className="flex-col gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isPending }}
          disabled={isPending}
          onPress={handleSubmit}
          style={{
            width: "100%",
            height: 52,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: isPending ? "#5b4032" : "#36190d",
            opacity: isPending ? 0.7 : 1,
          }}
        >
          <AppText className="text-sm font-medium uppercase text-primary-foreground">
            {isPending ? "Entrando..." : "Entrar"}
          </AppText>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          style={{ width: "100%", alignItems: "center", paddingVertical: 8 }}
          onPress={() => router.push("/auth/register")}
        >
          <AppText className="text-sm text-primary">
            Ainda não tem uma conta? Cadastre-se
          </AppText>
        </Pressable>
      </CardFooter>
    </Card>
  );
}
