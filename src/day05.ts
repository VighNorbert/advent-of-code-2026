import { sum } from './utils';

export const app = (n: number, cmd: string) => n * 10 + parseInt(cmd);
export const mul = (n: number, cmd: string) => n * parseInt(cmd.substring(1));
export const div = (n: number, cmd: string) =>
	Math.floor(n / parseInt(cmd.substring(1)));
export const repl = (n: number, cmd: string) =>
	parseInt(n.toString().replaceAll(cmd.split('->')[0], cmd.split('->')[1]));
export const oct = (n: number) => {
	let res = 0;
	for (let step = 0; n > 0; step++) {
		let div = Math.floor(n / 8);
		let rem = n - div * 8;
		res += rem * Math.pow(10, step);
		n = div;
	}
	return res;
};
export const bksp = (n: number) => Math.floor(n / 10);

const buildCommands = (s: string) =>
	s
		.trim()
		.split(' ')
		.map((cmd) => {
			cmd = cmd.replaceAll(/[\[\]]/g, '');
			if (cmd.startsWith('*')) return (n: number) => mul(n, cmd);
			if (cmd.startsWith('/')) return (n: number) => div(n, cmd);
			if (cmd.includes('->')) return (n: number) => repl(n, cmd);
			if (cmd == 'oct') return oct;
			if (cmd == 'bksp') return bksp;
			return (n: number) => app(n, cmd);
		});

export const first = (s: string) => {
	const commands = buildCommands(s);
	const results = new Set<number>([0]);
	for (let i = 0; i < 3; i++) {
		Array.from(results).forEach((n) =>
			commands.forEach((cmd) => results.add(cmd(n)))
		);
	}
	return Array.from(results).reduce(sum);
};

export const second = (s: string) => {
	const commands = buildCommands(s);
	const results = new Set<number>([0]);
	let resultsAdded = true;
	while (resultsAdded) {
		resultsAdded = false;
		Array.from(results).forEach((n) =>
			commands.forEach((cmd) => {
				const res = cmd(n);
				if (!results.has(res) && res.toString().length <= 4) {
					resultsAdded = true;
					results.add(cmd(n));
				}
			})
		);
	}
	return Array.from(results).reduce(sum);
};
