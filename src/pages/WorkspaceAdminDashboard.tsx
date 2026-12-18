import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import BrandMark from "@/components/BrandMark";
import ServiceRequestDashboard from "@/components/admin/ServiceRequestDashboard";
import NotificationSettings from "@/components/admin/NotificationSettings";
import RateManager from "@/components/admin/RateManager";
import ApprovedCatalogueImport from "@/components/admin/ApprovedCatalogueImport";
import LiveRatesEditor from "@/components/admin/LiveRatesEditor";
import FeatureManager from "@/components/admin/FeatureManager";
import FestivalManager from "@/components/admin/FestivalManager";

export default function WorkspaceAdminDashboard() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const spaces = useWorkspaces();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && !user) navigate("/auth?next=/admin", { replace: true });
  }, [loading, user, navigate]);
  if (loading || spaces.loading)
    return (
      <main className="container py-16" role="status">
        Loading your workspaces…
      </main>
    );
  if (!user) return null;
  const legacyControls =
    isAdmin && spaces.activeWorkspace?.slug === "kn-traders";
  return (
    <div className="min-h-screen bg-background pb-10">
      <header className="border-b border-border bg-background px-4 py-4">
        <div className="container flex flex-wrap items-center justify-between gap-4">
          <Link to="/" aria-label="KN TRADERS home">
            <BrandMark className="kn-brand-header" />
          </Link>
          <div className="flex items-center gap-4">
            <h1 className="text-sm font-semibold">
              Service workspace
            </h1>
            <Button variant="outline" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="container space-y-6 px-3 py-6 sm:px-6">
        {!spaces.error && <div className="max-w-md space-y-2">
          <Label htmlFor="workspace-picker">Business workspace</Label>
          <select
            id="workspace-picker"
            className="min-h-11 w-full rounded-md border border-input bg-background px-3"
            value={spaces.activeWorkspaceId || ""}
            onChange={(event) => spaces.selectWorkspace(event.target.value)}
            disabled={!spaces.workspaces.length}
          >
            <option value="" disabled>
              Choose a workspace
            </option>
            {spaces.workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>
        </div>}
        {spaces.error && (
          <section role="alert" className="space-y-3">
            <h2 className="text-lg font-semibold">Workspace access unavailable</h2>
            <p>Your account is signed in, but business workspace access could not be checked. This can happen when the workspace setup or connection is unavailable.</p>
            <p className="text-sm text-muted-foreground">{spaces.error}</p>
            <Button type="button" variant="outline" onClick={() => void spaces.refresh()}>Retry workspace access</Button>
          </section>
        )}
        {!spaces.error && !spaces.workspaces.length && (
          <p>
            You do not have access to a business workspace. Ask your workspace
            owner to add your account.
          </p>
        )}
        {!spaces.error && spaces.activeWorkspace && (
          <>
            <NotificationSettings
              key={spaces.activeWorkspace.id}
              workspaceId={spaces.activeWorkspace.id}
            />
            <Tabs defaultValue="requests" className="space-y-5">
              <TabsList className="flex h-auto flex-wrap justify-start">
                <TabsTrigger value="pickups">Pickups</TabsTrigger>
                <TabsTrigger value="requests">All service requests</TabsTrigger>
                {legacyControls && (
                  <>
                    <TabsTrigger value="rates">Scrap rates</TabsTrigger>
                    <TabsTrigger value="controls">Website controls</TabsTrigger>
                  </>
                )}
              </TabsList>
              <TabsContent value="pickups">
                <ServiceRequestDashboard workspace={spaces.activeWorkspace} pickupsOnly />
              </TabsContent>
              <TabsContent value="requests">
                <ServiceRequestDashboard
                  key={spaces.activeWorkspace.id}
                  workspace={spaces.activeWorkspace}
                />
              </TabsContent>
              {legacyControls && (
                <>
                  <TabsContent value="rates" className="space-y-5">
                    <ApprovedCatalogueImport />
                    <LiveRatesEditor />
                    <RateManager />
                  </TabsContent>
                  <TabsContent value="controls" className="space-y-5">
                    <FeatureManager />
                    <FestivalManager />
                  </TabsContent>
                </>
              )}
            </Tabs>
          </>
        )}
      </main>
    </div>
  );
}

