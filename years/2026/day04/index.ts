import { join } from "path";
import { parseFileToRows } from "../../../helpers/fileParser";

export async function run(dir: string): Promise<[number, number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToRows(filePath);

  const task1 = search(input);
  const task2 = search([input.join('')]);

  return [task1, task2];

}

function search(input: string[]) {
  let score = 0;
  for (let line of input) {

    if([...line].every((c) => c === '?')) {
      score += 1;
      continue
    }

    let windowSize = 1;
    while (true) {
      const windows = getSlidingWindows(line, windowSize);

      let allPass = true;
      for (let i = 0; i < windows[0].length; i++) {
        const firstChar = windows
          .map((w) => w[i])
          .find((c) => c !== undefined && c !== "?");
        const pass = windows.every(
          (w) => i >= w.length || w[i] === "?" || w[i] === firstChar,
        );
        if (!pass) {
          allPass = false;
          break;
        }
      }
      if (allPass) {
        score += windowSize;
        break;
      }

      windowSize++;
    }
  }
  return score;
}

function getSlidingWindows(input: string, windowSize: number): string[] {
  const windows: string[] = [];
  for (let i = 0; i < input.length; i += windowSize) {
    windows.push(input.substring(i, i + windowSize));
  }
  return windows;
}
