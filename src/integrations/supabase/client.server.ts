// Server-side newsroom client. Uses the local Python service with the service header.
import { localAdmin } from "@/integrations/local/api";

export const supabaseAdmin = localAdmin();
