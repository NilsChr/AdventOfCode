import { join } from "path";
import { parseFileToRows } from "../../../helpers/fileParser";
import { Vec2 } from "../../../helpers/vec2";

export async function run(dir: string): Promise<[string, string]> {
    const filePath = join(dir, `${process.env.FILE}.txt`);
    let input = await parseFileToRows(filePath);

    //parseInput(input);

    const resultA = solve(input, "SHOVEL");
    const resultB = solve(input, "X");

    const task1 = `${fmt(resultA.target!.x)},${fmt(resultA.target!.y)}`;
    const task2 = `${fmt(resultB.target!.x)},${fmt(resultB.target!.y)}`;

    return [task1, task2];
}

// TY Claude
// ---------- exact rationals ----------
type Q = { n: bigint; d: bigint };

const gcd = (a: bigint, b: bigint): bigint => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b !== 0n) [a, b] = [b, a % b];
    return a;
};

function q(n: bigint, d: bigint = 1n): Q {
    if (d === 0n) throw new Error("division by zero");
    if (d < 0n) {
        n = -n;
        d = -d;
    }
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
}

const ZERO = q(0n);
const ONE = q(1n);
const add = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
const div = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n);
const isZero = (a: Q) => a.n === 0n;
export const fmt = (a: Q) => (a.d === 1n ? a.n.toString() : `${a.n}/${a.d}`);
// ---------- solver ----------
export type Position = { x: Q; y: Q };

export type SolveResult = {
    target: Position | null; // null if the target is not determined
    positions: Map<string, Position>; // every determined point
    unparsed: string[]; // lines that matched no known pattern
    inconsistent: number; // equations contradicting the rest
};

export function solve(input: string[], target: string): SolveResult {
    // coeffs · pos = rhs, separately for x and y
    type Row = { c: Map<string, Q>; rx: Q; ry: Q };

    const rows: Row[] = [];
    const keys = new Set<string>();
    const unparsed: string[] = [];
    const int = (s: string) => BigInt(s.replace("+", ""));

    for (const raw of input) {
        const line = raw.trim();
        if (!line) continue;

        const sp = line.indexOf(" ");
        const key = line.slice(0, sp);
        const rest = line.slice(sp + 1);
        keys.add(key);

        let m: RegExpMatchArray | null;
        if ((m = rest.match(/^is at (-?\d+),(-?\d+)$/))) {
            rows.push({
                c: new Map([[key, ONE]]),
                rx: q(int(m[1])),
                ry: q(int(m[2])),
            });
        } else if ((m = rest.match(/^is ([+-]\d+),([+-]\d+) from (\S+)$/))) {
            // key = other + d  ->  key - other = d
            keys.add(m[3]);
            rows.push({
                c: new Map([[key, ONE], [m[3], q(-1n)]]),
                rx: q(int(m[1])),
                ry: q(int(m[2])),
            });
        } else if ((m = rest.match(/^is between (\S+) and (\S+)$/))) {
            // 2*key - a - b = 0
            keys.add(m[1]);
            keys.add(m[2]);
            rows.push({
                c: new Map([[key, q(2n)], [m[1], q(-1n)], [m[2], q(-1n)]]),
                rx: ZERO,
                ry: ZERO,
            });
        } else {
            unparsed.push(line);
        }
    }

    // Reduced row echelon form, built one row at a time.
    const pivots = new Map<string, Row>(); // pivot column -> row with coefficient 1 there
    let inconsistent = 0;

    // Subtract existing pivot rows until the row has no pivot columns left.
    const reduce = (row: Row): Row => {
        const c = new Map(row.c);
        let { rx, ry } = row;
        for (;;) {
            let pc: string | undefined;
            for (const k of c.keys()) {
                if (pivots.has(k)) {
                    pc = k;
                    break;
                }
            }
            if (pc === undefined) break;

            const f = c.get(pc)!;
            const p = pivots.get(pc)!;
            for (const [k, v] of p.c) {
                const nv = sub(c.get(k) ?? ZERO, mul(f, v));
                if (isZero(nv)) c.delete(k);
                else c.set(k, nv);
            }
            rx = sub(rx, mul(f, p.rx));
            ry = sub(ry, mul(f, p.ry));
        }
        return { c, rx, ry };
    };

    for (const row of rows) {
        const r = reduce(row);
        if (r.c.size === 0) {
            if (!isZero(r.rx) || !isZero(r.ry)) inconsistent++;
            continue;
        }

        // Pick a pivot column and scale the row so its coefficient is 1.
        const pc = [...r.c.keys()].sort()[0];
        const f = r.c.get(pc)!;
        const nc = new Map<string, Q>();
        for (const [k, v] of r.c) nc.set(k, div(v, f));
        const nrx = div(r.rx, f);
        const nry = div(r.ry, f);

        // Remove the new pivot column from the existing pivot rows.
        for (const p of pivots.values()) {
            const g = p.c.get(pc);
            if (!g) continue;
            for (const [k, v] of nc) {
                const nv = sub(p.c.get(k) ?? ZERO, mul(g, v));
                if (isZero(nv)) p.c.delete(k);
                else p.c.set(k, nv);
            }
            p.rx = sub(p.rx, mul(g, nrx));
            p.ry = sub(p.ry, mul(g, nry));
        }

        pivots.set(pc, { c: nc, rx: nrx, ry: nry });
    }

    // A point is determined when its pivot row contains nothing else.
    const determined = (k: string): Position | null => {
        const p = pivots.get(k);
        if (!p) return null;
        for (const col of p.c.keys()) if (col !== k) return null;
        return { x: p.rx, y: p.ry };
    };

    const positions = new Map<string, Position>();
    for (const k of keys) {
        const pos = determined(k);
        if (pos) positions.set(k, pos);
    }

    return {
        target: positions.get(target) ?? null,
        positions,
        unparsed,
        inconsistent,
    };
}
