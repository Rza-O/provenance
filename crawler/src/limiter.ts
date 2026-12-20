import { CRAWL_DELAY_MS } from "./config";

const lastHit = new Map<string, number>();
const delays = new Map<string, number>();

export function setCrawlDelay(host: string, seconds: number): void {
	delays.set(host, Math.max(CRAWL_DELAY_MS, seconds * 1000));
}

export function delayFor(host: string): number {
	return delays.get(host) ?? CRAWL_DELAY_MS;
}

// Not safe for parallel callers: they would race on lastHit.
export async function waitTurn(host: string): Promise<void> {
	const last = lastHit.get(host) ?? 0;
	const wait = last + delayFor(host) - Date.now();

	if (wait > 0) await Bun.sleep(wait);

	lastHit.set(host, Date.now());
}
