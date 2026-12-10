// The sample run every part of the page replays: one agent fixing a flaky refund test in a fictional "payments-api" repo.
// The terminal, the beams, the trace list, the tickers and the scrubber all read these same steps, so they never disagree.
export type Tool = 'repo' | 'tests' | 'db' | 'browser';
export type Step = { tool: Tool; verb: string; target: string; meta: string; at: number; tokens: number; fail?: boolean };

export const RUN = {
  id: 'tr_8f2c41', repo: 'payments-api', branch: 'main', task: 'fix the flaky refund test', started: '14:02:11',
  command: 'relay record -- agent "fix the flaky refund test"', wall: 112,
};

// `at` = seconds into the real run (for the scrubber); `tokens` = running total after the step
export const STEPS: Step[] = [
  { tool: 'repo', verb: 'read', target: 'src/refunds/refund.service.ts', meta: '212 lines', at: 2, tokens: 1204 },
  { tool: 'repo', verb: 'grep', target: '"settleRefund" src/', meta: '14 hits', at: 6, tokens: 2980 },
  { tool: 'tests', verb: 'test', target: 'pnpm vitest refunds', meta: '1 failed', at: 15, tokens: 4410, fail: true },
  { tool: 'repo', verb: 'read', target: 'test/refunds.spec.ts:88', meta: '44 lines', at: 27, tokens: 5736 },
  { tool: 'db', verb: 'query', target: "select status from refunds where id='rf_2291'", meta: '1 row', at: 38, tokens: 7012 },
  { tool: 'repo', verb: 'edit', target: 'src/refunds/refund.service.ts', meta: '+6 −2', at: 55, tokens: 9388 },
  { tool: 'tests', verb: 'test', target: 'pnpm vitest refunds', meta: '24 passed', at: 71, tokens: 11170 },
  { tool: 'browser', verb: 'open', target: 'localhost:3000/admin/refunds', meta: '200 · 1.4 s', at: 96, tokens: 12408 },
];

export const TOOL_LABEL: Record<Tool, string> = { repo: 'repo', tests: 'tests', db: 'database', browser: 'browser' };
export const TOOL_ICON: Record<Tool, string> = {
  repo: 'solar:folder-with-files-linear', tests: 'solar:test-tube-linear', db: 'solar:database-linear', browser: 'solar:window-frame-linear',
};

// Page timing, fitted to the reel's voiceover (seconds from tour start):
//   0-2.3 headline inks, terminal waits at the prompt | 2.3-4.6 terminal types the run ("terminal khud type karta hai"
//   3.2-4.2) | 4.6-5.1 scroll to the viewer | 5.1-7.6 beams fire tool by tool ("beams ek-ek tool tak jaati hain" 4.8-6.2)
//   | 7.6-9 pricing. For a visitor without the tour the same numbers apply from page load and from the scroll trigger.
export const TERM_AT = 2.3;                // the terminal starts typing
export const TYPE_MS = 11;                 // per character of RUN.command
export const REC_AT = TERM_AT + (RUN.command.length * TYPE_MS) / 1000;   // command entered: the REC light comes on
export const REPLAY_TRIGGER = 0.5;         // the viewer's run starts when its top passes half the viewport
/** replay timing: step i fires at start + LEAD + i * GAP (seconds of tour time; start = when the trigger fired) */
export const LEAD = 0.25, GAP = 0.28, SAVE_AFTER = 0.28;
export const fireTime = (start: number, i: number) => start + LEAD + i * GAP;
export const savedTime = (start: number) => fireTime(start, STEPS.length - 1) + SAVE_AFTER;
export const stepsDone = (start: number, t: number) => (start < 0 || t < 0 ? 0 : STEPS.filter((_, i) => t >= fireTime(start, i)).length);
