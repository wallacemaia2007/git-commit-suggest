# Seleção e divisão de commits

## Recortes comuns

- Pedido comum: `prepare-context.mjs` escolhe staged; na ausência, lê unstaged e arquivos novos.
- “Só o que está staged”: `prepare-context.mjs --source staged`; não inclua outras mudanças mesmo se esse recorte estiver vazio.
- “Só o backend”: `prepare-context.mjs -- src/backend` (caminhos relativos à raiz do repositório).
- “Tudo que está pendente”: `prepare-context.mjs --source all`. Cada entrada identifica a origem; o patch staged e o unstaged de um mesmo arquivo não são intercambiáveis.
- “Só o que você fez”: use o histórico da conversa e os hunks efetivamente alterados. A lista de arquivos não prova autoria. Se não puder distinguir hunks misturados, exponha a limitação sem atribuir todo o arquivo ao agente.

Não há mudanças no recorte? Informe isso sem fabricar uma mensagem. Conteúdo truncado, omitido ou só metadados não sustentam afirmações sobre comportamento que você não leu.

## Mudanças independentes

Agrupe pelo objetivo: implementação, teste correspondente e documentação dessa funcionalidade normalmente pertencem ao mesmo commit. Duas correções sem relação não se tornam um único objetivo por estarem no mesmo diretório.

Se o usuário pedir divisão, apresente para cada grupo o motivo, os arquivos/hunks incluídos e uma mensagem validada. Um arquivo pode pertencer a mais de um grupo por hunks diferentes; explicite isso. Não execute staging nem commits.

Se o pedido for uma mensagem única e houver assuntos claramente independentes, avise brevemente que vale dividir e entregue a melhor mensagem única para o recorte solicitado. Não transforme essa observação em uma aprovação obrigatória.

## Evidência e tamanho da mensagem

Descreva a mudança observável: “retry timed-out requests once” é mais útil que “update API files”. Testes adicionados não provam que passaram. Inclua `!`/`BREAKING CHANGE:` quando houver incompatibilidade comprovada e descreva o impacto na migração; não marque apenas porque houve refatoração.

Para mudanças pequenas, `detailCount.min: 0` permite assunto sem corpo; `detailCount.max: 0` desabilita bullets. New users use 0-4 details; existing settings and CI retain historical defaults. Se faltarem fatos para o mínimo, informe a limitação e sugira ajustar a preferência, sem mudar a configuração sozinho.
