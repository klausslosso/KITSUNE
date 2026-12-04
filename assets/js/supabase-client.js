/**
 * Kitsune — Tecnologia & Gestão Integrada
 * Configuração das conexões Supabase via CDN (@supabase/supabase-js v2)
 *
 * Conexões:
 * - kitsuneSelecaoClient: Cliente principal (Seleção / Autenticação), com isolamento de sessão via sessionStorage.
 * - kitsuneSgeClient: Cliente secundário SGE (Acadêmico: perfis, cursos, turmas, alunos_ccp, instrutores).
 * - kitsuneCertificadosClient: Cliente dedicado Kitsune Certifica (certificados e validação pública).
 *
 * Requer o script da CDN carregado antes deste arquivo:
 * <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
 */

(function (global) {
  'use strict';

  const SUPABASE_CONFIG = {
    selecao: {
      url: 'https://gcpfsqanznlmfqhdemic.supabase.co',
      anonKey:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdjcGZzcWFuem5sbWZxaGRlbWljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1MTIxMjcsImV4cCI6MjExMTA4ODEyN30.rw2XYeIL8j_3awchwHuQkRP1nABnlsorNyrdJ7TC0_w',
    },
    sge: {
      url: 'https://qdmityjaqwvcesejsexh.supabase.co',
      anonKey:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkbWl0eWphcXd2Y2VzZWpzZXhoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2ODU4NzAsImV4cCI6MjA5NDI2MTg3MH0.cqmB5B-lTaC1TaQwXuOlWjKjlnTufaGq6ndlm3K1uvI',
    },
    certificados: {
      url: 'https://sofwbdgceqzginvzmnov.supabase.co',
      anonKey:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNvZndiZGdjZXF6Z2ludnptbm92Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNDUxNzgsImV4cCI6MjExMTYyMTE3OH0.d5xj2_On1Uo-KJTmTWbCym05732hwBvsGRG3muoou7Q',
    },
  };

  function hasValidCredentials(cfg) {
    return Boolean(cfg && cfg.url && cfg.anonKey);
  }

  function isConfigured() {
    return (
      hasValidCredentials(SUPABASE_CONFIG.selecao) &&
      hasValidCredentials(SUPABASE_CONFIG.sge) &&
      hasValidCredentials(SUPABASE_CONFIG.certificados)
    );
  }

  function createClients() {
    if (!global.supabase || typeof global.supabase.createClient !== 'function') {
      console.warn(
        '[Kitsune] SDK do Supabase não encontrado. Verifique o carregamento da CDN.'
      );
      return {
        kitsuneSelecaoClient: null,
        kitsuneSgeClient: null,
        kitsuneCertificadosClient: null,
      };
    }

    const selecaoClient = hasValidCredentials(SUPABASE_CONFIG.selecao)
      ? global.supabase.createClient(
          SUPABASE_CONFIG.selecao.url,
          SUPABASE_CONFIG.selecao.anonKey,
          {
            auth: {
              storage: global.sessionStorage,
              storageKey: 'kitsune-selecao-auth',
              persistSession: true,
              autoRefreshToken: true,
              detectSessionInUrl: true,
            },
          }
        )
      : null;

    const sgeClient = hasValidCredentials(SUPABASE_CONFIG.sge)
      ? global.supabase.createClient(
          SUPABASE_CONFIG.sge.url,
          SUPABASE_CONFIG.sge.anonKey,
          {
            auth: {
              storage: global.sessionStorage,
              storageKey: 'kitsune-sge-auth',
              persistSession: true,
              autoRefreshToken: true,
              detectSessionInUrl: false,
            },
          }
        )
      : null;

    const certificadosClient = hasValidCredentials(SUPABASE_CONFIG.certificados)
      ? global.supabase.createClient(
          SUPABASE_CONFIG.certificados.url,
          SUPABASE_CONFIG.certificados.anonKey,
          {
            auth: {
              storage: global.sessionStorage,
              storageKey: 'kitsune-certificados-auth',
              persistSession: true,
              autoRefreshToken: true,
              detectSessionInUrl: false,
            },
          }
        )
      : null;

    return {
      kitsuneSelecaoClient: selecaoClient,
      kitsuneSgeClient: sgeClient,
      kitsuneCertificadosClient: certificadosClient,
    };
  }

  const {
    kitsuneSelecaoClient,
    kitsuneSgeClient,
    kitsuneCertificadosClient,
  } = createClients();

  // Helpers de autenticação compatíveis com o portal (index.html) usando o cliente principal
  async function signInAdmin(email, password) {
    if (!kitsuneSelecaoClient) {
      return {
        data: null,
        error: new Error(
          'Cliente principal do Supabase indisponível. Verifique o carregamento da CDN.'
        ),
        notConfigured: true,
      };
    }

    return kitsuneSelecaoClient.auth.signInWithPassword({ email, password });
  }

  async function signOut() {
    if (!kitsuneSelecaoClient) return { error: null };
    return kitsuneSelecaoClient.auth.signOut();
  }

  async function getSession() {
    if (!kitsuneSelecaoClient) return { data: { session: null }, error: null };
    return kitsuneSelecaoClient.auth.getSession();
  }

  function normalizeRole(rawRole) {
    if (!rawRole) return null;
    const norm = String(rawRole)
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    if (norm === 'admin' || norm === 'administrador' || norm === 'adm') {
      return 'Admin';
    }
    if (norm === 'operacional' || norm === 'secretaria') {
      return 'Operacional';
    }
    if (norm === 'diretor' || norm === 'diretora') {
      return 'Diretora';
    }
    if (norm === 'instrutor' || norm === 'instrutores') {
      return 'Instrutor';
    }
    if (norm === 'aluno' || norm === 'alunos') {
      return 'Alunos';
    }
    return null;
  }

  async function fetchRoleFromClient(client, user) {
    if (!client || !user) return null;

    try {
      if (user.id) {
        const resById = await client
          .from('perfis')
          .select('nivel_acesso')
          .eq('id', user.id)
          .maybeSingle();

        if (resById && resById.data && resById.data.nivel_acesso) {
          return normalizeRole(resById.data.nivel_acesso);
        }
      }

      if (user.email) {
        const resByEmail = await client
          .from('perfis')
          .select('nivel_acesso')
          .eq('email', user.email)
          .maybeSingle();

        if (resByEmail && resByEmail.data && resByEmail.data.nivel_acesso) {
          return normalizeRole(resByEmail.data.nivel_acesso);
        }
      }
    } catch (err) {
      console.warn('[KitsuneSupabase] Erro ao consultar tabela perfis:', err);
    }

    return null;
  }

  async function getUserProfile(user) {
    if (!user) {
      return { roleSge: null, roleSelecao: null, primaryRole: null };
    }

    const [roleSge, roleSelecao] = await Promise.all([
      fetchRoleFromClient(kitsuneSgeClient, user),
      fetchRoleFromClient(kitsuneSelecaoClient, user),
    ]);

    const roles = [roleSge, roleSelecao];
    let primaryRole = null;

    if (roles.includes('Admin')) {
      primaryRole = 'Admin';
    } else if (roles.includes('Operacional')) {
      primaryRole = 'Operacional';
    } else if (roles.includes('Diretora')) {
      primaryRole = 'Diretora';
    } else if (roles.includes('Instrutor')) {
      primaryRole = 'Instrutor';
    } else if (roles.includes('Alunos')) {
      primaryRole = 'Alunos';
    }

    return { roleSge, roleSelecao, primaryRole };
  }

  // Exposição global dos clientes individuais
  global.kitsuneSelecaoClient = kitsuneSelecaoClient;
  global.kitsuneSgeClient = kitsuneSgeClient;
  global.kitsuneCertificadosClient = kitsuneCertificadosClient;

  // Namespace consolidado (compatível com index.html e módulos internos)
  global.KitsuneSupabase = {
    client: kitsuneSelecaoClient,
    kitsuneSelecaoClient,
    kitsuneSgeClient,
    kitsuneCertificadosClient,
    certificadosClient: kitsuneCertificadosClient,
    isConfigured,
    signInAdmin,
    signOut,
    getSession,
    normalizeRole,
    getUserProfile,
  };
})(window);
