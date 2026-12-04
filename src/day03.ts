import { range, min, sum } from './utils';

const parse = (s: string) =>
	s
		.trim()
		.split('\n')
		.map((l) => l.split(''));

const getCorners = (x: number, y: number, size: number, shear: number = 0) => {
	return [
		{ x: x + shear, y: y },
		{ x: x + size, y: y + shear },
		{ x: x, y: y + size - shear },
		{ x: x + size - shear, y: y + size },
	];
};

export const first = (s: string) =>
	parse(s)
		.map((row, y, fullMap) =>
			row
				.map((_cell, x) =>
					range(
						1,
						min(row.length - 1 - x, fullMap.length - 1 - y)
					).map((size): number =>
						getCorners(x, y, size).every(
							({ x, y }) => fullMap[y][x] == '#'
						)
							? 1
							: 0
					)
				)
				.flat()
		)
		.flat()
		.reduce(sum);

export const second = (s: string) =>
	parse(s)
		.map((row, y, fullMap) =>
			row
				.map((_cell, x) =>
					range(1, min(row.length - 1 - x, fullMap.length - 1 - y))
						.map((size) =>
							range(0, size - 1).map((shear): number =>
								getCorners(x, y, size, shear).every(
									({ x, y }) => fullMap[y][x] == '#'
								)
									? 1
									: 0
							)
						)
						.flat()
				)
				.flat()
		)
		.flat()
		.reduce(sum);
