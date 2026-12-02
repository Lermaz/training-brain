async function fetchInput(): Promise<number[]> {
    const res = await fetch("https://adventofcode.com/2026/day/1/input", {
        headers: { Cookie: `session=${process.env.AOC_SESSION}` },
    });

    if (!res.ok) throw new Error(`Error ${res.status}`);

    const input = (await res.text()).trim();
    return input.split("\n").map(Number);
}

function dustyShed(input: number[]): Record<number, number> {
    let res: Record<number, number> = {};

    for (let i = 0; i < input.length; i++) {
        res[input[i]] = (res[input[i]] || 0) + 1;
    }

    return res;
}

function common(input: Record<number, number>, order: "asc" | "desc"): number {
    const output: number[] = Object.keys(input).map(Number).sort((a, b) => {
        if (order === "asc") return input[a] - input[b];
        return input[b] - input[a];
    }).slice(0, 3);

    let result: number = 1;
    for (const num of output) {
        result *= num;
    }
    return result;
}

const input = [57, 57, 55, 57, 76, 78, 57, 45, 43, 78, 43, 76, 43, 78, 57, 45, 57, 76, 43, 43, 76];
// const input = await fetchInput();
const dustyShedResult = dustyShed(input);
console.log("Dusty Shed Result:", dustyShedResult);
console.log("Result as descending:", common(dustyShedResult, "desc"));
console.log("Result as ascending:", common(dustyShedResult, "asc"));
