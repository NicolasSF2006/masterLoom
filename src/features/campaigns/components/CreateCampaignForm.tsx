import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createCampaignSchema,
  type CreateCampaignFormData,
} from "@/features/campaigns/schemas/campaignSchemas";

type CreateCampaignFormProps = {
  isSubmitting?: boolean;
  onSubmit: (data: CreateCampaignFormData) => Promise<void>;
};

export function CreateCampaignForm({
  isSubmitting = false,
  onSubmit,
}: CreateCampaignFormProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<CreateCampaignFormData>({
    resolver: zodResolver(createCampaignSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  async function handleCreateCampaign(data: CreateCampaignFormData) {
    await onSubmit(data);
    reset();
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(handleCreateCampaign)}>
      <div className="space-y-2">
        <Label htmlFor="campaign-name">Nome da campanha</Label>
        <Input
          id="campaign-name"
          placeholder="Ex: Sombras de Eldoria"
          {...register("name")}
        />
        {errors.name?.message && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="campaign-description">Descrição</Label>
        <Input
          id="campaign-description"
          placeholder="Uma breve descrição da campanha"
          {...register("description")}
        />
        {errors.description?.message && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Criando..." : "Criar campanha"}
      </Button>
    </form>
  );
}
