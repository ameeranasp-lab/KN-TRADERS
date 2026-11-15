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
import LiveRatesEditor from "@/components/admin/LiveRatesEditor";
import FeatureManager from "@/components/admin/FeatureManager";
import FestivalManager from "@/components/admin/FestivalManager";

export default function AdminDashboard() {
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
            <span className="text-sm text-muted-foreground">
              Service workspace
            </span>
            <Button variant="outline" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="container space-y-6 px-3 py-6 sm:px-6">
        <div className="max-w-md space-y-2">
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
        </div>
        {spaces.error && (
          <p role="alert" className="text-destructive">
            {spaces.error}
          </p>
        )}
        {!spaces.workspaces.length && (
          <p>
            You do not have access to a business workspace. Ask your workspace
            owner to add your account.
          </p>
        )}
        {spaces.activeWorkspace && (
          <>
            <NotificationSettings
              key={spaces.activeWorkspace.id}
              workspaceId={spaces.activeWorkspace.id}
            />
            <Tabs defaultValue="requests" className="space-y-5">
              <TabsList className="flex h-auto flex-wrap justify-start">
                <TabsTrigger value="requests">All service requests</TabsTrigger>
                {legacyControls && (
                  <>
                    <TabsTrigger value="rates">Scrap rates</TabsTrigger>
                    <TabsTrigger value="controls">Website controls</TabsTrigger>
                  </>
                )}
              </TabsList>
              <TabsContent value="requests">
                <ServiceRequestDashboard
                  key={spaces.activeWorkspace.id}
                  workspace={spaces.activeWorkspace}
                />
              </TabsContent>
              {legacyControls && (
                <>
                  <TabsContent value="rates" className="space-y-5">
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
