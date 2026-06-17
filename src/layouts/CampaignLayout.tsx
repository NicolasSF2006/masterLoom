import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  LayoutDashboard,
  MapPinned,
  Package,
  ScrollText,
  Skull,
  Store,
  Tags,
  Users,
} from "lucide-react";
import { Link, NavLink, Outlet, useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { getCampaignById } from "@/features/campaigns/services/campaignService";
import { CampaignSearch } from "@/features/search/components/CampaignSearch";

const campaignNavigationItems = [
  {
    label: "Visão geral",
    path: "",
    icon: LayoutDashboard,
  },
  {
    label: "NPCs",
    path: "npcs",
    icon: BookOpen,
  },
  {
    label: "Personagens",
    path: "characters",
    icon: Users,
  },
  {
    label: "Itens",
    path: "items",
    icon: Package,
  },
  {
    label: "Lojas",
    path: "shops",
    icon: Store,
  },
  {
    label: "Locais",
    path: "locations",
    icon: MapPinned,
  },
  {
    label: "Inimigos",
    path: "enemies",
    icon: Skull,
  },
  {
    label: "Tags",
    path: "tags",
    icon: Tags,
  },
  {
    label: "Templates",
    path: "templates",
    icon: ScrollText,
  },
  {
    label: "Notas",
    path: "notes",
    icon: FileText,
  },
];

export function CampaignLayout() {
  const { campaignId } = useParams<{ campaignId: string }>();

  const {
    data: campaign,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["campaign", campaignId],
    queryFn: () => getCampaignById(campaignId!),
    enabled: Boolean(campaignId),
  });

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Carregando campanha...</p>
      </main>
    );
  }

  if (error || !campaign) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
        <div>
          <h1 className="text-2xl font-bold">Campanha não encontrada</h1>
          <p className="mt-2 text-muted-foreground">
            Ela pode não existir ou você pode não ter permissão para acessá-la.
          </p>
        </div>

        <Button asChild variant="outline">
          <Link to="/dashboard">Voltar para o dashboard</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <Button asChild className="mb-3" size="sm" variant="ghost">
                <Link to="/dashboard">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar
                </Link>
              </Button>

              <h1 className="text-2xl font-bold">{campaign.name}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {campaign.description || "Campanha sem descrição."}
              </p>
            </div>

            <CampaignSearch campaignId={campaign.id} />
          </div>

          <nav className="flex flex-wrap gap-2">
            {campaignNavigationItems.map((item) => {
              const Icon = item.icon;
              const to = item.path
                ? `/campaigns/${campaign.id}/${item.path}`
                : `/campaigns/${campaign.id}`;

              return (
                <NavLink
                  key={item.path || "overview"}
                  to={to}
                  end={!item.path}
                  className={({ isActive }) =>
                    [
                      "inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium transition-colors",
                      "hover:bg-accent hover:text-accent-foreground",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground",
                    ].join(" ")
                  }
                >
                  <Icon className="mr-2 h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </section>
    </main>
  );
}
