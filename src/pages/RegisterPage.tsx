import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthPageShell } from "@/features/auth/components/AuthPageShell";
import {
  registerSchema,
  type RegisterFormData,
} from "@/features/auth/schemas/authSchemas";
import { signUp } from "@/features/auth/services/authService";

export function RegisterPage() {
  const navigate = useNavigate();

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
    setError,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: RegisterFormData) {
    try {
      await signUp(data);

      reset();

      // Com confirmação de e-mail desligada no desenvolvimento,
      // o Supabase já cria a sessão e podemos ir direto para o dashboard.
      navigate("/dashboard");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível criar sua conta. Tente novamente.";

      setError("root", {
        message,
      });
    }
  }

  return (
    <AuthPageShell>
      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
        {errors.root?.message && (
          <div className="rounded-md border border-red-300/40 bg-red-950/40 px-3 py-2 text-sm text-red-100">
            {errors.root.message}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="name" className="text-white/90">
            Nome
          </Label>

          <Input
            id="name"
            type="text"
            placeholder="Digitar..."
            className="border-[var(--auth-input-border)] bg-[var(--auth-input-background)] text-white placeholder:text-white/70 py-5"
            {...register("name")}
          />

          {errors.name?.message && (
            <p className="text-sm text-red-200">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-white/90">
            Email
          </Label>

          <Input
            id="email"
            type="email"
            placeholder="Digitar..."
            className="border-[var(--auth-input-border)] bg-[var(--auth-input-background)] text-white placeholder:text-white/70 py-5"
            {...register("email")}
          />

          {errors.email?.message && (
            <p className="text-sm text-red-200">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-white/90">
            Senha
          </Label>

          <Input
            id="password"
            type="password"
            placeholder="Digitar..."
            className="border-[var(--auth-input-border)] bg-[var(--auth-input-background)] text-white placeholder:text-white/70 py-5"
            {...register("password")}
          />

          {errors.password?.message && (
            <p className="text-sm text-red-200">{errors.password.message}</p>
          )}
        </div>

        <Button
          className="w-full bg-[var(--auth-button-background)] text-[var(--auth-button-text)] hover:bg-[var(--auth-button-background-hover)] py-5"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Criando conta..." : "Criar conta"}
        </Button>

        <div className="text-sm text-white/80">
          Já tem uma conta?{" "}
          <Link
            className="underline underline-offset-4 hover:text-white"
            to="/login"
          >
            Entrar
          </Link>
        </div>
      </form>
    </AuthPageShell>
  );
}
