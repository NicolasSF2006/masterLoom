import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthPageShell } from "@/features/auth/components/AuthPageShell";
import {
  loginSchema,
  type LoginFormData,
} from "@/features/auth/schemas/authSchemas";
import { signIn } from "@/features/auth/services/authService";

export function LoginPage() {
  const navigate = useNavigate();

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginFormData) {
    try {
      await signIn(data);
      navigate("/dashboard");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível entrar. Tente novamente.";

      setError("root", {
        message,
      });
    }
  }

  return (
    <AuthPageShell>
      <form className="space-y-8" onSubmit={handleSubmit(onSubmit)}>
        {errors.root?.message && (
          <div className="rounded-md border border-red-300/40 bg-red-950/40 px-3 py-2 text-sm text-red-100">
            {errors.root.message}
          </div>
        )}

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
          {isSubmitting ? "Entrando..." : "Entrar"}
        </Button>

        <div className="flex flex-row justify-between gap-2 text-sm text-white/80">
          <button
            type="button"
            className="w-fit text-left underline underline-offset-4 hover:text-white"
          >
            Esqueceu a senha?
          </button>

          <Link
            className="w-fit underline underline-offset-4 hover:text-white"
            to="/register"
          >
            Criar conta
          </Link>
        </div>
      </form>
    </AuthPageShell>
  );
}
