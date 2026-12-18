# quality-gate-skill

Skills para o Claude Code que instalam, em qualquer repositório do GitHub, um quality gate com
merge automático por risco:

- o **agente de IA** escreve o código e os testes e abre o PR;
- as **verificações** olham o código, cada uma numa skill própria: **testes** (cobertura, linhas
  novas, regressão, mutação, ponta a ponta) e **segurança** (segredos e `.env`, pacotes maliciosos,
  dependências vulneráveis, Semgrep, workflows inseguros, rotas sem login);
- o **quality gate** junta essas verificações com a estática (lint, tipagem, duplicação), a catraca
  e, quando o PR cita um RFC/ADR, a conferência de intenção por IA, e **decide** se o PR passa;
- o **robô de merge** (um script, sem IA) faz o merge dos PRs de baixo e médio risco;
- **você** só revisa o alto risco e uma amostra semanal do médio.

O relatório completo, explicando cada funcionalidade, está em
[docs/RELATORIO.md](docs/RELATORIO.md).

## Skills

| Skill | Para que serve | Como chamar |
| --- | --- | --- |
| `setup-quality-gate` | Analisa o projeto, faz perguntas para adaptar ao contexto e instala o gate, que junta as verificações e decide (inclui `testes` e `seguranca`) | `/setup-quality-gate` |
| `testes` | Instala só as verificações de teste (workflow `testes`); serve em projeto sem gate | `/testes` |
| `seguranca` | Instala só as verificações de segurança (workflow `seguranca`); serve em projeto sem gate | `/seguranca` |
| `babysit-pr` | Cuida de um PR até o gate ficar verde, corrigindo na branch; nunca faz merge | `/babysit-pr 12` |
| `registrar-aprendizado` | Quando o gate errar ou ensinar algo, aplica no projeto o que é dele e abre PR nesta skill com o que vale para todos | `/registrar-aprendizado` |

### Quem verifica e quem decide

| Peça | Papel | Funciona sem o gate? |
| --- | --- | --- |
| `testes` | Verifica os testes | Sim, como workflow `testes` em todo PR |
| `seguranca` | Verifica a segurança | Sim, como workflow `seguranca` em todo PR |
| `setup-quality-gate` | Junta as verificações e decide: barra, faz merge pelo risco ou pede revisão | Não: usa as outras duas |

Para mudar como um teste é cobrado, mexa na skill `testes`; uma regra de segurança, na `seguranca`;
o que barra, o que faz merge e a catraca, na `setup-quality-gate`. Projeto que só quer uma das
verificações instala só ela; se depois instalar o gate, ele reaproveita o que já está lá.

## Instalar num projeto

Na pasta do projeto, com o Node instalado e o `gh` logado no GitHub:

```bash
npx skills add MathSMB/quality-gate-skill
```

O instalador lê este repositório, mostra as skills e copia as escolhidas para
`.claude/skills/` do projeto. Como o repositório é privado, só funciona para quem tem acesso a ele.

Depois, no Claude Code:

```text
/setup-quality-gate
```

A skill analisa o projeto, faz algumas perguntas, mostra a lista de risco e o plano para você
aprovar, instala os arquivos numa branch `chore/quality-gate`, roda tudo localmente e abre o PR.
Você revisa e faz o merge desse PR.

Para trazer melhorias desta skill para um projeto que já usa:

```bash
npx skills update
```

e depois `/setup-quality-gate` de novo, que entra no modo atualização.

## Manter o hábito

Toda vez que o gate errar ou incomodar num projeto, a pergunta é: **isso aconteceria em outro
projeto?** Se sim, rode `/registrar-aprendizado`: ele abre um PR aqui com a parte geral, e os outros
projetos recebem com `npx skills update`. O histórico fica em
[docs/APRENDIZADOS.md](docs/APRENDIZADOS.md).

## Estrutura

```text
skills/
  setup-quality-gate/
    SKILL.md                 roteiro de instalação
    references/              perguntas, critérios de risco, ferramentas por stack (inclui monorepo pnpm),
                             checagens da promessa do produto, testes do gate, camada de intenção
    templates/               arquivos copiados e adaptados para o projeto
      .github/workflows/     quality-gate (com o job intencao), auto-merge, amostragem-semanal,
                             resumo-rfc-adr; pull_request_template.md com o campo RFC/ADR:
      .claude/               settings.json, hooks/guard.mjs e as skills de CI conferir-adr e resumo-adr
      quality/               catraca, coletor de métricas, lista de risco, classificador de risco,
                             config do guard e exemplo de checagem da promessa do produto
      CLAUDE.quality.md      regras para o agente (vai para o CLAUDE.md do projeto)
      REVIEW.md              o que o revisor deve cobrar
  testes/
    SKILL.md                 roteiro das verificações de teste (sozinha ou dentro do gate)
    references/              perguntas e ferramentas de teste por stack
    templates/               workflow testes, stryker.config.mjs, README da regressão, CLAUDE.testes.md
  seguranca/
    SKILL.md                 roteiro das verificações de segurança (sozinha ou dentro do gate)
    references/              perguntas e ferramentas de segurança por stack
    templates/               workflow seguranca, conferência de pacotes novos, dependabot.yml,
                             teste de autorização, CLAUDE.seguranca.md
  babysit-pr/
    SKILL.md                 roteiro do agente que cuida do PR
  registrar-aprendizado/
    SKILL.md                 leva cada aprendizado para o lugar certo (projeto ou skill)
docs/
  RELATORIO.md               explicação de cada funcionalidade
  APRENDIZADOS.md            histórico do que os projetos ensinaram à skill
```

## Requisitos

- Repositório no GitHub e `gh` autenticado.
- Node 18 ou mais novo (os scripts do gate são `.mjs`).
- Claude Code no computador.
- Os modelos são para Node/TypeScript. Para Java e Python, cada skill adapta os comandos seguindo
  o seu `references/stacks.md`.

## Custo

As skills e o instalador são gratuitos. O gate e o robô usam minutos do GitHub Actions. O agente
usa o seu plano do Claude. A conferência de intenção (só em PR que cita RFC/ADR) e a revisão de
segurança por IA (opcional) rodam no CI com a chave da API ou com o token da sua assinatura.
