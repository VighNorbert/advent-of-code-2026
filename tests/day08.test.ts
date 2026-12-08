import { first, second } from '../src/day08';

const input = `Seed: abcde
Password start: 60
Password length: 8`;

test('day 08-1', () => {
	expect(first(input)).toBe('dceacbed');
});

test('day 08-2', () => {
	expect(second(input)).toBe('edebcaac');
});
