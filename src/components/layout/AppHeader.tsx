import type { CSSProperties } from "react";
import { LogOut, Settings, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type DashboardMode = "master" | "participant";

type AppHeaderProps = {
  mode?: DashboardMode;
  onModeChange?: (mode: DashboardMode) => void;
  onSignOut: () => Promise<void>;
  showModeToggle?: boolean;
};

const modeTheme = {
  master: {
    accent: "#A1B466",
    accentSoft: "rgba(161, 180, 102, 0.22)",
  },
  participant: {
    accent: "#7CA2C0",
    accentSoft: "rgba(124, 162, 192, 0.22)",
  },
} as const;

function FilledBellIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M12 22a2.75 2.75 0 0 0 2.66-2.08H9.34A2.75 2.75 0 0 0 12 22Z" />
      <path d="M19.36 16.26 18 14.52V10a6 6 0 0 0-4.5-5.8V3.5a1.5 1.5 0 0 0-3 0v.7A6 6 0 0 0 6 10v4.52l-1.36 1.74A1.1 1.1 0 0 0 5.5 18h13a1.1 1.1 0 0 0 .86-1.74Z" />
    </svg>
  );
}

function FilledProfileIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3.2a3.55 3.55 0 1 1 0 7.1 3.55 3.55 0 0 1 0-7.1Zm0 15.05a8.18 8.18 0 0 1-6.4-3.08c.9-2.05 3.3-3.4 6.4-3.4s5.5 1.35 6.4 3.4a8.18 8.18 0 0 1-6.4 3.08Z"
      />
    </svg>
  );
}

export function AppHeader({
  mode = "participant",
  onModeChange,
  onSignOut,
  showModeToggle = false,
}: AppHeaderProps) {
  const isMaster = mode === "master";
  const theme = modeTheme[mode];

  function handleToggleMode() {
    if (!onModeChange) {
      return;
    }

    onModeChange(isMaster ? "participant" : "master");
  }

  return (
    <header
      className="h-[60px] border-b border-white/5 bg-[#121212]"
      style={
        {
          "--dashboard-accent": theme.accent,
          "--dashboard-accent-soft": theme.accentSoft,
        } as CSSProperties
      }
    >
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-4 px-6 lg:px-[83px]">
        <Link to="/dashboard" className="flex h-[54px] w-[163px] items-center">
          <img
            src="/images/master-loom-logotipo.png"
            alt="Master Loom"
            className="h-auto max-h-[54px] w-auto object-contain"
          />
        </Link>

        {showModeToggle ? (
          <div className="flex items-center gap-3 text-[#F0EDE8] sm:gap-4">
            <span
              className={cn(
                "text-sm transition sm:text-base",
                isMaster ? "font-medium text-[#F0EDE8]" : "text-[#F0EDE8]/75",
              )}
            >
              Mestrando
            </span>

            <button
              type="button"
              onClick={handleToggleMode}
              className="relative h-[20px] w-[42px] rounded-full transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0EDE8]/80"
              style={{
                backgroundColor: isMaster ? "#A1B466" : "#7CA2C0",
              }}
              aria-label="Alternar entre área de mestre e participante"
            >
              <span
                className={cn(
                  "absolute left-[3px] top-1/2 h-[16px] w-[16px] -translate-y-1/2 rounded-full bg-[#F0EDE8] transition-transform duration-300 ease-out",
                  isMaster ? "translate-x-0" : "translate-x-[20px]",
                )}
              />
            </button>

            <span
              className={cn(
                "text-sm transition sm:text-base",
                !isMaster ? "font-medium text-[#F0EDE8]" : "text-[#F0EDE8]/75",
              )}
            >
              Participando
            </span>
          </div>
        ) : (
          <div aria-hidden="true" />
        )}

        <div className="flex items-center gap-13">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="dashboard-header-icon-button h-11 w-11 rounded-full [&_svg]:!size-[26px]"
                aria-label="Notificações"
              >
                <FilledBellIcon />
              </Button>
            </PopoverTrigger>

            <PopoverContent align="end" className="w-72">
              <p className="text-sm font-medium">Notificações</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Você ainda não tem notificações.
              </p>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="dashboard-header-icon-button h-11 w-11 rounded-full [&_svg]:!size-[26px]"
                aria-label="Perfil"
              >
                <FilledProfileIcon />
              </Button>
            </PopoverTrigger>

            <PopoverContent align="end" className="w-56 p-2">
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start gap-2"
              >
                <UserRound className="h-4 w-4" />
                Perfil
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start gap-2"
              >
                <Settings className="h-4 w-4" />
                Configurações
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start gap-2 text-destructive hover:text-destructive"
                onClick={() => void onSignOut()}
              >
                <LogOut className="h-4 w-4" />
                Sair
              </Button>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
}
