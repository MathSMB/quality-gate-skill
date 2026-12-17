# Banco de perguntas da entrevista

Use só as perguntas que a análise do projeto não respondeu. Em cada uma, traga uma proposta
pronta e o motivo em uma frase. O objetivo é adaptar o gate ao projeto, não preencher formulário.

## Rodada 1: o projeto e o risco

1. **Do que se trata o projeto e quem usa?**
   Ajuda a calibrar o risco. Um ERP de plano de saúde tem dado sensível; um app pessoal de tarefas,
   quase nada.
2. **Quais áreas lidam com dinheiro, dados pessoais ou acesso?**
   Mostre as pastas que a análise marcou como sensíveis e pergunte se falta alguma ou se alguma
   foi marcada por engano.
3. **Existe código compartilhado usado por essas áreas sensíveis?**
   Exemplo: `src/utils/calculos.ts` usado pelo financeiro. Esse código sobe para alto risco.
4. **Existe uma promessa do produto que o código nunca pode quebrar?**
   Exemplo: "nenhum arquivo do usuário sai do navegador". Vira uma checagem automática do gate
   (veja `checagens-do-produto.md`). Procure pistas no README antes de perguntar.
5. **O projeto vai ser entregue a um cliente ou mantido por outras pessoas?**
   Se sim, a regra de PR pequeno e a revisão do alto risco ficam mais importantes.

## Rodada 2: testes

6. **Quais são os fluxos principais que não podem quebrar?**
   Até 5. Viram os primeiros testes end-to-end. Proponha a partir das rotas e telas encontradas.
7. **Quais rotas da API são públicas de propósito?**
   Proponha a lista a partir do código (login, cadastro, health check). Todo o resto vai exigir
   login no teste de autorização.
8. **O mínimo de 80% de cobertura nas linhas novas serve?**
   Projeto muito no começo ou cheio de código de tela pode começar com 70%.
9. **Quer começar os testes end-to-end agora ou depois?**
   Eles pedem mais trabalho e atenção humana. Se for depois, o job e2e fica instalado só avisando.

## Rodada 3: operação

10. **Quem revisa os PRs de alto risco e a amostragem semanal?**
   Normalmente o próprio usuário. Se houver mais alguém, anote para o CODEOWNERS futuro.
11. **Tem deploy automático quando algo entra na branch principal?**
    Se sim, avise: merge feito pelo robô com o token automático do GitHub não dispara outros
    workflows. O deploy precisa ser disparado também pelo `workflow_run` do `auto-merge`.
12. **Quer ligar a revisão de segurança por IA no CI?**
    Ela usa a chave de API da Anthropic do usuário e tem custo por PR. Padrão: deixar desligada e
    ligar depois.
13. **Alguma regra do time que o revisor deve cobrar?**
    Vai para a seção "Regras específicas do projeto" do `REVIEW.md`.

## Rodada 4: intenção (RFC/ADR)

14. **Onde ficam os RFCs e ADRs do projeto?**
    Procure antes (`docs/adr`, `docs/rfc`, `adr/`, `.spec/`). Essas pastas entram em alto risco:
    documento de decisão só entra com o usuário aprovando.
15. **O campo `RFC/ADR:` deve ser obrigatório em todo PR?**
    Padrão: não (`exigirCampo: false`). Sem o campo, a conferência só não roda.
16. **Vai usar chave da API ou a assinatura do Claude na conferência?**
    Assinatura: `CLAUDE_CODE_OAUTH_TOKEN`, gerado com `claude setup-token`. Padrão: a assinatura,
    se o usuário tiver plano Pro, Max ou superior.

## Quando o usuário não souber responder

Escolha o lado mais seguro e registre no relatório final:
- área em dúvida: médio risco (ou alto, se mexer com dinheiro ou dado pessoal);
- rota em dúvida: protegida;
- limites em dúvida: os valores padrão do SKILL.md.
