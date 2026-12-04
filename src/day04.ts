import { sum } from './utils';

const parse = (s: string) => s.trim().split('\n');

export const first = (s: string) =>
	parse(s)
		.map((row) => {
			for (let charsLength = 1; charsLength < row.length; charsLength++) {
				const chars: string[] = [];
				let ok = true;
				for (let i = 0; i < row.length; i++) {
					if (chars.length < charsLength) {
						chars.push(row[i]);
						continue;
					}
					if (chars[i % charsLength] == '?') {
						chars[i % charsLength] = row[i];
					} else if (
						chars[i % charsLength] != row[i] &&
						row[i] != '?'
					) {
						ok = false;
						break;
					}
				}
				if (ok) return charsLength;
			}
			return row.length;
		})
		.reduce(sum);

export const second = (s: string) => first(s.replaceAll('\n', ''));
