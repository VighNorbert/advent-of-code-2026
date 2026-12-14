import { range } from './utils';

interface Room {
	name: string;
	recursiveMap: string[];
	mundaneMap: string[];
}

const parse = (s: string): Room[] =>
	s
		.trim()
		.split('\n\n\n')
		.map((room) => {
			const parts = room.split('\n\n');
			return {
				name: parts[0].substring(6, 7),
				recursiveMap: parts[1].split('\n'),
				mundaneMap: parts[2].split('\n'),
			};
		});

type DoorMatrix = number[][];
type Pos = { x: number; y: number };

const N = 0,
	E = 1,
	S = 2,
	W = 3;

const doorCells = (n: number): Pos[] => {
	const mid = Math.floor(n / 2);
	return [
		{ x: mid, y: 0 }, // N
		{ x: n - 1, y: mid }, // E
		{ x: mid, y: n - 1 }, // S
		{ x: 0, y: mid }, // W
	];
};

const dirs = [
	{ dx: 0, dy: -1 }, // N
	{ dx: 1, dy: 0 }, // E
	{ dx: 0, dy: 1 }, // S
	{ dx: -1, dy: 0 }, // W
];

const opposite = (door: number) => (door + 2) % 4;

const inBounds = (n: number, p: Pos) =>
	p.x >= 0 && p.x < n && p.y >= 0 && p.y < n;

const bfsGrid = (grid: string[], start: Pos) => {
	const n = grid.length;
	const dist = new Map<string, number>();
	if (grid[start.y][start.x] != '.') return dist;
	dist.set(`${start.x},${start.y}`, 0);
	const cells = [start];
	for (const c of cells)
		dirs
			.map((d) => ({ x: c.x + d.dx, y: c.y + d.dy }))
			.filter(
				(p) =>
					inBounds(n, p) &&
					grid[p.y][p.x] == '.' &&
					!dist.has(`${p.x},${p.y}`)
			)
			.forEach((p) => {
				dist.set(`${p.x},${p.y}`, dist.get(`${c.x},${c.y}`)! + 1);
				cells.push(p);
			});
	return dist;
};

const mundaneMatrix = (mundaneMap: string[]): DoorMatrix => {
	const doors = doorCells(mundaneMap.length);
	return doors.map((from) => {
		const dist = bfsGrid(mundaneMap, from);
		return doors.map((to) => dist.get(`${to.x},${to.y}`) ?? Infinity);
	});
};

const key = (p: Pos, door: number) => `${p.x},${p.y},${door}`;
const fromKey = (k: string) => {
	const [x, y, door] = k.split(',').map(Number);
	return { x, y, door };
};

const heapPush = (heap: [number, string][], item: [number, string]) => {
	heap.push(item);
	let i = heap.length - 1;
	while (i > 0) {
		const parent = (i - 1) >> 1;
		if (heap[parent][0] <= heap[i][0]) break;
		[heap[parent], heap[i]] = [heap[i], heap[parent]];
		i = parent;
	}
};
const heapPop = (heap: [number, string][]): [number, string] => {
	const top = heap[0];
	const last = heap.pop()!;
	if (heap.length > 0) {
		heap[0] = last;
		let i = 0;
		for (;;) {
			const [l, r] = [2 * i + 1, 2 * i + 2];
			let smallest = i;
			if (l < heap.length && heap[l][0] < heap[smallest][0]) smallest = l;
			if (r < heap.length && heap[r][0] < heap[smallest][0]) smallest = r;
			if (smallest == i) break;
			[heap[smallest], heap[i]] = [heap[i], heap[smallest]];
			i = smallest;
		}
	}
	return top;
};

const dijkstra = (
	start: string,
	neighbours: (k: string) => [string, number][]
) => {
	const dist = new Map<string, number>([[start, 0]]);
	const heap: [number, string][] = [[0, start]];
	while (heap.length > 0) {
		const [d, u] = heapPop(heap);
		if (d > dist.get(u)!) continue;
		neighbours(u)
			.filter(([v, cost]) => d + cost < (dist.get(v) ?? Infinity))
			.forEach(([v, cost]) => {
				dist.set(v, d + cost);
				heapPush(heap, [d + cost, v]);
			});
	}
	return dist;
};

const levelUp = (
	template: string[],
	matrices: Map<string, DoorMatrix>
): DoorMatrix => {
	const n = template.length;
	const neighbours = (k: string): [string, number][] => {
		const { x, y, door } = fromKey(k);
		const m = matrices.get(template[y][x])!;
		const inside = [N, E, S, W]
			.filter((d) => d != door && m[door][d] < Infinity)
			.map((d): [string, number] => [key({ x, y }, d), m[door][d]]);
		const next = { x: x + dirs[door].dx, y: y + dirs[door].dy };
		return inBounds(n, next)
			? [...inside, [key(next, opposite(door)), 1]]
			: inside;
	};
	const doors = doorCells(n);
	return doors.map((from, i) => {
		const dist = dijkstra(key(from, i), neighbours);
		return doors.map((to, j) => dist.get(key(to, j)) ?? Infinity);
	});
};

export const first = (s: string, recursiveSteps = 8, startingRoom = 'T') => {
	const rooms = parse(s);
	return range(0, recursiveSteps)
		.reduce(
			(matrices) =>
				new Map<string, DoorMatrix>(
					rooms.map((room) => [
						room.name,
						levelUp(room.recursiveMap, matrices),
					])
				),
			new Map<string, DoorMatrix>(
				rooms.map((room) => [room.name, mundaneMatrix(room.mundaneMap)])
			)
		)
		.get(startingRoom)![W][E];
};
