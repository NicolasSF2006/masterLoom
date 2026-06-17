import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState, type CSSProperties, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/features/auth/contexts/AuthContext";
import { signOut } from "@/features/auth/services/authService";
import {
  createCampaign,
  getMyCampaigns,
} from "@/features/campaigns/services/campaignService";
import { joinCampaignByInviteCode } from "@/features/campaigns/services/campaignInvites";
import { DashboardCalendar } from "@/features/dashboard/components/DashboardCalendar";
import { AppHeader, type DashboardMode } from "@/components/layout/AppHeader";

export function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { session } = useAuth();

  const [dashboardMode, setDashboardMode] = useState<DashboardMode>("master");
  const [isCampaignDialogOpen, setIsCampaignDialogOpen] = useState(false);

  const [campaignName, setCampaignName] = useState("");
  const [campaignDescription, setCampaignDescription] = useState("");
  const [campaignCode, setCampaignCode] = useState("");

  const isMasterMode = dashboardMode === "master";

  const dashboardTheme = {
    "--dashboard-background-image": "url('/images/background_dashboard.png')",
    "--dashboard-campaign-title": "#F0EDE8",

    "--dashboard-card-background": isMasterMode
      ? "rgba(161, 180, 102, 0.8)"
      : "rgba(124, 162, 192, 0.8)",

    "--dashboard-card-text": "#F0EDE8",

    "--dashboard-open-button-background": isMasterMode
      ? "rgba(161, 180, 102, 0.8)"
      : "rgba(124, 162, 192, 0.8)",

    "--dashboard-open-button-background-hover": isMasterMode
      ? "rgba(123, 132, 49, 0.9)"
      : "rgba(62, 113, 153, 0.9)",

    "--dashboard-floating-button": isMasterMode ? "#A1B466" : "#7CA2C0",
    "--dashboard-floating-button-hover": isMasterMode ? "#7B8431" : "#3E7199",

    "--dashboard-calendar-accent": isMasterMode ? "#A1B466" : "#7CA2C0",
    "--dashboard-calendar-event": isMasterMode ? "#7B8431" : "#3E7199",

    "--dashboard-dialog-background": isMasterMode
      ? "#A1B466"
      : "rgba(62, 113, 153, 1)",
    "--dashboard-dialog-button": isMasterMode
      ? "rgba(123, 132, 49, 0.75)"
      : "rgba(124, 162, 192, 0.75)",
    "--dashboard-dialog-button-hover": isMasterMode
      ? "rgba(123, 132, 49, 0.95)"
      : "rgba(124, 162, 192, 0.95)",
  } as CSSProperties;

  const areaTitle = isMasterMode
    ? "Essa é sua área de mestre!"
    : "Essa é sua área de participante!";

  const {
    data: campaigns,
    isLoading: isLoadingCampaigns,
    error: campaignsError,
  } = useQuery({
    queryKey: ["campaigns", dashboardMode],
    queryFn: getMyCampaigns,
  });

  const joinCampaignMutation = useMutation({
    mutationFn: joinCampaignByInviteCode,
    onSuccess: (campaignId) => {
      setCampaignCode("");
      setIsCampaignDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      navigate(`/campaigns/${campaignId}`);
    },
  });

  const createCampaignMutation = useMutation({
    mutationFn: createCampaign,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["campaigns"],
      });

      setCampaignName("");
      setCampaignDescription("");
      setIsCampaignDialogOpen(false);
    },
  });

  async function handleSignOut() {
    await signOut();
    navigate("/login");
  }

  async function handleCreateCampaign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!session?.user.id || !campaignName.trim()) {
      return;
    }

    await createCampaignMutation.mutateAsync({
      name: campaignName.trim(),
      description: campaignDescription.trim() || undefined,
      ownerId: session.user.id,
    });
  }

  function handleJoinCampaign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedCode = campaignCode.trim().toUpperCase();

    if (!normalizedCode) {
      return;
    }

    joinCampaignMutation.mutate(normalizedCode);
  }

  function handleDialogOpenChange(open: boolean) {
    setIsCampaignDialogOpen(open);

    if (!open) {
      setCampaignName("");
      setCampaignDescription("");
      setCampaignCode("");
    }
  }

  return (
    <main
      className="relative min-h-screen overflow-hidden bg-[#121212] text-[#F0EDE8]"
      style={dashboardTheme}
    >
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "var(--dashboard-background-image)",
        }}
        aria-hidden="true"
      />

      <div
        className="absolute inset-0 bg-[#121212]/35 backdrop-blur-[2px]"
        aria-hidden="true"
      />

      <div className="relative z-10 min-h-screen">
        <AppHeader
          mode={dashboardMode}
          onModeChange={setDashboardMode}
          onSignOut={handleSignOut}
          showModeToggle
        />

        <section className="mx-auto w-full max-w-[1440px] px-6 py-8 lg:px-[83px]">
          <div className="mb-12 text-center">
            <p className="text-xl leading-none text-[#F0EDE8]">{areaTitle}</p>

            <h1
              className="mt-14 font-vesper text-[32px] font-medium leading-none"
              style={{
                color: "var(--dashboard-campaign-title)",
              }}
            >
              Campanhas
            </h1>
          </div>

          <div className="grid w-full gap-10 lg:grid-cols-[570px_546px] lg:gap-[158px]">
            <DashboardCalendar
              mode={dashboardMode}
              events={[
                { date: "2026-06-06", title: "TWO" },
                { date: "2026-06-06", title: "RoR" },
                { date: "2026-06-25", title: "RoR" },
                { date: "2026-06-30", title: "RoR" },
              ]}
            />

            <div className="w-full max-w-[546px] justify-self-center lg:justify-self-start">
              {isLoadingCampaigns && (
                <p className="text-sm text-white/80">Carregando campanhas...</p>
              )}

              {campaignsError && (
                <p className="text-sm text-red-200">
                  Não foi possível carregar suas campanhas.
                </p>
              )}

              {!isLoadingCampaigns && campaigns?.length === 0 && (
                <div
                  className="min-h-[128px] rounded-md p-5 shadow-lg"
                  style={{
                    backgroundColor: "var(--dashboard-card-background)",
                    color: "var(--dashboard-card-text)",
                  }}
                >
                  <h2 className="text-base font-medium">
                    Nenhuma campanha ainda
                  </h2>

                  <p className="mt-2 text-sm leading-tight">
                    Crie sua primeira campanha para começar a organizar seu
                    mundo.
                  </p>
                </div>
              )}

              <div className="grid max-h-[424px] grid-cols-1 gap-5 overflow-y-auto pr-1 md:grid-cols-2">
                {campaigns?.map((campaign) => (
                  <article
                    key={campaign.id}
                    className="h-32 w-full rounded-md p-5 shadow-lg md:w-[263px]"
                    style={{
                      backgroundColor: "var(--dashboard-card-background)",
                      color: "var(--dashboard-card-text)",
                    }}
                  >
                    <h2 className="line-clamp-1 text-base font-medium leading-tight wrap-break-word">
                      {campaign.name}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm leading-tight opacity-95">
                      {campaign.description || "Sem descrição."}
                    </p>

                    <Link
                      to={`/campaigns/${campaign.id}`}
                      className="dashboard-open-campaign-button mt-5 inline-flex h-[19px] w-14 items-center justify-center rounded-full text-xs font-normal text-[#F0EDE8]"
                      style={{
                        backgroundColor:
                          "var(--dashboard-open-button-background)",
                      }}
                    >
                      Abrir
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Dialog
          open={isCampaignDialogOpen}
          onOpenChange={handleDialogOpenChange}
        >
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label={
                isMasterMode ? "Criar campanha" : "Participar de campanha"
              }
              className="dashboard-add-campaign-button fixed bottom-10 right-10 z-20 flex h-[50px] w-[50px] items-center justify-center rounded-full text-white shadow-2xl"
              style={{
                backgroundColor: "var(--dashboard-floating-button)",
              }}
            >
              <Plus className="h-8 w-8" />
            </button>
          </DialogTrigger>

          <DialogContent
            className="w-[calc(100vw-32px)] !max-w-[416px] border-0 p-0 text-[#F0EDE8] shadow-2xl sm:rounded-[16px] [&>button]:right-4 [&>button]:top-4 [&>button]:text-[#F0EDE8] [&>button]:opacity-100 [&>button]:hover:opacity-80"
            style={
              {
                backgroundColor: isMasterMode ? "#A1B466" : "#3E7199",
                "--dashboard-dialog-button": isMasterMode
                  ? "rgba(123, 132, 49, 0.75)"
                  : "rgba(124, 162, 192, 0.75)",
                "--dashboard-dialog-button-hover": isMasterMode
                  ? "rgba(123, 132, 49, 0.95)"
                  : "rgba(124, 162, 192, 0.95)",
              } as CSSProperties
            }
          >
            {isMasterMode ? (
              <form
                noValidate
                onSubmit={handleCreateCampaign}
                className="min-h-[198px] px-[20px] pb-[16px] pt-[19px]"
              >
                <DialogHeader>
                  <DialogTitle className="font-vesper text-[20px] font-medium leading-none text-[#F0EDE8]">
                    Criar nova campanha
                  </DialogTitle>
                </DialogHeader>

                <div className="mt-[22px]">
                  <label
                    htmlFor="campaign-name"
                    className="text-[16px] font-bold leading-none text-[#F0EDE8]"
                  >
                    Nome da campanha
                  </label>

                  <p className="mt-[6px] text-[14px] leading-none text-[#F0EDE8]">
                    Escolha um nome para sua nova campanha.
                  </p>

                  <input
                    id="campaign-name"
                    value={campaignName}
                    onChange={(event) => setCampaignName(event.target.value)}
                    placeholder="Ex: As Crônicas de Eldoria"
                    className="mt-[14px] h-[28px] w-full max-w-[446px] rounded-[6px] border border-[#F0EDE8] bg-transparent px-3 text-sm text-[#F0EDE8] outline-none placeholder:text-[#F0EDE8]/60"
                  />
                </div>

                <div className="mt-[16px]">
                  <label
                    htmlFor="campaign-description"
                    className="text-[16px] font-bold leading-none text-[#F0EDE8]"
                  >
                    Descrição
                  </label>

                  <p className="mt-[6px] text-[14px] leading-none text-[#F0EDE8]">
                    Escreva uma breve descrição para sua campanha.
                  </p>

                  <input
                    id="campaign-description"
                    value={campaignDescription}
                    onChange={(event) =>
                      setCampaignDescription(event.target.value)
                    }
                    placeholder="Ex: Uma aventura sombria nas terras do norte"
                    className="mt-[14px] h-[28px] w-full max-w-[446px] rounded-[6px] border border-[#F0EDE8] bg-transparent px-3 text-sm text-[#F0EDE8] outline-none placeholder:text-[#F0EDE8]/60"
                  />
                </div>

                <div className="mt-[16px] flex justify-end">
                  <button
                    type="submit"
                    disabled={createCampaignMutation.isPending}
                    className="dashboard-dialog-submit-button flex h-[19px] min-w-[63px] items-center justify-center rounded-full px-4 text-sm leading-none text-[#F0EDE8]"
                    style={{
                      backgroundColor: "var(--dashboard-dialog-button)",
                    }}
                  >
                    {createCampaignMutation.isPending ? "Criando..." : "Criar"}
                  </button>
                </div>

                {createCampaignMutation.error && (
                  <p className="mt-2 text-xs text-red-100">
                    {createCampaignMutation.error.message}
                  </p>
                )}
              </form>
            ) : (
              <form
                noValidate
                onSubmit={handleJoinCampaign}
                className="min-h-[198px] px-[20px] pb-[16px] pt-[19px]"
              >
                <DialogHeader>
                  <DialogTitle className="font-vesper text-[20px] font-medium leading-none text-[#F0EDE8]">
                    Participar de nova campanha
                  </DialogTitle>
                </DialogHeader>

                <div className="mt-[22px]">
                  <label
                    htmlFor="campaign-code"
                    className="text-[16px] font-bold leading-none text-[#F0EDE8]"
                  >
                    Código da campanha
                  </label>

                  <p className="mt-[6px] text-[14px] leading-none text-[#F0EDE8]">
                    Peça para seu mestre o código da campanha e digite-o aqui.
                  </p>

                  <input
                    id="campaign-code"
                    value={campaignCode}
                    onChange={(event) => setCampaignCode(event.target.value)}
                    className="mt-[14px] h-[28px] w-full max-w-[223px] rounded-[6px] border border-[#F0EDE8] bg-transparent px-3 text-sm text-[#F0EDE8] outline-none placeholder:text-[#F0EDE8]/60"
                  />

                  <div className="mt-[21px] flex justify-end">
                    <button
                      type="submit"
                      disabled={joinCampaignMutation.isPending}
                      className="dashboard-dialog-submit-button flex h-[19px] min-w-[63px] items-center justify-center rounded-full px-4 text-sm leading-none text-[#F0EDE8]"
                      style={{
                        backgroundColor: "var(--dashboard-dialog-button)",
                      }}
                    >
                      {joinCampaignMutation.isPending
                        ? "Enviando..."
                        : "Enviar"}
                    </button>
                  </div>

                  {joinCampaignMutation.error && (
                    <p className="mt-2 text-xs text-red-100">
                      {joinCampaignMutation.error.message}
                    </p>
                  )}
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </main>
  );
}
