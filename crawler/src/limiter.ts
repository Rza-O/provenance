import { CRAWL_DELAY_MS } from "./config";

// lastHit = when each host was last requested; delays = how long to wait between its requests (ms).
const lastHit = new Map<string, number>();
const delays = new Map<string, number>();

// robots.txt gives seconds; stored in ms. Never faster than CRAWL_DELAY_MS, whatever the site allows.
export function setCrawlDelay(host: string, seconds: number): void {
	delays.set(host, Math.max(CRAWL_DELAY_MS, seconds * 1000));
}

export function delayFor(host: string): number {
	return delays.get(host) ?? CRAWL_DELAY_MS;
}

// Steady per-host gap (leaky-bucket style), so a site never sees a burst. Assumes one caller at a time: parallel workers would race on lastHit.
export async function waitTurn(host: string): Promise<void> {
	const last = lastHit.get(host) ?? 0;
	const wait = last + delayFor(host) - Date.now();

	if (wait > 0) await Bun.sleep(wait);

	lastHit.set(host, Date.now());
}
