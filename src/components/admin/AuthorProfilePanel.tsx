import { ExternalLink, Loader2, Save, Upload } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Field, settingsField as field } from "@/components/admin/SettingsFields";
import { useAuth } from "@/hooks/useAuth";
import { useProfileEditor } from "@/hooks/useProfileEditor";

const LINKS = [["website_url", "Website"], ["facebook_url", "Facebook"], ["twitter_url", "X / Twitter"], ["youtube_url", "YouTube"]] as const;

/** The signed-in author's public name, photo and biography, edited inside the newsroom. */
export default function AuthorProfilePanel() {
  const { user, roleLabel } = useAuth();
  const { form, setForm, busy, uploading, uploadPhoto, save } = useProfileEditor(user?.id, "en");
  return (
    <form onSubmit={save} className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">Author Profile</h2>
          <p className="mt-1 text-sm text-muted-foreground">Shown beside your stories and on your public author page.</p>
        </div>
        {user && <Button asChild variant="outline" size="sm"><Link to={`/author/${user.id}`} target="_blank"><ExternalLink className="h-4 w-4" /> View author page</Link></Button>}
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border p-4">
        <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-accent text-2xl font-extrabold text-accent-foreground">
          {form.avatar_url ? <img src={form.avatar_url} alt="Author photo" className="h-full w-full object-cover" /> : (form.full_name || user?.email || "?").charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-foreground">{form.full_name || "Add your name"}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email} · {roleLabel}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Button asChild variant="outline" size="sm">
              <label className={uploading || busy ? "pointer-events-none opacity-60" : "cursor-pointer"}>
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} {uploading ? "Uploading…" : "Change photo"}
                <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload author photo" className="sr-only" disabled={uploading || busy} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; void uploadPhoto(file); }} />
              </label>
            </Button>
            <span className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 5 MB. Photos save right away.</span>
          </div>
        </div>
      </div>

      <Field label="Display name"><input className={field} maxLength={300} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></Field>
      <Field label="Biography" hint={`${form.bio.length} of 600 characters`}><textarea rows={4} maxLength={600} className={field} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        {LINKS.map(([k, l]) => <Field key={k} label={l}><input className={field} value={form[k]} placeholder="https://" onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></Field>)}
      </div>
      <Button type="submit" disabled={busy || uploading || !user}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save author profile</Button>
    </form>
  );
}
