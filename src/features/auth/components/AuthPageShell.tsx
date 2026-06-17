import type { ReactNode } from "react";

type AuthPageShellProps = {
  children: ReactNode;
};

export function AuthPageShell({ children }: AuthPageShellProps) {
  const authTheme = {
    "--auth-background-image": "url('/images/background-auth-page.png')",
    "--auth-logo-image": "url('/images/master-loom-logo.png')",
    "--auth-card-background": "rgba(24, 24, 24, 0.8)",
    "--auth-card-border": "rgba(232, 230, 218, 1)",
    "--auth-input-background": "rgba(24, 24, 24, 0.7)",
    "--auth-input-border": "rgba(232, 230, 218, 1)",
    "--auth-button-background": "rgba(124, 162, 192, 1)",
    "--auth-button-background-hover": "rgba(124, 162, 192, 0.90)",
    "--auth-button-text": "rgba(24, 24, 24, 0.8)",
  } as React.CSSProperties;

  return (
    <main
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10"
      style={authTheme}
    >
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "var(--auth-background-image)",
        }}
        aria-hidden="true"
      />

      <div className="absolute inset-0 bg-black/10" aria-hidden="true" />

      <section className="relative z-10 flex w-full flex-col items-center">
        <div
          className="mb-4 h-32 w-32 rounded-full border border-white/10 bg-cover bg-center shadow-2xl"
          style={{
            backgroundImage: "var(--auth-logo-image)",
          }}
          aria-hidden="true"
        />

        <div
          className="h-auto min-h-[333px] w-full max-w-[394px] rounded-md border px-6 py-8 shadow-2xl backdrop-blur-sm"
          style={{
            backgroundColor: "var(--auth-card-background)",
            borderColor: "var(--auth-card-border)",
          }}
        >
          {children}
        </div>
      </section>
    </main>
  );
}
