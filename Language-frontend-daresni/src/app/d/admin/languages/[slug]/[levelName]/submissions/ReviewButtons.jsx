"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { passStudent, rejectSubmission } from "@/actions/client/language";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

export default function ReviewButtons({ idLang, idStudent }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  const review = (action, success) =>
    startTransition(async () => {
      const result = await action(idLang, idStudent);
      toast(
        result.success ? { title: success } : { title: result.message, variant: "destructive" }
      );
      router.refresh();
    });

  return (
    <div className="flex justify-end gap-2">
      <Button
        disabled={pending}
        className="bg-green-600 hover:bg-green-700"
        onClick={() => review(passStudent, "Niveau validé")}
      >
        Valider
      </Button>
      <Button
        disabled={pending}
        variant="destructive"
        onClick={() => review(rejectSubmission, "Copie refusée")}
      >
        Refuser
      </Button>
    </div>
  );
}
