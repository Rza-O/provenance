import { describe, test, expect } from "bun:test";
import { delayFor, setCrawlDelay } from "../src/limiter";

// The maps in limiter.ts live for the whole process, so each test uses its own host to avoid leaking state.
describe("delayFor", () => {
	test("a host with no Crawl-delay gets the default 1 s", () => {
		expect(delayFor("a.example")).toBe(1000);
	});

	test("a longer Crawl-delay is used, in ms", () => {
		setCrawlDelay("b.example", 5);
		expect(delayFor("b.example")).toBe(5000);
	});

	test("a shorter Crawl-delay never makes us faster than 1 s", () => {
		setCrawlDelay("c.example", 0.1);
		expect(delayFor("c.example")).toBe(1000);
	});

	test("one host's delay doesn't change another's", () => {
		setCrawlDelay("d.example", 10);
		expect(delayFor("e.example")).toBe(1000);
	});
});
