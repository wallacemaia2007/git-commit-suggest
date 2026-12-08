# Changelog

## 1.3.0 - 2026-12-08 (prepared locally)

- Adiciona configuração por projeto com proveniência, policy, mapeamentos de scopes e perfis temporários.
- Distribui o orçamento de contexto entre arquivos e hunks, com cobertura e instruções de leitura adicional.
- Importa regras declarativas compatíveis e mantém configurações executáveis e parsers externos explícitos.
- Adiciona avaliações independentes de redação em 24 cenários e seis idiomas, com comparação e revisão semântica registradas.
- Adiciona planos verificáveis por snapshot e unidades de hunks/arquivos, com cobertura, exclusões e dependências.
- Adiciona doctor, validação por arquivo/JSON, modo CI e resolução de instalações a partir de subpastas.
- Inclui exemplos opcionais de editor, commit-msg e validação de intervalos de commits, sem instalação automática.
- Prepara validação de pacote, instalação limpa, pilotos locais e guia de migração. Publicação e CI hospedado permanecem separados.

- Adiciona coleta de contexto Git em JSON com seleção de origem/arquivos, arquivos novos, limites explícitos e bloqueio por conflitos.
- Integra o comando `context` e ajuda offline ao CLI; reaproveita a leitura validada das preferências entre os helpers.
- Permite mensagens sem bullets quando o mínimo configurado é zero, mantendo os padrões existentes.
- Orienta sugestões por objetivo, recortes de autoria e separação de commits com base em evidências.
- Adiciona verificador local de mensagens Conventional Commits com validação das preferências salvas e suporte a stdin.
- Integra a validação no CLI e no workflow da skill; reforça tratamento de diffs como entrada não confiável e mascaramento de segredos.
- Inclui testes de formato, limite Unicode, separadores e roteamento do CLI.

## 1.2.1 - 2026-10-29

- Aguarda o servidor de configuração ficar pronto antes de abrir a página e mantém o token fora dos argumentos do processo.
- Torna o modo `--terminal` confiável com stdin via pipe e impede concluir o setup sem entrada.
- Corrige o encoding do README e documenta a instalação via `npx skills add`.
- Documenta o fallback sem navegador e os formatos de mensagem no SKILL.md.
- Prioriza a cópia da skill correspondente ao agente selecionado no instalador.
- Adiciona CI multiplataforma.

## 1.2.0 - 2026-10-28

- Adiciona configuração local no primeiro uso, com interface web dentro da skill.
- Permite configurar pelo navegador, terminal, argumentos ou valores padrão, sem dependências.
- Mantém escolhas existentes, valida valores e grava o arquivo de forma atômica.
- Atualiza a documentação e o CLI opcional para usar o comando oficial `skills add`.

## 1.1.0 - 2026-10-28

- Corrige referências ao repositório `wallacemaia2007/git-commit-suggest-skill`.
- Reescreve o workflow da skill e adiciona fallback de idioma sem configuração.
- Adiciona `bodySeparator` com suporte a `blank` e `dash`.
- Inclui exemplos separados, fixtures e validação de formato.
