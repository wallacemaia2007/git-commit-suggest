# Contribuindo

1. Não há dependências de instalação: use Node.js 18 ou superior.
2. Execute `npm test` para rodar os testes nativos do Node.
3. Execute `npm run generate:config-docs` para atualizar a tabela de configuração.
4. Use tipos Conventional Commits em inglês e escreva resumo/detalhes no idioma configurado.

Use `npm run validate:skill` para conferir metadados e referências sem dependências Python. `npm run validate:release` cria um pacote temporário, verifica os arquivos distribuídos, instala-o localmente e executa pilotos em repositórios temporários; não publica nem altera preferências pessoais. Execute via npm para disponibilizar o caminho do CLI do npm ao validador.

As avaliações de redação estão em `evals/`: `npm run eval:compare -- evals/results/baseline.json evals/results/candidate.json` reproduz os checks de propriedades registrados. Uma nova avaliação semântica exige uma execução real do agente e revisão das respostas; reproduzir o relatório não conta como uma nova geração.

A matriz declarada de CI cobre Node 18/20/22 em Windows, Linux e macOS. Registre quais combinações foram efetivamente executadas; ambientes indisponíveis não contam como aprovados. Ao alterar scripts multiplataforma, use o runtime real também nos subprocessos e hooks, não apenas no processo do teste.

## Como adicionar uma opção

1. Adicione uma linha com os metadados em [options.mjs](skills/git-commit-suggest/scripts/options.mjs).
2. Rode `npm run generate:config-docs` para atualizar a documentação.
3. Adicione um teste em `tests/` cobrindo o padrão e a validação.

Não execute `git commit`, `git add` ou `git push` como parte da skill.
