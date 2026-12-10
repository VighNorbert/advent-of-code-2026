import { max, product, range, sum } from './utils';

const parse = (s: string) =>
	s
		.trim()
		.split('\n\n')
		.map((map) => map.split('\n').map((l) => l.split('')));

const copyMap = (map: string[][]) => [...map.map((line) => [...line])];

const dirs = [
	{ dx: 0, dy: -1 },
	{ dx: 0, dy: 1 },
	{ dx: -1, dy: 0 },
	{ dx: 1, dy: 0 },
];

const recursiveDFS: (
	map: string[][],
	pos: { x: number; y: number }
) => number | undefined = (map: string[][], pos: { x: number; y: number }) =>
	dirs
		.map((d) => {
			const newPos = { x: pos.x + d.dx, y: pos.y + d.dy };
			const cell = map[newPos.y][newPos.x];
			if (cell == 'S') return 1;
			if (cell == '.') {
				const mapCopy = copyMap(map);
				mapCopy[pos.y][pos.x] = 'x';
				const subresult = recursiveDFS(mapCopy, newPos);
				if (subresult) return 1 + subresult;
			}
			return undefined;
		})
		.reduce((acc, pos) => acc || pos, undefined);
export const first = (s: string) =>
	parse(s)
		.map((map) =>
			map[1]
				.map((c, x) => ({ c, x }))
				.filter((c) => c.c == '@')
				.map((c) => recursiveDFS(map, { x: c.x, y: 1 })!)
				.reduce(sum)
		)
		.reduce(product, 1);

const buildArea = (map: string[][], start: { x: number; y: number }) => {
	const cells = [start];
	const index = new Map<string, number>([[`${start.x},${start.y}`, 0]]);
	for (const c of cells)
		dirs
			.map((d) => ({ x: c.x + d.dx, y: c.y + d.dy }))
			.filter((p) => map[p.y][p.x] != '#' && !index.has(`${p.x},${p.y}`))
			.forEach((p) => {
				index.set(`${p.x},${p.y}`, cells.length);
				cells.push(p);
			});
	return {
		size: cells.length,
		move: cells.map((c, i) =>
			dirs.map((d) => index.get(`${c.x + d.dx},${c.y + d.dy}`) ?? i)
		),
		shelter: cells.map((c) => map[c.y][c.x] == 'S'),
	};
};

type Area = ReturnType<typeof buildArea>;

const pairTable = (a: Area, b: Area) => {
	const states = range(0, a.size * b.size - 1);
	const split = (s: number) => [Math.floor(s / b.size), s % b.size];

	const pred = states.map((): number[] => []);
	states.forEach((s) => {
		const [i, j] = split(s);
		dirs.forEach((_, d) => pred[a.move[i][d] * b.size + b.move[j][d]].push(s));
	});

	const dist = states
		.map(split)
		.map(([i, j]) => (a.shelter[i] && b.shelter[j] ? 0 : Infinity));
	const queue = states.filter((s) => dist[s] == 0);
	for (const t of queue)
		pred[t].forEach((s) => {
			if (dist[s] != Infinity) return;
			dist[s] = dist[t] + 1;
			queue.push(s);
		});
	return dist;
};

const multiBFS = (map: string[][], robots: { x: number; y: number }[]) => {
	const areas = robots.map((r) => buildArea(map, r));
	const mult = areas.map((_, r) =>
		areas.slice(0, r).reduce((acc, a) => acc * a.size, 1)
	);
	const encode = (idx: number[]) =>
		idx.reduce((acc, i, r) => acc + i * mult[r], 0);
	const decode = (state: number) =>
		areas.map((a, r) => Math.floor(state / mult[r]) % a.size);
	const isGoal = (state: number) =>
		decode(state).every((i, r) => areas[r].shelter[i]);

	const pairs = areas.map((a, i) =>
		areas.map((b, j) => (j > i ? pairTable(a, b) : []))
	);
	const h = (idx: number[]) =>
		pairs
			.flatMap((row, i) =>
				row.map((table, j) =>
					j > i ? table[idx[i] * areas[j].size + idx[j]] : 0
				)
			)
			.reduce(max, 0);

	for (let limit = h(decode(0)); ; limit++) {
		const seen = new Set([0]);
		let states = [0];
		for (let steps = 0; states.length > 0; steps++) {
			if (states.some(isGoal)) return steps;
			states = states.flatMap((state) => {
				const idx = decode(state);
				return dirs
					.map((_, d) => idx.map((i, r) => areas[r].move[i][d]))
					.map((newIdx) => [encode(newIdx), newIdx] as const)
					.filter(
						([s, newIdx]) =>
							!seen.has(s) && steps + 1 + h(newIdx) <= limit && seen.add(s)
					)
					.map(([s]) => s);
			});
		}
	}
};

export const second = (s: string) =>
	parse(s)
		.map((map) => {
			const robots = map[1]
				.map((c, x) => ({ c, x }))
				.filter((c) => c.c == '@')
				.map((c) => ({ x: c.x, y: 1 }));

			return multiBFS(map, robots)!;
		})
		.reduce(product, 1);
