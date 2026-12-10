# Documentação Arquitetural e Técnica — Plataforma Kitsune

**Sistema:** Plataforma Kitsune — Tecnologia & Gestão Integrada (CCP • SDETR • Prefeitura de Iguaba Grande)  
**Última Atualização:** Dezembro/2026 (Pós-Saneamento, Motor Compartilhado e Blindagem RLS/RPC)  
**Diretório Raiz:** `C:\Users\Administrador\OneDrive\kitsune-sistema`  

> **Nota para Agentes e Desenvolvedores:** Este documento consolida a arquitetura vigente da Plataforma Kitsune após a refatoração estrutural. Leia este arquivo em conjunto com `DIRETRIZES_IDENTIDADE.md` antes de realizar qualquer manutenção no código-fonte ou nos bancos de dados.

---

## 1. Estrutura de Arquivos e Ativos do Repositório

### 1.1. Páginas na Raiz
* `index.html`: Ponto de entrada e Hub Principal (Login unificado + Grade de 7 Cards congelados).
* `inscricao.html`: Portal público **standalone** de inscrição no Processo Seletivo (hospedado separadamente no GitHub Pages; não importa scripts/CSS internos).
* `validar.html`: Portal público **standalone** de verificação de autenticidade de certificados (hospedado separadamente no GitHub Pages; não importa scripts/CSS internos).

### 1.2. Módulos Administrativos (`admin/`)
* **Módulos Principais (acessíveis via Cards do Hub e Barra Superior Global):**
  1. `admin/secretaria.html` — Secretaria Escolar, KPIs institucionais e emissão de declarações (`Admin`, `Operacional`, `Diretora`).
  2. `admin/alunos.html` — Gestão de Alunos, prontuário, histórico escolar e aprovações administrativas (`Admin`, `Operacional`, `Diretora`).
  3. `admin/cursos.html` — Gestão de Cursos e Turmas, vagas e lista de espera (`Admin`, `Operacional`, `Diretora`).
  4. `admin/instrutor.html` — Área do Instrutor: chamada diária, avaliações/notas e plano de curso (`Admin`, `Instrutor`).
  5. `admin/estoque.html` — Controle de Estoque de Insumos e Registro de Retiradas (`Admin`, `Operacional`, `Diretora`).
  6. `admin/comunicacao.html` — Central de Comunicação e disparo via WhatsApp com log de auditoria (`Admin`, `Operacional`, `Diretora`).
  7. `admin/godmod.html` — Painel Executivo / Super Admin: gestão de perfis, instrutores, auditoria e manutenção avançada (`Admin`).
* **Submódulos Operacionais (acessados internamente via Secretaria / Seleção):**
  * `admin/selecao.html` — Gestão do Processo Seletivo, editais, classificação e geração de link de inscrição (`Admin`, `Operacional`, `Diretora` [Visão Geral]).
  * `admin/triagem.html` — Triagem presencial e entrevistas de candidatos (`Admin`, `Operacional`, `Diretora` [Visão Guiada]).
  * `admin/certificados.html` — Emissão, consulta e impressão de Certificados Digitais (`Admin`, `Operacional`, `Diretora`).

### 1.3. Ativos Compartilhados (`assets/`)
* `assets/css/kitsune-theme.css`: Design System oficial (cores, tipografia, cards, temas claro/escuro).
* `assets/js/supabase-client.js`: Instâncias centralizadas dos 3 clientes Supabase (`kitsuneSelecaoClient`, `kitsuneSgeClient`, `kitsuneCertificadosClient`) e resolução de perfil (`KitsuneSupabase.getUserProfile`).
* `assets/js/kitsune-shell.js`: Barra de navegação superior fixa (congelada), controle de sessão/inatividade (20 min) e guarda RBAC (`KitsuneShell.init`).
* `assets/js/kitsune-academico.js`: **Motor Acadêmico Compartilhado (`window.KitsuneAcademico`)** — fonte única de verdade para parsing de vínculos, status de alunos, validação de CPF e filtragem inteligente de cursos.
* `assets/img/logo-kitsune.png`: Logotipo oficial otimizado (240×321 px, < 100 KB).

---

## 2. Arquitetura Multi-Banco (3 Projetos Supabase)

| Projeto | ID / Host | Cliente JS | Tabelas e Funções Ativas |
| :--- | :--- | :--- | :--- |
| **1. SGE Principal (Acadêmico)** | `qdmityjaqwvcesejsexh.supabase.co` | `window.kitsuneSgeClient` | **Tabelas (13, todas com RLS ativo):** `alunos_ccp`, `cursos`, `turmas`, `instrutores`, `perfis`, `presencas`, `avaliacoes`, `notas_avaliacoes`, `conteudo_pragmatico`, `estoque_insumos`, `registro_retiradas`, `templates_whatsapp`, `logs_auditoria`. |
| **2. Processo Seletivo** | `gcpfsqanznlmfqhdemic.supabase.co` | `window.kitsuneSelecaoClient` | **Autenticação principal** + `processos_seletivos`, `cursos`, `turmas`, `inscricoes`, `instrutores`, `perfis`, `logs_auditoria`.<br>**RPCs (`SECURITY DEFINER`):** `registrar_inscricao`, `consultar_inscricoes_por_cpf`, `obter_dados_candidato_verificado`, `verificar_inscricao_existente`, `calcular_classificacao_turma`, `consolidar_matriculas_turma`, `desfazer_consolidacao_turma`. |
| **3. Certifica (Certificados)** | `sofwbdgceqzginvzmnov.supabase.co` | `window.kitsuneCertificadosClient` | **Tabelas (RLS restrito):** `certificados`, `solicitacoes_certificados`.<br>**RPCs (`SECURITY DEFINER`):** `inserir_certificado_seguro`, `atualizar_certificado_por_codigo`, `validar_certificado_por_codigo`, `verificar_duplicidade_certificado`. |

---

## 3. Regras de Negócio e Motor Acadêmico (`kitsune-academico.js`)

Todos os módulos internos consomem `window.KitsuneAcademico` para evitar divergências de contagem ou parsing entre telas:

### 3.1. Formato Padronizado de Vínculos (`alunos_ccp.cursos`)
Os vínculos de um aluno são armazenados na coluna `cursos` separados por `" | "`:
* **Cursando / Ativo:** `NOME DO CURSO [IDENTIFICADOR DA TURMA]` *(ex.: `LANCHEIRO [04 (TARDE - Quarta)]`)*
* **Lista de Espera:** `NOME DO CURSO [Pendente/Lista de Espera]`
* **Inativo / Desistente:** `NOME DO CURSO [IDENTIFICADOR DA TURMA] (INATIVO)`
* **Aprovação Administrativa Direta:** registrada em `alunos_ccp.observacoes` com o padrão `Aprovação administrativa direta pelo Admin (dispensa de lançamento de diário) | Turma: CURSO [IDENTIFICADOR] (ID: <turma_id>)` e reconhecida automaticamente por `KitsuneAcademico.parseVinculosAluno()`.

### 3.2. Ciclo de Vida de Cursos e Turmas
* **Cursos (`status` = `'Ativo'` ou `'Inativo'`):**
  * `'Ativo'` indica que o curso pertence ao catálogo oficial; `'Inativo'` indica curso suspenso/descontinuado.
  * **Regra Anti-Poluição Visual (`KitsuneAcademico.filtrarCursosComTurmas`):** Seletores operacionais (matrícula, filtros rápidos de secretaria/certificados) exibem automaticamente **apenas cursos `'Ativo'` que possuam ao menos uma turma vinculada** (`Em Andamento` ou `Concluída`). Cursos ativos sem turmas permanecem visíveis apenas na tela de gestão (`admin/cursos.html`) com o badge `Ativo • Sem turmas`.
* **Turmas (`status` = `'Ativo'`/`'Em Andamento'` ou `'Concluída'`):**
  * Turmas encerradas utilizam o status **`Concluída`** (substituindo o antigo conceito de "turma inativa").
  * Turmas concluídas saem das chamadas ativas (`instrutor.html`) e de novas matrículas, mas permanecem acessíveis para histórico escolar (`alunos.html`), indicadores anuais (`secretaria.html`) e emissão de diplomas (`certificados.html`).
* **Integridade Referencial em Renomeações:**
  * Ao renomear um curso ou identificador de turma em `admin/cursos.html`, utilizam-se `substituirTokenCurso()` e `substituirTokenTurma()` (sem `replaceAll` cego), propagando a atualização para `alunos_ccp.cursos`, `presencas.turma_identificador`, `avaliacoes.turma_identificador` e `conteudo_pragmatico.turma_identificador`.

---

## 4. Regras de Segurança e Travas Arquiteturais

1. **Acesso Direto Bloqueado na Tabela `certificados`:** Nenhuma tela faz `.insert()`, `.update()` ou `.select()` direto na tabela `certificados` do Projeto 3; todas as operações passam pelas RPCs `SECURITY DEFINER` (`inserir_certificado_seguro`, `atualizar_certificado_por_codigo`, `verificar_duplicidade_certificado`, `validar_certificado_por_codigo`).
2. **Proteção de Dados Sensíveis no Processo Seletivo:** Leitura e atualização de `inscricoes`, `logs_auditoria`, `perfis` e `instrutores` são restritas a `{authenticated}`; o portal público `inscricao.html` opera exclusivamente via `registrar_inscricao` e consultas mascaradas por CPF.
3. **Gravação Segura de Frequência (`admin/instrutor.html`):** A chamada diária opera apenas sobre os CPFs ativos exibidos em tela com rollback automático em caso de falha, preservando registros históricos de alunos inativados posteriormente.
4. **Elementos Congelados (`DIRETRIZES_IDENTIDADE.md`):**
   * Não alterar a grade de 7 cards de `index.html` nem a estrutura da barra superior de `assets/js/kitsune-shell.js` sem autorização expressa.
   * Não adicionar dependências externas aos portais standalone `inscricao.html` e `validar.html`.