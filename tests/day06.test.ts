import { first, second } from '../src/day06';

const input = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`;

test('day 06-1', () => {
	expect(first(input)).toBe(6);
});

test('day 06-2', () => {
	const result = second(input, 7, [
		{ id: 1, coords: { y: 20, x: 11 } },
		{ id: 2, coords: { y: 22, x: 10 } },
		{ id: 3, coords: { y: 20, x: 12 } },
	]);
	expect(result).toBeInstanceOf(Array);
	expect(result).toContain('12,22');
});
