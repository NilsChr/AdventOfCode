import { join } from "path";
import { parseFileToRows } from "../../../helpers/fileParser";

export async function run(dir: string): Promise<[number,number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToRows(filePath);

  let map = new Map<number, number>();
  for( let line of input) {
    let v = parseInt(line);
    if(!map.has(v)) map.set(v,1);
    else map.set(v, map.get(v)! +1 );
  }

  const sorted = Array.from(map.entries().map((value) => {
    return [value[0], value[1]]
  }))

  sorted.sort((a: number[],b: number[]) => {return b[1] - a[1]});
  const task1 = sorted[0][0] * sorted[1][0] * sorted[2][0];

  //const last = sorted.length;
  //const task2 = sorted[last-1][0] * sorted[last-2][0] * sorted[last-3][0];
  const last = sorted.slice(-3);
  const task2 = last.reduce((prev, current) => prev * current[0], 1);

  return [task1,task2]
}
