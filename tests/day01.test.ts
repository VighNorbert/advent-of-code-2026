import { first, second } from '../src/day01';

const input = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`;

test('day 01-1', () => {
	expect(first(input)).toBe(186276);
});

test('day 01-2', () => {
	expect(second(input)).toBe(193050);
});
