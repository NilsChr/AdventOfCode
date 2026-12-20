import { join } from "path";
import { parseFileToRows } from "../../../helpers/fileParser";

export async function run(dir: string): Promise<[number, number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToRows(filePath);
  let pi = 2026;
  const task1 = part1(input, pi);

  let task2 = part2(input.reverse(), pi);

  return [task1, task2];
}

function part1(input: string[], inputNumber: number) {
  let acc = inputNumber;
  for (let line of input) {
    let tmp = line;
    const parts = tmp.replaceAll("acc", acc.toString()).split(" ");
    if (parts.length === 5) {
      acc = add(parts[2], parts[4], parts[3]);
    } else if (condition(parts[6], parts[8], parts[7])) {
      acc = add(parts[2], parts[4], parts[3]);
    }
    parts[0] = acc.toString();
  }

  return acc;
}

function part2(input: string[], inputNumber: number) {
  let acc = inputNumber;
  for (let line of input) {
    let tmp = line;
    const parts = tmp.replaceAll("acc", acc.toString()).split(" ");
    if (parts.length === 5) {
      acc = addOpposite(parts[2], parts[4], parts[3]);
    } else if (conditionOpposite(parts[6], parts[8], parts[7])) {
      acc = addOpposite(parts[2], parts[4], parts[3]);
    }
    parts[0] = acc.toString();
  }

  return acc;
}

function add(a: string, b: string, sign: string): number {
  //console.log('add',a,b,sign)
  const an: number = parseInt(a);
  const bn: number = parseInt(b);

  if (sign === "-") return an - bn;
  else if (sign === "+") return an + bn;
  return 0;
}

function addOpposite(a: string, b: string, sign: string): number {
  //console.log('add',a,b,sign)
  const an: number = parseInt(a);
  const bn: number = parseInt(b);

  if (sign === "-") return an + bn;
  else if (sign === "+") return an - bn;
  return 0;
}

function condition(a: string, b: string, sign: string): boolean {
  //console.log('condition', a,b, sign)
  const an: number = parseInt(a);
  const bn: number = parseInt(b);
  if (sign === "<") return an < bn;
  else if (sign === ">") return an > bn;
  return false;
}

function conditionOpposite(a: string, b: string, sign: string): boolean {
  //console.log('condition', a,b, sign)
  const an: number = parseInt(a);
  const bn: number = parseInt(b);
  if (sign === "<") return an > bn;
  else if (sign === ">") return an < bn;
  return false;
}

