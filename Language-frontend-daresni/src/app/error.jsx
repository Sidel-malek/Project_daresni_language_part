"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }) {
  return (
    <main className="container py-24 text-center space-y-6">
      <h1 className="text-2xl font-bold">Une erreur est survenue</h1>
      <Button onClick={reset}>Réessayer</Button>
    </main>
  );
}
