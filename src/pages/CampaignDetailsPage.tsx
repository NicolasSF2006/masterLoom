import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  MapPinned,
  Package,
  ScrollText,
  Skull,
  Store,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CampaignInvitesPanel } from "@/features/campaigns/components/CampaignInvitesPanel";
import { getMyCampaignMembership } from "@/features/campaigns/services/campaignMembers";
import { getCampaignCharacters } from "@/features/characters/services/characterService";
import { getCampaignEnemies } from "@/features/enemies/services/enemyService";
import { getCampaignItems } from "@/features/items/services/itemService";
import { getCampaignLocations } from "@/features/locations/services/locationService";
import { getCampaignNpcs } from "@/features/npcs/services/npcService";
import { getCampaignNotes } from "@/features/notes/services/noteService";
import { getCampaignShops } from "@/features/shops/services/shopService";
import { getCampaignTemplates } from "@/features/templates/services/templateService";

export function CampaignDetailsPage() {
  const { campaignId } = useParams<{ campaignId: string }>();

  const { data: npcs } = useQuery({
    queryKey: ["campaign-npcs", campaignId],
    queryFn: () => getCampaignNpcs(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: characters } = useQuery({
    queryKey: ["campaign-characters", campaignId],
    queryFn: () => getCampaignCharacters(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: items } = useQuery({
    queryKey: ["campaign-items", campaignId],
    queryFn: () => getCampaignItems(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: shops } = useQuery({
    queryKey: ["campaign-shops", campaignId],
    queryFn: () => getCampaignShops(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: locations } = useQuery({
    queryKey: ["campaign-locations", campaignId],
    queryFn: () => getCampaignLocations(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: enemies } = useQuery({
    queryKey: ["campaign-enemies", campaignId],
    queryFn: () => getCampaignEnemies(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: templates } = useQuery({
    queryKey: ["campaign-templates", campaignId],
    queryFn: () => getCampaignTemplates(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: notes } = useQuery({
    queryKey: ["campaign-notes", campaignId],
    queryFn: () => getCampaignNotes(campaignId!),
    enabled: Boolean(campaignId),
  });

  const { data: membership } = useQuery({
    queryKey: ["campaign-membership", campaignId],
    queryFn: () => getMyCampaignMembership(campaignId!),
    enabled: Boolean(campaignId),
  });

  const canManageInvites = membership?.role === "master";

  const summaryItems = [
    {
      label: "NPCs",
      value: npcs?.length || 0,
      icon: UsersRound,
      to: "npcs",
    },
    {
      label: "Personagens",
      value: characters?.length || 0,
      icon: UserRound,
      to: "characters",
    },
    {
      label: "Itens",
      value: items?.length || 0,
      icon: Package,
      to: "items",
    },
    {
      label: "Lojas",
      value: shops?.length || 0,
      icon: Store,
      to: "shops",
    },
    {
      label: "Locais",
      value: locations?.length || 0,
      icon: MapPinned,
      to: "locations",
    },
    {
      label: "Inimigos",
      value: enemies?.length || 0,
      icon: Skull,
      to: "enemies",
    },
    {
      label: "Templates",
      value: templates?.length || 0,
      icon: ScrollText,
      to: "templates",
    },
    {
      label: "Notas",
      value: notes?.length || 0,
      icon: FileText,
      to: "notes",
    },
  ];

  const latestNotes = notes?.slice(0, 3) || [];
  const latestNpcs = npcs?.slice(0, 3) || [];
  const latestCharacters = characters?.slice(0, 3) || [];
  const latestItems = items?.slice(0, 3) || [];
  const latestShops = shops?.slice(0, 3) || [];
  const latestLocations = locations?.slice(0, 3) || [];
  const latestEnemies = enemies?.slice(0, 3) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Visão geral</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Resumo da campanha.
        </p>
      </div>

      {campaignId && (
        <CampaignInvitesPanel
          campaignId={campaignId}
          canManageInvites={canManageInvites}
        />
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summaryItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link key={item.label} to={item.to}>
              <Card className="transition-colors hover:bg-muted/50">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {item.label}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>

                <CardContent>
                  <p className="text-2xl font-bold">{item.value}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Últimas notas</CardTitle>
          </CardHeader>

          <CardContent>
            {latestNotes.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma nota criada.
              </p>
            ) : (
              <div className="space-y-3">
                {latestNotes.map((note) => (
                  <div key={note.id} className="space-y-1">
                    <p className="font-medium wrap-break-word">{note.title}</p>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {note.content || "Sem conteúdo."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimos NPCs</CardTitle>
          </CardHeader>

          <CardContent>
            {latestNpcs.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum NPC criado.
              </p>
            ) : (
              <div className="space-y-3">
                {latestNpcs.map((npc) => (
                  <div key={npc.id} className="space-y-1">
                    <p className="font-medium wrap-break-word">{npc.name}</p>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {npc.public_description || "Sem descrição pública."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimos personagens</CardTitle>
          </CardHeader>

          <CardContent>
            {latestCharacters.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum personagem criado.
              </p>
            ) : (
              <div className="space-y-3">
                {latestCharacters.map((character) => (
                  <div key={character.id} className="space-y-1">
                    <p className="font-medium wrap-break-word">
                      {character.name}
                    </p>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {character.public_description || "Sem descrição pública."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimos itens</CardTitle>
          </CardHeader>

          <CardContent>
            {latestItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum item criado.
              </p>
            ) : (
              <div className="space-y-3">
                {latestItems.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <p className="font-medium wrap-break-word">{item.name}</p>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {item.public_description || "Sem descrição pública."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimas lojas</CardTitle>
          </CardHeader>

          <CardContent>
            {latestShops.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma loja criada.
              </p>
            ) : (
              <div className="space-y-3">
                {latestShops.map((shop) => (
                  <div key={shop.id} className="space-y-1">
                    <p className="font-medium wrap-break-word">{shop.name}</p>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {shop.public_description || "Sem descrição pública."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimos locais</CardTitle>
          </CardHeader>

          <CardContent>
            {latestLocations.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum local criado.
              </p>
            ) : (
              <div className="space-y-3">
                {latestLocations.map((location) => (
                  <div key={location.id} className="space-y-1">
                    <p className="font-medium wrap-break-word">
                      {location.name}
                    </p>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {location.public_description || "Sem descrição pública."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimos inimigos</CardTitle>
          </CardHeader>

          <CardContent>
            {latestEnemies.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum inimigo criado.
              </p>
            ) : (
              <div className="space-y-3">
                {latestEnemies.map((enemy) => (
                  <div key={enemy.id} className="space-y-1">
                    <p className="font-medium wrap-break-word">{enemy.name}</p>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {enemy.public_description || "Sem descrição pública."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
