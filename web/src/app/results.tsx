import { search } from "@/lib/search";
import { ResultList } from "./result-list";

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export async function Results({ searchParams }: Props) {
	const { q } = await searchParams;
	// ?q=a&q=b arrives as an array and a missing ?q as undefined; only a plain string is searched.
	const query = typeof q === "string" ? q : "";
	if (query.trim() === "") return null;

	// Times the search-service round-trip. The count is what's shown (capped by the service), not every match.
	const start = performance.now();
	const results = await search(query);
	const ms = Math.round(performance.now() - start);
	if (results.length === 0) {
		return (
			<p data-results className="mt-12 text-center text-sm text-muted">
				No results for “{query}” · {ms} ms
			</p>
		);
	}
	return (
		<section data-results className="mt-10">
			<p className="px-1 font-mono text-xs text-muted">
				{results.length} result{results.length === 1 ? "" : "s"} · {ms} ms
			</p>
			<ResultList results={results} />
		</section>
	);
}
