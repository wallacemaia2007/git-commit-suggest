[English](README.md) · [Português brasileiro](README.pt-BR.md)

<p align="center">
  <img src="https://raw.githubusercontent.com/wallacemaia2007/git-commit-suggest/main/assets/hero.png" alt="Git Commit Suggest — Conventional Commits para Claude Code e Codex" width="900" />
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/wallacemaia2007/git-commit-suggest/main/assets/git-commit-suggest-demo.gif" alt="Apresentação animada: instalação, diff real do Git, pedido ao agente, Conventional Commit validado, seis idiomas e planos de commits atômicos" width="880" />
</p>

<h1 align="center">Git Commit Suggest</h1>

<p align="center">
  <strong>Commits melhores, com menos suposições.</strong><br />
  <sub>Conventional Commits baseados em evidências. Tipos em inglês, seis idiomas, prontos para colar.</sub>
</p>

<p align="center">
  <a href="https://github.com/wallacemaia2007/git-commit-suggest/releases"><img src="https://img.shields.io/github/v/release/wallacemaia2007/git-commit-suggest?style=for-the-badge&amp;color=8a63d2&amp;label=release" alt="Versão publicada mais recente" /></a>
  <a href="https://github.com/wallacemaia2007/git-commit-suggest/actions/workflows/validate.yml"><img src="https://img.shields.io/github/actions/workflow/status/wallacemaia2007/git-commit-suggest/validate.yml?branch=main&amp;style=for-the-badge&amp;label=validation" alt="Workflow de validação do repositório" /></a>
  <a href="https://github.com/wallacemaia2007/git-commit-suggest/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/wallacemaia2007/git-commit-suggest/test.yml?branch=main&amp;style=for-the-badge&amp;label=tests" alt="Testes no GitHub Actions" /></a>
  <a href="https://github.com/anthropics/claude-code"><img src="https://img.shields.io/badge/Claude_Code-Skill-D97757?style=for-the-badge&amp;logo=anthropic&amp;logoColor=white" alt="Skill para Claude Code" /></a>
  <a href="https://github.com/openai/codex"><img src="https://img.shields.io/badge/Codex-Skill-111827?style=for-the-badge&amp;logo=openai&amp;logoColor=white" alt="Skill para Codex" /></a>
  <br />
  <a href="https://github.com/anthropics/skills"><img src="https://img.shields.io/badge/Claude-Skills-8A63D2?style=for-the-badge" alt="Claude Skills" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge" alt="Licença MIT" /></a>
  <a href="https://github.com/wallacemaia2007/git-commit-suggest/stargazers"><img src="https://img.shields.io/github/stars/wallacemaia2007/git-commit-suggest?style=for-the-badge&amp;logo=github" alt="Estrelas no GitHub" /></a>
  <a href="https://github.com/wallacemaia2007/git-commit-suggest/pulls"><img src="https://img.shields.io/badge/PRs-welcome-F59E0B?style=for-the-badge" alt="Contribuições bem-vindas" /></a>
</p>

<p align="center">
  <a href="#início-rápido">Início rápido</a> ·
  <a href="#opções-de-instalação">Instalação</a> ·
  <a href="#personalize-quando-quiser">Configuração</a> ·
  <a href="#demonstração">Demo</a> ·
  <a href="docs/USAGE.md">Documentação</a> ·
  <a href="README.md">English</a>
</p>

Metadados do repositório: **1.0.0**, conforme solicitado no polimento, a partir do checkpoint não publicado 1.4.0-rc.1. A implementação foi preservada; isso não comprova uma publicação. Os comandos públicos abaixo buscam upstream; revise este checkout por cópia ou tarball local. Consulte o [changelog](CHANGELOG.md) e a [evidência de compatibilidade](docs/COMPATIBILITY.md).

Conventional Commits fundamentados nas alterações reais do Git para agentes de IA. Analise a seleção, respeite as convenções do projeto e valide a mensagem antes de entregá-la.

[English](README.md) · [Início rápido](docs/QUICKSTART.md) · [Configuração](docs/CONFIG.md) · [Benchmark](docs/BENCHMARK.md) · [Compatibilidade](docs/COMPATIBILITY.md)

## Por que usar

Escrever um commit manualmente funciona bem quando a mudança é fácil de explicar. Esta skill torna a revisão repetível conforme as alterações crescem: preserva a seleção staged, identifica o objetivo principal, respeita regras do projeto e confere o formato final. O agente continua responsável por fundamentar cada afirmação no diff. Os helpers locais reduzem o trabalho mecânico; a redação e a revisão semântica ficam com o agente e o revisor.

## Início rápido

```bash
npx skills add wallacemaia2007/git-commit-suggest --skill git-commit-suggest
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

## Como funciona

```mermaid
flowchart LR
  A[Diff selecionado do Git] --> B[Classificar o efeito observado]
  B --> C[Escolher tipo e escopo opcional]
  C --> D[Escrever no idioma configurado]
  D --> E[Validar a estrutura e entregar]
```

Carregue a [skill canônica](skills/git-commit-suggest/SKILL.md). O agente executa `prepare-context.mjs`, lê as evidências e a cobertura da seleção, escreve a mensagem e envia o texto exato por stdin para `check-message.mjs`. Uma seleção vazia gera um aviso; conflitos bloqueiam a sugestão. Diffs grandes são resumidos pelo tema principal verificado. Incompatibilidades públicas exigem `!` e rodapé de migração; veja [breaking changes](docs/BREAKING-CHANGES.md).

O padrão de `bodySeparator` é `blank`. Com a preferência `dash`, o mesmo exemplo mantém o separador isolado:

```text
feat(api): adiciona paginação por cursor

-
- Retorna uma página de resultados
- Inclui um cursor para continuar a consulta
```

Use os mesmos ajustes temporários na coleta e na validação. Nunca edite a configuração pessoal manualmente.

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
codex plugin marketplace add wallacemaia2007/git-commit-suggest
```

Depois selecione o plugin na interface de instalação disponível no aplicativo. Consulte [métodos e verificação](docs/INSTALLATION.md). Comandos públicos buscam a revisão upstream; teste este candidato ainda não publicado a partir de cópia ou tarball local.

### Claude Code

```text
/plugin marketplace add wallacemaia2007/git-commit-suggest
/plugin install git-commit-suggest@git-commit-suggest
```

### Claude.ai (web) / Claude Desktop

Envie um ZIP cuja raiz contenha a pasta completa git-commit-suggest. A execução exige Node, Git e shell nesse ambiente; o upload isoladamente não comprova essas capacidades. O setup é opcional. Consulte [SKILL.md](skills/git-commit-suggest/SKILL.md).

### Manual / outros agentes

Copie a pasta completa skills/git-commit-suggest para um diretório de skills aceito pelo agente ou use o skills CLI. Instalação, ativação e sugestão real precisam ser verificadas por agente; os testes locais do resolvedor não comprovam todas as integrações.

## Documentação dos agentes e compatibilidade

“Documentado” significa que o repositório contém um método ou destino específico no resolvedor. Isso não comprova uma integração completa aceita para este checkout.

| Agente / ambiente | Estado da documentação | Evidência atual de aceitação |
| --- | --- | --- |
| Claude Code | Documentado: marketplace e instalação manual | Checks locais de manifesto/resolvedor; aceitação externa pendente |
| Codex | Documentado: marketplace e instalação manual | Checks locais de manifesto/resolvedor; aceitação externa pendente |
| Cursor | Documentado: pasta manual e destino específico no resolvedor | Instalação, ativação e sugestão real externas pendentes |
| Claude.ai / Claude Desktop | Documentado: upload ZIP com requisitos de execução | Upload e execução não exercitados |
| OpenCode, Roo Code, GitHub Copilot, Continue | Citados como alvos pendentes; sem guia de setup verificado | Aceitação externa pendente |

Veja [métodos de instalação](docs/INSTALLATION.md) e [limites de compatibilidade](docs/COMPATIBILITY.md). A execução exige Git, Node.js e acesso ao shell.

## Demonstração

<p align="center">
  <img src="https://raw.githubusercontent.com/wallacemaia2007/git-commit-suggest/main/assets/git-commit-suggest-demo.webp" alt="Demonstração animada do agente revisando alterações do Git e validando uma sugestão de commit" width="960" />
</p>

A animação mostra o agente lendo as alterações selecionadas e retornando uma sugestão de commit validada. A mídia fica no código-fonte público, fora do pacote npm instalado.

O [vídeo completo de apresentação](https://github.com/wallacemaia2007/git-commit-suggest/blob/main/assets/git-commit-suggest-demo.mp4) (1min22s) mostra instalação, diff real, pedido ao agente, commit validado, idiomas, planos atômicos, configurações, validação em JSON e uma execução nova no Linux.

O [vídeo separado dos helpers](https://github.com/wallacemaia2007/git-commit-suggest/blob/main/assets/demo.webm) cobre instalação manual isolada, coleta de contexto, validação e configuração opcional de idioma. As sugestões desse vídeo foram escritas antes da gravação. [Detalhes do vídeo](https://github.com/wallacemaia2007/git-commit-suggest/blob/main/assets/DEMO.md).

## Qualidade, compatibilidade e privacidade

O ensaio local arquivado contém 80 casos reais licenciados e 240 respostas geradas/revisadas. Não comprova superioridade controlada: modelo e parâmetros não são expostos, houve uma repetição e a aceitação humana não foi medida. [Metodologia e resultados negativos](docs/BENCHMARK.md).

Os checks históricos de Node 18/20/22/24 no Windows estão registrados no guia de compatibilidade. A nova matriz hospedada e as sessões reais de agentes continuam pendentes. Consulte [Compatibilidade](docs/COMPATIBILITY.md) e [limites de distribuição](docs/DISTRIBUTION.md).

Sem API obrigatória de IA, backend, telemetria ou envio automático de código. Sem staging, commits ou push automáticos. Omissão por nome de arquivo não é um scanner completo de segredos. [Segurança e privacidade](SECURITY.md).

## Perguntas frequentes

**A skill cria commits?** Ela sugere e valida mensagens. Não executa staging, commit ou push.

**Preciso de chave de API ou configurar pelo navegador?** Os helpers não exigem isso. A configuração pessoal é opcional; o agente possui seus próprios requisitos e política de dados.

**Por que os tipos ficam em inglês numa mensagem em português?** Os tipos Conventional Commits permanecem em inglês. Assunto, detalhes e explicação de migração seguem o idioma resolvido, cujo padrão é `en`.

**Por que alguns exemplos têm um hífen isolado?** É a opção suportada `bodySeparator: "dash"`. O padrão `blank` omite essa linha. Ambos mantêm uma linha em branco abaixo do assunto.

**O checker garante que a mensagem está correta?** Ele confere a estrutura e as regras suportadas do projeto. O agente/revisor verifica fatos, idioma e migração. Consulte [solução de problemas](docs/TROUBLESHOOTING.md).

## Roadmap

Todos os itens abaixo estão **planejados**, sem datas prometidas:

- Registrar instalação, ativação e aceitação de sugestão real por agente externo.
- Repetir comparações controladas com modelo, parâmetros e decisões humanas registrados.
- Ampliar casos manuais revisados e exemplos de migração a partir de usos relatados.

## Como contribuir

Leia [CONTRIBUTING.md](CONTRIBUTING.md) para validação, novos idiomas/exemplos e mensagens de commit usando a própria skill. Siga o [Código de Conduta](CODE_OF_CONDUCT.md) e a [política de segurança](SECURITY.md).

```bash
npm run sync
npm run validate
npm test
```

Edite `skills/git-commit-suggest/SKILL.md` e suas referências, depois sincronize as cópias geradas na raiz. Os [pares de referência manual](https://github.com/wallacemaia2007/git-commit-suggest/blob/main/evals/cases/README.md) não possuem runner automático; os avaliadores existentes de redação são separados.

[Migração da v1.3](docs/MIGRATION.md) · [Exemplos](docs/EXAMPLES.md) · [Integrações](docs/INTEGRATIONS.md) · [Solução de problemas](docs/TROUBLESHOOTING.md) · [Contribuição](https://github.com/wallacemaia2007/git-commit-suggest/blob/main/CONTRIBUTING.md)

[MIT](LICENSE). Trechos do benchmark preservam as licenças e notices dos respectivos projetos.
