import { first, second, app, mul, div, bksp, repl, oct } from '../src/day05';

const input = `[9] [*9] [/2] [1->9] [oct] [bksp]`;

test('app', () => {
	expect(app(0, '3')).toBe(3);
	expect(app(3, '3')).toBe(33);
});
test('mul', () => {
	expect(mul(0, '*11')).toBe(0);
	expect(mul(123, '*11')).toBe(1353);
});
test('div', () => {
	expect(div(118, '/7')).toBe(16);
	expect(div(16, '/7')).toBe(2);
});
test('repl', () => {
	expect(repl(101, '1->8')).toBe(808);
	expect(repl(0, '0->8')).toBe(8);
});
test('oct', () => {
	expect(oct(123)).toBe(173);
	expect(oct(173)).toBe(255);
});
test('bksp', () => {
	expect(bksp(26)).toBe(2);
	expect(bksp(2)).toBe(0);
});

test('day 05-1', () => {
	expect(first(input)).toBe(4268);
});

test('day 05-2', () => {
	expect(second(input)).toBe(35332647);
});
