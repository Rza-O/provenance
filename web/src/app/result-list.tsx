import type { SearchResult } from "@/lib/search";
import { Snippet } from "./snippet";

// Pure markup: renders whatever search() returned, best match first.
export function ResultList({ results }: { results: SearchResult[] }) {
	return (
		<ol className="mt-3 space-y-3">
			{results.map((r) => {
				const { hostname, pathname } = new URL(r.url);
				return (
					<li key={r.id}>
						<a
							href={r.url}
							className="group block rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-px hover:border-accent/50 hover:shadow-[0_10px_40px_-16px_var(--accent)]"
						>
							<div className="flex items-center gap-2 text-xs text-muted">
								<span className="grid size-5 place-items-center rounded-md bg-accent/15 font-semibold text-accent uppercase">
									{hostname.replace(/^www\./, "")[0]}
								</span>
								<span className="truncate">
									{hostname}
									<span className="opacity-60">{pathname}</span>
								</span>
								{/* Debug: shows why a result ranks where it does. */}
								<span className="ml-auto shrink-0 font-mono opacity-60">{r.rank.toFixed(3)}</span>
							</div>
							<h2 className="mt-2 font-medium leading-snug group-hover:text-accent">
								{r.title || r.url}
							</h2>
							<Snippet text={r.snippet} />
						</a>
					</li>
				);
			})}
		</ol>
	);
}
