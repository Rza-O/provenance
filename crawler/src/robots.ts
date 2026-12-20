import { DISALLOW_ALL, FETCH_TIMEOUT_MS, USER_AGENT } from "./config";
import { waitTurn } from "./limiter";

export async function fetchRobots(host: string): Promise<string> {
	await waitTurn(host);

	try {
		const res = await fetch(`https://${host}/robots.txt`, {
			headers: { "User-Agent": USER_AGENT },
			signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
		});
		if (res.status >= 400 && res.status < 500) return "";
		if (!res.ok) return DISALLOW_ALL;
		return await res.text();
	} catch (err) {
		console.error(`robots.txt failed ${host}`, (err as Error).message);
		return DISALLOW_ALL;
	}
}

// Allow + Disallow rules for ProvenanceBot or * (RFC 9309 §2.1). Consecutive User-agent lines share one group; other bots' groups are skipped.
export function parseRobots(text: string): Rules {
	const rules: Rules = { allow: [], disallow: [] };
	let applies = false;
	let lastWasAgent = false;

	for (const raw of text.split(/\r?\n/)) {
		const line = (raw.split("#")[0] ?? "").trim();
		if (!line) continue;

		const colon = line.indexOf(":");
		if (colon === -1) continue;

		const key = line.slice(0, colon).trim().toLowerCase();
		const value = line.slice(colon + 1).trim();

		if (key === "user-agent") {
			const matches = value === "*" || value.toLowerCase().includes("provenancebot");
			applies = lastWasAgent ? applies || matches : matches;
			lastWasAgent = true;
		} else {
			lastWasAgent = false;
			// An empty `Disallow:` means "nothing blocked"; storing "" would match every path.
			if (!applies || !value) continue;
			if (key === "allow") rules.allow.push(value);
			if (key === "disallow") rules.disallow.push(value);
			// Not in RFC 9309 (§2.2.4 allows extra records); honoured as extra politeness. Seconds; junk like "soon" (NaN) is ignored.
			if (key === "crawl-delay") {
				const seconds = Number(value);
				if (Number.isFinite(seconds) && seconds >= 0) rules.crawlDelay = seconds;
			}
		}
	}
	return rules;
}

// RFC 9309 §2.2.3: `*` = any characters, a trailing `$` = end of path. Other regex characters are escaped, so `.pdf` means a real dot.
export function ruleMatches(rule: string, path: string): boolean {
	const anchored = rule.endsWith("$");
	const body = anchored ? rule.slice(0, -1) : rule;
	const escaped = body.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
	const pattern = "^" + escaped.replaceAll("*", ".*") + (anchored ? "$" : "");
	return new RegExp(pattern).test(path);
}

// crawlDelay is optional: most sites don't set one. Kept in seconds, as the site wrote it.
export type Rules = { allow: string[]; disallow: string[]; crawlDelay?: number };

// Length of the longest matching rule; -1 = nothing matched. Length is the rule as written, not the part of the path it covered.
export function longestMatch(list: string[], path: string): number {
	let longest = -1;
	for (const rule of list) {
		if (ruleMatches(rule, path) && rule.length > longest) {
			longest = rule.length;
		}
	}
	return longest;
}

// RFC 9309 §2.2.2: the most specific (longest) rule wins; on a tie, Allow wins.
export function isAllowed(rules: Rules, path: string): boolean {
	const allowLength = longestMatch(rules.allow, path);
	const disallowLength = longestMatch(rules.disallow, path);

	if (disallowLength === -1) return true;

	return allowLength >= disallowLength;
}

const cache = new Map<string, Rules>();

export async function canFetch(url: string): Promise<boolean> {
	const { hostname, pathname, search } = new URL(url);
	// Rules match the path plus the query string, so `Disallow: /*?q=` can block search pages.
	const path = pathname + search;

	let rules = cache.get(hostname);
	if (rules === undefined) {
		rules = parseRobots(await fetchRobots(hostname));
		cache.set(hostname, rules);
	}
	return isAllowed(rules, path);
}
