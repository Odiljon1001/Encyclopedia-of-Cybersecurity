// legacy/network-data.js  ->  src/data/network.generated.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const code = readFileSync(join(root, 'legacy', 'network-data.js'), 'utf8');
const data = new Function(`${code}; return NETWORK_DATA;`)();

const { tcpipLayers, modelComparison, encapsulationSteps, headerDetails, natHops, arpSteps, quizQuestions } = data;
for (const q of quizQuestions) {
  if (q.answer < 0 || q.answer >= q.options.length) throw new Error(`Savol javobi noto‘g‘ri: ${q.q}`);
}
const out = { tcpipLayers, modelComparison, encapsulationSteps, headerDetails, natHops, arpSteps, quizQuestions };
writeFileSync(join(root, 'src', 'data', 'network.generated.json'), JSON.stringify(out));
console.log(`OK: ${encapsulationSteps.length} bosqich, ${natHops.length} NAT, ${arpSteps.length} ARP, ${quizQuestions.length} savol`);
