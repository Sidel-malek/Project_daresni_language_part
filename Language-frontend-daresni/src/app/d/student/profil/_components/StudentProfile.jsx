"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateStudentProfile } from "@/actions/client/auth";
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
    // vide : le mot de passe ne change pas
    password: z.string().min(6, "6 caractères minimum").max(50).or(z.literal("")),
    password2: z.string(),
  })
  .superRefine(samePasswords);

export default function StudentProfile({ student }) {
  const router = useRouter();
  const { toast } = useToast();
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: student.name ?? "",
      familyname: student.familyname ?? "",
      email: student.email ?? "",
      // enregistré comme un nombre : le 0 initial est perdu
      phone: student.phone ? String(student.phone).padStart(10, "0") : "",
      level: student.level ?? "lycee",
      year: String(student.year ?? 1),
      major: student.major ?? "math",
      password: "",
      password2: "",
    },
  });
  const { control } = form;
  const level = form.watch("level");

  async function onSubmit({ password2, ...values }) {
    const result = await updateStudentProfile(values);
    if (!result.success)
      return toast({
        title: "Enregistrement impossible",
        description: result.message,
        variant: "destructive",
      });
    toast({ title: "Profil enregistré" });
    form.reset({ ...values, password: "", password2: "" });
    router.refresh();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-8 md:w-[600px]">
        <div className="flex justify-between items-center gap-6 border-b pb-4">
          <h1 className="font-bold text-xl">Modifier mes informations</h1>
          <Button disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Envoi..." : "Enregistrer"}
          </Button>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          <TextField control={control} name="name" label="Prénom" />
          <TextField control={control} name="familyname" label="Nom" />
          <TextField control={control} name="phone" label="Téléphone" type="tel" />
          <TextField control={control} name="email" label="Email" type="email" />
        </div>
        <h2 className="font-bold text-lg border-b pb-4">Mot de passe</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <TextField
            control={control}
            name="password"
            label="Nouveau mot de passe"
            type="password"
            placeholder="Laisser vide pour ne pas changer"
            autoComplete="new-password"
          />
          <TextField
            control={control}
            name="password2"
            label="Confirmation"
            type="password"
            autoComplete="new-password"
          />
        </div>
        <h2 className="font-bold text-lg">Niveau scolaire</h2>
        <RadioCards
          control={control}
          name="level"
          label="Niveau scolaire"
          options={LEVEL_OPTIONS}
          className="md:grid-cols-2"
          onChange={() => form.setValue("year", "1")}
        />
        <h2 className="font-bold text-lg">Année scolaire</h2>
        <RadioCards
          control={control}
          name="year"
          label="Année scolaire"
          options={yearOptions(level)}
          className="md:grid-cols-2"
        />
        {level === "lycee" && (
          <>
            <h2 className="font-bold text-lg">Spécialité</h2>
            <RadioCards
              control={control}
              name="major"
              label="Spécialité"
              options={MAJOR_OPTIONS}
              className="md:grid-cols-2"
            />
          </>
        )}
      </form>
    </Form>
  );
}
