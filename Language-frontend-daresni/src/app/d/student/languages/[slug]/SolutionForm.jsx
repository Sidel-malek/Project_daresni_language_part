"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiUpload } from "react-icons/fi";
import { uploadSolution } from "@/actions/client/language";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";

export default function SolutionForm({ idLang }) {
  const router = useRouter();
  const { toast } = useToast();
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setSending(true);
    const body = new FormData();
    body.append("solutionFile", file);
    let result;
    try {
      result = await uploadSolution(idLang, body);
    } catch {
      result = { success: false, message: "Fichier trop lourd ou serveur arrêté" };
    }
    setSending(false);

    if (!result.success)
      return toast({
        title: "Envoi impossible",
        description: result.message,
        variant: "destructive",
      });
    toast({ title: "Solution envoyée", description: "Elle sera corrigée par un administrateur." });
    router.push("/d/student/languages");
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="relative border border-black border-dashed rounded-lg py-16 px-4 focus-within:ring-2 focus-within:ring-primary">
        <Input
          type="file"
          aria-label="Votre solution"
          className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
          onChange={(event) => setFile(event.target.files[0] ?? null)}
        />
        <p className="flex items-center justify-center gap-2 text-center break-all">
          <FiUpload className="shrink-0" /> {file?.name ?? "Importez votre solution"}
        </p>
      </div>
      <div className="text-right">
        <Button className="px-12" disabled={!file || sending}>
          {sending ? "Envoi..." : "Envoyer"}
        </Button>
      </div>
    </form>
  );
}
