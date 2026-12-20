const path = `${import.meta.dir}/../seed.txt`;

export async function loadSeeds(): Promise<string[]> {
	const text = await Bun.file(path).text();
	return text
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter((line) => line.length > 0);
}

// Host and path prefix: a seed of /builders-library/ keeps the crawl out of the rest of aws.amazon.com.
export function makeAllowList(urls: string[]) {
	const seeds = urls.map((u) => new URL(u));

	return function isAllowed(url: string): boolean {
		try {
			const { hostname, pathname } = new URL(url);
			return seeds.some((s) => s.hostname === hostname && pathname.startsWith(s.pathname));
		} catch {
			return false;
		}
	};
}
