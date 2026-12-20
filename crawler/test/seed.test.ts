import { describe, test, expect } from "bun:test";
import { makeAllowList } from "../src/seed";

describe("makeAllowList", () => {
	const isAllowed = makeAllowList(["https://aws.amazon.com/builders-library/", "https://jvns.ca/"]);

	test("a page under a seed path is allowed", () => {
		expect(isAllowed("https://aws.amazon.com/builders-library/timeouts-retries/")).toBe(true);
	});

	test("the same host outside the seed path is not", () => {
		expect(isAllowed("https://aws.amazon.com/pricing/")).toBe(false);
	});

	test("a seed of / allows the whole host", () => {
		expect(isAllowed("https://jvns.ca/blog/2024/a-post/")).toBe(true);
	});

	test("other hosts are not allowed", () => {
		expect(isAllowed("https://example.com/builders-library/")).toBe(false);
	});

	test("an invalid URL is not allowed", () => {
		expect(isAllowed("not a url")).toBe(false);
	});
});
