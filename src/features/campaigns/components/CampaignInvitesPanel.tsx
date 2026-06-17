import { useState } from "react";
import { Copy, Plus, PowerOff, Trash2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createCampaignInvite,
  deactivateCampaignInvite,
  deleteCampaignInvite,
  listCampaignInvites,
  type CampaignInvite,
} from "@/features/campaigns/services/campaignInvites";

type CampaignInvitesPanelProps = {
  campaignId: string;
  canManageInvites: boolean;
};

type MaxUsesOption = "1" | "5" | "10" | "unlimited";
type ExpirationOption = "none" | "24h" | "7d" | "30d";

function formatUses(invite: CampaignInvite) {
  if (invite.max_uses === null) {
    return `${invite.uses_count} / ilimitado`;
  }

  return `${invite.uses_count} / ${invite.max_uses}`;
}

function formatDate(value: string | null) {
  if (!value) {
    return "Sem expiração";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

function getMaxUsesValue(option: MaxUsesOption) {
  if (option === "unlimited") {
    return null;
  }

  return Number(option);
}

function getExpiresAtValue(option: ExpirationOption) {
  if (option === "none") {
    return null;
  }

  const expirationDate = new Date();

  if (option === "24h") {
    expirationDate.setHours(expirationDate.getHours() + 24);
  }

  if (option === "7d") {
    expirationDate.setDate(expirationDate.getDate() + 7);
  }

  if (option === "30d") {
    expirationDate.setDate(expirationDate.getDate() + 30);
  }

  return expirationDate.toISOString();
}

export function CampaignInvitesPanel({
  campaignId,
  canManageInvites,
}: CampaignInvitesPanelProps) {
  const queryClient = useQueryClient();
  const [copiedInviteId, setCopiedInviteId] = useState<string | null>(null);
  const [maxUsesOption, setMaxUsesOption] = useState<MaxUsesOption>("5");
  const [expirationOption, setExpirationOption] =
    useState<ExpirationOption>("none");

  const invitesQuery = useQuery({
    queryKey: ["campaign-invites", campaignId],
    queryFn: () => listCampaignInvites(campaignId),
    enabled: canManageInvites,
  });

  const createInviteMutation = useMutation({
    mutationFn: () =>
      createCampaignInvite({
        campaignId,
        maxUses: getMaxUsesValue(maxUsesOption),
        expiresAt: getExpiresAtValue(expirationOption),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["campaign-invites", campaignId],
      });
    },
  });

  const deactivateInviteMutation = useMutation({
    mutationFn: deactivateCampaignInvite,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["campaign-invites", campaignId],
      });
    },
  });

  const deleteInviteMutation = useMutation({
    mutationFn: deleteCampaignInvite,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["campaign-invites", campaignId],
      });
    },
  });

  async function handleCopyInvite(invite: CampaignInvite) {
    await navigator.clipboard.writeText(invite.code);
    setCopiedInviteId(invite.id);

    window.setTimeout(() => {
      setCopiedInviteId(null);
    }, 1800);
  }

  if (!canManageInvites) {
    return null;
  }

  const invites = invitesQuery.data ?? [];

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="font-vesper text-2xl font-semibold text-foreground">
            Convites de jogadores
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Gere códigos para convidar jogadores para esta campanha. Cada código
            pode ter limite de usos, expiração e pode ser desativado quando
            necessário.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-background/60 p-4">
          <div className="grid gap-3 sm:grid-cols-[160px_180px_auto] sm:items-end">
            <label className="space-y-1 text-sm font-medium text-foreground">
              <span>Limite de usos</span>
              <select
                value={maxUsesOption}
                onChange={(event) =>
                  setMaxUsesOption(event.target.value as MaxUsesOption)
                }
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
              >
                <option value="1">1 uso</option>
                <option value="5">5 usos</option>
                <option value="10">10 usos</option>
                <option value="unlimited">Ilimitado</option>
              </select>
            </label>

            <label className="space-y-1 text-sm font-medium text-foreground">
              <span>Expiração</span>
              <select
                value={expirationOption}
                onChange={(event) =>
                  setExpirationOption(event.target.value as ExpirationOption)
                }
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
              >
                <option value="none">Sem expiração</option>
                <option value="24h">24 horas</option>
                <option value="7d">7 dias</option>
                <option value="30d">30 dias</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => createInviteMutation.mutate()}
              disabled={createInviteMutation.isPending}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {createInviteMutation.isPending ? "Gerando..." : "Gerar convite"}
            </button>
          </div>
        </div>
      </div>

      {createInviteMutation.error && (
        <p className="mt-4 text-sm text-destructive">
          {createInviteMutation.error.message}
        </p>
      )}

      {invitesQuery.isLoading && (
        <p className="mt-6 text-sm text-muted-foreground">
          Carregando convites...
        </p>
      )}

      {!invitesQuery.isLoading && invites.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-border p-5 text-sm text-muted-foreground">
          Nenhum convite criado ainda.
        </div>
      )}

      {invites.length > 0 && (
        <div className="mt-6 space-y-3">
          {invites.map((invite) => (
            <div
              key={invite.id}
              className="flex flex-col gap-4 rounded-xl border border-border bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-lg border border-border bg-muted px-3 py-1 font-mono text-lg font-semibold tracking-[0.25em] text-foreground">
                    {invite.code}
                  </span>

                  <span
                    className={[
                      "rounded-full px-3 py-1 text-xs font-medium",
                      invite.is_active
                        ? "bg-emerald-500/15 text-emerald-600"
                        : "bg-muted text-muted-foreground",
                    ].join(" ")}
                  >
                    {invite.is_active ? "Ativo" : "Inativo"}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                  <span>Usos: {formatUses(invite)}</span>
                  <span>Expira: {formatDate(invite.expires_at)}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyInvite(invite)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-muted"
                >
                  <Copy className="h-4 w-4" />
                  {copiedInviteId === invite.id ? "Copiado" : "Copiar"}
                </button>

                {invite.is_active ? (
                  <button
                    type="button"
                    onClick={() => deactivateInviteMutation.mutate(invite.id)}
                    disabled={deactivateInviteMutation.isPending}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-destructive/40 px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <PowerOff className="h-4 w-4" />
                    Desativar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => deleteInviteMutation.mutate(invite.id)}
                    disabled={deleteInviteMutation.isPending}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-destructive/40 px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 className="h-4 w-4" />
                    Excluir
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
