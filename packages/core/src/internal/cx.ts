export type CxValue =
  | string
  | false
  | null
  | undefined
  | Record<string, boolean | undefined>
  | CxValue[];

export function cx(...names: CxValue[]): string {
  const out: string[] = [];
  for (const name of names) {
    if (!name) continue;
    if (typeof name === "string") out.push(name);
    else if (Array.isArray(name)) out.push(cx(...name));
    else for (const [key, on] of Object.entries(name)) if (on) out.push(key);
  }
  return out.filter(Boolean).join(" ");
}
