# Changelog

Notable changes are documented using [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions describe local development checkpoints unless publication is explicitly evidenced.

## [Unreleased]

### Changed

- Update active repository URLs, badges, installation commands and local README-link validation to `wallacemaia2007/git-commit-suggest` after the repository rename; skill/plugin identifiers remain unchanged.
- Reset package and plugin metadata from 1.4.0-rc.1 to the requested 1.0.0 during repository polish. This is a metadata change on the current implementation, not a runtime rollback, release, tag or publication. Historical 1.1–1.4 entries below remain intact.
- Establish canonical skill synchronization, repository integrity validation and a main-branch CI gate.
- Expand bilingual onboarding, community guidance, manual review examples and breaking-change documentation.

## [1.4.0-rc.1] - 2026-12-08

(prepared locally, unpublished)

### Changed

- Separate ignored local plans/run evidence from public source and restrict the installed npm package to runtime files, user guides and optional integration examples.
- Make personal setup optional, with in-memory new-user defaults and preserved legacy saved/CI behavior; reject invalid preferences without overwriting them.
- Add compact/standard/detailed modes and validated text/JSON message output while retaining existing report contracts and footers.
- Strengthen evidence-based writing, classification, selection fidelity and critical semantic review rules.
- Add 80 licensed real-world cases, frozen prompts, 240 independently reviewed trial responses and reproducible quality metrics; retain negative results and document missing controlled-comparison/human evidence.
- Fix Windows installation lookup through equivalent paths, add worktree/submodule regression coverage and configure Node 18/20/22/24 CI.
- Add English/Portuguese onboarding, migration/security guides, agent metadata and a real-helper execution video.
- Prepare local package validation and first-use pilots. Hosted matrix, external-agent acceptance, final owner review and publication remain pending.

## [1.3.0] - 2026-12-08

(prepared locally)

### Changed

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

## [1.2.1] - 2026-10-29

### Fixed

- Aguarda o servidor de configuração ficar pronto antes de abrir a página e mantém o token fora dos argumentos do processo.
- Torna o modo `--terminal` confiável com stdin via pipe e impede concluir o setup sem entrada.
- Corrige o encoding do README e documenta a instalação via `npx skills add`.
- Documenta o fallback sem navegador e os formatos de mensagem no SKILL.md.
- Prioriza a cópia da skill correspondente ao agente selecionado no instalador.
- Adiciona CI multiplataforma.

## [1.2.0] - 2026-10-28

### Changed

- Adiciona configuração local no primeiro uso, com interface web dentro da skill.
- Permite configurar pelo navegador, terminal, argumentos ou valores padrão, sem dependências.
- Mantém escolhas existentes, valida valores e grava o arquivo de forma atômica.
- Atualiza a documentação e o CLI opcional para usar o comando oficial `skills add`.

## [1.1.0] - 2026-10-28

### Changed

- Corrige referências ao repositório `wallacemaia2007/git-commit-suggest-skill`.
- Reescreve o workflow da skill e adiciona fallback de idioma sem configuração.
- Adiciona `bodySeparator` com suporte a `blank` e `dash`.
- Inclui exemplos separados, fixtures e validação de formato.

## [1.0.0] - 2026-10-28

### Added

- Initial repository checkpoint [249b212](https://github.com/wallacemaia2007/git-commit-suggest/commit/249b212763bf1c49fa494c29a38f03270326e571), whose Git subject is "feat: release v1.0 with npx installer and web UI": installer, local web configuration, terminal fallback and project/global installation targets.
- Configuration validation, generated guides, Node tests and agent plugin manifests present in that commit.

This heading records the requested historical baseline, not a verified published 1.0.0 release. The initial commit already stores package version 1.2.0; no local tags establish a separate 1.0.0 package. The current metadata reset is recorded under Unreleased above.
