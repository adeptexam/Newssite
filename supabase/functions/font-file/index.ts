// Font files are served from the local media store. This function does not call Supabase.
Deno.serve(() => new Response("Fonts are served by the local API.", { status: 410 }));
