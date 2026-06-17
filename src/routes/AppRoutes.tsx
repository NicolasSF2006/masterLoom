import { Navigate, Route, Routes } from "react-router-dom";

import { CampaignCharactersPage } from "@/pages/CampaignCharactersPage";
import { CampaignDetailsPage } from "@/pages/CampaignDetailsPage";
import { CampaignEnemiesPage } from "@/pages/CampaignEnemiesPage";
import { CampaignItemsPage } from "@/pages/CampaignItemsPage";
import { CampaignLocationsPage } from "@/pages/CampaignLocationsPage";
import { CampaignNotesPage } from "@/pages/CampaignNotesPage";
import { CampaignNpcsPage } from "@/pages/CampaignNpcsPage";
import { CampaignShopsPage } from "@/pages/CampaignShopsPage";
import { CampaignTagsPage } from "@/pages/CampaignTagsPage";
import { CampaignTemplatesPage } from "@/pages/CampaignTemplatesPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { CampaignLayout } from "@/layouts/CampaignLayout";
import { ProtectedRoute } from "@/routes/ProtectedRoute";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />

        <Route path="/campaigns/:campaignId" element={<CampaignLayout />}>
          <Route index element={<CampaignDetailsPage />} />
          <Route path="npcs" element={<CampaignNpcsPage />} />
          <Route path="characters" element={<CampaignCharactersPage />} />
          <Route path="items" element={<CampaignItemsPage />} />
          <Route path="shops" element={<CampaignShopsPage />} />
          <Route path="locations" element={<CampaignLocationsPage />} />
          <Route path="enemies" element={<CampaignEnemiesPage />} />
          <Route path="tags" element={<CampaignTagsPage />} />
          <Route path="templates" element={<CampaignTemplatesPage />} />
          <Route path="notes" element={<CampaignNotesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
