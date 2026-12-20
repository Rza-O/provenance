import { getIndex, search } from "./query";

// Load before listening: the port only opens once search can answer.
await getIndex();

const server = Bun.serve({
	// Hosts like Render choose the port and pass it in PORT.
	port: Number(process.env.PORT ?? 4000),
	routes: {
		// Health check for the host; the page count confirms which index shipped.
		"/health": async () => {
			const index = await getIndex();
			return Response.json({ status: "ok", pages: index.docLengths.size });
		},
		"/search": async (req) => {
			const q = new URL(req.url).searchParams.get("q") ?? "";
			return Response.json(await search(q));
		},
	},
	fetch() {
		return new Response("Not Found!", { status: 404 });
	},
});

console.log(`search service on ${server.url}`);
