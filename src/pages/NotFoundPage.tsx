import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <div>
        <h1 className="text-4xl font-bold">404</h1>
        <p className="mt-2 text-muted-foreground">
          A página que você tentou acessar não existe.
        </p>
      </div>

      <Button asChild>
        <Link to="/dashboard">Voltar para o dashboard</Link>
      </Button>
    </main>
  );
}
