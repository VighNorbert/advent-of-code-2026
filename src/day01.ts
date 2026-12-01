interface ContainerCount {
	id: number;
	count: number;
}

export function getFirstThreeBy(
	s: string,
	sortFn: (a: ContainerCount, b: ContainerCount) => number
) {
	const containerIDs: ContainerCount[] = [];
	s.trim()
		.split('\n')
		.map(Number)
		.forEach((n) => {
			const i = containerIDs.findIndex((c) => c.id == n);
			if (i == -1) {
				containerIDs.push({ id: n, count: 1 });
			} else {
				containerIDs[i].count++;
			}
		});
	containerIDs.sort(sortFn);
	return [0, 1, 2]
		.map((i) => containerIDs[i])
		.reduce((acc, n) => acc * n.id, 1);
}

export function first(s: string) {
	return getFirstThreeBy(s, (a, b) => b.count - a.count);
}

export function second(s: string) {
	return getFirstThreeBy(s, (a, b) => a.count - b.count);
}
