# Schema Supabase — Plataforma Kitsune

> Documentação estrutural extraída em modo somente leitura via servidores MCP do Supabase (`supabase-sge-principal` e `supabase-selecao-certificados`). Contém exclusivamente definições de schema (`public` e `storage`), sem dados pessoais de alunos/candidatos e sem chaves, tokens ou credenciais.

## Visão Geral dos Projetos

| Projeto | Referência (`project_id`) | Nome no Supabase | Servidor MCP | Região | Postgres | Tabelas (`public`) | RPCs (`public`) | Triggers (`public`) | Policies RLS (`public`) | Buckets Storage |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **1. Principal SGE / SDETR** | `qdmityjaqwvcesejsexh` | `CCP's Project` | `supabase-sge-principal` | `us-east-2` | `17` | 13 | 3 | 2 | 20 | 1 |
| **2. Processo Seletivo CCP** | `gcpfsqanznlmfqhdemic` | `Processos Seletivos` | `supabase-selecao-certificados` | `sa-east-1` | `17` | 8 | 11 | 1 | 18 | 0 |
| **3. Certificados e Validação Pública** | `sofwbdgceqzginvzmnov` | `Verificação de certificados` | `supabase-selecao-certificados` | `sa-east-1` | `17` | 2 | 4 | 0 | 1 | 0 |

---

## 1. Projeto 1 — Principal SGE / SDETR (`qdmityjaqwvcesejsexh`)

### Tabelas do schema `public`

#### `alunos_ccp`
- **Chave Primária (PK):** `cpf`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `cpf` | `text` | Não | — |
| `nome` | `text` | Não | — |
| `nascimento` | `text` | Sim | — |
| `sexo` | `text` | Sim | — |
| `telefone` | `text` | Sim | — |
| `email` | `text` | Sim | — |
| `cep` | `text` | Sim | — |
| `cidade` | `text` | Sim | — |
| `logradouro` | `text` | Sim | — |
| `bairro` | `text` | Sim | — |
| `referencia` | `text` | Sim | — |
| `escolaridade` | `text` | Sim | — |
| `cursos` | `text` | Sim | — |
| `tipo_sanguineo` | `text` | Sim | — |
| `cadunico` | `text` | Sim | — |
| `alergia` | `text` | Sim | — |
| `medicamento` | `text` | Sim | — |
| `observacoes` | `text` | Sim | — |
| `data_cadastro` | `text` | Sim | — |
| `contato_realizado` | `boolean` | Sim | `false` |
| `cursos_backup_20261204` | `text` | Sim | — |
| `foto_url` | `text` | Sim | — |
| `cursos_backup_20261218` | `text` | Sim | — |

#### `avaliacoes`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `turma_identificador` | `text` | Não | — |
| `data_avaliacao` | `date` | Não | — |
| `tipo` | `text` | Não | — |
| `valor_maximo` | `numeric` | Não | — |
| `criado_em` | `timestamp with time zone` | Sim | `now()` |

#### `conteudo_pragmatico`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `turma_identificador` | `text` | Não | — |
| `data_aula` | `date` | Não | — |
| `conteudo` | `text` | Não | — |
| `criado_em` | `timestamp with time zone` | Sim | `now()` |

#### `cursos`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `nome` | `text` | Não | — |
| `status` | `text` | Sim | `'Ativo'::text` |
| `criado_em` | `timestamp with time zone` | Sim | `timezone('utc'::text, now())` |
| `carga_horaria` | `text` | Sim | — |
| `conteudo_programatico` | `text` | Sim | — |

#### `estoque_insumos`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `item` | `text` | Não | — |
| `quantidade` | `numeric` | Sim | `0` |
| `unidade` | `text` | Sim | — |
| `validade` | `date` | Sim | — |
| `categoria` | `text` | Sim | `'Geral'::text` |
| `estoque_minimo` | `numeric` | Sim | `5` |

#### `instrutores`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `nome` | `text` | Não | — |
| `telefone` | `character varying(20)` | Sim | — |
| `cpf` | `character varying(14)` | Não | — |
| `email` | `text` | Sim | — |
| `data_nascimento` | `date` | Sim | — |
| `created_at` | `timestamp with time zone` | Sim | `now()` |

#### `logs_auditoria`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):**
  - `logs_auditoria_usuario_id_fkey`: `usuario_id` → `auth.users(id)` (`ON UPDATE NO ACTION`, `ON DELETE NO ACTION`)
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `extensions.uuid_generate_v4()` |
| `data_hora` | `timestamp with time zone` | Sim | `now()` |
| `usuario_id` | `uuid` | Sim | — |
| `tabela_afetada` | `text` | Não | — |
| `acao` | `text` | Não | — |
| `registro_id` | `text` | Não | — |
| `dados_antigos` | `jsonb` | Sim | — |
| `dados_novos` | `jsonb` | Sim | — |

#### `notas_avaliacoes`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):**
  - `notas_avaliacoes_avaliacao_id_fkey`: `avaliacao_id` → `public.avaliacoes(id)` (`ON UPDATE NO ACTION`, `ON DELETE CASCADE`)
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `avaliacao_id` | `uuid` | Sim | — |
| `aluno_cpf` | `text` | Não | — |
| `nota` | `numeric` | Sim | — |
| `faltou` | `boolean` | Sim | `false` |

#### `perfis`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):**
  - `perfis_id_fkey`: `id` → `auth.users(id)` (`ON UPDATE NO ACTION`, `ON DELETE CASCADE`)
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | — |
| `email` | `text` | Sim | — |
| `nivel_acesso` | `text` | Sim | — |
| `cpf` | `text` | Sim | — |

#### `presencas`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `turma_identificador` | `text` | Não | — |
| `aluno_cpf` | `text` | Não | — |
| `data_aula` | `date` | Não | — |
| `status` | `text` | Não | — |
| `criado_em` | `timestamp with time zone` | Sim | `now()` |
| `justificativa` | `text` | Sim | — |

#### `registro_retiradas`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `curso` | `text` | Não | — |
| `instrutor` | `text` | Não | — |
| `data_retirada` | `timestamp with time zone` | Sim | `now()` |
| `itens_retirados` | `jsonb` | Não | — |

#### `templates_whatsapp`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `integer` | Não | `nextval('templates_whatsapp_id_seq'::regclass)` |
| `titulo` | `character varying(255)` | Não | — |
| `conteudo` | `text` | Não | — |
| `criado_em` | `timestamp with time zone` | Sim | `now()` |

#### `turmas`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `curso_nome` | `text` | Não | — |
| `identificador` | `text` | Não | — |
| `dia_semana` | `text` | Sim | — |
| `turno` | `text` | Sim | — |
| `instrutor` | `text` | Sim | — |
| `vagas_limite` | `integer` | Não | — |
| `status` | `text` | Sim | `'Ativo'::text` |
| `criado_em` | `timestamp with time zone` | Sim | `timezone('utc'::text, now())` |
| `data_inicio` | `date` | Sim | — |
| `data_fim` | `date` | Sim | — |
| `matriculas_bloqueadas` | `boolean` | Sim | `false` |

### Funções RPC customizadas (`public`)

| Função | Parâmetros de Entrada | Tipo de Retorno | Contexto de Segurança |
| :--- | :--- | :--- | :--- |
| `is_kitsune_admin` | — | `boolean` | `SECURITY DEFINER` |
| `matricular_aluno_seguro` | `p_payload jsonb, p_turmas jsonb` | `jsonb` | `SECURITY INVOKER` |
| `sge_nivel_acesso` | — | `text` | `SECURITY DEFINER` |

**Funções de trigger em `public` (não invocáveis via RPC):**
- `handle_new_user()` → `trigger` (`SECURITY DEFINER`)
- `registrar_log_auditoria()` → `trigger` (`SECURITY DEFINER`)

### Políticas RLS ativas

#### Schema `public`

| Tabela | Nome da Policy | Operação | Roles |
| :--- | :--- | :--- | :--- |
| `alunos_ccp` | `Acesso apenas autenticado aos alunos` | `ALL` | `authenticated` |
| `alunos_ccp` | `Matricula e edicao de alunos` | `ALL` | `authenticated` |
| `alunos_ccp` | `Visualizacao da lista de alunos` | `SELECT` | `authenticated` |
| `avaliacoes` | `staff_all_avaliacoes` | `ALL` | `authenticated` |
| `conteudo_pragmatico` | `staff_all_conteudo_pragmatico` | `ALL` | `authenticated` |
| `cursos` | `Gerenciamento de cursos` | `ALL` | `authenticated` |
| `cursos` | `Leitura de cursos` | `SELECT` | `authenticated` |
| `estoque_insumos` | `staff_all_estoque_insumos` | `ALL` | `authenticated` |
| `instrutores` | `staff_all_instrutores` | `ALL` | `authenticated` |
| `logs_auditoria` | `staff_insert_logs` | `INSERT` | `authenticated` |
| `logs_auditoria` | `staff_select_logs` | `SELECT` | `authenticated` |
| `notas_avaliacoes` | `staff_all_notas_avaliacoes` | `ALL` | `authenticated` |
| `perfis` | `Leitura de perfis para autenticados` | `SELECT` | `authenticated` |
| `perfis` | `perfis_insert_admin` | `INSERT` | `authenticated` |
| `perfis` | `perfis_update_admin` | `UPDATE` | `authenticated` |
| `presencas` | `staff_all_presencas` | `ALL` | `authenticated` |
| `registro_retiradas` | `staff_all_registro_retiradas` | `ALL` | `authenticated` |
| `templates_whatsapp` | `staff_all_templates_whatsapp` | `ALL` | `authenticated` |
| `turmas` | `Gerenciamento de turmas` | `ALL` | `authenticated` |
| `turmas` | `Leitura de turmas` | `SELECT` | `authenticated` |

#### Schema `storage` (`storage.objects` — bucket `fotos_alunos`)

| Tabela | Nome da Policy | Operação | Roles |
| :--- | :--- | :--- | :--- |
| `storage.objects` | `Atualizacao autenticada fotos_alunos` | `UPDATE` | `authenticated` |
| `storage.objects` | `Leitura publica fotos_alunos` | `SELECT` | `public` |
| `storage.objects` | `Upload autenticado fotos_alunos` | `INSERT` | `authenticated` |

### Buckets de Storage

| ID | Nome | Visibilidade | Limite de Tamanho | MIME Types Permitidos |
| :--- | :--- | :--- | :--- | :--- |
| `fotos_alunos` | `fotos_alunos` | Público | Sem limite | Todos |

---

## 2. Projeto 2 — Processo Seletivo CCP (`gcpfsqanznlmfqhdemic`)

### Tabelas do schema `public`

#### `alunos_ccp`
- **Chave Primária (PK):** `cpf`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `cpf` | `character varying(14)` | Não | — |
| `nome` | `text` | Não | — |
| `nascimento` | `text` | Sim | — |
| `sexo` | `text` | Sim | — |
| `telefone` | `text` | Sim | — |
| `email` | `text` | Sim | — |
| `cep` | `text` | Sim | — |
| `cidade` | `text` | Sim | `'Iguaba Grande'::text` |
| `logradouro` | `text` | Sim | — |
| `bairro` | `text` | Sim | — |
| `referencia` | `text` | Sim | — |
| `escolaridade` | `text` | Sim | — |
| `cursos` | `text` | Sim | — |
| `tipo_sanguineo` | `text` | Sim | `'Não Informado'::text` |
| `cadunico` | `text` | Sim | `'Não'::text` |
| `alergia` | `text` | Sim | `'Não'::text` |
| `medicamento` | `text` | Sim | `'Não'::text` |
| `observacoes` | `text` | Sim | — |
| `data_cadastro` | `text` | Sim | — |
| `atualizado_em` | `timestamp with time zone` | Não | `now()` |

#### `cursos`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `nome` | `text` | Não | — |
| `carga_horaria` | `text` | Sim | — |
| `conteudo_programatico` | `text` | Sim | — |
| `status` | `text` | Não | `'Ativo'::text` |
| `criado_em` | `timestamp with time zone` | Não | `now()` |

#### `inscricoes`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):**
  - `inscricoes_conferido_por_fkey`: `conferido_por` → `auth.users(id)` (`ON UPDATE NO ACTION`, `ON DELETE NO ACTION`)
  - `inscricoes_entrevistado_por_fkey`: `entrevistado_por` → `auth.users(id)` (`ON UPDATE NO ACTION`, `ON DELETE NO ACTION`)
  - `inscricoes_turma_id_fkey`: `turma_id` → `public.turmas(id)` (`ON UPDATE NO ACTION`, `ON DELETE RESTRICT`)
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `protocolo` | `text` | Não | `gerar_protocolo_inscricao()` |
| `turma_id` | `uuid` | Não | — |
| `nome` | `text` | Não | — |
| `cpf` | `character varying(14)` | Não | — |
| `data_nascimento` | `date` | Sim | — |
| `tempo_residencia_meses` | `integer` | Não | `0` |
| `renda_per_capita` | `numeric(10,2)` | Sim | — |
| `desempregado` | `boolean` | Não | `false` |
| `lgpd_aceite` | `boolean` | Não | `false` |
| `lgpd_aceite_em` | `timestamp with time zone` | Não | `now()` |
| `status_documentos` | `text` | Não | `'PENDENTE'::text` |
| `observacoes_documentos` | `text` | Sim | — |
| `conferido_por` | `uuid` | Sim | — |
| `conferido_em` | `timestamp with time zone` | Sim | — |
| `nota_entrevista` | `numeric(5,2)` | Sim | — |
| `observacoes_entrevista` | `text` | Sim | — |
| `entrevistado_por` | `uuid` | Sim | — |
| `entrevistado_em` | `timestamp with time zone` | Sim | — |
| `status_matricula` | `text` | Não | `'NAO_MATRICULADO'::text` |
| `criado_em` | `timestamp with time zone` | Não | `now()` |
| `sexo` | `text` | Sim | — |
| `telefone` | `text` | Sim | — |
| `email` | `text` | Sim | — |
| `cep` | `text` | Sim | — |
| `cidade` | `text` | Sim | `'Iguaba Grande'::text` |
| `logradouro` | `text` | Sim | — |
| `bairro` | `text` | Sim | — |
| `referencia` | `text` | Sim | — |
| `escolaridade` | `text` | Sim | — |
| `tipo_sanguineo` | `text` | Sim | `'Não Informado'::text` |
| `cadunico` | `text` | Sim | `'Não'::text` |
| `alergia` | `text` | Sim | `'Não'::text` |
| `medicamento` | `text` | Sim | `'Não'::text` |
| `observacoes` | `text` | Sim | — |
| `entrevista_detalhes` | `jsonb` | Sim | — |

#### `instrutores`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `nome` | `text` | Não | — |
| `criado_em` | `timestamp with time zone` | Não | `now()` |

#### `logs_auditoria`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):**
  - `logs_auditoria_usuario_id_fkey`: `usuario_id` → `auth.users(id)` (`ON UPDATE NO ACTION`, `ON DELETE NO ACTION`)
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `tabela` | `text` | Não | — |
| `registro_id` | `uuid` | Não | — |
| `acao` | `text` | Não | — |
| `usuario_id` | `uuid` | Sim | — |
| `dados_anteriores` | `jsonb` | Sim | — |
| `dados_novos` | `jsonb` | Sim | — |
| `criado_em` | `timestamp with time zone` | Não | `now()` |

#### `perfis`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `email` | `text` | Sim | — |
| `nome` | `text` | Sim | — |
| `nivel_acesso` | `text` | Não | — |
| `criado_em` | `timestamp with time zone` | Não | `now()` |
| `atualizado_em` | `timestamp with time zone` | Sim | `now()` |

#### `processos_seletivos`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `codigo` | `text` | Não | — |
| `titulo` | `text` | Não | — |
| `status` | `text` | Não | `'Encerrado'::text` |
| `proximos_passos` | `text` | Sim | — |
| `mensagem_encerrado` | `text` | Sim | — |
| `created_at` | `timestamp with time zone` | Não | `now()` |

#### `turmas`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):**
  - `turmas_curso_nome_fkey`: `curso_nome` → `public.cursos(nome)` (`ON UPDATE CASCADE`, `ON DELETE NO ACTION`)
  - `turmas_processo_seletivo_id_fkey`: `processo_seletivo_id` → `public.processos_seletivos(id)` (`ON UPDATE NO ACTION`, `ON DELETE RESTRICT`)
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `curso_nome` | `text` | Não | — |
| `identificador` | `text` | Não | — |
| `dia_semana` | `text` | Não | — |
| `turno` | `text` | Não | — |
| `instrutor` | `text` | Sim | — |
| `vagas_limite` | `integer` | Não | `20` |
| `data_inicio` | `date` | Sim | — |
| `data_fim` | `date` | Sim | — |
| `status` | `text` | Não | `'Ativo'::text` |
| `matriculas_bloqueadas` | `boolean` | Não | `false` |
| `criado_em` | `timestamp with time zone` | Não | `now()` |
| `processo_seletivo_id` | `uuid` | Sim | — |
| `horario` | `text` | Sim | — |

### Funções RPC customizadas (`public`)

| Função | Parâmetros de Entrada | Tipo de Retorno | Contexto de Segurança |
| :--- | :--- | :--- | :--- |
| `calcular_classificacao_turma` | `p_turma_id uuid` | `TABLE(posicao bigint, inscricao_id uuid, protocolo text, nome text, cpf_mascarado text, nota_entrevista numeric, idade_anos integer, ja_matriculado_edital boolean, tempo_residencia_meses integer, renda_per_capita numeric, desempregado boolean, status_matricula text, situacao text)` | `SECURITY DEFINER` |
| `consolidar_edital_completo` | `p_processo_id uuid` | `TABLE(turma_id uuid, vagas_limite integer, total_matriculados bigint, vagas_restantes bigint)` | `SECURITY DEFINER` |
| `consolidar_matriculas_turma` | `p_turma_id uuid` | `jsonb` | `SECURITY DEFINER` |
| `consultar_inscricoes_por_cpf` | `p_cpf text, p_processo_id uuid DEFAULT NULL::uuid` | `jsonb` | `SECURITY DEFINER` |
| `desfazer_consolidacao_turma` | `p_turma_id uuid` | `jsonb` | `SECURITY DEFINER` |
| `gerar_protocolo_inscricao` | — | `text` | `SECURITY DEFINER` |
| `is_admin_processo_seletivo` | — | `boolean` | `SECURITY DEFINER` |
| `is_seletivo_admin` | — | `boolean` | `SECURITY DEFINER` |
| `nivel_usuario` | — | `text` | `SECURITY DEFINER` |
| `registrar_inscricao` | `p_turma_id uuid, p_nome text, p_cpf character varying, p_data_nascimento date, p_sexo text, p_telefone text, p_email text, p_cep text, p_cidade text, p_logradouro text, p_bairro text, p_referencia text, p_escolaridade text, p_tipo_sanguineo text DEFAULT 'Não Informado'::text, p_cadunico text DEFAULT 'Não'::text, p_alergia text DEFAULT 'Não'::text, p_medicamento text DEFAULT 'Não'::text, p_observacoes text DEFAULT NULL::text, p_tempo_residencia_meses integer DEFAULT 0, p_renda_per_capita numeric DEFAULT NULL::numeric, p_desempregado boolean DEFAULT false, p_lgpd_aceite boolean DEFAULT false` | `jsonb` | `SECURITY DEFINER` |
| `verificar_inscricao_existente` | `p_processo_id uuid, p_cpf text` | `boolean` | `SECURITY DEFINER` |

**Funções de trigger em `public` (não invocáveis via RPC):**
- `fn_audit_inscricoes()` → `trigger` (`SECURITY DEFINER`)

### Políticas RLS ativas

| Tabela | Nome da Policy | Operação | Roles |
| :--- | :--- | :--- | :--- |
| `alunos_ccp` | `staff_all_alunos_ccp` | `ALL` | `authenticated` |
| `cursos` | `Admin exclui cursos` | `DELETE` | `authenticated` |
| `cursos` | `Publico le cursos ativos` | `SELECT` | `public` |
| `cursos` | `staff_all_cursos` | `ALL` | `authenticated` |
| `inscricoes` | `Admin exclui inscricoes` | `DELETE` | `authenticated` |
| `inscricoes` | `triagem_select_inscricoes` | `SELECT` | `authenticated` |
| `inscricoes` | `triagem_update_inscricoes` | `UPDATE` | `authenticated` |
| `instrutores` | `staff_all_instrutores` | `ALL` | `authenticated` |
| `logs_auditoria` | `staff_insert_logs_auditoria` | `INSERT` | `authenticated` |
| `logs_auditoria` | `staff_select_logs_auditoria` | `SELECT` | `authenticated` |
| `perfis` | `perfis_admin_insert` | `INSERT` | `authenticated` |
| `perfis` | `perfis_admin_update` | `UPDATE` | `authenticated` |
| `perfis` | `perfis_select_authenticated` | `SELECT` | `authenticated` |
| `processos_seletivos` | `Admin gerencia processos_seletivos` | `ALL` | `authenticated` |
| `processos_seletivos` | `Leitura publica processos_seletivos` | `SELECT` | `anon, authenticated` |
| `turmas` | `Admin exclui turmas` | `DELETE` | `authenticated` |
| `turmas` | `Publico le turmas abertas` | `SELECT` | `public` |
| `turmas` | `staff_all_turmas` | `ALL` | `authenticated` |

### Buckets de Storage

Não há buckets de Storage configurados neste projeto.

---

## 3. Projeto 3 — Certificados e Validação Pública (`sofwbdgceqzginvzmnov`)

### Tabelas do schema `public`

#### `certificados`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `codigo` | `text` | Não | — |
| `nome_aluno` | `text` | Não | — |
| `curso` | `text` | Não | — |
| `carga_horaria` | `text` | Sim | — |
| `horas_extenso` | `text` | Sim | — |
| `periodo` | `text` | Sim | — |
| `data_conclusao` | `text` | Sim | — |
| `instrutor` | `text` | Sim | — |
| `status` | `text` | Sim | `'ativo'::text` |
| `created_at` | `timestamp with time zone` | Sim | `now()` |

#### `solicitacoes_certificados`
- **Chave Primária (PK):** `id`
- **Chaves Estrangeiras (FK):** nenhuma
- **RLS:** Ativo

| Coluna | Tipo de Dado | Nullable | Valor Padrão |
| :--- | :--- | :---: | :--- |
| `id` | `uuid` | Não | `gen_random_uuid()` |
| `protocolo` | `text` | Não | — |
| `nome_aluno` | `text` | Não | — |
| `cpf` | `text` | Não | — |
| `curso` | `text` | Não | — |
| `email` | `text` | Não | — |
| `telefone` | `text` | Não | — |
| `ano_turma` | `text` | Sim | — |
| `codigo_documento` | `text` | Sim | — |
| `arquivo_nome` | `text` | Sim | — |
| `status` | `text` | Sim | `'pendente'::text` |
| `created_at` | `timestamp with time zone` | Sim | `now()` |

### Funções RPC customizadas (`public`)

| Função | Parâmetros de Entrada | Tipo de Retorno | Contexto de Segurança |
| :--- | :--- | :--- | :--- |
| `atualizar_certificado_por_codigo` | `p_codigo text, p_nome_aluno text, p_curso text, p_carga_horaria text, p_horas_extenso text, p_periodo text, p_data_conclusao text, p_instrutor text, p_status text DEFAULT 'ativo'::text` | `void` | `SECURITY DEFINER` |
| `inserir_certificado_seguro` | `p_codigo text, p_nome_aluno text, p_curso text, p_carga_horaria text, p_horas_extenso text, p_periodo text, p_data_conclusao text, p_instrutor text, p_status text DEFAULT 'Válido'::text` | `jsonb` | `SECURITY DEFINER` |
| `validar_certificado_por_codigo` | `p_busca text` | `TABLE(codigo text, nome_aluno text, curso text, carga_horaria text, horas_extenso text, periodo text, instrutor text, data_conclusao text, status text, created_at timestamp with time zone)` | `SECURITY DEFINER` |
| `verificar_duplicidade_certificado` | `p_codigo text, p_nome_aluno text, p_curso text, p_periodo text DEFAULT NULL::text` | `TABLE(motivo text, codigo text, nome_aluno text, curso text, periodo text, status text)` | `SECURITY DEFINER` |

*Nenhuma função de trigger definida no schema `public`.*

### Políticas RLS ativas

| Tabela | Nome da Policy | Operação | Roles |
| :--- | :--- | :--- | :--- |
| `solicitacoes_certificados` | `Permitir insercao publica de solicitacoes` | `INSERT` | `anon, authenticated` |

> **Observação:** A tabela `certificados` está com RLS ativado, porém sem policies ativas — todo acesso (consulta, inserção, verificação de duplicidade e atualização) é mediado exclusivamente pelas funções RPC `SECURITY DEFINER` listadas acima.

### Buckets de Storage

Não há buckets de Storage configurados neste projeto.
