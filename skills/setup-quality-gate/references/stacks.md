# Ferramentas por stack

Os modelos são para Node/TypeScript. Em outra stack, mantenha os mesmos jobs (`qualidade`, `e2e`,
`seguranca`), os mesmos nomes de passo e a mesma saída do coletor (`reports/metrics.json` com
`{ "métrica": número }`). Troque só os comandos.

Antes de usar qualquer ferramenta abaixo, confira na documentação dela o comando atual: versões
mudam. Rode localmente antes de colocar no workflow.

## Node / TypeScript (modelo padrão)

| Camada | Ferramenta | Comando típico |
| --- | --- | --- |
| Tipagem | tsc | `npx tsc --noEmit` |
| Lint | ESLint | `npx eslint . -f json -o reports/eslint.json` |
| Testes e cobertura | Jest ou Vitest | Reporters `json-summary` (para a catraca) e `cobertura` (para o diff-cover) |
| Duplicação | jscpd | `npx jscpd src --reporters json --output reports/jscpd` |
| Cobertura das linhas novas | diff-cover | `pipx run diff-cover coverage/cobertura-coverage.xml --compare-branch=origin/main --fail-under=80` |
| Mutação | Stryker | `npx stryker run --mutate "<arquivos>"` |
| E2E | Playwright | `npx playwright test` |
| Dependências | npm audit | `npm audit --audit-level=critical` |
| Segredos | Gitleaks | `gitleaks/gitleaks-action@v2` |
| Análise estática | Semgrep | `--config p/typescript --config p/javascript --config p/nodejs` |

No ESLint, ligue regras que impedem enfraquecer testes, por exemplo `jest/no-disabled-tests`,
`jest/no-focused-tests` e `jest/expect-expect` (plugin `eslint-plugin-jest`), ou as equivalentes do
Vitest. Elas entram na contagem da catraca.

Com pnpm ou yarn, troque `npm ci` e `cache: npm` pelos equivalentes.

## Java (Maven ou Gradle)

| Camada | Ferramenta | Observação |
| --- | --- | --- |
| Compilação | `mvn -B -DskipTests compile` ou `./gradlew compileJava` | Faz o papel da tipagem |
| Lint | Checkstyle ou PMD | Conte as violações do relatório XML no coletor |
| Testes e cobertura | JUnit + JaCoCo | JaCoCo gera XML e CSV; o coletor lê a cobertura de linhas |
| Duplicação | jscpd (funciona com Java) ou CPD do PMD | |
| Cobertura das linhas novas | diff-cover | Aceita o XML do JaCoCo |
| Mutação | PIT (pitest) | Limite os alvos às classes alteradas no PR |
| Dependências | OWASP Dependency-Check | Falhar a partir de nota alta (por exemplo CVSS 9) |
| Análise estática | Semgrep | `--config p/java` (e `p/spring` se usar Spring) |
| Autorização | Teste com MockMvc ou WebTestClient | Liste os endpoints pelo `RequestMappingHandlerMapping` |

Troque `actions/setup-node` por `actions/setup-java`, mas mantenha um `setup-node` (ou o Node já
presente no runner) para os scripts `quality/*.mjs`. Reescreva o `collect-metrics.mjs` para ler os
relatórios do Checkstyle/PMD, do JaCoCo e do jscpd, mantendo os nomes `lintViolations`,
`coveragePct`, `duplicationPct` e `bigFiles`. Ajuste `extensions` em `gate.config.json` para
`[".java"]` (ou `.kt`). O `stryker.config.json` não se aplica.

## Python

| Camada | Ferramenta | Observação |
| --- | --- | --- |
| Tipagem | mypy ou pyright | |
| Lint | Ruff | `ruff check --output-format json` |
| Testes e cobertura | pytest + pytest-cov | `--cov-report=xml --cov-report=json` |
| Duplicação | jscpd | |
| Cobertura das linhas novas | diff-cover | Usa o XML do coverage.py |
| Mutação | mutmut | Limite aos arquivos alterados |
| Dependências | pip-audit | |
| Análise estática | Semgrep e Bandit | `--config p/python` |
| Autorização | Teste com o cliente de teste do framework | FastAPI: `app.routes`; Django: `get_resolver()` |

Mesma regra do Java: mantenha Node para os scripts `quality/*.mjs` e reescreva o coletor.

## Outras stacks

Siga o mesmo raciocínio: para cada camada, uma ferramenta que gere relatório legível por máquina,
e um coletor que transforme os relatórios em `reports/metrics.json`. Se uma camada não tiver
ferramenta boa na stack, deixe o passo avisando e registre no relatório final.
