import { first } from '../src/day12';

const input = `Room "T":

92tt9
2929t
TTt2T
ttt29
99t9t

##.##
##..#
..#..
#...#
##.##


Room "t":

t9tt9
9t2tt
t9t9t
tt22t
9tt29

##.##
##..#
..#..
#..##
##.##


Room "9":

92229
ttt9t
t2ttt
t9t29
9tt9t

##.##
###.#
..#..
#.###
##.##


Room "2":

92299
222t2
222t2
9t222
29229

##.##
#..##
..#..
##..#
##.##`;

test('day 12-0', () => {
	expect(first(input, 0)).toBe(40);
});
test('day 12-1', () => {
	expect(first(input, 1)).toBe(222);
});
test('day 12-8', () => {
	expect(first(input)).toBe(19472200);
});
