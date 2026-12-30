// Retired: the old bootstrap endpoint contained hardcoded credentials. It now does nothing.
Deno.serve(() => new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } }));
