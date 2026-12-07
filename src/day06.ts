const parse = (s: string) =>
	s
		.trim()
		.split('\n')
		.map((l) =>
			l
				.split('-')
				.map((x) => x.split(',').map(Number))
				.flat()
		);

const buildLights = (s: string) => {
	let lights: { id: number; neighbors: Set<number> }[] = [];
	const index = new Map<number, number>();
	parse(s).forEach(([id, ...neighbors]) => {
		let li: number;
		if (index.has(id)) {
			li = index.get(id)!;
		} else {
			lights.push({ id: id, neighbors: new Set() });
			li = lights.length - 1;
			index.set(id, li);
		}
		neighbors.forEach((n) => {
			lights[li].neighbors.add(n);
			if (index.has(n)) {
				const ln = index.get(n)!;
				lights[ln].neighbors.add(id);
			} else {
				lights.push({ id: n, neighbors: new Set([id]) });
				index.set(n, lights.length - 1);
			}
		});
	});
	return lights;
};

function findCenter(lightsInput: { id: number; neighbors: Set<number> }[]) {
	let lights = [...lightsInput.map((l) => ({ ...l }))];
	while (lights.length > 1) {
		lights.sort((a, b) => a.neighbors.size - b.neighbors.size);
		const minNeigh = lights[0].neighbors.size;
		const idxToRemove = lights
			.filter((l) => l.neighbors.size == minNeigh)
			.map((l) => l.id);
		lights = lights
			.filter((l) => l.neighbors.size > minNeigh)
			.map((l) => {
				l.neighbors = new Set(
					Array.from(l.neighbors).filter(
						(i) => !idxToRemove.includes(i)
					)
				);
				return l;
			});
	}
	return lights[0];
}

export const first = (s: string) => {
	let lights: { id: number; neighbors: Set<number> }[] = buildLights(s);
	return findCenter(lights).id;
};

export const findDist = (
	lights: {
		id: number;
		neighbors: Set<number>;
	}[],
	idA: number,
	idB: number
) => {
	let layer = new Set([idA]);
	let dist = 0;
	while (!layer.has(idB)) {
		const layerLights = Array.from(layer);
		layer = new Set();
		layerLights.forEach((ll) => {
			lights
				.find((l) => ll == l.id)
				?.neighbors.forEach((i) => layer.add(i));
		});
		dist++;
	}
	return dist;
};

const getCoordsInDist = (from: { y: number; x: number }, dist: number) => {
	const results: { y: number; x: number }[] = [];
	for (let dx = -dist; dx <= dist; dx++) {
		const dy = dist - Math.abs(dx);
		results.push({ y: from.y + dy, x: from.x + dx });
		if (dy != 0) {
			results.push({ y: from.y - dy, x: from.x + dx });
		}
	}
	return results;
};

const coordsToString = ({ x, y }: { x: number; y: number }) => `${x},${y}`;

const getCommon = (sets: string[][]) =>
	sets[0].filter((item) => sets.every((set) => set.includes(item)));

export const second = (
	s: string,
	targetId = 2026,
	knownCoords = [
		{ id: 1, coords: { y: 30, x: 47 } },
		{ id: 2, coords: { y: 59, x: 29 } },
		{ id: 3, coords: { y: 35, x: 56 } },
	]
) => {
	const lights: {
		id: number;
		neighbors: Set<number>;
	}[] = buildLights(s);
	const distances = knownCoords.map((kc) => ({
		...kc,
		dist: findDist(lights, kc.id, targetId),
	}));
	const candidates = distances.map((d) =>
		getCoordsInDist(d.coords, d.dist).map(coordsToString)
	);
	// For simplification, it's one of the found results. It could be pinpointed but this was enough.
	return getCommon(candidates);
};
