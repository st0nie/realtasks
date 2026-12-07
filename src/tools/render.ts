// TUI renderers for the task tools: name tasks by label and show human durations.

import type { Theme } from "@earendil-works/pi-coding-agent";
import { Text, type Component } from "@earendil-works/pi-tui";
import type { Runtime } from "../runtime.ts";
import { formatDuration, oneLine } from "../text.ts";

/** Human duration for a millisecond cap: 600000 → "10m", 1500 → "1.5s". */
export function humanMs(ms: number): string {
	if (ms < 1000) return `${Math.round(ms)}ms`;
	if (ms < 10_000 && ms % 1000 !== 0) return `${(ms / 1000).toFixed(1)}s`;
	const s = Math.round(ms / 1000);
	if (s < 60) return `${s}s`;
	if (s % 3600 === 0) return `${s / 3600}h`;
	if (s % 60 === 0) return `${s / 60}m`;
	return formatDuration(ms);
}

/** `npm test (b7f3k9a2)`, or just the id when the task is unknown. */
export function taskName(rt: Runtime, id: unknown): string {
	if (typeof id !== "string" || !id) return "…";
	if (id === "all") return "all running tasks";
	try {
		const t = rt.manager.resolve(id);
		return `${oneLine(t.rec.label, 50)} (${t.rec.id})`;
	} catch {
		return id;
	}
}

/** Short visible preview of text sent with task_input. */
export function inputPreview(text: unknown, keys: unknown, eof: unknown): string {
	const parts: string[] = [];
	if (typeof text === "string") {
		const shown = text.replace(/\\r|\\n/g, "⏎").replace(/\\x03/g, "^C").replace(/\\x04/g, "^D");
		parts.push(`"${shown.length > 40 ? `${shown.slice(0, 39)}…` : shown}"`);
	}
	if (Array.isArray(keys) && keys.length) parts.push(`keys ${keys.join(" ")}`);
	if (eof === true) parts.push("EOF");
	return parts.join(" + ");
}

export function callLine(th: Theme, tool: string, name: string, extra?: string): Component {
	const head = th.fg("toolTitle", th.bold(tool));
	const tail = extra ? th.fg("muted", ` · ${extra}`) : "";
	return new Text(`${head} ${th.fg("accent", name)}${tail}`, 0, 0);
}

/** Details task_output returns. */
export interface ReadDetails {
	label: string;
	id: string;
	status: string;
	exitCode?: number;
	/** The agent's cursor after the read (unchanged by a peek). */
	cursor: number;
}

/** Collapsed task_output row: `· npm test completed exit 0`. */
export function statusRow(d: ReadDetails, th: Theme): string {
	const code = d.exitCode !== undefined ? ` exit ${d.exitCode}` : "";
	return `${th.fg("dim", "·")} ${d.label} ${d.status}${code}`;
}
