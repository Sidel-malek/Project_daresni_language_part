"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { sigupStudent } from "@/actions/client/auth";
import RadioCards from "@/components/RadioCards";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import {
  LEVEL_OPTIONS,
  MAJOR_OPTIONS,
  samePasswords,
  studentFields,
  yearOptions,
} from "@/lib/student";

const formSchema = z
  .object({
    ...studentFields,
    password: z.string().min(6, "6 caractères minimum").max(50),
    password2: z.string(),
  })
  .superRefine(samePasswords);

const IDENTITY = ["name", "familyname", "phone", "email", "password", "password2"];

export default function Page() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      familyname: "",
      email: "",
      phone: "",
      password: "",
      password2: "",
      major: "math",
      level: "lycee",
      year: "1",
    },
  });
  const { control, formState } = form;
  const level = form.watch("level");
  // la spécialité ne concerne que le lycée
  const lastStep = level === "cem" ? 2 : 3;

  async function onSubmit({ password2, ...values }) {
    const result = await sigupStudent({ ...values, phone: Number(values.phone) });
    if (!result.success)
      return toast({
        title: "Inscription impossible",
        description: result.message,
        variant: "destructive",
      });
    toast({ title: "Compte créé", description: "Vous pouvez maintenant vous connecter." });
    router.push("/signin");
  }

  // Entrée ou bouton : avancer d'une étape, et envoyer seulement à la dernière
  async function next(event) {
    event.preventDefault();
    if (step === 0 && !(await form.trigger(IDENTITY))) return;
    if (step < lastStep) return setStep(step + 1);
    await form.handleSubmit(onSubmit)();
  }

  const titles = [
    ["Inscription", "Entrez vos informations pour créer votre compte."],
    ["Dites-nous en plus sur vous", "Quel est votre niveau scolaire ?"],
    ["Dites-nous en plus sur vous", "En quelle année êtes-vous ?"],
    ["Dites-nous en plus sur vous", "Quelle est votre spécialité ?"],
  ];

  return (
    <Form {...form}>
      <form onSubmit={next} noValidate className="space-y-8 mb-12">
        <div>
          <h1 className="text-4xl">{titles[step][0]}</h1>
          <p className="text-sm text-gray-500 mt-4">
            {titles[step][1]} (étape {step + 1} sur {lastStep + 1})
          </p>
        </div>

        {step === 0 && (
          <div className="grid md:grid-cols-2 gap-x-16 gap-y-7">
            <TextField control={control} name="name" label="Prénom" autoComplete="given-name" />
            <TextField control={control} name="familyname" label="Nom" autoComplete="family-name" />
            <TextField
              control={control}
              name="phone"
              label="Téléphone"
              type="tel"
              placeholder="0555123456"
              autoComplete="tel"
            />
            <TextField
              control={control}
              name="email"
              label="Email"
              type="email"
              placeholder="nom@exemple.com"
              autoComplete="email"
            />
            <TextField
              control={control}
              name="password"
              label="Mot de passe"
              type="password"
              autoComplete="new-password"
            />
            <TextField
              control={control}
              name="password2"
              label="Confirmer le mot de passe"
              type="password"
              autoComplete="new-password"
            />
          </div>
        )}
        {step === 1 && (
          <RadioCards
            control={control}
            name="level"
            label="Niveau scolaire"
            options={LEVEL_OPTIONS}
            onChange={() => form.setValue("year", "1")}
          />
        )}
        {step === 2 && (
          <RadioCards
            control={control}
            name="year"
            label="Année scolaire"
            options={yearOptions(level)}
          />
        )}
        {step === 3 && (
          <RadioCards control={control} name="major" label="Spécialité" options={MAJOR_OPTIONS} />
        )}

        <div className="grid md:grid-cols-2 gap-3">
          {step === 0 ? (
            <Button variant="outline" asChild>
              <Link href="/">Annuler</Link>
            </Button>
          ) : (
            <Button variant="outline" type="button" onClick={() => setStep(step - 1)}>
              Précédent
            </Button>
          )}
          <Button disabled={formState.isSubmitting}>
            {step < lastStep ? "Continuer" : formState.isSubmitting ? "Envoi..." : "S'inscrire"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
