import { join } from "path";
import { parseFileToRows } from "../../../helpers/fileParser";

export async function run(dir: string): Promise<[string, string]> {
  const filePath = join(dir, `${process.env.FILE}.txt`);
  let input = await parseFileToRows(filePath);

  const seed = input[0].split(" ")[1];
  const start = parseInt(input[1].split(" ")[2].trim());
  const length = parseInt(input[2].split(" ")[2].trim());

  let password = generatePassword(seed, (start + length) * 1.5);

  let task1 = ""
    for (let i = 0; i < length; i++) {
    task1 += seed.charAt(
      find_index(start + i - 1, seed.length),
    );
  }
  let task2 = "";
  for (let i = 0; i < length; i++) {
    task2 += seed.charAt(
      find_index((100000000000000 + start) + i - 1, seed.length),
    );
  }

  return [task1, task2];
}

function generatePassword(seed: string, length: number): string {
  let password = seed;
  let i = 0;
  let size = 1;
  const rows: { size: number; sub: string }[] = [];

  while (password.length < length) {
    const sub = password.substring(i, i + size);
    password = password + [...sub].reverse().join("");
    rows.push({ size, sub });
    i++;
    size++;
  }
  return password;
}

function find_index(index: number, seed_length: number): number {
  let found_index: number = index;
  while (found_index >= seed_length) {
    let index_diff = found_index - seed_length;
    const triangle_sol = Math.floor(
      (Math.floor(Math.sqrt(8 * index_diff + 1)) - 1) / 2,
    );
    let diff_indexes = index_diff - (triangle_sol * (triangle_sol + 1) / 2);
    found_index = 2 * triangle_sol - diff_indexes;
  }
  return found_index;
}

/*
fn find_index(index: usize, seed_len: usize) -> usize {
    let mut found_index = index;
    while found_index >= seed_len {
        let index_diff = found_index - seed_len;
        let triangle_sol = ((8 * index_diff + 1).isqrt() - 1) / 2;
        let diff_indexes = index_diff - (triangle_sol * (triangle_sol + 1) / 2);
        found_index = 2 * triangle_sol - diff_indexes;
    }
    found_index
}
    */
