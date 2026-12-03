import { fetchInput } from "./fetch.ts";

function foggyForest(forest: string): number[] {
    const D: string = forest.trim();
    const G: string[][] = D.split("\n").map((row) => row.split(""));
    const R = G.length;
    const C = G[0].length;

    // Lista de puntos '#'
    const P: [number, number][] = [];
    for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
            if (G[r][c] === "#") {
                P.push([r, c]);
            }
        }
    }

    // Python usa set de tuplas; en TS usamos un Set de strings como clave
    const key = (r: number, c: number): string => `${r},${c}`;
    const PS = new Set<string>(P.map(([r, c]) => key(r, c)));

    let ans1 = 0;
    let ans2 = 0;

    for (const [r0, c0] of P) {
        for (const [r1, c1] of P) {
            const dr = r1 - r0;
            const dc = c1 - c0;

            const r2 = r1 + dc;
            const c2 = c1 - dr;
            const r3 = r2 - dr;
            const c3 = c2 - dc;

            if (r0 <= r1 && c0 < c1 && PS.has(key(r2, c2)) && PS.has(key(r3, c3))) {
                if (r0 === r1) {
                    ans1 += 1;
                }
                ans2 += 1;
            }
        }
    }

    return [ans1, ans2];
}

// const forest = `#####
// #####
// #####
// #####
// #####`
const forest = await fetchInput(3);
console.log("Advent of Code 2023 - Day 3: Foggy Forest");
console.log("=========================================");
console.log("Result:", foggyForest(forest));