import { useAuthContext } from "@/features/auth/model/authentication-context";
import { SignInCard } from "@/features/auth/ui/sign-in-card";
import { AppText } from "@/shared/ui/app-text";
import { Screen } from "@/shared/ui/screen";
import { useRouter } from "expo-router";
import { useEffect } from "react";

export default function LoginScreen() {
  const { session } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (session) router.replace("/");
  }, [session, router]);

  if (session) return null;

  return (
    <Screen safeTop={false} className="items-center h-full">
      <AppText weight="semibold" className="text-2xl text-foreground">
        Login
      </AppText>
      <SignInCard />
    </Screen>
  );
}
