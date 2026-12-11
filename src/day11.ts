import { Range, sum } from './utils';

const parse = (s: string) =>
	s
		.trim()
		.split('\n')
		.map((l) => {
			const parts = l.split(' if acc ');
			return {
				instruction: parts[0].substring(6).split(' '),
				condition: parts[1]
					? {
							way: parts[1].split(' ')[0],
							limit: parseInt(parts[1].split(' ')[1]),
					  }
					: undefined,
			};
		});

const forwardSingle = (
	r: number,
	instruction: string[],
	condition?: { limit: number; way: string }
) => {
	if (
		condition &&
		((condition.way == '<' && r >= condition.limit) ||
			(condition.way == '>' && r <= condition.limit))
	)
		return r;
	if (instruction[0] == 'acc') return r + parseInt(instruction[2]);
	return parseInt(instruction[0]) - r;
};

export const first = (s: string, position = 2026) =>
	parse(s).reduce(
		(acc, i) => forwardSingle(acc, i.instruction, i.condition),
		position
	);

const backwardsRange = (r: Range, instruction: string[]): Range => {
	if (instruction[0] == 'acc')
		return {
			start: r.start - parseInt(instruction[2]),
			end: r.end - parseInt(instruction[2]),
		};
	return {
		start: parseInt(instruction[0]) - r.end,
		end: parseInt(instruction[0]) - r.start,
	};
};

const regions = (condition?: {
	limit: number;
	way: string;
}): { pass: Range; fail?: Range } => {
	if (!condition) return { pass: { start: -Infinity, end: Infinity } };
	return condition.way == '<'
		? {
				pass: { start: -Infinity, end: condition.limit - 1 },
				fail: { start: condition.limit, end: Infinity },
		  }
		: {
				pass: { start: condition.limit + 1, end: Infinity },
				fail: { start: -Infinity, end: condition.limit },
		  };
};

const intersect = (a: Range, b: Range): Range => ({
	start: Math.max(a.start, b.start),
	end: Math.min(a.end, b.end),
});

const merge = (ranges: Range[]) =>
	ranges
		.sort((a, b) => a.start - b.start)
		.reduce((acc, r) => {
			const last = acc[acc.length - 1];
			if (last && last.end + 1 >= r.start)
				last.end = Math.max(last.end, r.end);
			else acc.push({ ...r });
			return acc;
		}, [] as Range[]);

export const second = (s: string, position = 2026) =>
	parse(s)
		.reverse()
		.reduce(
			(acc, i, n, arr) => {
				const { pass, fail } = regions(i.condition);
				return merge(
					[
						...(fail ? acc.map((r) => intersect(r, fail)) : []),
						...acc.map((r) =>
							intersect(backwardsRange(r, i.instruction), pass)
						),
					].filter((r) => r.start <= r.end)
				);
			},
			[{ start: position, end: position }] as Range[]
		)
		.map((r) => r.end - r.start + 1)
		.reduce(sum, 0);
