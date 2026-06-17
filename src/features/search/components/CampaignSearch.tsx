import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  FileText,
  MapPinned,
  Package,
  Search,
  Skull,
  Store,
  UserRound,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { Input } from "@/components/ui/input";
import { searchCampaignContent } from "@/features/search/services/searchService";
import type {
  SearchResult,
  SearchResultType,
} from "@/features/search/types/search";

type CampaignSearchProps = {
  campaignId: string;
};

const searchResultTypeLabels: Record<SearchResultType, string> = {
  npc: "NPCs",
  character: "Personagens",
  item: "Itens",
  shop: "Lojas",
  location: "Locais",
  enemy: "Inimigos",
  note: "Notas",
};

const searchResultTypeIcons = {
  npc: BookOpen,
  character: UserRound,
  item: Package,
  shop: Store,
  location: MapPinned,
  enemy: Skull,
  note: FileText,
} satisfies Record<SearchResultType, React.ComponentType<{ className?: string }>>;

const searchResultTypeOrder: SearchResultType[] = [
  "npc",
  "character",
  "item",
  "shop",
  "location",
  "enemy",
  "note",
];

export function CampaignSearch({ campaignId }: CampaignSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  const normalizedSearchTerm = searchTerm.trim();

  const {
    data: results,
    isFetching,
    isError,
  } = useQuery({
    queryKey: ["campaign-search", campaignId, normalizedSearchTerm],
    queryFn: () => searchCampaignContent(campaignId, normalizedSearchTerm),
    enabled: normalizedSearchTerm.length >= 2,
  });

  const groupedResults = useMemo(() => {
    const groups = new Map<SearchResultType, SearchResult[]>();

    for (const result of results || []) {
      const currentResults = groups.get(result.type) || [];
      groups.set(result.type, [...currentResults, result]);
    }

    return groups;
  }, [results]);

  const shouldShowResults = isFocused && normalizedSearchTerm.length >= 2;
  const hasResults = Boolean(results && results.length > 0);

  function closeSearch() {
    setIsFocused(false);
  }

  function handleResultClick() {
    setSearchTerm("");
    closeSearch();
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeSearch();
      }
    }

    function handleMouseDown(event: MouseEvent) {
      if (!searchContainerRef.current) {
        return;
      }

      if (!searchContainerRef.current.contains(event.target as Node)) {
        closeSearch();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleMouseDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, []);

  return (
    <div ref={searchContainerRef} className="relative w-full max-w-xl">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setIsFocused(true);
          }}
          onFocus={() => setIsFocused(true)}
          placeholder="Buscar na campanha..."
          className="pl-9"
        />
      </div>

      {shouldShowResults && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-md border bg-popover p-2 text-popover-foreground shadow-md">
          {isFetching && (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              Buscando...
            </p>
          )}

          {isError && (
            <p className="px-3 py-2 text-sm text-destructive">
              Não foi possível buscar na campanha.
            </p>
          )}

          {!isFetching && !isError && !hasResults && (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              Nenhum resultado encontrado.
            </p>
          )}

          {!isFetching &&
            !isError &&
            hasResults &&
            searchResultTypeOrder.map((type) => {
              const typeResults = groupedResults.get(type) || [];

              if (typeResults.length === 0) {
                return null;
              }

              const Icon = searchResultTypeIcons[type];

              return (
                <div key={type} className="space-y-1 py-2">
                  <div className="flex items-center gap-2 px-3 text-xs font-medium uppercase text-muted-foreground">
                    <Icon className="h-3.5 w-3.5" />
                    {searchResultTypeLabels[type]}
                  </div>

                  <div className="space-y-1">
                    {typeResults.map((result) => (
                      <Link
                        key={`${result.type}-${result.id}`}
                        to={`/campaigns/${campaignId}/${result.path}`}
                        onClick={handleResultClick}
                        className="block rounded-md px-3 py-2 transition-colors hover:bg-accent hover:text-accent-foreground"
                      >
                        <p className="text-sm font-medium wrap-break-word">
                          {result.title}
                        </p>

                        {result.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {result.description}
                          </p>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
