import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { LocalSession, LocalUser } from "@/integrations/local/api";
import { supabase } from "@/integrations/supabase/client";
import { effectivePermissions, hasPerm } from "@/lib/permissions";

export type Role = "superadmin" | "admin" | "editor" | "writer" | "reporter" | "user";

interface AuthContextValue {
  user: LocalUser | null;
  session: LocalSession | null;
  roles: Role[];
  loading: boolean;
  isStaff: boolean;
  isAdmin: boolean;
  isSuperadmin: boolean;
  /** Reporter only: may draft and submit own stories for review. */
  isReporter: boolean;
  /** Writer only: may write, edit and publish own stories (no deletes, no others' posts). */
  isWriter: boolean;
  /** Human label for the person's highest newsroom role. */
  roleLabel: string;
  /** Staff or reporter: may enter the newsroom dashboard. */
  canAccessNewsroom: boolean;
  /** Effective newsroom permissions (built-in + custom roles). */
  can: (perm: string) => boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<LocalSession | null>(null);
  const [user, setUser] = useState<LocalUser | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [extras, setExtras] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadRoles = async (uid: string) => {
      const [roleResult, permissionResult] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", uid),
        supabase.rpc("my_permissions"),
      ]);
      if (!active) return;
      setRoles((roleResult.data ?? []).map((r) => r.role as Role));
      setExtras((permissionResult.data as string[] | null) ?? []);
      setLoading(false);
    };

    let currentUid: string | null = null;
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      const nextUid = nextSession?.user?.id ?? null;
      // Token refreshes keep the same user: don't blank the newsroom with a loading screen.
      setUser((prev) => (prev?.id === nextUid ? prev : nextSession?.user ?? null));
      if (nextSession?.user) {
        if (nextUid !== currentUid) {
          currentUid = nextUid;
          setLoading(true);
          setTimeout(() => loadRoles(nextSession.user.id), 0);
        }
      } else {
        currentUid = null;
        setRoles([]);
        setExtras([]);
        setLoading(false);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) loadRoles(data.session.user.id);
      else setLoading(false);
    });

    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  const isSuperadmin = roles.includes("superadmin");
  const isAdmin = isSuperadmin || roles.includes("admin");
  const isStaff = isAdmin || roles.includes("editor");
  const isReporter = !isStaff && roles.includes("reporter");
  const isWriter = !isStaff && !isReporter && roles.includes("writer");
  const roleLabel = isSuperadmin ? "Super Admin" : isAdmin ? "Administrator" : isStaff ? "Editor" : isWriter ? "Writer" : isReporter ? "Reporter" : "Reader";
  const perms = effectivePermissions(roles, extras);
  const can = (perm: string) => isSuperadmin || hasPerm(perms, perm);
  const canAccessNewsroom = isStaff || isReporter || isWriter || perms.size > 0;

  const signOut = async () => {
    await supabase.auth.signOut();
    setRoles([]);
  };

  return (
    <AuthContext.Provider
      value={{ user, session, roles, loading, isStaff, isAdmin, isSuperadmin, isReporter, isWriter, roleLabel, canAccessNewsroom, can, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};