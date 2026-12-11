import { describe, expect, it } from "bun:test";
import { linksIn, messageText, pinsIn, truncate } from "./links.ts";

describe("linksIn", () => {
	it("extracts GitHub, GitLab and Linear links with key, label and github parts", () => {
		const text = [
			"see https://github.com/Ticketdoor/monorepo/pull/608 and https://github.com/gtrias/llamos/issues/12,",
			"MR https://gitlab.com/deplayer/sub/deplayer/-/merge_requests/3 plus https://linear.app/ticketdoor/issue/TIC-4597/slug",
		].join("\n");
		expect(linksIn(text)).toEqual([
			{
				key: "gh:ticketdoor/monorepo#608",
				url: "https://github.com/Ticketdoor/monorepo/pull/608",
				kind: "github",
				label: "monorepo#608",
				github: { owner: "Ticketdoor", repo: "monorepo", number: "608" },
			},
			{
				key: "gh:gtrias/llamos#12",
				url: "https://github.com/gtrias/llamos/issues/12",
				kind: "github",
				label: "llamos#12",
				github: { owner: "gtrias", repo: "llamos", number: "12" },
			},
			{
				key: "gl:deplayer/sub/deplayer!3",
				url: "https://gitlab.com/deplayer/sub/deplayer/-/merge_requests/3",
				kind: "gitlab",
				label: "deplayer/sub/deplayer!3",
			},
			{ key: "linear:tic-4597", url: "https://linear.app/ticketdoor/issue/TIC-4597", kind: "linear", label: "TIC-4597" },
		]);
	});

	it("ignores text without supported links", () => {
		expect(linksIn("https://github.com/gtrias/llamos/commit/abc https://example.com/pull/1")).toEqual([]);
	});
});

describe("messageText", () => {
	it("returns string content of user and assistant messages", () => {
		expect(messageText({ role: "user", content: "hi" })).toBe("hi");
		expect(messageText({ role: "assistant", content: "yo" })).toBe("yo");
	});

	it("joins only the text parts of array content", () => {
		const content = [{ type: "text", text: "a" }, { type: "image", text: "x" }, { type: "text", text: "b" }, { type: "text", text: 4 }];
		expect(messageText({ role: "assistant", content })).toBe("a\n\nb\n");
	});

	it("leaves tool output and malformed messages out", () => {
		expect(messageText({ role: "toolResult", content: "https://github.com/a/b/pull/1" })).toBe("");
		expect(messageText({ role: "user" })).toBe("");
		expect(messageText({ role: "user", content: 5 })).toBe("");
		expect(messageText(null)).toBe("");
	});
});

describe("pinsIn", () => {
	it("keeps only string pins", () => {
		expect(pinsIn({ pins: ["a", 1, "b", null] })).toEqual(["a", "b"]);
	});
	it("returns an empty list for missing or malformed data", () => {
		expect(pinsIn(undefined)).toEqual([]);
		expect(pinsIn({})).toEqual([]);
		expect(pinsIn({ pins: "a" })).toEqual([]);
	});
});

describe("truncate", () => {
	it("leaves text that fits and cuts longer text to the width with an ellipsis", () => {
		expect(truncate("abcde", 5)).toBe("abcde");
		expect(truncate("abcdef", 5)).toBe("abcd…");
	});
});
