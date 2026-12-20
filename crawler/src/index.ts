import { sql } from "./db";
import { extract } from "./extract";
import { fetchPage } from "./fetch";
import { makeFrontier } from "./frontier";
import { normalize } from "./normalize";
import { canFetch } from "./robots";
import { loadSeeds, makeAllowList } from "./seed";
import { savePage } from "./store";

const seeds = await loadSeeds();
const isAllowed = makeAllowList(seeds);
const frontier = makeFrontier();

for (const seed of seeds) frontier.add(seed);
console.log(`loaded ${seeds.length} seeds`);

let crawled = 0;
let url: string | undefined;

while ((url = frontier.next())) {
	if (!(await canFetch(url))) {
		console.log(`BLOCKED ${url}`);
		continue;
	}

	const page = await fetchPage(url);
	if (!page) continue;
	if (!page.html) {
		console.log(`SKIP  ${page.status}  ${page.contentType || "no content-type"}  ${url}`);
		continue;
	}

	frontier.markSeen(page.url);
	const { title, text, links } = await extract(page.html);
	crawled++;
	console.log(`${crawled}  ${page.status}  ${text.length} chars  ${title}  ${page.url}`);

	const absLinks: string[] = [];
	for (const link of links) {
		const abs = normalize(link, page.url);
		if (!abs) continue;
		absLinks.push(abs);
		if (isAllowed(abs)) frontier.add(abs);
	}

	try {
		await savePage({ url: page.url, status: page.status, title, body: text, links: absLinks });
	} catch (err) {
		console.error(`save failed: ${page.url}`, (err as Error).message);
	}
}
console.log(`done: ${crawled} pages`);
await sql.close();
