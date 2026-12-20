import { describe, test, expect } from "bun:test";
import { ruleMatches } from "../src/robots";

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
		expect(ruleMatches("/*/files", "/files/")).toBe(false);
	});

	test("* can cover slashes", () => {
		expect(ruleMatches("/*.pdf", "/a/b/report.pdf")).toBe(true);
	});

	test("$ means the path must end there", () => {
		expect(ruleMatches("/*.pdf$", "/report/.pdf?x=1")).toBe(false);
		expect(ruleMatches("/*.pdf$", "/report.pdf")).toBe(true);
	});

	test("* can match nothing", () => {
		expect(ruleMatches("/a*", "/a")).toBe(true);
	});

	test("a dot is a real dot, not any 'character'", () => {
		expect(ruleMatches("/*.pdf", "/xpdf")).toBe(false);
	});
});
