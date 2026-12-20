"use client";

import { useSearchParams } from "next/navigation";

export function SearchBox({ className }: { className?: string }) {
	const q = useSearchParams().get("q") ?? "";
	return (
		<input
			key={q}
			name="q"
			defaultValue={q}
			placeholder="Search the index…"
			autoComplete="off"
			className={className}
		/>
	);
}
