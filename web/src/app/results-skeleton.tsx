"use client";

import { useSearchParams } from "next/navigation";

// Only shown when there's a query: on a bare "/" it would flash and push the centred search box to the top.
export function ResultsSkeleton() {
	const q = useSearchParams().get("q") ?? "";
	if (q.trim() === "") return null;
	return (
		<div data-results className="mt-10 space-y-3" aria-label="Searching">
			{[0, 1, 2].map((i) => (
				<div key={i} className="animate-pulse rounded-2xl border border-line bg-surface p-5">
					<div className="h-3 w-24 rounded bg-line" />
					<div className="mt-3 h-4 w-2/3 rounded bg-line" />
					<div className="mt-3 h-3 w-full rounded bg-line" />
				</div>
			))}
		</div>
	);
}
