"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FaPlus } from "react-icons/fa";
import { FiUpload } from "react-icons/fi";
import { z } from "zod";
import { createLevel, updateLevel } from "@/actions/client/language";
import TextField from "@/components/TextField";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { LANGUAGES, LEVELS, SUBJECTS } from "@/lib/languages";
import { MarkdownEditor } from "./MarkdownEditor";

const required = (message) => z.string({ required_error: message }).trim().min(1, message);

const schema = z.object({
  language: required("Choisissez une langue"),
  linguistic: required("Choisissez un sujet"),
  name: required("Choisissez un niveau"),
  steps: z
    .array(
      z.object({
        title: required("Le titre est obligatoire"),
        content: required("Le contenu est obligatoire"),
      })
    )
    .min(1, "Ajoutez au moins une étape"),
});

const SELECTS = [
  { name: "language", label: "Langue", options: Object.entries(LANGUAGES) },
  { name: "linguistic", label: "Sujet", options: Object.entries(SUBJECTS) },
  { name: "name", label: "Niveau", options: LEVELS.map((level) => [level, level]) },
];

// Création sans `level`, modification avec le niveau existant
export default function LevelForm({ idLang, level }) {
  const router = useRouter();
  const { toast } = useToast();
  const [exam, setExam] = useState(null);
  const [examError, setExamError] = useState("");

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      language: level?.language ?? "",
      linguistic: level?.linguistic ?? "",
      name: level?.name ?? "",
      steps: level?.steps ?? [{ title: "", content: "" }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "steps" });
  const { isSubmitting, errors } = form.formState;

  const onSubmit = async (values) => {
    if (!exam && !level?.examFile) return setExamError("Ajoutez le fichier de l'examen");

    const body = new FormData();
    if (level) {
      // examnFile : nom du champ attendu par le service langue
      body.append("updatesJson", JSON.stringify({ ...values, examnFile: level.examFile }));
      if (exam) body.append("file", exam);
    } else {
      body.append("level", JSON.stringify(values));
      body.append("examFile", exam);
    }

    let result;
    try {
      result = level ? await updateLevel(body, idLang, level.name) : await createLevel(body);
    } catch {
      result = { success: false, message: "Envoi impossible : fichier trop lourd ou serveur arrêté" };
    }
    if (!result.success) {
      return toast({
        title: "Enregistrement impossible",
        description: result.message,
        variant: "destructive",
      });
    }
    toast({ title: level ? "Niveau modifié" : "Niveau ajouté" });
    router.push("/d/admin/languages");
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <h1 className="font-bold text-xl">{level ? "Modifier le niveau" : "Ajouter un niveau"}</h1>
        <div className="gap-6 grid md:grid-cols-3">
          {SELECTS.map(({ name, label, options }) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{label}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger ref={field.ref}>
                        <SelectValue placeholder="Choisir" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {options.map(([value, text]) => (
                        <SelectItem key={value} value={value}>
                          {text}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
        </div>

        <section className="space-y-3">
          <h2 className="font-bold">Contenu</h2>
          {fields.map((item, index) => (
            <div key={item.id} className="p-4 space-y-3 rounded-xl bg-slate-100">
              <TextField
                control={form.control}
                name={`steps.${index}.title`}
                label={`Titre de l'étape ${index + 1}`}
              />
              <FormField
                control={form.control}
                name={`steps.${index}.content`}
                render={({ field }) => (
                  <FormItem data-color-mode="light">
                    <MarkdownEditor
                      textareaProps={{ placeholder: "Contenu (Markdown)" }}
                      {...field}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="text-right">
                <Button type="button" variant="destructive" onClick={() => remove(index)}>
                  Supprimer
                </Button>
              </div>
            </div>
          ))}
          {(errors.steps?.root ?? errors.steps)?.message && (
            <p className="text-sm font-medium text-destructive">
              {(errors.steps.root ?? errors.steps).message}
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => append({ title: "", content: "" })}
          >
            <FaPlus /> Ajouter une étape
          </Button>
        </section>

        <section className="space-y-3">
          <h2 className="font-bold">Examen</h2>
          <div className="relative border border-black border-dashed rounded-lg py-8 px-4 focus-within:ring-2 focus-within:ring-primary">
            <Input
              type="file"
              aria-label="Fichier de l'examen"
              className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
              onChange={(event) => {
                setExam(event.target.files[0] ?? null);
                setExamError("");
              }}
            />
            <p className="flex items-center justify-center gap-2 text-center break-all">
              <FiUpload className="shrink-0" />
              {exam?.name ?? level?.examFile ?? "Importez l'examen"}
            </p>
          </div>
          {examError && <p className="text-sm font-medium text-destructive">{examError}</p>}
        </section>

        <Button className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Enregistrement..." : "Enregistrer"}
        </Button>
      </form>
    </Form>
  );
}
