import { first, second } from '../src/day02';

test('day 02-1', () => {
	expect(first(`oygbvroygbvroygb`)).toBe(16);
});
test('day 02-1a', () => {
	expect(first(`roygbv`)).toBe(11);
});
test('day 02-1b', () => {
	expect(first(`vbgyor`)).toBe(30);
});
test('day 02-1c', () => {
	expect(first(`vvvvvv`)).toBe(35);
});

test('day 02-2a', () => {
	expect(second('rybryb')).toBe(32);
});
test('day 02-2b', () => {
	expect(second('vrvbvg')).toBe(33);
});
test('day 02-2c', () => {
	expect(second('groovyyoyo')).toBe(55);
});
test('day 02-2d', () => {
	expect(second('roygbvroygbvroygbv')).toBe(103);
});
