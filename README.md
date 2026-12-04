# Plataforma Kitsune — SGE CCP / SDETR

**Plataforma Kitsune — Tecnologia & Gestão Integrada**  
Sistema de Gestão Escolar e Operacional do **Centro de Capacitação Profissional (CCP)** da **Secretaria de Desenvolvimento Econômico, Trabalho e Renda (SDETR)** — **Prefeitura Municipal de Iguaba Grande / RJ**.

> *Kitsune • Tecnologia & Gestão Integrada | Desenvolvido por Klauss Losso*

---

## Arquitetura de Módulos

A plataforma organiza as rotinas administrativas do CCP / SDETR em três pilares integrados com controle de acesso baseado em perfis (RBAC: `Admin`, `Operacional`, `Diretora` e `Instrutor`) e bloqueio automático por inatividade de 20 minutos:

- **Kitsune Seleção:** Gestão de processos seletivos, inscrições, análise documental e triagem/entrevistas de candidatos.
- **Kitsune Acadêmico:** Secretaria CCP, cadastro de cursos e turmas, gestão de alunos, diário de classe e área do instrutor.
- **Kitsune Certifica:** Emissão digital de certificados oficiais com QR Code de autenticidade.

---

## Estrutura de Pastas (Repositório Administrativo)

```text
kitsune-sistema/
├── index.html                    # Tela de autenticação e Painel Principal (Hub de módulos)
├── .gitignore                    # Isolamento dos módulos públicos e arquivos temporários
├── .nojekyll                     # Desativa o processamento Jekyll no GitHub Pages
├── DIRETRIZES_IDENTIDADE.md      # Padrões visuais, arquitetura e regras da plataforma
├── README.md                     # Documentação de arquitetura e deploy
├── admin/                        # Módulos administrativos protegidos por sessão
│   ├── alunos.html               # Gestão de Alunos, matrículas e documentos
│   ├── certificados.html         # Emissão de Certificados (Frente e Verso com QR Code)
│   ├── comunicacao.html          # Central de Comunicação via WhatsApp
│   ├── cursos.html               # Gestão Operacional de Cursos e Turmas
│   ├── estoque.html              # Controle de Estoque e Insumos
│   ├── godmod.html               # Configurações avançadas e administração (Admin)
│   ├── instrutor.html            # Área do Instrutor e Diário de Classe
│   ├── secretaria.html           # Secretaria CCP, indicadores e declarações
│   ├── selecao.html              # Gestão do Processo Seletivo
│   └── triagem.html              # Triagem documental e entrevistas
└── assets/
    ├── css/
    │   └── kitsune-theme.css     # Tema oficial (claro/escuro) e componentes globais
    ├── img/                      # Brasões, logotipos e templates de certificados/documentos
    └── js/
        ├── supabase-client.js    # Clientes Supabase (Seleção, SGE e Certificados — chaves anon)
        ├── kitsune-shell.js      # Barra global, RBAC, sessão e timer de inatividade (20 min)
        └── kitsune-academico.js  # Motor acadêmico compartilhado (CPF, vínculos e turmas)
```

---

## Nota de Arquitetura — Isolamento dos Módulos Públicos

Os arquivos públicos **`inscricao.html`** (Formulário Público de Inscrição) e **`validar.html`** (Portal Público de Validação de Certificados) são módulos **100% autocontidos (*standalone*)** e são mantidos em **repositórios GitHub Pages independentes** por segurança e isolamento da superfície pública.

Por essa razão, ambos permanecem listados no `.gitignore` deste repositório administrativo: podem existir localmente para testes integrados, mas **não são versionados nem publicados** junto ao painel administrativo.

---

## Deploy no GitHub Pages

O projeto é 100% estático (HTML, CSS e JavaScript puro com caminhos relativos) e compatível com hospedagem em subdiretório (`https://<usuario>.github.io/<repositorio>/`).

1. Crie um repositório no GitHub para o painel administrativo (ex.: `kitsune-sistema`).
2. Envie o código para a branch `main` (verifique com `git status` que `inscricao.html` e `validar.html` não aparecem para commit).
3. No GitHub, acesse **Settings → Pages**.
4. Em **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main`
   - **Folder:** `/ (root)`
5. Clique em **Save** e aguarde a publicação. O arquivo `.nojekyll` na raiz garante que todos os arquivos e diretórios estáticos sejam servidos sem interferência do Jekyll.

---

## Configuração Obrigatória no Supabase (Pós-Deploy)

Após a publicação no GitHub Pages, cadastre a URL final do portal administrativo nas configurações de autenticação dos projetos Supabase utilizados pela plataforma (**Seleção** e **SGE**):

1. Acesse o painel do projeto no **Supabase**.
2. Navegue até **Authentication → URL Configuration**.
3. Configure:
   - **Site URL:** `https://<usuario>.github.io/<repositorio>/`
   - **Redirect URLs:** adicione `https://<usuario>.github.io/<repositorio>/**` e `https://<usuario>.github.io/<repositorio>/index.html`
4. Salve as alterações.
