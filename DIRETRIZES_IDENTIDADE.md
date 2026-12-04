# Diretrizes de Identidade Visual e Institucional — Kitsune

Este documento define a identidade visual, a arquitetura modular e os padrões de interface da plataforma **Kitsune**, servindo como referência obrigatória para todos os módulos e telas do sistema.

---

## 1. Identidade da Plataforma

- **Nome Oficial:** Kitsune
- **Subtítulo:** Tecnologia & Gestão Integrada
- **Modelo de Assinatura Oficial:** Modelo *white-label* institucional
  - **Cabeçalho (Topo):** Órgão público contratante em destaque (brasão oficial, nome da instituição/secretaria e identificação do portal).
  - **Rodapé Padrão:**
    `Kitsune • Tecnologia & Gestão Integrada | Desenvolvido por Klauss Losso`

---

## 2. Arquitetura de Módulos

A plataforma é organizada em três módulos integrados:

| Módulo | Escopo Funcional |
| :--- | :--- |
| **Kitsune Seleção** | Gestão de processos seletivos, inscrições, análise documental e triagem de candidatos. |
| **Kitsune Acadêmico** | Gestão de matrículas, organização de turmas, controle de frequência e acompanhamento discente. |
| **Kitsune Certifica** | Emissão digital de certificados e validação pública de autenticidade via QR Code e código verificador. |

### Barra Superior Global de Navegação (`KitsuneShell`)

As páginas internas em `admin/` utilizam `KitsuneShell.init({ activeModule: '...' })`, exibindo a barra horizontal fixa com os módulos principais lado a lado:

- **Painel Principal** (`../index.html`)
- **Secretaria CCP** (`secretaria.html`)
- **Cursos e Turmas** (`cursos.html`)
- **Gestão de Alunos** (`alunos.html`)
- **Área do Instrutor** (`instrutor.html`)
- **Estoque** (`estoque.html`)
- **Comunicação** (`comunicacao.html`)
- **Configurações** (`godmod.html`)

Os controles de sessão na extremidade direita da barra superior exibem o e-mail do servidor autenticado, o cronômetro regressivo de inatividade (`Sessão: 20:00`), o alternador de tema (Claro/Escuro) e o botão **Sair**, com quebra responsiva automática em telas menores para evitar cortes nas bordas.

### Congelamento da Navegação e da Grade de Cards

> **Regra Permanente de Arquitetura:** A grade de cards do painel principal (`#main-panel` em `index.html`) e a lista de itens do menu superior global (`MODULES` em `assets/js/kitsune-shell.js`) estão **congeladas**.

- **Proibição de Alteração Automática:** Não adicionar, remover ou renomear cards em `index.html` nem links em `assets/js/kitsune-shell.js` durante migrações de módulos, manutenções rotineiras ou refatorações futuras.
- **Autorização Explícita:** Qualquer alteração na estrutura de navegação global ou na grade de cards do hub principal exige autorização expressa do responsável pela plataforma.

---

## 3. Paleta de Cores

Todas as cores abaixo estão centralizadas como variáveis CSS em `assets/css/kitsune-theme.css`:

| Papel | Nome | Hexadecimal | Variável CSS | Uso Recomendado |
| :--- | :--- | :---: | :--- | :--- |
| **Primária** | Azul-Marinho | `#0F2537` | `--kitsune-primary` | Cabeçalhos institucionais, textos de alto contraste, navegação e rodapé. |
| **Destaque** | Laranja Raposa | `#E86332` | `--kitsune-accent` | Ações principais (`.btn-primary`), links em destaque e indicadores ativos. |
| **Secundária** | Terracota | `#F28C52` | `--kitsune-secondary` | Estados de *hover*, realces secundários e detalhes visuais de apoio. |
| **Fundo Neutro** | Cinza Gelo | `#F8FAFC` | `--kitsune-bg` | Plano de fundo geral das páginas e áreas de trabalho. |
| **Superfície** | Branco Puro | `#FFFFFF` | `--kitsune-surface` | Cartões (`.card`), modais, formulários e tabelas. |
| **Borda** | Cinza Ardósia Claro | `#E2E8F0` | `--kitsune-border` | Divisórias, contornos de cartões, campos de formulário e linhas de tabela. |
| **Sucesso** | Verde Institucional | `#15803D` | `--kitsune-success` | Confirmações, aprovações, certificados válidos e badges positivos. |
| **Aviso** | Âmbar Escuro | `#B45309` | `--kitsune-warning` | Pendências, prazos próximos e alertas de atenção. |
| **Erro** | Vermelho Escuro | `#B91C1C` | `--kitsune-error` | Falhas de validação, indeferimentos e mensagens críticas. |

---

## 4. Tipografia

Carregada oficialmente via **Google Fonts**:

- **Títulos e Cabeçalhos:** `Plus Jakarta Sans` — pesos **700 (Bold)** e **800 (ExtraBold)**
  - Aplicada em `h1`–`h6`, títulos de cartões, nomes institucionais e cabeçalhos de seção.
- **Textos, Formulários e Tabelas:** `Inter` — pesos **400 (Regular)**, **500 (Medium)** e **600 (SemiBold)**
  - Aplicada no corpo de texto, rótulos (`label`), campos (`input`, `select`, `textarea`), botões, badges e dados tabulares.

---

## 5. Componentes Padronizados

As classes base definidas em `assets/css/kitsune-theme.css` devem ser reutilizadas de forma consistente em todo o sistema:

- `.header-institucional` — Cabeçalho *white-label* com espaço reservado ao brasão/nome do órgão público em destaque e assinatura visual da Kitsune.
- `.card` — Container padrão de superfície branca (`#FFFFFF`), borda sutil (`#E2E8F0`) e elevação leve.
- `.btn-primary` — Botão de ação principal em Laranja Raposa (`#E86332`) com alto contraste e estado de foco acessível.
- `.badge` — Etiqueta de status/módulo com variações semânticas (`.badge-primary`, `.badge-accent`, `.badge-success`, `.badge-warning`, `.badge-error`).
- `.footer-kitsune` — Rodapé institucional padrão contendo a assinatura oficial da plataforma.

---

## 6. Diretrizes de Aplicação

1. **Consistência White-Label:** O brasão e o nome do órgão público sempre ocupam a posição de maior destaque no topo da tela; a marca Kitsune assina a solução com sobriedade e clareza técnica.
2. **Acessibilidade e Contraste:** Manter contraste adequado em textos, botões e formulários, preservando indicadores visíveis de `:focus-visible`.
3. **Sem Cores Hardcoded:** Sempre utilizar as variáveis CSS de `assets/css/kitsune-theme.css` ao criar novas páginas em `admin/` ou módulos públicos.

---

## 7. Exceção Formal de Identidade Visual (`validar.html`)

> **Exceção Intencional:** O arquivo público `validar.html` (Portal de Autenticidade de Certificados Oficiais do CCP) é uma **exceção formal e permanente** à padronização visual do tema Kitsune.

- **Motivo:** Trata-se de um portal público institucional independente, voltado diretamente ao cidadão, empregadores e órgãos externos para verificação jurídica de certificados emitidos pela Prefeitura Municipal de Iguaba Grande / SDETR / CCP.
- **Regra Obrigatória:** `validar.html` **deve manter integralmente o layout institucional oficial da Prefeitura Municipal de Iguaba Grande** (paleta verde institucional `#004025`, Tailwind CDN e estrutura própria), **sem importar** `assets/css/kitsune-theme.css`, `assets/js/kitsune-shell.js`, logos da Plataforma Kitsune ou menus administrativos.
- **Proteção contra Refatoração Futura:** Não aplicar o tema Kitsune nem alterar a identidade visual de `validar.html` em refatorações futuras do sistema. Sua conexão de dados permanece isolada no projeto Supabase dedicado de certificados (`https://sofwbdgceqzginvzmnov.supabase.co`).

---

## 8. Arquitetura Standalone de Módulos Públicos

Os arquivos públicos `inscricao.html` e `validar.html` são **módulos públicos autocontidos (*standalone*)**, projetados para funcionar de forma **100% independente** do restante da Plataforma Kitsune. Embora permaneçam na pasta raiz local do repositório para testes integrados e manutenção, ambos são destinados a **deploy em repositórios GitHub Pages separados** por motivos de segurança e isolamento de superfície pública.

### Regras Obrigatórias de Isolamento

1. **Proibição de Dependências Internas:** É **expressamente proibido** vincular `inscricao.html` ou `validar.html` a qualquer arquivo interno do projeto, incluindo:
   - `assets/js/supabase-client.js`
   - `assets/js/kitsune-shell.js`
   - `assets/css/kitsune-theme.css`
   - `index.html` ou quaisquer rotas relativas das pastas `assets/` (como `assets/img/...`) e `admin/`
2. **Ativos e Código Autocontidos:** Todo CSS, JavaScript e imagens institucionais (brasões, cabeçalhos e logotipos) necessários ao funcionamento de cada página devem estar **embutidos diretamente no respectivo HTML** (via `<style>`, `<script>`, Data URI em Base64 ou SVG inline). Apenas CDNs públicos oficiais (ex.: `@supabase/supabase-js`, Google Fonts, Tailwind CDN, `html5-qrcode`, `html2pdf.js`) são permitidos como dependências externas.
3. **Isolamento de Clientes e Chaves Supabase:** Cada módulo público deve carregar o SDK oficial `@supabase/supabase-js` via CDN e inicializar diretamente **apenas** o seu próprio projeto Supabase com a respectiva chave `anon` pública, sem referências cruzadas a outros projetos (como o SGE):
   - **`inscricao.html`:** exclusivamente o Projeto **Processo Seletivo** (`https://gcpfsqanznlmfqhdemic.supabase.co`).
   - **`validar.html`:** exclusivamente o Projeto **Certificados** (`https://sofwbdgceqzginvzmnov.supabase.co`), mantendo a consulta pública via RPC `validar_certificado_por_codigo`.
4. **Critério de Validação:** Ambos os arquivos devem abrir, renderizar todas as imagens e operar integralmente **sem erros no console** mesmo quando copiados isoladamente para uma pasta vazia.
