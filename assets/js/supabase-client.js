/**
 * Kitsune — Tecnologia & Gestão Integrada
 * Configuração das conexões Supabase via CDN (@supabase/supabase-js v2)
 *
 * Conexões:
 * - kitsuneSgeClient: Cliente principal SGE (Autenticação única + Acadêmico: perfis, cursos, turmas, alunos_ccp, instrutores).
 * - kitsuneSelecaoClient: Cliente Seleção (processos_seletivos, turmas, inscricoes, perfis, logs_auditoria), com isolamento de sessão via sessionStorage.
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

  const AUTH_STORAGE_KEYS = [
    'kitsune-selecao-auth',
    'kitsune-sge-auth',
    'kitsune-certificados-auth',
  ];

  // Helpers de autenticação compatíveis com o portal (index.html) usando o cliente principal SGE
  async function clearAllSessions() {
    const clients = [kitsuneSelecaoClient, kitsuneSgeClient, kitsuneCertificadosClient];

    for (let i = 0; i < clients.length; i += 1) {
      const client = clients[i];
      if (!client || !client.auth || typeof client.auth.signOut !== 'function') {
        continue;
      }
      try {
        await client.auth.signOut({ scope: 'local' });
      } catch (_localErr) {
        try {
          await client.auth.signOut();
        } catch (_fallbackErr) {
          // Ignora falha ao encerrar sessão expirada/inválida
        }
      }
    }

    try {
      if (global.sessionStorage) {
        AUTH_STORAGE_KEYS.forEach(function (storageKey) {
          global.sessionStorage.removeItem(storageKey);
        });
      }
    } catch (_storageErr) {
      // Ignora erro de acesso ao sessionStorage
    }

    return { error: null };
  }

  async function signInAdmin(email, password) {
    if (!kitsuneSgeClient) {
      return {
        data: null,
        error: new Error(
          'Cliente principal SGE do Supabase indisponível. Verifique o carregamento da CDN.'
        ),
        notConfigured: true,
      };
    }

    const cleanEmail = String(email || '').trim();
    return kitsuneSgeClient.auth.signInWithPassword({ email: cleanEmail, password: password });
  }

  async function signOut() {
    return clearAllSessions();
  }

  async function getSession() {
    if (kitsuneSgeClient && kitsuneSgeClient.auth) {
      const sgeRes = await kitsuneSgeClient.auth.getSession();
      if (sgeRes && sgeRes.data && sgeRes.data.session) {
        return sgeRes;
      }
      if (!kitsuneSelecaoClient || !kitsuneSelecaoClient.auth) {
        return sgeRes;
      }
    }
    if (kitsuneSelecaoClient && kitsuneSelecaoClient.auth) {
      return kitsuneSelecaoClient.auth.getSession();
    }
    return { data: { session: null }, error: null };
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
    if (norm === 'operador' || norm === 'operadora') {
      return 'Operador';
    }
    if (norm === 'aluno' || norm === 'alunos') {
      return 'Alunos';
    }
    return null;
  }

  function pickHighestRole(rolesList) {
    if (!Array.isArray(rolesList) || rolesList.length === 0) return null;
    if (rolesList.includes('Admin')) return 'Admin';
    if (rolesList.includes('Operacional')) return 'Operacional';
    if (rolesList.includes('Diretora')) return 'Diretora';
    if (rolesList.includes('Instrutor')) return 'Instrutor';
    if (rolesList.includes('Operador')) return 'Operador';
    if (rolesList.includes('Alunos')) return 'Alunos';
    return null;
  }

  async function fetchRoleFromClient(client, user) {
    if (!client || !user) return null;

    const targetEmail = user.email ? String(user.email).trim() : '';
    const targetEmailLower = targetEmail.toLowerCase();

    try {
      let ownUserId = null;
      if (client.auth && typeof client.auth.getSession === 'function') {
        const ownSessionRes = await client.auth.getSession().catch(function () { return null; });
        const ownUser =
          ownSessionRes && ownSessionRes.data && ownSessionRes.data.session
            ? ownSessionRes.data.session.user
            : null;
        if (ownUser && ownUser.id) {
          const ownEmailLower = String(ownUser.email || '').trim().toLowerCase();
          if (!targetEmailLower || !ownEmailLower || ownEmailLower === targetEmailLower) {
            ownUserId = ownUser.id;
            const resOwn = await client
              .from('perfis')
              .select('nivel_acesso')
              .eq('id', ownUserId)
              .maybeSingle();

            if (resOwn && resOwn.error) {
              console.warn('[KitsuneSupabase] Erro ao consultar perfis pelo ID da sessão local:', resOwn.error);
            } else if (resOwn && resOwn.data && resOwn.data.nivel_acesso) {
              const roleOwn = normalizeRole(resOwn.data.nivel_acesso);
              if (roleOwn) return roleOwn;
            }
          }
        }
      }

      if (user.id && user.id !== ownUserId) {
        const resById = await client
          .from('perfis')
          .select('nivel_acesso')
          .eq('id', user.id)
          .maybeSingle();

        if (resById && resById.error) {
          console.warn('[KitsuneSupabase] Erro ao consultar perfis pelo ID informado:', resById.error);
        } else if (resById && resById.data && resById.data.nivel_acesso) {
          const roleById = normalizeRole(resById.data.nivel_acesso);
          if (roleById) return roleById;
        }
      }

      if (targetEmail) {
        let resByEmail = await client
          .from('perfis')
          .select('email, nivel_acesso')
          .eq('email', targetEmail)
          .limit(5);

        if (resByEmail && resByEmail.error) {
          console.warn('[KitsuneSupabase] Erro ao consultar perfis por e-mail exato:', resByEmail.error);
        }

        let rows = resByEmail && !resByEmail.error && Array.isArray(resByEmail.data) ? resByEmail.data : [];

        if (rows.length === 0) {
          const resByIlike = await client
            .from('perfis')
            .select('email, nivel_acesso')
            .ilike('email', targetEmail)
            .limit(5);

          if (resByIlike && resByIlike.error) {
            console.warn('[KitsuneSupabase] Erro ao consultar perfis por e-mail (ilike):', resByIlike.error);
          } else if (resByIlike && Array.isArray(resByIlike.data)) {
            rows = resByIlike.data;
          }
        }

        const matchedRoles = rows
          .filter(function (row) {
            return row && String(row.email || '').trim().toLowerCase() === targetEmailLower;
          })
          .map(function (row) {
            return normalizeRole(row.nivel_acesso);
          })
          .filter(Boolean);

        const bestEmailRole = pickHighestRole(matchedRoles);
        if (bestEmailRole) {
          return bestEmailRole;
        }
      }
    } catch (err) {
      console.warn('[KitsuneSupabase] Erro ao consultar tabela perfis:', err);
    }

    return null;
  }

  async function getAuthSessionsStatus() {
    const [sgeRes, selecaoRes] = await Promise.all([
      kitsuneSgeClient && kitsuneSgeClient.auth
        ? kitsuneSgeClient.auth.getSession().catch(function () { return null; })
        : Promise.resolve(null),
      kitsuneSelecaoClient && kitsuneSelecaoClient.auth
        ? kitsuneSelecaoClient.auth.getSession().catch(function () { return null; })
        : Promise.resolve(null),
    ]);

    const sgeSession =
      sgeRes && sgeRes.data && sgeRes.data.session && sgeRes.data.session.user
        ? sgeRes.data.session
        : null;
    const selecaoSession =
      selecaoRes && selecaoRes.data && selecaoRes.data.session && selecaoRes.data.session.user
        ? selecaoRes.data.session
        : null;

    const primarySession = sgeSession || selecaoSession || null;
    return {
      sgeSession: sgeSession,
      selecaoSession: selecaoSession,
      hasSgeSession: Boolean(sgeSession),
      hasSelecaoSession: Boolean(selecaoSession),
      primarySession: primarySession,
      primaryUser: primarySession ? primarySession.user : null,
    };
  }

  async function getUserProfile(user) {
    const sessions = await getAuthSessionsStatus();
    const targetUser = user || sessions.primaryUser;

    if (!targetUser) {
      return {
        roleSge: null,
        roleSelecao: null,
        primaryRole: null,
        hasSgeSession: false,
        hasSelecaoSession: false,
      };
    }

    const sgeUser = sessions.hasSgeSession ? (sessions.sgeSession.user || targetUser) : null;
    const selecaoUser = sessions.hasSelecaoSession ? (sessions.selecaoSession.user || targetUser) : null;

    const [roleSge, roleSelecao] = await Promise.all([
      sessions.hasSgeSession ? fetchRoleFromClient(kitsuneSgeClient, sgeUser) : Promise.resolve(null),
      sessions.hasSelecaoSession ? fetchRoleFromClient(kitsuneSelecaoClient, selecaoUser) : Promise.resolve(null),
    ]);

    const primaryRole = pickHighestRole([roleSge, roleSelecao]);

    return {
      roleSge: roleSge,
      roleSelecao: roleSelecao,
      primaryRole: primaryRole,
      hasSgeSession: sessions.hasSgeSession,
      hasSelecaoSession: sessions.hasSelecaoSession,
    };
  }

  // Exposição global dos clientes individuais
  global.kitsuneSelecaoClient = kitsuneSelecaoClient;
  global.kitsuneSgeClient = kitsuneSgeClient;
  global.kitsuneCertificadosClient = kitsuneCertificadosClient;

  // Namespace consolidado (compatível com index.html e módulos internos)
  global.KitsuneSupabase = {
    client: kitsuneSgeClient,
    kitsuneSelecaoClient,
    kitsuneSgeClient,
    kitsuneCertificadosClient,
    certificadosClient: kitsuneCertificadosClient,
    isConfigured,
    clearAllSessions,
    signInAdmin,
    signOut,
    getSession,
    getAuthSessionsStatus,
    normalizeRole,
    getUserProfile,
  };
})(window);
