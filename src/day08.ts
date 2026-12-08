import { toInteger } from 'lodash';

const parse = (s: string) =>
	s
		.trim()
		.split('\n')
		.map((l) => l.split(' '))
		.map((l) => l[l.length - 1]);

const getFullPassword = (seed: string, minLen: number) => {
	let str = seed;
	for (let i = 0; str.length < minLen; i++) {
		str += str
			.substring(i - 1, 2 * i - 1)
			.split('')
			.reverse()
			.join('');
	}
	return str;
};

export const first = (s: string) => {
	const inputs = parse(s);
	const start = toInteger(inputs[1]),
		len = toInteger(inputs[2]);
	return getFullPassword(inputs[0], start + len).substring(
		start - 1,
		start + len - 1
	);
};

const START_EXTENSION = 100000000000000;
const LAST_ADDITION_LENGTH = Math.ceil(
	(-1 + Math.sqrt(1 + 8 * START_EXTENSION)) / 2
);
const LAST_ADDITION_START =
	(LAST_ADDITION_LENGTH * LAST_ADDITION_LENGTH - LAST_ADDITION_LENGTH) / 2;

export const second = (s: string) => {
	const inputs = parse(s);
	const start = toInteger(inputs[1]),
		len = toInteger(inputs[2]);
	console.log(LAST_ADDITION_LENGTH, LAST_ADDITION_START);
	const lastAddition = getFullPassword(inputs[0], LAST_ADDITION_LENGTH * 2)
		.substring(LAST_ADDITION_LENGTH - 1, 2 * LAST_ADDITION_LENGTH - 1)
		.split('')
		.reverse()
		.join('');

	console.log(lastAddition.length);
	const extendedStart =
		START_EXTENSION - LAST_ADDITION_START + start - 1 - inputs[0].length;
	const extendedEnd = extendedStart + len;
	return lastAddition.substring(extendedStart, extendedEnd);
};
