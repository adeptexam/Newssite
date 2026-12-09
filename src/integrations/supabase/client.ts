// Local SQLite client. The newsroom no longer talks to Supabase.
import type { Database } from "./types";
import { localBrowser, type LocalClient } from "@/integrations/local/api";

export type { Database };

export const supabase: LocalClient = localBrowser();
