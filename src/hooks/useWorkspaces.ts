import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { useAuth } from '@/hooks/useAuth';

export type WorkspaceRole = 'owner' | 'admin' | 'staff';
export type Workspace = { id: string; slug: string; name: string; role: WorkspaceRole };
export type WorkspaceMember = { workspace_id: string; user_id: string; role: WorkspaceRole };
export type ServiceRequest = {
  id: string; workspace_id: string; reference: string; service: string; status: string;
  name: string; phone: string; email: string | null; details: Json;
  assigned_to: string | null; follow_up_at: string | null; created_at: string; updated_at: string;
};
export type RequestHistory = {
  id: string; workspace_id: string; request_id: string; event: string;
  public_message: string | null; internal_note: string | null; created_at: string;
};
export type RequestQuote = {
  id: string; workspace_id: string; request_id: string; revision: number;
  amount: number; currency: string; text: string; status: 'draft' | 'issued'; created_at: string;
};
export type RequestAlert = {
  id: string; workspace_id: string; request_id: string;
  state: 'pending' | 'processing' | 'delivered' | 'retry' | 'dead' | 'acknowledged';
  attempts: number; last_error: string | null; next_attempt_at: string | null; acknowledged_at: string | null; created_at: string;
};
export type RequestAttachment = {
  id: string; workspace_id: string; request_id: string; file_name: string;
  kind: 'photo' | 'inventory'; object_path: string; status: 'uploaded' | 'reserved'; created_at: string;
};

type ReadTable<Row> = { Row: Row; Insert: never; Update: never; Relationships: [] };
type WorkspaceDatabase = {
  public: {
    Tables: {
      workspaces: ReadTable<Omit<Workspace, 'role'>>;
      workspace_memberships: ReadTable<WorkspaceMember>;
      service_requests: ReadTable<ServiceRequest>;
      request_history: ReadTable<RequestHistory>;
      request_quotes: ReadTable<RequestQuote>;
      alert_jobs: ReadTable<RequestAlert>;
      request_attachments: ReadTable<RequestAttachment>;
    };
    Views: Record<string, never>;
    Functions: {
      staff_update_request: {
        Args: { p_workspace: string; p_request: string; p_status: string; p_assigned: string | null; p_followup: string | null; p_public_message: string; p_internal_note: string };
        Returns: undefined;
      };
      staff_issue_quote: {
        Args: { p_workspace: string; p_request: string; p_amount: number; p_currency: string; p_text: string };
        Returns: number;
      };
      staff_ack_alert: { Args: { p_workspace: string; p_job: string }; Returns: undefined };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

// Uses the existing authenticated client. The adapter adds only this migration's
// contract; every table remains read-only here and mutations use scoped RPCs.
export const workspaceClient = supabase as unknown as SupabaseClient<WorkspaceDatabase>;
export const workspaceStorageOrigin = (() => {
  try { return new URL(import.meta.env.VITE_SUPABASE_URL).origin; }
  catch { return null; }
})();

type WorkspaceState = { userId: string | null; rows: Workspace[]; loading: boolean; error: string | null };
function requestedWorkspaceId() {
  try { return typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('workspace'); }
  catch { return null; }
}

export function useWorkspaces() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const requestedId = requestedWorkspaceId();
  const lastRequestedId = useRef<string | null>(null);
  const generation = useRef(0);
  const [state, setState] = useState<WorkspaceState>({ userId: null, rows: [], loading: false, error: null });
  const [selectedId, setSelectedId] = useState<string | null>(() => requestedId);

  const refresh = useCallback(async () => {
    const current = ++generation.current;
    if (authLoading || !userId) {
      setState({ userId, rows: [], loading: authLoading, error: null });
      return;
    }
    setState(previous => ({ userId, rows: previous.userId === userId ? previous.rows : [], loading: true, error: null }));
    try {
      const membershipResult = await workspaceClient.from('workspace_memberships').select('workspace_id,user_id,role').eq('user_id', userId);
      if (current !== generation.current) return;
      if (membershipResult.error) throw membershipResult.error;
      const memberships = (membershipResult.data ?? []).filter(item => item.user_id === userId && ['owner', 'admin', 'staff'].includes(item.role));
      if (memberships.length === 0) {
        setState({ userId, rows: [], loading: false, error: null });
        return;
      }
      const result = await workspaceClient.from('workspaces').select('id,slug,name').in('id', memberships.map(item => item.workspace_id)).order('name');
      if (current !== generation.current) return;
      if (result.error) throw result.error;
      const rows = (result.data ?? []).flatMap(item => {
        const membership = memberships.find(member => member.workspace_id === item.id);
        return membership ? [{ ...item, role: membership.role }] : [];
      });
      setState({ userId, rows, loading: false, error: null });
    } catch {
      if (current === generation.current) setState({ userId, rows: [], loading: false, error: 'Workspace access could not be verified. Refresh to try again.' });
    }
  }, [authLoading, userId]);

  useEffect(() => {
    void refresh();
    return () => { generation.current += 1; };
  }, [refresh]);

  const workspaces = useMemo(() => state.userId === userId && !authLoading ? state.rows : [], [authLoading, state.rows, state.userId, userId]);
  useEffect(() => { lastRequestedId.current = null; }, [userId]);
  useEffect(() => {
    if (!requestedId) { lastRequestedId.current = null; return; }
    if (lastRequestedId.current !== requestedId && workspaces.some(item => item.id === requestedId)) {
      setSelectedId(requestedId);
      lastRequestedId.current = requestedId;
    }
  }, [requestedId, workspaces]);
  const activeWorkspace = workspaces.find(item => item.id === selectedId) ?? workspaces[0] ?? null;
  const selectWorkspace = useCallback((id: string) => {
    if (workspaces.some(item => item.id === id)) setSelectedId(id);
  }, [workspaces]);
  return {
    workspaces, activeWorkspace, activeWorkspaceId: activeWorkspace?.id ?? null, selectWorkspace,
    loading: authLoading || (!!userId && (state.userId !== userId || state.loading)),
    error: state.userId === userId ? state.error : null, refresh,
  };
}
