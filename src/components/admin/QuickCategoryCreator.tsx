import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FolderPlus, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCategoryTree } from "@/hooks/useNews";
import { supabase } from "@/integrations/supabase/client";
import { categorySlug } from "@/lib/categoryWorkflow";
import { toast } from "sonner";

export default function QuickCategoryCreator({ onCreated, selectedId, disabled }: {
  onCreated: (id: string) => void; selectedId: string; disabled: boolean;
}) {
  const { data: categories = [] } = useCategoryTree();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [english, setEnglish] = useState("");
  const [slug, setSlug] = useState("");
  const [parentId, setParentId] = useState("");
  const [saving, setSaving] = useState(false);
  const field = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

  const create = async () => {
    const safeSlug = categorySlug(slug || english || name);
    if (!name.trim() || !safeSlug) { toast.error("Enter a category name and valid slug."); return; }
    if (parentId && !categories.some((c) => c.id === parentId)) { toast.error("Choose a main category."); return; }
    setSaving(true);
    try {
      const siblings = parentId ? categories.find((c) => c.id === parentId)?.children ?? [] : categories;
      const { data, error } = await supabase.from("categories").insert({
        name: english.trim() || name.trim(), name_np: name.trim(), slug: safeSlug,
        parent_id: parentId || null, sort_order: Math.max(0, ...siblings.map((c) => c.sort_order)) + 1,
      }).select("*").single();
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["categories"] });
      onCreated(data.id);
      setOpen(false); setName(""); setEnglish(""); setSlug("");
      toast.success("Category created and selected.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to create category.");
    } finally { setSaving(false); }
  };

  return <div className="mt-3">
    {!open ? <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => {
      const parent = categories.find((c) => c.id === selectedId || c.children.some((s) => s.id === selectedId));
      setParentId(parent?.id ?? ""); setOpen(true);
    }}><FolderPlus /> Add New Category</Button> : <div className="space-y-3 border-t border-border pt-3">
      <div className="flex items-center justify-between"><h3 className="text-sm font-semibold">New Category</h3>
        <Button type="button" size="icon" variant="ghost" disabled={saving} aria-label="Cancel new category" onClick={() => setOpen(false)}><X /></Button>
      </div>
      <label className="block space-y-1 text-xs font-medium">Name (Nepali)<input className={field} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="block space-y-1 text-xs font-medium">Name (English, optional)<input className={field} value={english} onChange={(e) => setEnglish(e.target.value)} /></label>
      <label className="block space-y-1 text-xs font-medium">Slug<input className={field} placeholder={categorySlug(english || name)} value={slug} onChange={(e) => setSlug(e.target.value)} /></label>
      <label className="block space-y-1 text-xs font-medium">Parent Category<select className={field} value={parentId} onChange={(e) => setParentId(e.target.value)}>
        <option value="">None — Main Category</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name_np}</option>)}
      </select></label>
      <Button type="button" className="w-full" disabled={saving || disabled} onClick={() => void create()}>{saving ? <Loader2 className="animate-spin" /> : <FolderPlus />} Add and Select</Button>
    </div>}
  </div>;
}