// quality/collect-metrics.mjs
// Junta as métricas do projeto num arquivo só: reports/metrics.json.
// A catraca (ratchet.mjs) compara esse arquivo com o baseline.
//
// Versão Node/TypeScript. Em outra stack, a skill setup-quality-gate
// reescreve este coletor lendo os relatórios das ferramentas daquela stack,
// mas mantendo o mesmo formato de saída (um objeto { métrica: número }).
//
// Arquivo protegido: mudanças passam por revisão humana.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const cfg = JSON.parse(readFileSync('quality/gate.config.json', 'utf8'));
const IGNORAR = new Set(['node_modules', 'dist', 'build', 'coverage', '.next', 'out', '.git']);

const lerJson = (caminho) => (existsSync(caminho) ? JSON.parse(readFileSync(caminho, 'utf8')) : null);

function listarArquivos(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((nome) => {
    if (IGNORAR.has(nome)) return [];
    const caminho = join(dir, nome);
    return statSync(caminho).isDirectory() ? listarArquivos(caminho) : [caminho];
  });
}

const metricas = {};

// Violações de lint: relatório JSON do ESLint (eslint . -f json -o reports/eslint.json)
const eslint = lerJson('reports/eslint.json');
if (eslint) metricas.lintViolations = eslint.reduce((n, f) => n + f.errorCount + f.warningCount, 0);

// Cobertura de linhas: coverage-summary.json (reporter "json-summary" do Jest ou Vitest)
const cobertura = lerJson('coverage/coverage-summary.json');
if (cobertura) metricas.coveragePct = cobertura.total.lines.pct;

// Duplicação: relatório JSON do jscpd
const jscpd = lerJson('reports/jscpd/jscpd-report.json');
if (jscpd) metricas.duplicationPct = Number(jscpd.statistics.total.percentage.toFixed(2));

// Arquivos grandes: quantos arquivos de código passam do limite de linhas
metricas.bigFiles = cfg.srcDirs
  .flatMap(listarArquivos)
  .filter((f) => cfg.extensions.includes(extname(f)))
  .filter((f) => readFileSync(f, 'utf8').split('\n').length > cfg.maxLines).length;

mkdirSync('reports', { recursive: true });
writeFileSync('reports/metrics.json', JSON.stringify(metricas, null, 2) + '\n');
console.log('Métricas coletadas:', metricas);
