import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Tags } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  addTagLink,
  getCampaignTags,
  getEntityTagLinks,
  removeTagLink,
} from "@/features/tags/services/tagService";
import type { TagEntityType } from "@/features/tags/types/tag";

type EntityTagSelectorProps = {
  campaignId: string;
  entityType: TagEntityType;
  entityId: string;
};

export function EntityTagSelector({
  campaignId,
  entityType,
  entityId,
}: EntityTagSelectorProps) {
  const queryClient = useQueryClient();

  const { data: tags } = useQuery({
    queryKey: ["campaign-tags", campaignId],
    queryFn: () => getCampaignTags(campaignId),
  });

  const { data: tagLinks } = useQuery({
    queryKey: ["entity-tag-links", entityType, entityId],
    queryFn: () => getEntityTagLinks(entityType, entityId),
  });

  const addTagLinkMutation = useMutation({
    mutationFn: addTagLink,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["entity-tag-links", entityType, entityId],
      });

      queryClient.invalidateQueries({
        queryKey: ["campaign-tag-links", campaignId],
      });
    },
  });

  const removeTagLinkMutation = useMutation({
    mutationFn: removeTagLink,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["entity-tag-links", entityType, entityId],
      });

      queryClient.invalidateQueries({
        queryKey: ["campaign-tag-links", campaignId],
      });
    },
  });

  const linkedTagIds = new Set((tagLinks || []).map((link) => link.tag_id));
  const linkedTags = (tags || []).filter((tag) => linkedTagIds.has(tag.id));

  function handleToggleTag(tagId: string) {
    const isLinked = linkedTagIds.has(tagId);

    if (isLinked) {
      removeTagLinkMutation.mutate({
        tagId,
        entityType,
        entityId,
      });

      return;
    }

    addTagLinkMutation.mutate({
      campaignId,
      tagId,
      entityType,
      entityId,
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {linkedTags.map((tag) => (
        <span
          key={tag.id}
          className="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium"
        >
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: tag.color }}
            aria-hidden="true"
          />
          {tag.name}
        </span>
      ))}

      <Popover>
        <PopoverTrigger asChild>
          <Button size="sm" variant="outline">
            <Tags className="mr-2 h-4 w-4" />
            Tags
          </Button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-64 p-2">
          {!tags || tags.length === 0 ? (
            <p className="px-2 py-1.5 text-sm text-muted-foreground">
              Nenhuma tag criada.
            </p>
          ) : (
            <div className="space-y-1">
              {tags.map((tag) => {
                const isLinked = linkedTagIds.has(tag.id);

                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleToggleTag(tag.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: tag.color }}
                        aria-hidden="true"
                      />

                      <span className="min-w-0 wrap-break-word">
                        {tag.name}
                      </span>
                    </span>

                    {isLinked && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
