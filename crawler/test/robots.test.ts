import { describe, test, expect } from "bun:test";
import { ruleMatches, isAllowed, parseRobots } from "../src/robots";

// RFC 9309 §2.2.3 wildcards. Each test fails if one piece of ruleMatches is removed.
describe("ruleMatches", () => {
	test("plain prefix matches", () => {
		expect(ruleMatches("/docs/", "/docs/install")).toBe(true);
	});

	test("plain prefix does not match another path", () => {
		expect(ruleMatches("/docs/", "/blog/")).toBe(false);
	});

	test("* stands for any characters", () => {
		expect(ruleMatches("/*/files/", "/en-US/files/a.png")).toBe(true);
	});

	test("text after * must still be there", () => {
		expect(ruleMatches("/*/files/", "/files/")).toBe(false);
	});

	test("* can cover slashes", () => {
		expect(ruleMatches("/*.pdf", "/a/b/report.pdf")).toBe(true);
	});

	test("$ means the path must end there", () => {
		expect(ruleMatches("/*.pdf$", "/report.pdf?x=1")).toBe(false);
		expect(ruleMatches("/*.pdf$", "/report.pdf")).toBe(true);
	});

	test("* can match nothing", () => {
		expect(ruleMatches("/a*", "/a")).toBe(true);
	});

	test("a dot is a real dot, not any 'character'", () => {
		expect(ruleMatches("/*.pdf", "/xpdf")).toBe(false);
	});
});

// RFC 9309 §2.2.2 precedence, using the RFC's own §5.2 example.
describe("isAllowed", () => {
	const rules = {
		allow: ["/example/page/"],
		disallow: ["/example/page/disallowed.gif", "/private/"],
	};

	test("no rule matches -> allowed", () => {
		expect(isAllowed(rules, "/blog")).toBe(true);
	});

	test("only a disallow matches -> blocked", () => {
		expect(isAllowed(rules, "/private/x")).toBe(false);
	});

	test("longer disallow beats shorter allow", () => {
		expect(isAllowed(rules, "/example/page/disallowed.gif")).toBe(false);
	});

	test("allow wins where only it matches", () => {
		expect(isAllowed(rules, "/example/page/other.html")).toBe(true);
	});

	test("longer allow beats shorter disallow", () => {
		const r = { allow: ["/docs/public"], disallow: ["/docs/"] };
		expect(isAllowed(r, "/docs/public/a")).toBe(true);
		expect(isAllowed(r, "/docs/secret")).toBe(false);
	});

	test("tie in length -> allow wins", () => {
		const r = { allow: ["/page"], disallow: ["/page"] };
		expect(isAllowed(r, "/page")).toBe(true);
	});

	test("wildcards work inside isAllowed", () => {
		const r = { allow: [], disallow: ["/*/files/"] };
		expect(isAllowed(r, "/en-US/files/a.png")).toBe(false);
	});
});

// The last test is DISALLOW_ALL from config.ts, used when robots.txt is unreachable: it must keep blocking.
describe("parseRobots", () => {
	test("collects Allow and Disallow for *", () => {
		const text = [
			"User-agent: *",
			"Allow: /example/page/",
			"Disallow: /example/page/disallowed.gif",
		].join("\n");
		expect(parseRobots(text)).toEqual({
			allow: ["/example/page/"],
			disallow: ["/example/page/disallowed.gif"],
		});
	});

	test("ignores groups for other bots", () => {
		const text = ["User-agent: Googlebot", "Allow: /g/", "Disallow: /x/"].join("\n");
		expect(parseRobots(text)).toEqual({ allow: [], disallow: [] });
	});

	test("an empty Disallow adds no rule", () => {
		const text = ["User-agent: *", "Disallow:"].join("\n");
		expect(parseRobots(text)).toEqual({ allow: [], disallow: [] });
	});

	test("the block-everything default still blocks everything", () => {
		expect(parseRobots("User-agent: *\nDisallow: /")).toEqual({ allow: [], disallow: ["/"] });
	});

	test("reads Crawl-delay in seconds", () => {
		const text = ["User-agent: *", "Crawl-delay: 5"].join("\n");
		expect(parseRobots(text).crawlDelay).toBe(5);
	});

	test("Crawl-delay can be a decimal", () => {
		const text = ["User-agent: *", "Crawl-delay: 0.5"].join("\n");
		expect(parseRobots(text).crawlDelay).toBe(0.5);
	});

	test("ignores another bot's Crawl-delay", () => {
		const text = ["User-agent: Googlebot", "Crawl-delay: 30"].join("\n");
		expect(parseRobots(text).crawlDelay).toBeUndefined();
	});

	test("ignores a Crawl-delay that isn't a number", () => {
		const text = ["User-agent: *", "Crawl-delay: soon"].join("\n");
		expect(parseRobots(text).crawlDelay).toBeUndefined();
	});
});
