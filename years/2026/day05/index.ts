import { join } from "path";
import { parseFileToRows } from "../../../helpers/fileParser";

interface button {
  onPress: (n: number) => number;
  sign: string;
}

const live_buttons: button[] = [
  {
    onPress: (n: number) => oct(n),
    sign: "[oct]",
  },
  {
    onPress: (n: number) => bksp(n),
    sign: "[bksp]",
  },
    {
    onPress: (n: number) => changeValue(n, 0, 2),
    sign: "[0->2]",
  },
  {
    onPress: (n: number) => mult(n, 7),
    sign: "[*7]",
  },
  {
    onPress: (n: number) => append(n, 9),
    sign: "[9]",
  },
  {
    onPress: (n: number) => div(n, 2),
    sign: "[/2]",
  },
  {
    onPress: (n: number) => append(n, 8),
    sign: "[8]",
  },
  {
    onPress: (n: number) => changeValue(n, 1, 9),
    sign: "[1->9]",
  },
  {
    onPress: (n: number) => mult(n, 5),
    sign: "[*5]",
  },
];

const test_buttons: button[] = [
  {
    onPress: (n: number) => oct(n),
    sign: "[oct]",
  },
  {
    onPress: (n: number) => bksp(n),
    sign: "[bksp]",
  },
  {
    onPress: (n: number) => mult(n, 9),
    sign: "[*9]",
  },
  {
    onPress: (n: number) => append(n, 9),
    sign: "[9]",
  },
  {
    onPress: (n: number) => div(n, 2),
    sign: "[/2]",
  },
  {
    onPress: (n: number) => changeValue(n, 1, 9),
    sign: "[1->9]",
  },
];

export async function run(dir: string): Promise<[number, number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToRows(filePath);

  produce2(live_buttons);
  //console.log(div(16,7))

  const task1 = 0;
  const task2 = 0;

  return [task1, task2];
}

interface payload {
  value: number;
  sequence: string;
  depth: number;
}

function produce(buttons: any) {
  let sum = 0;
  let results: Map<string, number> = new Map();
  let count = 0;

  function action(button: button, payload: payload) {
    if (payload.depth > 3) return;
    if (
      payload.depth <= 3 && payload.value !== 0 //&&
      //!results.has(payload.sequence)
    ) {
      //sum += payload.value
      //if(results.has(payload.sequence)) return;
      results.set(payload.sequence, payload.value);
      // console.log(count++, payload.value,payload.sequence)
      //return
    }
    payload.value = button.onPress(payload.value);
    payload.depth += 1;
    payload.sequence += button.sign;
    for (let button of buttons) {
      action(button, { ...payload });
    }
  }

  for (let button of buttons) {
    //if (button.sign !== "[8]" && button.sign !== "[9]") continue;
    const payload: payload = {
      value: 0,
      sequence: "",
      depth: 0,
    };
    action(button, { ...payload });
  }

  const resultSet: Set<number> = new Set();
  results.values().forEach((v) => {
    resultSet.add(v);
    //sum += v;

  });

  //sum = [...results.values()].reduce((acc, v) => acc + v, 0);

  /*
  console.log(results.size)
  console.log(sum)
  */
  /*console.log(
  [...results.entries()]
    .sort((a, b) => a[1] - b[1])
    .map((v, i) => `${i} ${v[1]} ${v[0]}`)
    .join("\n")
);*/
  //console.log([...results.entries()].sort((a, b) => a[1] - b[1]).map((v,i) => `\n${i} ${v[1]} ${v[0]}`))

  const seen = new Set<number>();
  const distinct = [...results.entries()]
    .sort((a, b) => a[1] - b[1])
    .filter(([, value]) => {
      if (seen.has(value)) return false;
      seen.add(value);
      return true;
    });

    /*
  console.log(
    distinct
      .map(([key, value], i) => `${i} ${value} ${key}`)
      .join("\n"),
  );
*/

  //[...results.values()].reduce((acc, v) => acc + v, 0);
  sum = [...distinct].reduce((acc, v) => acc + v[1], 0);
  console.log(sum);
}

function produce2(buttons: any) {
  let sum = 0;
  let results: Map<string, number> = new Map();
  let count = 0;
  let sum2 = 0;

  let cache : Map<string, number>=new Map();

  function action(button: button, payload: payload) {


    let key = `${button.sign}_${payload.value}`
    if(cache.has(key)) {
      payload.value += cache.get(key)!;
      return;
    }

    results.set(payload.sequence, payload.value);

    payload.value = button.onPress(payload.value);
    if(payload.value > 9999) return;
    cache.set(key, payload.value)
    payload.depth += 1;
    payload.sequence += button.sign;
    for (let button of buttons) {
      action(button, { ...payload });
    }
  }

  for (let button of buttons) {
    //if (button.sign !== "[8]" && button.sign !== "[9]") continue;
    const payload: payload = {
      value: 0,
      sequence: "",
      depth: 0,
    };
    action(button, { ...payload });
  }

  const resultSet: Set<number> = new Set();
  results.values().forEach((v) => {
    resultSet.add(v);
    //sum += v;
    sum2 += v;
  });

  const seen = new Set<number>();
  const distinct = [...results.entries()]
    .sort((a, b) => a[1] - b[1])
    .filter(([, value]) => {
      if (seen.has(value)) return false;
      seen.add(value);
      return true;
    });

    /*
  console.log(
    distinct
      .map(([key, value], i) => `${i} ${value} ${key}`)
      .join("\n"),
  );
  */

  //[...results.values()].reduce((acc, v) => acc + v, 0);
  sum = [...distinct].reduce((acc, v) => acc + v[1], 0);
  console.log(sum, sum2);
}

function append(n: number, value: number): number {
  return parseInt(`${n}${value}`);
}

function mult(n: number, v: number): number {
  return n * v;
}

function div(n: number, v: number): number {
  return Math.floor(n / v);
}

function changeValue(n: number, from: number, to: number): number {
  return parseInt(`${n}`.replaceAll(`${from}`, `${to}`));
}

function oct(n: number): number {
  return parseInt(n.toString(8));
}

function bksp(n: number): number {
  let tmp = [...n.toString()].splice(0, n.toString().length - 1).join("");
  if (tmp === "") tmp = "0";
  return parseInt(tmp) ?? 0;
}
