function fulminatingFarland(waypoints: string, program: string): number {
  const n = waypoints.length;
  let pos = 1 % n;
  let matched = 0;
  let steps = 0;

  while (matched < program.length) {
    steps++;
    if (waypoints[pos] === program[matched]) matched++;
    pos = (pos + 1) % n;
  }

  return steps;
}

function largestDistance(waypoints: string, program: string): number {
  const n = waypoints.length;

  // Posiciones de cada carácter en waypoints (ordenadas)
  const positions = new Map<string, number[]>();
  for (let i = 0; i < n; i++) {
    const list = positions.get(waypoints[i]);
    if (list) list.push(i);
    else positions.set(waypoints[i], [i]);
  }

  console.log("positions", positions);

  // Conteo de lo que queda en program
  const remaining = new Map<string, number>();
  for (const ch of program) {
    if (!positions.has(ch)) return -1; // carácter inalcanzable
    remaining.set(ch, (remaining.get(ch) ?? 0) + 1);
  }

  // Distancia circular desde pos hasta la próxima aparición de ch (mínimo 1 paso)
  const distance = (pos: number, ch: string): number => {
    let best = n; // si solo está en pos, hay que dar la vuelta completa
    for (const p of positions.get(ch)!) {
      const d = (p - pos + n) % n;
      if (d > 0 && d < best) best = d;
    }
    return best;
  };

  let pos = 0;
  let steps = 0;

  while (remaining.size > 0) {
    let farChar = "";
    let farDist = -1;

    // Solo se evalúan caracteres distintos: los repetidos tienen la misma distancia
    for (const ch of remaining.keys()) {
      const d = distance(pos, ch);
      if (d > farDist) {
        farDist = d;
        farChar = ch;
      }
    }

    steps += farDist;
    pos = (pos + farDist) % n;

    const left = remaining.get(farChar)! - 1;
    if (left === 0) remaining.delete(farChar);
    else remaining.set(farChar, left);
  }

  return steps;
}

const waypoints = "roygbvroygbvroygbvroygbvroygbvroygbvroygbvroygbv"
// const program = "roygbvroygbvroygbv" // rvvvbg
const program = "yrrvoovroovyyvvrgvryrrygrryorrvrrovryroyyvoyrorgggoygrrrryyvrrryryogrovvgogvvvyvroroyrooygyyvyygyogyrvyyryyyogvrrygygyroygygrgyorgooyovgvvyrgyrygvgyogrvgrrvyrrgvovvvyyggorvvrryrygyrryyyyggoyyrgyyorvyororovygrrgvogyroogyrvrrrygyvryvryrvgrvggrrrrrrroryrvygrrvgryrvyygovgyyoyrrrvvrrrrvgryrrgyoorgrroyvvvgryyrryyyryyovvvoryvovoyrgryvvgrrggyrvryyvygvyrrrygyyoryrvrrrorryyryvvrggyygyoyvvgvgvvvovrvryvrrrrryvrrgryyvyvyryvovvoryvvgryvrorrrryrrvvyvororggrrvvrvggyvrvyrrvrroyyygryrgyvrroygoyygvvyvyvgrvgrvyovyrrryyoryvrrgoyoyyrrovryovryyoryyroggrrororyrrggovvyovyorrvrryyyorygyyrvrgroovyoyryvrgyorvvgvyryvvgrygyvyyrvovooyvyrvyyrryvvvyrvvyyyoyvvggygyvvrrrrorgyyvgroryvyyovroyrrvgvvvvvoorrvyvygvvyrrooryvvgyvyrrororvrgrogogyrrgvygorrggvyyyoyrrrrrrvyyvggvyyovrrvygyoggyyyoyyvgrvgroyvyvoovvryyyyyogvryvyvrvvvygorvrgvrovryroyoyyvvoyyogyrrrvryryryvyvyyyyyorgyyrgoyroyvovgyrryyrovgvggryvoggryrvrvrrrggyogyrrrrovrovyyyorrgyoygvvyyyvrrovggorgrvyroyyvvyrrrgvvyroryrovrrrggryvrrryoryyorroyyyyooroogvvovyvgrryrgoyoyyyyyvvgyovyrvroryyvrrrygoyryrrvorvyygvrvgyyrrvyroyy"
// console.log("Result:", fulminatingFarland(waypoints, program))
console.log("Result:", largestDistance(waypoints, program))