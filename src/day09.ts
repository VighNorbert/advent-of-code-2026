import { sum } from './utils';

const parse = (s: string) =>
	s
		.trim()
		.split('\n')
		.map((l) => l.split(''));

const connectionMap: {
	[key: string]: {
		bottom?: boolean;
		top?: boolean;
		left?: boolean;
		right?: boolean;
	};
} = {
	'|': { bottom: true, top: true },
	'-': { left: true, right: true },
	F: { bottom: true, right: true },
	'7': { bottom: true, left: true },
	L: { top: true, right: true },
	J: { top: true, left: true },
};

const deltasMap = {
	bottom: { dy: 1, dx: 0 },
	top: { dy: -1, dx: 0 },
	left: { dy: 0, dx: -1 },
	right: { dy: 0, dx: 1 },
};

const valueMap = {
	'|': 2,
	'-': 3,
	F: 5,
	'7': 7,
	L: 11,
	J: 13,
};

const directions = ['bottom', 'top', 'left', 'right'];
type Dir = 'bottom' | 'top' | 'left' | 'right';

const reverseDir: (dir: Dir) => Dir = (dir: Dir) => {
	switch (dir) {
		case 'bottom':
			return 'top';
		case 'top':
			return 'bottom';
		case 'left':
			return 'right';
		case 'right':
			return 'left';
	}
};

const isConnected = (map: string[][], y: number, x: number, dir: Dir) => {
	if (y < 0 || y >= map.length || x < 0 || x >= map[0].length) return false;
	const char = map[y][x];
	if (char == '#') return false;
	if (char == '.') return undefined;
	return connectionMap[char][reverseDir(dir)] ?? false;
};

const evaluate = (map: string[][]) =>
	map
		.map((line, y) =>
			line.map((cell, x) =>
				Object.keys(valueMap).includes(cell)
					? valueMap[cell as keyof typeof valueMap] *
					  (1 + y + x * 1000)
					: 0
			)
		)
		.flat()
		.reduce(sum);

const fillKnown = (map: string[][]) => {
	let changed = true;
	while (changed) {
		changed = false;
		for (let y = 0; y < map.length; y++) {
			for (let x = 0; x < map[0].length; x++) {
				if (map[y][x] !== '.') continue;
				const connections = directions
					.map((dir) => dir as Dir)
					.map((dir) => {
						const { dx, dy } = deltasMap[dir];
						return {
							dir,
							connected: isConnected(map, y + dy, x + dx, dir),
						};
					});
				const connectedCells = connections
					.filter((d) => d.connected)
					.map((d) => d.dir);
				const disconnectedCells = connections
					.filter((d) => d.connected === false)
					.map((d) => d.dir);
				if (connectedCells.length == 2) {
					Object.keys(connectionMap).forEach((k) => {
						if (
							connectedCells.every(
								(c) => connectionMap[k][c as Dir]
							)
						) {
							map[y][x] = k;
						}
					});
					changed = true;
				} else if (disconnectedCells.length == 2) {
					Object.keys(connectionMap).forEach((k) => {
						if (
							!disconnectedCells.some(
								(c) => connectionMap[k][c as Dir]
							)
						) {
							map[y][x] = k;
						}
					});
					changed = true;
				}
			}
		}
	}
	return map;
};

export const first = (s: string) => {
	let map = parse(s);
	map = fillKnown(map);
	return evaluate(map);
};

const hasPrematureLoop = (map: string[][]) => {
	const h = map.length;
	const w = map[0].length;
	const totalCells = map.flat().filter((c) => c !== '#').length;
	const visited = new Set<string>();

	for (let sy = 0; sy < h; sy++) {
		for (let sx = 0; sx < w; sx++) {
			const start = map[sy][sx];
			if (!connectionMap[start] || visited.has(`${sy},${sx}`)) continue;

			let y = sy;
			let x = sx;
			let cameFrom: Dir | undefined;
			let length = 0;
			let closed = false;

			while (true) {
				visited.add(`${y},${x}`);
				length++;
				const exits = (
					Object.keys(connectionMap[map[y][x]]) as Dir[]
				).filter((d) => d !== cameFrom);
				const dir = exits[0];
				const { dx, dy } = deltasMap[dir];
				if (isConnected(map, y + dy, x + dx, dir) !== true) break;
				y += dy;
				x += dx;
				cameFrom = reverseDir(dir);
				if (y === sy && x === sx) {
					closed = true;
					break;
				}
			}

			if (closed && length < totalCells) return true;
		}
	}
	return false;
};

const copyMap = (map: string[][]) => [...map.map((line) => [...line])];

const hasUnfilledCells = (map: string[][]) =>
	map.flat().some((cell) => cell == '.');

const cellIsBroken = (map: string[][], y: number, x: number) => {
	const tile = connectionMap[map[y][x]];
	if (!tile) return false;
	return directions
		.map((dir) => dir as Dir)
		.some((dir) => {
			const { dx, dy } = deltasMap[dir];
			const neighbour = isConnected(map, y + dy, x + dx, dir);
			if (neighbour === undefined) return false;
			return neighbour !== (tile[dir] ?? false);
		});
};

const tryUnknown: (map: string[][], trial: string) => false | string[][] = (
	map: string[][],
	trial: string
) => {
	const y = map.findIndex((line) => line.some((cell) => cell == '.'));
	const x = map[y].findIndex((cell) => cell == '.');
	map[y][x] = trial;
	if (cellIsBroken(map, y, x)) return false;
	map = fillKnown(map);
	if (hasPrematureLoop(map)) return false;
	if (!hasUnfilledCells(map)) return map;
	for (let dir of ['|', '-', 'F', '7', 'L', 'J']) {
		const subtrial = tryUnknown(copyMap(map), dir);
		if (subtrial !== false) return subtrial;
	}
	return false;
};

export const second = (s: string) => {
	let map = parse(s);
	map = fillKnown(map);
	while (hasUnfilledCells(map)) {
		for (let dir of ['|', '-', 'F', '7', 'L', 'J']) {
			const trial = tryUnknown(copyMap(map), dir);
			if (trial === false) continue;
			map = trial;
			break;
		}
	}
	return evaluate(map);
};
