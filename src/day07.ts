type Coord = {
	name: string;
	instruction?: 'diff' | 'between';
	diff?: { x: number; y: number };
	coords?: { x: number; y: number };
	depends: string[];
};

const parse = (s: string) =>
	s
		.trim()
		.split('\n')
		.map((l): Coord => {
			const [name, inst] = l.split(' is ');
			return {
				name,
				instruction: inst.startsWith('between') ? 'between' : 'diff',
				diff: inst.includes('from')
					? {
							x: parseInt(inst.split(',')[0]),
							y: parseInt(inst.split(',')[1].split(' ')[0]),
					  }
					: undefined,
				coords: inst.startsWith('at ')
					? {
							x: inst.substring(3).split(',').map(Number)[0],
							y: inst.substring(3).split(',').map(Number)[1],
					  }
					: undefined,
				depends: inst.startsWith('between')
					? inst.substring(8).split(' and ')
					: inst.includes('from')
					? [inst.split(' ')[inst.split(' ').length - 1]]
					: [],
			};
		});

export const first = (s: string, target = 'SHOVEL') => {
	let coords = parse(s);
	const solvedCoords = coords.filter((c) => c.coords != undefined);
	while (1) {
		coords = coords.filter((c) => c.coords == undefined);
		coords.forEach((c) => {
			if (
				c.depends.some(
					(d) => !solvedCoords.map((c) => c.name).includes(d)
				)
			)
				return;

			if (c.instruction == 'between') {
				const deps = c.depends.map(
					(d) => solvedCoords.find((sc) => sc.name == d)!
				);
				c.coords = {
					x: (deps[0]!.coords!.x + deps[1]!.coords!.x) / 2,
					y: (deps[0]!.coords!.y + deps[1]!.coords!.y) / 2,
				};
			} else {
				const dep = solvedCoords.find((sc) => sc.name == c.depends[0])!;
				c.coords = {
					x: dep.coords!.x + c.diff!.x,
					y: dep.coords!.y + c.diff!.y,
				};
			}
			solvedCoords.push(c);
		});
		if (solvedCoords.map((c) => c.name).includes(target)) {
			break;
		}
	}
	const result = solvedCoords.find((sc) => sc.name == target)!;
	return `${result.coords!.x},${result.coords!.y}`;
};

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

type Row = { c: Map<number, number>; x: number; y: number };

const add = (m: Map<number, number>, k: number, v: number) => {
	const sum = (m.get(k) ?? 0) + v;
	if (sum) m.set(k, sum);
	else m.delete(k);
};

const eliminate = (row: Row, k: number, eq: Row) => {
	const f = row.c.get(k);
	if (!f) return;
	const p = eq.c.get(k)!;
	const g = gcd(f, p);
	row.c.forEach((v, i) => row.c.set(i, (v * p) / g));
	eq.c.forEach((v, i) => add(row.c, i, (-v * f) / g));
	row.x = (row.x * p - eq.x * f) / g;
	row.y = (row.y * p - eq.y * f) / g;
	let d = gcd(row.x, row.y);
	row.c.forEach((v) => (d = gcd(d, v)));
	if (d > 1) {
		row.c.forEach((v, i) => row.c.set(i, v / d));
		row.x /= d;
		row.y /= d;
	}
};

export const second = (s: string, target = 'X') => {
	const ids = new Map<string, number>();
	const id = (name: string) => {
		if (!ids.has(name)) ids.set(name, ids.size);
		return ids.get(name)!;
	};

	const equations = new Map<number, Row>();
	parse(s).forEach((c) => {
		const row: Row = { c: new Map(), x: 0, y: 0 };
		add(row.c, id(c.name), 1);
		if (c.coords != undefined) {
			row.x = c.coords.x;
			row.y = c.coords.y;
		} else if (c.instruction == 'between') {
			add(row.c, id(c.name), 1);
			c.depends.forEach((d) => add(row.c, id(d), -1));
		} else {
			row.x = c.diff!.x;
			row.y = c.diff!.y;
			add(row.c, id(c.depends[0]), -1);
		}

		equations.forEach((eq, k) => eliminate(row, k, eq));
		if (!row.c.size) return;
		const k = row.c.keys().next().value as number;
		equations.forEach((eq) => eliminate(eq, k, row));
		equations.set(k, row);
	});

	const t = ids.get(target)!;
	const row = equations.get(t)!;
	const k = row.c.get(t!)!;
	return `${row.x / k},${row.y / k}`;
};
