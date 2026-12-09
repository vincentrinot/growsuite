export function nextPlantName(name: string, used: Iterable<string>) {
  const taken = new Set(used);
  const match = name.match(/^(.*\S) (\d+)$/);
  const base = match && Number(match[2]) > 1 ? match[1] : name;
  let index = match && Number(match[2]) > 1 ? Number(match[2]) + 1 : 2;
  while (taken.has(`${base} ${index}`)) index++;
  return `${base} ${index}`;
}

export function nextPlantCode(code: string, used: Iterable<string>) {
  const taken = new Set(used);
  const match = code.match(/^(.*?)(\d+)$/);
  if (match) {
    let index = Number(match[2]) + 1;
    let candidate = `${match[1]}${String(index).padStart(match[2].length, "0")}`;
    while (taken.has(candidate)) candidate = `${match[1]}${String(++index).padStart(match[2].length, "0")}`;
    return candidate;
  }
  let index = 2;
  while (taken.has(`${code}-${index}`)) index++;
  return `${code}-${index}`;
}
