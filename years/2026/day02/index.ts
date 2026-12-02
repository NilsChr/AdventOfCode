import { join } from "path";
import {
  parseFileToString,
} from "../../../helpers/fileParser";

export async function run(dir: string): Promise<[number, number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToString(filePath);

  const task1 = runProgram1(input);
  const task2 = runProgram2(input);

  return [task1, task2];
}

function runProgram1(program: string): number {
  let distance = 0;
  let position = 0;
  let waypoints = "roygbv"
  for (let i = 0; i < program.length; i++) {
    let travel = 0;
    do {
      travel++;
      position++;
      if(position > waypoints.length-1) position = 0;
    } while(waypoints.charAt(position) !== program[i])
    distance += travel;
  }

  return distance;
}

function runProgram2(program: string): number {
  let waypoints = "rvbgyo";
  let ordered = "";
  for(let i = 0; i < waypoints.length;i++) {
    let char = waypoints.charAt(i);
    let instances = countLetter(char, program);
    for(let j = 0; j < instances; j++) {
      ordered += char;
    }
  }
  return runProgram1(ordered);
}

function countLetter(search: string, text: string): number {
  let instances = 0;

  for(let i = 0; i < text.length; i++) {
    if(text.charAt(i) == search) instances++;
  }

  return instances;
}