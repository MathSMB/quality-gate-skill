# quality-gate-skill

Skills para o Claude Code que instalam, em qualquer repositório do GitHub, um quality gate com
merge automático por risco:

- o **agente de IA** escreve o código e os testes e abre o PR;
- o **quality gate** julga o código (lint, tipagem, testes, catraca, segurança) e, quando o PR cita
  um RFC/ADR, confere com IA se o PR seguiu o documento;
- o **robô de merge** (um script, sem IA) faz o merge dos PRs de baixo e médio risco;
- **você** só revisa o alto risco e uma amostra semanal do médio.

O relatório completo, explicando cada funcionalidade, está em
[docs/RELATORIO.md](docs/RELATORIO.md).

## Skills

| Skill | Para que serve | Como chamar |
| --- | --- | --- |
| `setup-quality-gate` | Analisa o projeto, faz perguntas para adaptar ao contexto e instala tudo | `/setup-quality-gate` |
| `babysit-pr` | Cuida de um PR até o gate ficar verde, corrigindo na branch; nunca faz merge | `/babysit-pr 12` |
| `registrar-aprendizado` | Quando o gate errar ou ensinar algo, aplica no projeto o que é dele e abre PR nesta skill com o que vale para todos | `/registrar-aprendizado` |

## Instalar num projeto

Na pasta do projeto, com o Node instalado e o `gh` logado no GitHub:

```bash
npx skills add MathSMB/quality-gate-skill
```

O instalador lê este repositório, mostra as duas skills e copia as escolhidas para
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
      tests/                 teste de autorização e README dos testes de regressão
      CLAUDE.quality.md      regras para o agente (vai para o CLAUDE.md do projeto)
      REVIEW.md              o que o revisor deve cobrar
      stryker.config.mjs     testes de mutação (Node)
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
- Os modelos são para Node/TypeScript. Para Java e Python, a skill adapta os comandos seguindo
  `references/stacks.md`.

## Custo

As skills e o instalador são gratuitos. O gate e o robô usam minutos do GitHub Actions. O agente
usa o seu plano do Claude. A conferência de intenção (só em PR que cita RFC/ADR) e a revisão de
segurança por IA (opcional) rodam no CI com a chave da API ou com o token da sua assinatura.
