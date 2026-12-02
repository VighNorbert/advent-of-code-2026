const parse = (s: string) => ('r' + s).trim().split('');

const pattern = 'roygbv'.split('');

const dist = (a: string, b: string) => {
	if (a == b) return pattern.length;
	const start = pattern.findIndex((c) => c == a);
	const end = pattern.findIndex((c) => c == b);
	return (end - start + pattern.length) % pattern.length;
};

export const first = (s: string) => {
	return parse(s).reduce((acc, char, i, arr) => {
		if (i == 0) return 0;
		return acc + dist(arr[i - 1], char);
	}, 0);
};

export const second = (s: string) => {
	const charCounts: { [key: string]: number } = {};
	pattern.forEach((c) => {
		charCounts[c] = parse(s).filter((w) => w == c).length;
	});
	let prevChar = 'r';
	let result = (charCounts[prevChar] - 1) * pattern.length;
	charCounts[prevChar] = 0;
	while (Object.values(charCounts).some((n) => n > 0)) {
		const remainingPattern = pattern
			.join('')
			.split(prevChar)
			.reverse()
			.join()
			.split('')
			.filter((c) => charCounts[c] > 0);
		const currChar = remainingPattern[remainingPattern.length - 1];
		result +=
			dist(prevChar, currChar) +
			(charCounts[currChar] - 1) * pattern.length;
		prevChar = currChar;
		charCounts[currChar] = 0;
	}
	return result;
};
