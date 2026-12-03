# Rastreador de Iniciativa para D&D 5e

Aplicação web para organizar o combate em sessões de Dungeons & Dragons 5ª
edição. A versão publicada está em
<https://felipe-rf.github.io/initiative-tracker/>.

## 1. Sobre o projeto

O projeto oferece uma interface simples para mestres acompanharem a ordem de
iniciativa, os pontos de vida e as informações dos personagens durante um
combate. É uma aplicação frontend estática, sem backend próprio.

## 2. Serviço proposto

Um rastreador de combate acessível pelo navegador, sem instalação para quem
joga. Os dados ficam no navegador e podem ser transportados em um link
compartilhável gerado pela aplicação.

## 3. Funcionalidades

- Criar, editar, duplicar e remover personagens.
- Ordenar os combatentes pela iniciativa.
- Acompanhar iniciativa, classe de armadura, pontos de vida atuais, máximos e
  temporários.
- Aplicar dano primeiro aos pontos de vida temporários e cura respeitando o
  máximo de pontos de vida.
- Marcar personagens como mortos e personalizar sua cor e link.
- Persistir o estado no `localStorage` e codificá-lo no parâmetro `data` da URL.

## 4. Tecnologias utilizadas

- React 19 e TypeScript.
- Vite para desenvolvimento e build.
- Material UI, Framer Motion e Tabler Icons para interface e animações.
- ESLint para análise estática e Vitest para testes automatizados.
- GitHub Actions para CI, análise de segurança, deploy e monitoramento.
- GitHub Pages para hospedagem estática.

## 5. Arquitetura da aplicação

`src/main.tsx` inicializa a aplicação React, `src/App.tsx` define a raiz visual
e `src/pages/Home.tsx` coordena personagens, formulários, persistência e URL.
Componentes de interface ficam em `src/components/`, tipos em `src/types/` e
lógica reutilizável em `src/utils/`.

```mermaid
flowchart TD
  Main["main.tsx"] --> App["App.tsx"]
  App --> Home["pages/Home.tsx"]
  Home --> Components["components/*"]
  Home --> Utils["utils/characters.ts"]
  Home <--> Browser["localStorage e parâmetro data da URL"]
```

## 6. Estratégia de branches e versionamento

- `main` é a branch de integração e publicação.
- Desenvolva em branches curtas para funcionalidades ou correções e abra um
  pull request direcionado a `main`.
- Revise o código e aguarde CI e CodeQL antes de integrar.
- Configure as regras de proteção de `main` para exigir os checks CI e CodeQL;
  os arquivos de workflow não habilitam essa configuração por conta própria.
- O versionamento do código é feito pelo Git. Para releases, adote Semantic
  Versioning (`MAJOR.MINOR.PATCH`); a versão declarada atualmente no
  `package.json` é `0.0.0` e não há publicação automática de releases.

## 7. Pipeline CI/CD

O workflow de CI executa em pull requests para `main` e em pushes para `main`:
instalação reproduzível, lint, testes, auditoria de dependências e build.
Qualquer etapa com falha reprova o job.

O deploy no push para `main` repete os checks no próprio fluxo de publicação e
executa também o gate CodeQL. O deploy só começa quando build e CodeQL passam.
CodeQL também analisa pull requests e executa uma análise semanal.

```mermaid
flowchart LR
  PR["Pull request para main"] --> CI["CI: lint, testes, audit e build"]
  PR --> CQPR["CodeQL no pull request"]
  Push["Push em main"] --> Build["npm ci, checks e build"]
  Push --> CQ["CodeQL: security-extended"]
  Build --> Deploy{"Build e CodeQL passaram?"}
  CQ --> Deploy
  Deploy -->|Sim| Pages["Deploy no GitHub Pages"]
  Deploy -->|Não| Block["Deploy bloqueado"]
  Pages --> Health["Health check após deploy"]
```

## 8. Testes automatizados

Os testes usam Vitest e cobrem a ordenação por iniciativa e regras relevantes
de dano: absorção por pontos de vida temporários, pontos temporários restantes
e redução dos pontos de vida até zero.

```bash
npm test
# Opcional: modo interativo
npm run test:watch
```

## 9. Qualidade de código

O ESLint verifica o código TypeScript e React:

```bash
npm run lint
```

O build também executa `tsc -b`, com as verificações estritas configuradas nos
`tsconfig` do projeto:

```bash
npm run build
```

## 10. Segurança

- `npm audit --audit-level=high` reprova dependências com vulnerabilidades
  high ou critical.
- Dependabot verifica semanalmente dependências npm e GitHub Actions; as
  atualizações de segurança automáticas do Dependabot estão habilitadas no
  repositório.
- CodeQL usa a suite `security-extended`. Findings ativos bloqueiam o deploy;
  alertas dispensados no GitHub Code Scanning são respeitados. Resultados SARIF
  ausentes ou inválidos também falham o gate.
- Secret scanning e push protection estão habilitados no repositório.
- Os workflows declaram permissões mínimas necessárias; permissões de
  publicação do Pages ficam restritas ao job de deploy.

## 11. Build e artefatos

Instale as dependências pelo lockfile e gere a versão estática:

```bash
npm ci
npm run build
```

`npm run build` executa a verificação TypeScript e o build do Vite. Os arquivos
prontos para publicação são gravados em `dist/`. O workflow de deploy envia
esse diretório como artefato do GitHub Pages.

## 12. Deploy

Um push para `main` inicia o pipeline de publicação. Após instalação, lint,
testes, auditoria, build e gate CodeQL bem-sucedidos, o workflow carrega o
artefato `dist/` e o publica com GitHub Pages. A URL pública é
<https://felipe-rf.github.io/initiative-tracker/>.

## 13. Monitoramento e observabilidade

O workflow **Website health check**:

- Executa diariamente às 07:17 UTC.
- Executa após cada deploy concluído com sucesso em `main`.
- Pode ser iniciado manualmente em **Actions → Website health check → Run
  workflow**.
- Acessa a página publicada, verifica resposta HTTP, título e elemento raiz,
  e confirma que o bundle JavaScript referenciado na página também está
  acessível.
- Repete requisições com falha até três vezes; se o problema persistir, a
  execução termina como falha.

Cada verificação gera um resultado no histórico do GitHub Actions. Não há
serviço de monitoramento externo nem criação automática de issues/notificações.

## 14. Docker (opcional)

Docker não está configurado neste projeto: não há `Dockerfile` ou imagem
publicada. Para desenvolvimento local, use `npm ci` e `npm run dev`.

## 15. Evidências

Validações executadas localmente neste workspace:

| Verificação | Resultado |
| --- | --- |
| `npm ci` | Sucesso; instalação reproduzível e 0 vulnerabilidades reportadas |
| `npm run lint` | Sucesso |
| `npm test` | Sucesso; 4 testes |
| `npm run build` | Sucesso; Vite gerou `dist/` |
| `npm audit --audit-level=high` | Sucesso; 0 vulnerabilidades |
| Gate CodeQL com relatórios de teste | Relatório limpo passa; finding ou SARIF inválido bloqueia |
| Health check contra o site público | Página e bundle JavaScript acessíveis |

O build ainda emite um aviso de bundle JavaScript superior a 500 kB. Os
workflows alterados neste branch ainda precisam ser enviados ao GitHub; portanto,
os links abaixo levam ao histórico do Actions, mas não representam execuções
desta versão local:

- [CI](https://github.com/felipe-rf/initiative-tracker/actions/workflows/ci.yml)
- [CodeQL](https://github.com/felipe-rf/initiative-tracker/actions/workflows/codeql.yml)
- [Deploy](https://github.com/felipe-rf/initiative-tracker/actions/workflows/deploy.yml)
- [Health check](https://github.com/felipe-rf/initiative-tracker/actions/workflows/website-health.yml)
