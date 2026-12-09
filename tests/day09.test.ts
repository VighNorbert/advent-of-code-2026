import { first, second } from '../src/day09';

const input1 = `...#..
......
F...F.
L..7..
......
...#..`;

const input2 = `...
.#.
...`;

const input3 = `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`;

test('day 09-1-1', () => {
	expect(first(input1)).toBe(290521);
});
test('day 09-1-2', () => {
	expect(first(input2)).toBe(50104);
});
test('day 09-1-3', () => {
	expect(first(input3)).toBe(1853455);
});

test('day 09-2-1', () => {
	expect(second(input1)).toBe(662985);
});
test('day 09-2-2', () => {
	expect(second(input2)).toBe(50104);
});
test('day 09-2-3', () => {
	expect(second(input3)).toBe(2663193);
});
