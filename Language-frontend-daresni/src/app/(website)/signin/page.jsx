"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { GetUserType } from "@/actions/client/auth";
import { authenticate } from "@/actions/server/auth";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";

const formSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "6 caractères minimum"),
});

const HOMES = { student: "/d/student", admin: "/d/admin" };

// Page demandée avant la connexion : seulement sur ce site et dans l'espace du rôle
function destination(role, callbackUrl) {
  const home = HOMES[role];
  if (!callbackUrl) return home;
  try {
    const { origin, pathname, search } = new URL(callbackUrl, window.location.origin);
    const allowed =
      pathname.startsWith(home) || (role === "student" && pathname.startsWith("/languages/"));
    return origin === window.location.origin && allowed ? pathname + search : home;
  } catch {
    return home;
  }
}

// useSearchParams() impose une limite Suspense pour le rendu statique
export default function Page() {
  return (
    <Suspense>
      <SigninForm />
    </Suspense>
  );
}

function SigninForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast, dismiss } = useToast();
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });
  const { isSubmitting } = form.formState;

  const fail = (description) =>
    toast({ title: "Connexion impossible", description, variant: "destructive" });

  async function onSubmit(values) {
    dismiss();
    try {
      const result = await authenticate(values);
      if (!result?.success) return fail("Email ou mot de passe incorrect.");

      const role = await GetUserType();
      if (!HOMES[role]) return fail("Aucun espace n'est disponible pour ce compte.");
      router.push(destination(role, params.get("callbackUrl")));
      router.refresh();
    } catch {
      fail("Le serveur ne répond pas, veuillez réessayer.");
    }
  }

  return (
    <Form {...form}>
      <form className="space-y-8" noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <TextField
          control={form.control}
          name="email"
          label="Email"
          type="email"
          placeholder="nom@exemple.com"
          autoComplete="email"
        />
        <TextField
          control={form.control}
          name="password"
          label="Mot de passe"
          type="password"
          autoComplete="current-password"
        />
        <Button className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Connexion..." : "Se connecter"}
        </Button>
      </form>
    </Form>
  );
}
