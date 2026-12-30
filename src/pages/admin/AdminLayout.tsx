import { Link, NavLink, Outlet, useNavigate, useLocation } from "@/lib/router-compat";
import {
  LayoutDashboard, KeyRound, FileText, FolderTree, Users, LogOut, PlusCircle, Globe,
  Loader2, Menu, X, Settings, Megaphone, MessageSquare, BarChart3, Images, FileStack, LayoutTemplate, History, Volume2,
  ArrowLeftRight, PanelsTopLeft,
} from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import BrandLogo from "@/components/BrandLogo";
import { AdminContentSkeleton } from "@/components/Skeletons";

const groups = [
  {
    label: "Overview",
    items: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true, staffOnly: true },
      { to: "/admin/analytics", label: "Analytics", icon: BarChart3, perm: "analytics.view" },
    ],
  },
  {
    label: "Content",
    items: [
      { to: "/admin/posts", label: "All Posts", icon: FileText },
      { to: "/admin/categories", label: "Categories", icon: FolderTree, perm: "categories.manage" },
      { to: "/admin/comments", label: "Comments", icon: MessageSquare, perm: "comments.moderate" },
      { to: "/admin/media", label: "Media Library", icon: Images },
      { to: "/admin/web-stories", label: "Web Stories", icon: Images, perm: "posts.publish" },
    ],
  },
  {
    label: "Monetization",
    items: [
      { to: "/admin/ads", label: "Ads", icon: Megaphone, adminOnly: true },
    ],
  },
  {
    label: "Administration",
    items: [
      { to: "/admin/users", label: "Users", icon: Users, adminOnly: true },
      { to: "/admin/roles", label: "Roles & Permissions", icon: KeyRound, adminOnly: true },
      { to: "/admin/homepage", label: "Homepage Sections", icon: LayoutTemplate, perm: "settings.manage" },
      { to: "/admin/pages", label: "Pages", icon: FileStack, perm: "settings.manage" },
      { to: "/admin/header-footer", label: "Header & Footer", icon: PanelsTopLeft, perm: "settings.manage" },
      { to: "/admin/settings", label: "Settings", icon: Settings },
      { to: "/admin/audio", label: "Story Audio", icon: Volume2, adminOnly: true },
      { to: "/admin/import-export", label: "Import & Export", icon: ArrowLeftRight, adminOnly: true },
      { to: "/admin/audit", label: "Activity Log", icon: History, adminOnly: true },
    ],
  },
];

const TITLES: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/analytics": "Analytics",
  "/admin/posts": "Posts",
  "/admin/posts/new": "Add New Post",
  "/admin/old-drafts": "Old Drafts",
  "/admin/categories": "Categories",
  "/admin/comments": "Comments",
  "/admin/comments/history": "Comment History",
  "/admin/web-stories": "Web Stories",
  "/admin/import-export": "Import & Export",
  "/admin/ads": "Ads Management",
  "/admin/earnings": "Ad Earnings",
  "/admin/users": "Users",
  "/admin/roles": "Roles & Permissions",
  "/admin/settings": "Settings",
  "/admin/header-footer": "Header & Footer",
  "/admin/media": "Media Library",
  "/admin/homepage": "Homepage Sections",
  "/admin/pages": "Pages",
  "/admin/audit": "Activity Log",
  "/admin/audio": "Story Audio",
};

const AdminLayout = () => {
  const { user, loading, isStaff, isAdmin, isSuperadmin, roleLabel, canAccessNewsroom, can, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const redirectTo = loading ? null : !user ? "/auth" : !isStaff && pathname === "/admin" ? "/admin/posts" : null;
  const redirected = useRef<string | null>(null);
  useEffect(() => {
    if (!redirectTo || redirected.current === redirectTo) return;
    redirected.current = redirectTo;
    navigate(redirectTo, { replace: true });
  }, [redirectTo, navigate]);

  if (loading || redirectTo) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-accent" />
      </div>
    );
  }

  if (!user) return null;

  if (!canAccessNewsroom) {
    return (
      <div className="min-h-screen grid place-items-center bg-background p-6">
        <div className="ok-surface p-10 text-center max-w-md">
          <h1 className="text-2xl font-extrabold text-foreground">Access Denied</h1>
          <p className="mt-2 text-muted-foreground">This dashboard is available to authorized newsroom users only.</p>
          <Link to="/" className="mt-6 inline-block px-5 py-2.5 rounded-lg bg-accent text-accent-foreground font-semibold">
            Homepage
          </Link>
        </div>
      </div>
    );
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-xs"
        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
    }`;

  const title = TITLES[pathname] ?? (pathname.startsWith("/admin/posts/") ? "Edit Post" : "Newsroom");

  const SidebarInner = (
    <div className="flex flex-col h-full">
      <Link to="/" className="flex items-center gap-2.5 px-2 py-1 mb-6">
        <span className="text-sidebar-foreground"><BrandLogo compact /></span>
      </Link>
      <nav className="flex-1 space-y-5 overflow-y-auto">
        {groups.map((group) => {
          const items = group.items.filter((i) => {
            if ("adminOnly" in i && i.adminOnly && !isAdmin) return false;
            if ("staffOnly" in i && i.staffOnly && !isStaff) return false;
            if ("perm" in i && i.perm && !can(i.perm)) return false;
            return true;
          });
          if (!items.length) return null;
          return (
            <div key={group.label} className="space-y-1">
              <p className="px-3.5 text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/40">
                {group.label}
              </p>
              {items.map((item) => (
                <NavLink key={item.to} to={item.to} end={"end" in item ? Boolean(item.end) : undefined} className={linkClass} onClick={() => setOpen(false)}>
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>
      <div className="space-y-1 pt-4 mt-4 border-t border-sidebar-border">
        <Link to="/" className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent transition-colors">
          <Globe className="w-4 h-4" /> Visit Site
        </Link>
        <Button
          onClick={async () => {
            await signOut();
            navigate("/auth", { replace: true });
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent transition-colors"
        >
          <LogOut className="w-4 h-4" /> Log Out
        </Button>
        <div className="flex items-center gap-2.5 mt-3 px-3 py-2.5 rounded-lg bg-sidebar-accent/40">
          <span className="grid place-items-center w-8 h-8 rounded-full bg-accent text-accent-foreground text-xs font-bold shrink-0">
            {(user.email ?? "?").slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] text-sidebar-foreground/80 truncate">{user.email}</p>
            <p className="text-[10px] uppercase tracking-wider text-sidebar-foreground/40">
              {roleLabel}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary/40 flex w-full">
      <aside className="hidden lg:flex w-64 shrink-0 bg-sidebar p-4 flex-col sticky top-0 h-screen">
        {SidebarInner}
      </aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 max-w-[80vw] bg-sidebar p-4 overflow-y-auto">{SidebarInner}</div>
          <Button variant="ghost" className="h-full flex-1 rounded-none bg-foreground/50" onClick={() => setOpen(false)} aria-label="Close menu" />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card/95 backdrop-blur px-4 sm:px-6 py-3">
          <Button
            variant="ghost"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden p-2 -ml-2 rounded-lg text-foreground hover:bg-secondary"
            aria-label="Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">{roleLabel} · Newsroom</p>
            <h2 className="text-base font-bold text-foreground truncate">{title}</h2>
          </div>
          {can("posts.create") && <Button asChild size="sm"><Link to="/admin/posts/new"><PlusCircle className="h-4 w-4" /><span className="hidden sm:inline">New Post</span></Link></Button>}
          <Button asChild variant="outline" size="icon" title="Visit site"><Link to="/" target="_blank" aria-label="Visit site"><Globe className="h-4 w-4" /></Link></Button>
        </header>
        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 overflow-x-clip">
          <div className={`mx-auto w-full ${pathname.startsWith("/admin/posts/") ? "max-w-none" : "max-w-[1600px]"}`}>
            <Suspense fallback={<AdminContentSkeleton />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
