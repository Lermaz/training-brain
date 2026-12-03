export async function fetchInput(day: number): Promise<string> {
    const res = await fetch(`https://adventofcode.com/2026/day/${day}/input`, {
        headers: { Cookie: `session=${process.env.AOC_SESSION}` },
    });

    if (!res.ok) throw new Error(`Error ${res.status}`);

    return (await res.text()).trim();
    // const input = (await res.text()).trim();
    // return input.split("\n").map(Number);
}