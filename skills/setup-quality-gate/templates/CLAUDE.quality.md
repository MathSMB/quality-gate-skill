## Quality gate deste projeto

Este bloco foi adicionado pela skill setup-quality-gate. Siga estas regras em toda tarefa.

### Testes vêm junto com o código
- Todo código novo vem com teste no mesmo PR. O gate reprova se menos de __DIFF_COVERAGE_MIN__% das linhas novas estiverem cobertas.
- Teste precisa verificar resultado. Teste que só chama a função é reprovado pelos testes de mutação.
- Toda correção de bug ganha um teste novo em `tests/regression/` que falharia sem a correção. Marque o PR com a label `bug`.
- Rota nova da API exige login por padrão. Se ela precisar ser pública, diga no PR: só um humano pode incluí-la na lista de rotas públicas.

### O que você não pode fazer
- Alterar o próprio gate: `.github/`, `.claude/`, `quality/`, configurações de lint e de mutação, `CLAUDE.md`, `REVIEW.md`.
- Alterar ou apagar testes existentes em `tests/contract/`, `tests/regression/`, `tests/authz/` e `tests/e2e/`. Criar teste novo em `tests/regression/` pode.
- Pular, desligar ou enfraquecer teste (`.skip`, `.only`, asserção removida) para o gate passar.
- Adicionar ou atualizar dependência. Se precisar de um pacote, explique no PR.
- Fazer merge. Quem faz merge é o robô de merge; alto risco é feito por um humano.

Se a tarefa exigir algo dessa lista, pare, explique no PR o que precisa e aplique a label `precisa-humano`.

### Como trabalhar
1. Crie uma branch por tarefa e faça PRs pequenos (até ~300 linhas).
2. Rode os testes localmente antes de abrir o PR.
3. Abra o PR com `gh pr create`, descrevendo o que mudou e como testar.
4. Rode `/babysit-pr <número>` e acompanhe até o gate ficar verde.
