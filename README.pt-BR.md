<p align="center">
  <img src="https://raw.githubusercontent.com/wallacemaia2007/git-commit-suggest-skill/main/assets/hero.png" alt="Git Commit Suggest — Conventional Commits para Claude Code e Codex" width="900" />
</p>

<h1 align="center">Git Commit Suggest</h1>

<p align="center">
  <strong>Commits melhores, com menos suposições.</strong><br />
  <sub>Conventional Commits baseados em evidências. Tipos em inglês, seis idiomas, prontos para colar.</sub>
</p>

<p align="center">
  <a href="https://github.com/wallacemaia2007/git-commit-suggest-skill/releases"><img src="https://img.shields.io/github/v/release/wallacemaia2007/git-commit-suggest-skill?style=for-the-badge&amp;color=8a63d2&amp;label=release" alt="Versão publicada mais recente" /></a>
  <a href="https://github.com/wallacemaia2007/git-commit-suggest-skill/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/wallacemaia2007/git-commit-suggest-skill/test.yml?branch=main&amp;style=for-the-badge&amp;label=tests" alt="Testes no GitHub Actions" /></a>
  <a href="https://github.com/anthropics/claude-code"><img src="https://img.shields.io/badge/Claude_Code-Skill-D97757?style=for-the-badge&amp;logo=anthropic&amp;logoColor=white" alt="Skill para Claude Code" /></a>
  <a href="https://github.com/openai/codex"><img src="https://img.shields.io/badge/Codex-Skill-111827?style=for-the-badge&amp;logo=openai&amp;logoColor=white" alt="Skill para Codex" /></a>
  <br />
  <a href="https://github.com/anthropics/skills"><img src="https://img.shields.io/badge/Claude-Skills-8A63D2?style=for-the-badge" alt="Claude Skills" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge" alt="Licença MIT" /></a>
  <a href="https://github.com/wallacemaia2007/git-commit-suggest-skill/stargazers"><img src="https://img.shields.io/github/stars/wallacemaia2007/git-commit-suggest-skill?style=for-the-badge&amp;logo=github" alt="Estrelas no GitHub" /></a>
  <a href="https://github.com/wallacemaia2007/git-commit-suggest-skill/pulls"><img src="https://img.shields.io/badge/PRs-welcome-F59E0B?style=for-the-badge" alt="Contribuições bem-vindas" /></a>
</p>

<p align="center">
  <a href="#início-rápido">Início rápido</a> ·
  <a href="#opções-de-instalação">Instalação</a> ·
  <a href="#personalize-quando-quiser">Configuração</a> ·
  <a href="#demonstração">Demo</a> ·
  <a href="docs/USAGE.md">Documentação</a> ·
  <a href="README.md">English</a>
</p>

Checkout atual: **1.4.0-rc.1, preparado localmente e ainda não publicado**. Os comandos públicos abaixo buscam upstream; revise este candidato por cópia ou tarball local. Consulte a [evidência de compatibilidade](docs/COMPATIBILITY.md).

Conventional Commits fundamentados nas alterações reais do Git para agentes de IA. Analise a seleção, respeite as convenções do projeto e valide a mensagem antes de entregá-la.

[English](README.md) · [Início rápido](docs/QUICKSTART.md) · [Configuração](docs/CONFIG.md) · [Benchmark](docs/BENCHMARK.md) · [Compatibilidade](docs/COMPATIBILITY.md)

## Início rápido

```bash
npx skills add wallacemaia2007/git-commit-suggest-skill --skill git-commit-suggest
```

Depois, peça ao agente: **Sugira um commit para minhas alterações.**

```text
feat(api): adiciona paginação por cursor

- Retorna uma página de resultados
- Inclui um cursor para continuar a consulta
```

O exemplo é ilustrativo; em uso real, cada afirmação deve corresponder ao diff. Para esse idioma, peça explicitamente uma mensagem em português ou salve sua preferência.

A configuração pessoal é opcional. O primeiro uso funciona sem navegador, chave de API ou criação de config.json. O agente precisa de Git, Node.js e acesso ao shell. Node 22/24 são recomendados; Node 18/20 continuam como alvos de compatibilidade.

## O que a skill faz

- Seleciona staged, unstaged, todas as alterações ou caminhos literais, preservando arquivos parcialmente staged.
- Escreve em inglês, português brasileiro, espanhol, francês, italiano ou alemão; os tipos permanecem em inglês.
- Aplica preferências, regras obrigatórias do projeto, mapeamentos de scopes em monorepos e convenções declarativas compatíveis.
- Oferece modos compact, standard e detailed, com texto ou mensagem estruturada validada.
- Propõe grupos de commits por objetivo e verifica snapshots, cobertura e dependências.
- Expõe evidência incompleta e conflitos sem fabricar um resultado.

O **agente escreve a mensagem**. Os helpers coletam contexto e validam propriedades objetivas localmente; eles não geram mensagens com um modelo nem alteram o estado do Git. A fidelidade semântica continua sendo responsabilidade do agente/revisor.

## Personalize quando quiser

Para novos usuários: inglês, assunto com até 72 caracteres, 0–4 detalhes sustentados por evidência, separador em branco e scope opcional. Preferências v1 existentes e o modo CI preservam os padrões históricos.

```text
node <skill-dir>/scripts/configure.mjs --set language=pt-BR
node <skill-dir>/scripts/configure.mjs --terminal
```

O configurador também possui interface local no navegador. Cancelar não salva. Opções pontuais de context/check não persistem; nunca edite a configuração pessoal manualmente.

```text
git-commit-suggest context --mode compact --source staged
git-commit-suggest check --file message.txt --mode compact --format json
git-commit-suggest config --effective --json
git-commit-suggest doctor --json
```

Esses comandos exigem o CLI npm opcional e uma instalação atual da skill. Os helpers Node podem ser usados diretamente numa cópia completa. `check --json` continua sendo um relatório de validação; `--format json` acrescenta a mensagem validada em data.message. Consulte [Uso](docs/USAGE.md).

## Opções de instalação

### Codex

```text
codex plugin marketplace add wallacemaia2007/git-commit-suggest-skill
```

Depois selecione o plugin na interface de instalação disponível no aplicativo. Consulte [métodos e verificação](docs/INSTALLATION.md). Comandos públicos buscam a revisão upstream; teste este candidato ainda não publicado a partir de cópia ou tarball local.

### Claude Code

```text
/plugin marketplace add wallacemaia2007/git-commit-suggest-skill
/plugin install git-commit-suggest@git-commit-suggest
```

### Claude.ai (web) / Claude Desktop

Envie um ZIP cuja raiz contenha a pasta completa git-commit-suggest. A execução exige Node, Git e shell nesse ambiente; o upload isoladamente não comprova essas capacidades. O setup é opcional. Consulte [SKILL.md](skills/git-commit-suggest/SKILL.md).

### Manual / outros agentes

Copie a pasta completa skills/git-commit-suggest para um diretório de skills aceito pelo agente ou use o skills CLI. Instalação, ativação e sugestão real precisam ser verificadas por agente; os testes locais do resolvedor não comprovam todas as integrações.

## Demonstração

<p align="center">
  <img src="https://raw.githubusercontent.com/wallacemaia2007/git-commit-suggest-skill/main/assets/git-commit-suggest-demo.webp" alt="Demonstração animada do agente revisando alterações do Git e validando uma sugestão de commit" width="960" />
</p>

A animação mostra o agente lendo as alterações selecionadas e retornando uma sugestão de commit validada. A mídia fica no código-fonte público, fora do pacote npm instalado.

O [vídeo separado dos helpers](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/assets/demo.webm) cobre instalação manual isolada, coleta de contexto, validação e configuração opcional de idioma. As sugestões desse vídeo foram escritas antes da gravação. [Detalhes do vídeo](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/assets/DEMO.md).

## Qualidade, compatibilidade e privacidade

O ensaio local contém 80 casos reais licenciados e 240 respostas geradas/revisadas. Não comprova superioridade controlada: modelo e parâmetros não são expostos, houve uma repetição e a aceitação humana não foi medida. [Metodologia e resultados negativos](docs/BENCHMARK.md).

Node 18/20/22/24 passaram nos checks locais do Windows. A nova matriz hospedada e as sessões reais de agentes continuam pendentes. Consulte [Compatibilidade](docs/COMPATIBILITY.md) e [limites de distribuição](docs/DISTRIBUTION.md).

Sem API obrigatória de IA, backend, telemetria ou envio automático de código. Sem staging, commits ou push automáticos. Omissão por nome de arquivo não é um scanner completo de segredos. [Segurança e privacidade](SECURITY.md).

[Migração da v1.3](docs/MIGRATION.md) · [Exemplos](docs/EXAMPLES.md) · [Integrações](docs/INTEGRATIONS.md) · [Solução de problemas](docs/TROUBLESHOOTING.md) · [Contribuição](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/CONTRIBUTING.md)

[MIT](LICENSE). Trechos do benchmark preservam as licenças e notices dos respectivos projetos.
