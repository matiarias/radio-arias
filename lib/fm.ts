export function fmEvidence(name: string, tags: unknown) {
  const explicit =
    /\bfm\b/i.test(name) ||
    (typeof tags === "string" && tags.split(",").some((t) => t.trim().toLowerCase() === "fm"));
  const f = name.match(/(?:^|[^\d.,])(8[789]|9\d|10[0-7])[.,](\d)(?!\d)/);
  const frequency = f ? Number(f[1] + "." + f[2]) : null;
  if (!explicit && (!frequency || frequency < 87.5 || /\bam\b/i.test(name))) return null;
  return { explicit, frequency };
}
