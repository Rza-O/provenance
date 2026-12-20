import Form from "next/form";
import { Suspense } from "react";
import { Results } from "./results";
import { SearchBox } from "./search-box";
import { Logo } from "./logo";
import { ResultsSkeleton } from "./results-skeleton";
import { Metadata } from "next";

// Tab title = the query ("docker compose – Provenance"); {} falls back to the layout's default.
export async function generateMetadata({
	searchParams,
}: {
	searchParams: Promise<{ q?: string | string[] }>;
}): Promise<Metadata> {
	const { q } = await searchParams;
	return typeof q == "string" && q.trim() !== "" ? { title: q } : {};
}

const inputClass =
	"h-12 flex-1 bg-transparent pl-5 text-[15px] outline-none placeholder:text-muted";

// searchParams is passed down un-awaited, so this shell renders instantly
// and only <Results> waits on the URL and the search service.
export default function Home({
	searchParams,
}: {
	searchParams: Promise<{ q?: string | string[] }>;
}) {
	// Centred until results (or the skeleton) render, then pinned to the top.
	return (
		<main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 pb-[18vh] has-data-results:justify-start has-data-results:pt-16 has-data-results:pb-24">
			<header className="text-center">
				<a
					href="/"
					className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-foreground"
				>
					<Logo className="size-6 drop-shadow-[0_0_10px_var(--accent)]" />
					Provenance
				</a>
				<h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
					What do you want to know?
				</h1>
				<p className="mt-2 text-sm text-muted">Engineering knowledge from a self-built index.</p>
			</header>

			<Form
				action="/"
				className="mt-8 flex items-center rounded-full border border-line bg-surface p-1.5 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.25)] transition focus-within:border-accent/60 focus-within:ring-4 focus-within:ring-accent/15"
			>
				{/* Same empty input as a fallback, so nothing shifts while SearchBox reads ?q= */}
				<Suspense
					fallback={<input name="q" placeholder="Search the index…" className={inputClass} />}
				>
					<SearchBox className={inputClass} />
				</Suspense>
				<button
					aria-label="Search"
					className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground text-background transition hover:opacity-85 active:scale-95"
				>
					<svg
						viewBox="0 0 24 24"
						className="size-4"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.5"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden
					>
						<path d="M12 19V5M5 12l7-7 7 7" />
					</svg>
				</button>
			</Form>

			{/* The skeleton reads ?q= on the client, so it needs its own boundary. */}
			<Suspense
				fallback={
					<Suspense fallback={null}>
						<ResultsSkeleton />
					</Suspense>
				}
			>
				<Results searchParams={searchParams} />
			</Suspense>
		</main>
	);
}
