// ts_headline wraps each match in «…», so after splitting, odd indexes are the matches.
// Plain parts stay strings: React escapes them, so crawled text can never inject HTML.
export function Snippet({ text }: { text: string }) {
	const parts = text.split(/«|»/);
	return (
		<p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">
			{parts.map((part, i) =>
				i % 2 === 1 ? (
					<mark key={i} className="rounded bg-accent/15 px-0.5 text-foreground">
						{part}
					</mark>
				) : (
					part
				),
			)}
		</p>
	);
}
