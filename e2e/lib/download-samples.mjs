// Require both formats before the caller can write either fixture.
export async function downloadSamples(page) {
  const result = { csv: null, tsv: null };
  for (const [label, key] of [['Download CSV', 'csv'], ['Download TSV', 'tsv']]) {
    const btn = page.getByRole('button', { name: label });
    if ((await btn.count()) !== 1) throw new Error('Missing or duplicate ' + label);
    const [download] = await Promise.all([page.waitForEvent('download'), btn.click()]);
    const stream = await download.createReadStream();
    const chunks = [];
    for await (const c of stream) chunks.push(c);
    result[key] = Buffer.concat(chunks).toString('utf8');
    const lines = result[key].trim().split(/\r?\n/);
    const separator = key === 'csv' ? ',' : '\t';
    if (!lines[0].includes(separator) || !lines[1]?.includes(separator) ||
        !lines.slice(1).some((line) => /[^\s",]/.test(line))) {
      throw new Error('Empty or malformed ' + key + ' fixture');
    }
  }
  return result;
}
