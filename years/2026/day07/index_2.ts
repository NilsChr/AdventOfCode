import { join } from "path";
import { parseFileToRows } from "../../../helpers/fileParser";
import { Vec2 } from "../../../helpers/vec2";

export async function run(dir: string): Promise<[number, number]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToRows(filePath);

  //parseInput3(input);

  const task1 = 0;
  const task2 = 0;

  return [task1, task2];
}

function parseInput(input: string[]) {
  const data: Map<string, string[]> = new Map();
  const positions: Map<string, Vec2> = new Map();

  function isValidPos(input: Vec2): boolean {
    return input.x !== Infinity && input.y !== Infinity;
  }

  function resolvePosition(key: string): Vec2 {
    const cached = positions.get(key);
    if (cached && cached.x !== Infinity && cached.y !== Infinity) return cached;
    //if (positions.has(key)) return positions.get(key)!;
    const inputs = data.get(key) ?? [];
    let posA: Vec2 = Vec2.create(Infinity, Infinity);
    for (let input of inputs!) {
      try {
        const pos: Vec2 = Vec2.create(Infinity, Infinity);
        const parts = input.split(" ");
        if (input.includes("is at")) {
          const values = parts[2].split(",").map((v) => parseInt(v.trim()));
          pos.x = values[0];
          pos.y = values[1];
        } else if (input.includes("is between")) {
          const keyA = parts[2];
          const keyB = parts[4];
          const posA = resolvePosition(keyA);
          const posB = resolvePosition(keyB);

          if (isValidPos(posA) && isValidPos(posB)) {
            pos.x = Math.round((posA.x + posB.x) / 2);
            pos.y = Math.round((posA.y + posB.y) / 2);
          }
        } else if (input.includes("from")) {
          const values = parts[1].split(",").map((v) => parseInt(v.trim()));
          const key = parts[3];
          const fromPos = resolvePosition(key);
          if (isValidPos(fromPos)) {
            pos.x = fromPos.x + values[0];
            pos.y = fromPos.y + values[1];
          }
        }
        //if (pos.x !== Infinity && pos.y !== Infinity) posA = pos;
        if (isValidPos(pos)) posA = pos;
      } catch (e) {
        console.log("error occured", e);
      }
    }

    positions.set(key, posA);
    return posA;
  }

  for (let line of input) {
    let parts = line.split(" ");
    let key = parts[0];
    const list = data.get(key) ?? [];
    list.push(parts.slice(1).join(" "));
    data.set(key, list);
  }

  const p = resolvePosition("SHOVEL");
  console.log("SHOVEL", Vec2.toString(p));

  let safe = 0;
  while (true) {
    let retried = 0;
    for (let dataKey of data.keys()) {
      const pos = positions.get(dataKey);
      if (!pos) {
        retried++;
        resolvePosition(dataKey);
        continue;
      }
      if (!isValidPos(pos)) {
        retried++;
        resolvePosition(dataKey);
      }
    }
    //console.log('retried', retried)
    if (safe++ > 50) break;
  }

  /*
  let missing = [...data.keys()].filter((key) => !positions.has(key));
  console.log(missing.length);
  for (let m of missing) {
    try {
      resolvePosition(m);
    } catch (e) {
      console.log("Can not resolve ", m);
    }
  }
  missing = [...data.keys()].filter((key) => !positions.has(key));
  console.log(missing.length);
  let safe = 0;
  while (true) {
    for (let [key, value] of positions) {
     // if (value.x === 0 && value.y === 0) {
     if(value.x ===  Infinity && value.y === Infinity) {
        resolvePosition(key);
      }
    }
   // missing = [...data.keys()].filter((key) => !positions.has(key));
    const unset = [...data.keys()].filter((key) => positions.get(key)?.x === Infinity && positions.get(key)?.y === Infinity);
    console.log(unset.length)
    if (unset.length === 0) break;
    if(safe++ > 4450) break;
  }

  missing = [...data.keys()].filter((key) => !positions.has(key));
  console.log("Missing", missing.length);
  */

  const pX = resolvePosition("X");
  //console.log("pX", pX);
  /*
  const p2 = resolvePosition("X");
  console.log(Vec2.toString(p2));
  */
}

interface InstructionSet {
  instruction: string;
  dependencies: string[];
}

class TaskPoint {
  pos: Vec2 | null = null;
  id: string;
  instructions: InstructionSet[] = [];
  resolved: boolean = false;
  sharesPosition: string[] = [];
  setByInstruction: string = "";

  constructor(id: string) {
    this.id = id;
  }

  setPos(pos: Vec2) {
    this.pos = Vec2.copy(pos);
    this.resolved = true;
  }

  parseDependencies(input: string): string[] {
    let out: string[] = [];
    const parts = input.split(" ");
    if (input.includes("is between")) {
      const keyA = parts[2];
      const keyB = parts[4];
      out.push(keyA);
      out.push(keyB);
    } else if (input.includes("from")) {
      const key = parts[3];
      out.push(key);
    }
    return out;
  }

  addInstructionSet(instruction: string) {
    const dependencies = this.parseDependencies(instruction);
    this.instructions.push({ dependencies, instruction });
  }

  getDependencies(): number {
    let count = 0;
    for (let instruction of this.instructions) {
      count += instruction.dependencies.length;
    }
    return count;
  }

  removeDependency(id: string) {
    for (let instruction of this.instructions) {
      instruction.dependencies = instruction.dependencies.filter((item) =>
        item !== id
      );
    }
  }

  hasInstruction(input: string): boolean {
    for (let instruction of this.instructions) {
      if (instruction.instruction === input) return true;
    }
    return false;
  }
}

function parseInput2(input: string[]) {
  const taskPoints: Map<string, TaskPoint> = new Map();

  for (let line of input) {
    let parts = line.split(" ");
    let key = parts[0];
    const taskPoint = taskPoints.get(key) ?? new TaskPoint(key);
    taskPoint.addInstructionSet(parts.slice(1).join(" "));
    taskPoints.set(key, taskPoint);
  }

  const values = [...taskPoints.values()];
  for (let a = 0; a < values.length; a++) {
    for (let b = 0; b < values.length; b++) {
      if (a === b) continue;
      for (let i of values[a].instructions) {
        if (values[b].hasInstruction(i.instruction)) {
          // console.log(`${values[a].id} and ${values[b].id} share instruction: ${i.instruction}`)
          values[a].sharesPosition.push(values[b].id);
          values[b].sharesPosition.push(values[a].id);
        }
      }
    }
  }

  function updateLinks(point: TaskPoint) {
    for (let share of point.sharesPosition) {
      let other = taskPoints.get(share);
      // if(!other?.resolved) {
      other?.setPos(Vec2.copy(point.pos!));
      //}
    }
  }

  function resolvePoint(point: TaskPoint): boolean {
    if (point.resolved) return true;
    for (
      let instruction of point.instructions.filter((i) =>
        i.dependencies.length === 0
      )
    ) {
      const input = instruction.instruction;
      const parts = instruction.instruction.split(" ");
      if (input.includes("is at")) {
        const values = parts[2].split(",").map((v) => parseInt(v.trim()));
        point.setPos(Vec2.create(values[0], values[1]));
        //updateLinks(point);
        return true;
      }
      /*else if (input.includes("is between")) {
        const keyA = parts[2];
        const keyB = parts[4];
        const posA = taskPoints.get(keyA);
        const posB = taskPoints.get(keyB);
        if (!posA || !posB) throw new Error("Unresolved Dependency");

        const x = Math.round((posA.pos!.x + posB.pos!.x) / 2);
        const y = Math.round((posA.pos!.y + posB.pos!.y) / 2);

        point.setPos(Vec2.create(x, y));
        updateLinks(point);

        return true;
      } else if (input.includes("from")) {
        const values = parts[1].split(",").map((v) => parseInt(v.trim()));
        const key = parts[3];
        const fromPos = taskPoints.get(key);
        if (!fromPos) throw new Error("Unresolved Dependency");
        let x = fromPos.pos!.x + values[0];
        let y = fromPos.pos!.y + values[1];
        point.setPos(Vec2.create(x, y));
        updateLinks(point);

        return true;
      }*/
    }
    return false;
  }

  /*
  const p = taskPoints.get('TQWQ');
  console.log(p?.instructions);
  resolvePoint(p!)
  console.log(p)
  */

  let safe = 0;
  while (true) {
    // let resolvedCount = 0;
    for (let key of taskPoints.keys()) {
      if (resolvePoint(taskPoints.get(key)!)) {
        //   resolvedCount++;
        // taskPoints.forEach((p) => p.removeDependency(key));
      }
    }

    // console.log("resolved", resolvedCount);
    const values2 = [...taskPoints.values()];

    // Resolve On Linked Positions

    for (let a = 0; a < values2.length; a++) {
      if (values2[a].resolved === false) continue;
      let instructions = values2[a].instructions;
      for (let i of instructions) {
        if (i.instruction.includes("from")) {
          const parts = i.instruction.split(" ");
          let other = taskPoints.get(parts[parts.length - 1]);
          if (other?.resolved) continue;
          if (other?.resolved) {
            const pos = parts[1].split(",").map((v) => parseInt(v.trim()));
            other.setPos({
              x: values2[a].pos!.x + pos[0],
              y: values2[a].pos!.y + pos[1],
            });
            taskPoints.forEach((p) => p.removeDependency(other.id));
            updateLinks(other);
          }
        }
      }
    }

    for (let a = 0; a < values2.length; a++) {
      const point = values2[a];
      const betweenInstructions = point.instructions.filter((i) =>
        i.instruction.includes("between") && i.dependencies.length === 0
      );

      for (let instruction of betweenInstructions) {
        let parts = instruction.instruction.split(" ");
        let keyA = parts[2];
        let keyB = parts[4];

        let pointA = taskPoints.get(keyA);
        let pointB = taskPoints.get(keyB);

        //if (!pointA) console.log(`point ${keyA} does not exist`);
        //if (!pointB) console.log(`point ${keyB} does not exist`);
        if (!pointA || !pointB) continue;
        // console.log('SET A BETWEEN POINT!')
        const x = Math.round((pointA.pos!.x + pointB.pos!.x) / 2);
        const y = Math.round((pointA.pos!.y + pointB.pos!.y) / 2);

        point.setPos(Vec2.create(x, y));
        updateLinks(point);
        taskPoints.forEach((p) => p.removeDependency(point.id));
      }
    }

    /*
    console.log(
      `resolved ${
        values2.filter((v) => v.resolved).length
      } / ${values2.length}`,
    );
    */
    if (safe++ > 25) break;
  }

  const values2 = [...taskPoints.values()];
  let count = 0;
  for (let v of values2) {
    if (v.resolved) count++;
  }
  console.log(`resolved ${count} / ${values2.length}`);

  const target = taskPoints.get("X");
  console.log("X: ", Vec2.toString(target!.pos));
}

function parseInput3(input: string[]) {
  const taskPoints: Map<string, TaskPoint> = new Map();

  for (let line of input) {
    let parts = line.split(" ");
    let key = parts[0];
    const taskPoint = taskPoints.get(key) ?? new TaskPoint(key);
    taskPoint.addInstructionSet(parts.slice(1).join(" "));
    taskPoints.set(key, taskPoint);
  }

  let prev = -1;

  while (true) {
    // update points with certanty
    const points = [...taskPoints.values()];
    updateCertainPoints(points);
    updateLinkedPoints(points);
    updateFrom(points);
        updateFromReverse(points);

    updateBetweenPoints(points);

    // break;

    const resolved = points.filter((p) => p.resolved).length;
    if (resolved === prev) break;
    prev = resolved;
  }

  const values2 = [...taskPoints.values()];
  let count = 0;
  for (let v of values2) {
    if (v.resolved) count++;
  }
  console.log(`resolved ${count} / ${values2.length}`);

  const target = taskPoints.get("X");
  console.log("X: ", Vec2.toString(target!.pos));
}

function updateCertainPoints(points: TaskPoint[]) {
  const certainPoints = points.filter((p) =>
    p.instructions.find((i) => i.instruction.includes("is at"))
  );

  for (let point of certainPoints) {
    let certainInstruction = point.instructions.find((i) =>
      i.instruction.includes("is at")
    );
    if (!certainInstruction) continue;
    let parts = certainInstruction?.instruction.split(" ");
    let pos = parts[2].split(",").map((v) => parseInt(v.trim()));
    point.setPos({ x: pos[0], y: pos[1] });
    point.setByInstruction = certainInstruction?.instruction;
  }

  console.log(
    `certainResolve: ${
      points.filter((v) => v.resolved).length
    }/${points.length}`,
  );
}

function updateFrom(points: TaskPoint[]) {
  const fromPoints = points.filter((p) =>
    p.instructions.find((i) => i.instruction.includes("from"))
  );

  for (let point of fromPoints) {
    let fromInstruction = point.instructions.find((i) =>
      i.instruction.includes("from")
    );

    if (!fromInstruction) continue;
    let parts = fromInstruction?.instruction.split(" ");

    const values = parts[1].split(",").map((v) => parseInt(v.trim()));
    const key = parts[3];
    const fromPos = points.find((p) => p.id === key);
    if (!fromPos) continue;
    if (fromPos.resolved === false) continue;
    let x = fromPos.pos!.x + values[0];
    let y = fromPos.pos!.y + values[1];
    point.setPos({ x, y });
    point.setByInstruction = fromInstruction?.instruction;
  }

  console.log(
    `fromResolved: ${points.filter((v) => v.resolved).length}/${points.length}`,
  );
}

function updateFromReverse(points: TaskPoint[]) {
  // Only resolved points can be used to work backwards
  const fromPoints = points.filter((p) =>
    p.resolved && p.instructions.find((i) => i.instruction.includes("from"))
  );

  for (let point of fromPoints) {
    // Check every "from" instruction, since each can resolve a different point
    const fromInstructions = point.instructions.filter((i) =>
      i.instruction.includes("from")
    );

    for (let fromInstruction of fromInstructions) {
      let parts = fromInstruction.instruction.split(" ");

      const values = parts[1].split(",").map((v) => parseInt(v.trim()));
      const key = parts[3];
      const target = points.find((p) => p.id === key);
      if (!target) continue;
      if (target.resolved) continue; // already known, don't overwrite

      let x = point.pos!.x - values[0];
      let y = point.pos!.y - values[1];
      target.setPos({ x, y });
      target.setByInstruction = `reverse:${point.id}:${fromInstruction.instruction}`;
    }
  }

  console.log(
    `fromReverseResolved: ${points.filter((v) => v.resolved).length}/${points.length}`,
  );
}

function updateLinkedPoints(points: TaskPoint[]) {
  const unresolvedPoints = points.filter((p) => p.resolved === false);
  const resolvedPoints = points.filter((p) => p.resolved === true);
  for (let unresolved of unresolvedPoints) {
    for (let instruction of unresolved.instructions) {
      const match = resolvedPoints.find((o) =>
        o.setByInstruction === instruction.instruction
      );
      if (!match) continue;
      unresolved.setPos(Vec2.copy(match.pos!));
      console.log("CAN UPDATE LINKED HERE");
    }
  }
}

function updateBetweenPoints(points: TaskPoint[]) {
  const betweenPoints = points.filter((p) =>
    p.instructions.find((i) => i.instruction.includes("between"))
  );
  // console.log('BETWEEN POINTS', betweenPoints.length)

  for (let point of betweenPoints) {
    //    console.log(point.id)
    const betweenInstructions = point.instructions.filter((i) =>
      i.instruction.includes("between")
    );
    //  console.log(betweenInstructions.length)

    for (let instruction of betweenInstructions) {
      // console.log('INSTRUCTION ', instruction.instruction)
      let parts = instruction.instruction.split(" ");
      let keyA = parts[2];
      let keyB = parts[4];

      let pointA = points.find((p) => p.id === keyA);
      let pointB = points.find((p) => p.id === keyB);

      //if (!pointA) console.log(`point ${keyA} does not exist`);
      //if (!pointB) console.log(`point ${keyB} does not exist`);
      if (!pointA || !pointB) continue;
      if (!pointA.pos) continue;
      if (!pointB.pos) continue;

      // console.log('SET A BETWEEN POINT!')
      // console.log(pointA, pointB)
      const x = Math.round((pointA.pos!.x + pointB.pos!.x) / 2);
      const y = Math.round((pointA.pos!.y + pointB.pos!.y) / 2);

      point.setPos(Vec2.create(x, y));
    }
  }
}