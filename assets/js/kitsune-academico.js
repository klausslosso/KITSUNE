/**
 * Kitsune — Tecnologia & Gestão Integrada
 * Motor Acadêmico Compartilhado (KitsuneAcademico)
 *
 * Centraliza:
 *  - Validação matemática de CPF (isValidCPF), formatação (maskCPF) e normalização de texto (normalizarTexto)
 *  - Parser unificado de vínculos e aprovações administrativas (parseVinculosAluno)
 *  - Normalização e correspondência canônica de turmas (localizarTurma, vinculoCorrespondeTurma)
 *  - Substituição segura de tokens em alunos_ccp.cursos (sem replaceAll cego)
 *  - Filtro inteligente de cursos com turmas vinculadas (filtrarCursosComTurmas)
 */
(function (global) {
  'use strict';

  const REGEX_TOKEN_INATIVO =
    /\((?:inativ|desativ|desistent|cancelad|trancad|evadid)|\[(?:inativ|desativ|desistent|cancelad|trancad|evadid)|\b(?:inativ[oa]s?|desativad[oa]s?|desistentes?|cancelad[oa]s?|trancad[oa]s?|evadid[oa]s?)\b/i;

  const REGEX_ESPERA =
    /pendente\s*\/\s*lista\s+de\s+espera|\blista\s+de\s+espera\b/i;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function onlyDigits(value) {
    return String(value == null ? '' : value).replace(/\D/g, '');
  }

  function normalizarTexto(str) {
    return String(str == null ? '' : str)
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function maskCPF(value) {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return digits.replace(/(\d{3})(\d+)/, '$1.$2');
    if (digits.length <= 9) return digits.replace(/(\d{3})(\d{3})(\d+)/, '$1.$2.$3');
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
  }

  function isValidCPF(cpf) {
    const digits = onlyDigits(cpf);
    if (digits.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(digits)) return false;

    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(digits.charAt(i), 10) * (10 - i);
    }
    let rev = 11 - (sum % 11);
    if (rev === 10 || rev === 11) rev = 0;
    if (rev !== parseInt(digits.charAt(9), 10)) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(digits.charAt(i), 10) * (11 - i);
    }
    rev = 11 - (sum % 11);
    if (rev === 10 || rev === 11) rev = 0;
    return rev === parseInt(digits.charAt(10), 10);
  }

  function isTokenInativo(raw) {
    return REGEX_TOKEN_INATIVO.test(normalizarTexto(raw || ''));
  }

  function isTokenEspera(raw) {
    return REGEX_ESPERA.test(normalizarTexto(raw || ''));
  }

  function normalizarCodigoTurma(raw) {
    let s = String(raw || '').trim().replace(/\s+/g, ' ');
    s = s.replace(/^turma\s*[-:º°]?\s*/i, '').trim();
    if (!s) return '';
    if (/^\d+$/.test(s)) return s.padStart(2, '0');
    const m = s.match(/^(\d+)([\s\-]?[a-zA-Z0-9]+)$/);
    if (m && m[1].length === 1) return m[1].padStart(2, '0') + m[2].toUpperCase();
    return s.toUpperCase();
  }

  function formatarIdentificadorTurmaExibicao(identificador) {
    const raw = String(identificador || '').trim();
    if (!raw) return '';
    const idxPar = raw.indexOf('(');
    if (idxPar !== -1) {
      const base = raw.slice(0, idxPar).trim();
      const resto = raw.slice(idxPar).trim();
      const cod = normalizarCodigoTurma(base);
      return cod ? 'TURMA ' + cod + ' ' + resto : raw;
    }
    const cod = normalizarCodigoTurma(raw);
    return cod ? 'TURMA ' + cod : raw;
  }

  function normalizarIdentificadorTurmaComparacao(identificador) {
    let s = normalizarTexto(identificador || '');
    s = s.replace(/^turma\s*[-:º°]?\s*/i, '').trim();
    if (!s) return '';
    s = s.replace(/^(\d)(?=\b|\s|\(|-|[a-z]|$)/, '0$1');
    return s;
  }

  const STATUS_TURMA_CONCLUIDA = new Set([
    'concluida',
    'concluido',
    'encerrada',
    'encerrado',
    'finalizada',
    'finalizado',
  ]);

  const STATUS_TURMA_ATIVA = new Set([
    'ativo',
    'ativa',
    'em andamento',
    'aberta',
    'aberto',
    'reaberta',
    'reaberto',
  ]);

  function normalizarStatusTurma(status) {
    return normalizarTexto(status == null ? '' : status);
  }

  function isStatusTurmaInativa(status) {
    const st = normalizarStatusTurma(status);
    if (!st) return false;
    return st.includes('inativ') || st.includes('cancelad') || st.includes('arquivad');
  }

  function isStatusTurmaConcluida(status) {
    const st = normalizarStatusTurma(status);
    if (!st) return false;
    if (STATUS_TURMA_CONCLUIDA.has(st)) return true;
    return st.includes('conclu') || st.includes('encerrad') || st.includes('finalizad');
  }

  function isStatusTurmaAtiva(status) {
    const st = normalizarStatusTurma(status);
    if (!st) return false;
    return STATUS_TURMA_ATIVA.has(st);
  }

  function turmaComPrazoEncerrado(turma, referenciaHoje) {
    if (!turma || !turma.data_fim) return false;
    const dataFim = new Date(turma.data_fim + 'T23:59:59-03:00');
    const ref = referenciaHoje instanceof Date ? referenciaHoje : new Date();
    return !isNaN(dataFim.getTime()) && ref > dataFim;
  }

  function turmaEstaEmAndamento(turma, referenciaHoje) {
    if (!turma) return false;
    if (isStatusTurmaInativa(turma.status) || isStatusTurmaConcluida(turma.status)) {
      return false;
    }
    // Respeita status explícito de ativa/reaberta no Supabase sem bloquear por data_fim passada
    if (isStatusTurmaAtiva(turma.status)) {
      return true;
    }
    if (turmaComPrazoEncerrado(turma, referenciaHoje)) {
      return false;
    }
    return true;
  }

  function turmaEstaConcluida(turma, referenciaHoje) {
    if (!turma) return false;
    if (isStatusTurmaInativa(turma.status)) {
      return false;
    }
    if (isStatusTurmaConcluida(turma.status)) {
      return true;
    }
    // Status explícito de ativa/reaberta prevalece sobre data_fim passada
    if (isStatusTurmaAtiva(turma.status)) {
      return false;
    }
    if (turmaComPrazoEncerrado(turma, referenciaHoje)) {
      return true;
    }
    return false;
  }

  function extrairCursoETurmaBruto(entry) {
    const raw = String(entry || '').trim();
    if (!raw) return { curso: '', turma: '' };
    // Remove tags de status no final antes de capturar colchetes
    const limpo = raw
      .replace(/\s*\((?:INATIV[OA]S?|DESATIVAD[OA]S?|DESISTENTES?|CANCELAD[OA]S?|TRANCAD[OA]S?|EVADID[OA]S?)[^)]*\)\s*/gi, ' ')
      .replace(/\s*[-–]\s*(?:INATIV[OA]S?|DESATIVAD[OA]S?|DESISTENTES?|CANCELAD[OA]S?|TRANCAD[OA]S?|EVADID[OA]S?)\b/gi, '')
      .trim();

    const m = limpo.match(/^(.*?)\s*\[([^\]]+)\]/);
    if (m) {
      return {
        curso: m[1].trim(),
        turma: m[2].trim(),
      };
    }
    return {
      curso: limpo.replace(/[\[\]()]/g, '').replace(/\s+/g, ' ').trim(),
      turma: '',
    };
  }

  function extrairAprovacoesAdmin(observacoes) {
    const linhas = String(observacoes || '').split(/\r?\n/);
    let globalLegada = false;
    const turmasIds = new Set();
    const turmasChaves = new Set();

    linhas.forEach(function (linha) {
      const norm = normalizarTexto(linha);
      if (!norm.includes('aprovacao administrativa direta pelo admin')) return;

      const matchTurma = linha.match(/\|\s*Turma:\s*([^\n\r]+)/i);
      if (!matchTurma) {
        globalLegada = true;
        return;
      }

      const bloco = matchTurma[1].trim();
      const idMatch = bloco.match(/\(ID:\s*([^)]+)\)/i);
      if (idMatch && idMatch[1]) {
        turmasIds.add(String(idMatch[1]).trim());
      }
      const textoSemId = bloco.replace(/\(ID:\s*[^)]+\)/i, '').trim();
      if (textoSemId) {
        turmasChaves.add(normalizarTexto(textoSemId));
      }
    });

    return { globalLegada: globalLegada, turmasIds: turmasIds, turmasChaves: turmasChaves };
  }

  function vinculoFoiAprovadoAdmin(vinculo, aprovacoes) {
    if (!aprovacoes) return false;
    if (aprovacoes.globalLegada) return true;
    if (vinculo.turmaId && aprovacoes.turmasIds.has(String(vinculo.turmaId))) return true;
    const cursoNorm = vinculo.cursoNorm || normalizarTexto(vinculo.curso || '');
    const turmaNorm =
      vinculo.turmaNorm || normalizarIdentificadorTurmaComparacao(vinculo.turmaLabel || vinculo.turma || '');
    const chave = normalizarTexto((vinculo.curso || '') + ' [' + (vinculo.turmaLabel || vinculo.turma || '') + ']');
    if (aprovacoes.turmasChaves.has(chave)) return true;

    for (const ch of aprovacoes.turmasChaves) {
      if (cursoNorm && turmaNorm && ch.includes(cursoNorm) && ch.includes(turmaNorm)) {
        return true;
      }
    }
    return false;
  }

  function localizarTurma(cursoNome, turmaLabel, turmasList, turmaIdExplicito, referenciaHoje) {
    if (!Array.isArray(turmasList) || turmasList.length === 0) return null;

    if (turmaIdExplicito) {
      const byId = turmasList.find(function (t) {
        return String(t.id) === String(turmaIdExplicito);
      });
      if (byId) return byId;
    }

    const cursoNorm = normalizarTexto(cursoNome || '');
    const turmaNorm = normalizarIdentificadorTurmaComparacao(turmaLabel || '');
    if (!cursoNorm || !turmaNorm) return null;

    const candidatas = turmasList
      .filter(function (t) {
        return normalizarTexto(t.curso_nome || t.curso || '') === cursoNorm;
      })
      .sort(function (a, b) {
        return (
          Number(turmaEstaEmAndamento(b, referenciaHoje)) -
          Number(turmaEstaEmAndamento(a, referenciaHoje))
        );
      });

    if (candidatas.length === 0) return null;

    const exata = candidatas.find(function (t) {
      return normalizarIdentificadorTurmaComparacao(t.identificador || '') === turmaNorm;
    });
    if (exata) return exata;

    const identBase = turmaNorm.split(' ')[0];
    if (!identBase) return null;
    const porBase = candidatas.filter(function (t) {
      const tIdent = normalizarIdentificadorTurmaComparacao(t.identificador || '');
      const tBase = tIdent.split(' ')[0];
      return tIdent === identBase || tBase === identBase || tIdent.startsWith(identBase + ' ');
    });
    if (porBase.length <= 1) return porBase[0] || null;
    const porTurno = porBase.find(function (t) {
      return t.turno && turmaNorm.includes(normalizarTexto(t.turno));
    });
    return porTurno || porBase[0];
  }

  /**
   * Parser unificado de vínculos de aluno.
   * Aceita:
   *  - parseVinculosAluno(alunoObj, turmasList, referenciaHoje)
   *  - parseVinculosAluno(cursosString, observacoesString, turmasList, referenciaHoje)
   *
   * Retorna Array<{
   *   curso: string,
   *   turma: string,
   *   cursoNorm: string,
   *   turmaNorm: string,
   *   status: 'Ativo' | 'Inativo' | 'Espera' | 'Concluido',
   *   inativo: boolean,
   *   espera: boolean,
   *   concluido: boolean,
   *   aprovadoAdmin: boolean,
   *   emAndamento: boolean,
   *   turmaId: string|number|null,
   *   turmaObj: object|null,
   *   raw: string
   * }>
   */
  function parseVinculosAluno(alunoOuCursos, obsOuTurmas, turmasOpt, referenciaOpt) {
    let cursosStr = '';
    let observacoesStr = '';
    let statusExplicito = '';
    let alunoInativoGlobal = false;
    let turmaIdDireta = null;
    let turmasList = null;
    let referenciaHoje = new Date();

    if (alunoOuCursos && typeof alunoOuCursos === 'object') {
      cursosStr = String(alunoOuCursos.cursos || '');
      observacoesStr = String(alunoOuCursos.observacoes || '');
      statusExplicito = normalizarTexto(alunoOuCursos.status || alunoOuCursos.situacao || '');
      alunoInativoGlobal =
        alunoOuCursos.ativo === false ||
        isTokenInativo(alunoOuCursos.status || '') ||
        isTokenInativo(alunoOuCursos.situacao || '');
      turmaIdDireta = alunoOuCursos.turma_id || null;
      turmasList = Array.isArray(obsOuTurmas) ? obsOuTurmas : Array.isArray(turmasOpt) ? turmasOpt : null;
      if (turmasOpt instanceof Date) referenciaHoje = turmasOpt;
      else if (referenciaOpt instanceof Date) referenciaHoje = referenciaOpt;
    } else {
      cursosStr = String(alunoOuCursos || '');
      observacoesStr = typeof obsOuTurmas === 'string' ? obsOuTurmas : '';
      turmasList = Array.isArray(turmasOpt) ? turmasOpt : Array.isArray(obsOuTurmas) ? obsOuTurmas : null;
      if (referenciaOpt instanceof Date) referenciaHoje = referenciaOpt;
    }

    const aprovacoes = extrairAprovacoesAdmin(observacoesStr);
    const aprovadoGlobalLegado =
      aprovacoes.globalLegada ||
      statusExplicito === 'concluido' ||
      statusExplicito === 'aprovado';

    const tokens = cursosStr
      .split('|')
      .map(function (s) {
        return s.trim();
      })
      .filter(Boolean);

    const resultado = [];

    if (tokens.length === 0 && turmaIdDireta && Array.isArray(turmasList)) {
      const tDir = localizarTurma('', '', turmasList, turmaIdDireta, referenciaHoje);
      if (tDir) {
        const cursoNome = String(tDir.curso_nome || tDir.curso || '').trim();
        const turmaIdent = String(tDir.identificador || '').trim();
        const rawSynth = cursoNome + ' [' + turmaIdent + ']';
        const vBase = {
          curso: cursoNome,
          turma: turmaIdent,
          turmaLabel: turmaIdent,
          cursoNorm: normalizarTexto(cursoNome),
          turmaNorm: normalizarIdentificadorTurmaComparacao(turmaIdent),
          turmaId: tDir.id || turmaIdDireta,
          turmaObj: tDir,
          raw: rawSynth,
        };
        const aprov = !alunoInativoGlobal && (aprovadoGlobalLegado || vinculoFoiAprovadoAdmin(vBase, aprovacoes));
        const ativa = !alunoInativoGlobal && !aprov && turmaEstaEmAndamento(tDir, referenciaHoje);
        const concl = !alunoInativoGlobal && (aprov || !ativa);
        resultado.push({
          curso: vBase.curso,
          turma: vBase.turma,
          cursoNorm: vBase.cursoNorm,
          turmaNorm: vBase.turmaNorm,
          status: alunoInativoGlobal ? 'Inativo' : concl ? 'Concluido' : 'Ativo',
          inativo: alunoInativoGlobal,
          espera: false,
          concluido: concl,
          aprovadoAdmin: aprov,
          emAndamento: ativa,
          turmaId: vBase.turmaId,
          turmaObj: tDir,
          raw: rawSynth,
        });
      }
      return resultado;
    }

    tokens.forEach(function (orig) {
      const inativo = alunoInativoGlobal || isTokenInativo(orig);
      const espera = !inativo && isTokenEspera(orig);
      const parsed = extrairCursoETurmaBruto(orig);
      const turmaMatch = !espera && Array.isArray(turmasList)
        ? localizarTurma(parsed.curso, parsed.turma, turmasList, null, referenciaHoje)
        : null;

      const turmaEfetiva = turmaMatch ? String(turmaMatch.identificador || parsed.turma).trim() : parsed.turma;
      const vObj = {
        curso: parsed.curso,
        turma: turmaEfetiva,
        turmaLabel: turmaEfetiva,
        cursoNorm: normalizarTexto(parsed.curso),
        turmaNorm: normalizarIdentificadorTurmaComparacao(turmaEfetiva),
        turmaId: turmaMatch ? turmaMatch.id || null : null,
        turmaObj: turmaMatch || null,
        raw: orig,
      };

      const aprovAdmin = !inativo && !espera && (aprovadoGlobalLegado || vinculoFoiAprovadoAdmin(vObj, aprovacoes));
      let emAndamento = false;
      let concluido = false;
      let status = 'Ativo';

      if (inativo) {
        status = 'Inativo';
      } else if (espera) {
        status = 'Espera';
      } else if (aprovAdmin) {
        status = 'Concluido';
        concluido = true;
      } else if (turmaMatch) {
        if (turmaEstaEmAndamento(turmaMatch, referenciaHoje)) {
          status = 'Ativo';
          emAndamento = true;
        } else {
          status = 'Concluido';
          concluido = true;
        }
      } else {
        // Sem lista de turmas carregada ou sem match na tabela turmas:
        // Se turmasList foi fornecida e não houve match, trata como Espera (não infla Ativo);
        // se não foi fornecida, mantém Ativo desde que possua identificador de turma.
        if (Array.isArray(turmasList)) {
          status = 'Espera';
        } else {
          status = parsed.turma ? 'Ativo' : 'Espera';
          emAndamento = Boolean(parsed.turma);
        }
      }

      resultado.push({
        curso: vObj.curso,
        turma: vObj.turma,
        cursoNorm: vObj.cursoNorm,
        turmaNorm: vObj.turmaNorm,
        status: status,
        inativo: inativo,
        espera: status === 'Espera',
        concluido: concluido,
        aprovadoAdmin: aprovAdmin,
        emAndamento: emAndamento,
        turmaId: vObj.turmaId,
        turmaObj: vObj.turmaObj,
        raw: orig,
      });
    });

    return resultado;
  }

  /**
   * Verifica se um vínculo (objeto de parseVinculosAluno ou string raw) corresponde a um curso+turma.
   */
  function vinculoCorrespondeTurma(vinculoOuRaw, cursoNome, identificadorTurma, options) {
    const opts = options || {};
    const apenasAtivos = Boolean(opts.apenasAtivos);
    const excluirConcluidosAdmin = Boolean(opts.excluirConcluidosAdmin);

    let v = null;
    if (vinculoOuRaw && typeof vinculoOuRaw === 'object') {
      v = vinculoOuRaw;
    } else {
      const parsedList = parseVinculosAluno(String(vinculoOuRaw || ''), String(opts.observacoes || ''));
      v = parsedList[0] || null;
    }
    if (!v || !v.curso || !v.turma) return false;
    if (v.espera || isTokenEspera(v.raw || v.turma)) return false;
    if (apenasAtivos && v.inativo) return false;
    if (excluirConcluidosAdmin && v.aprovadoAdmin) return false;

    if (normalizarTexto(v.curso) !== normalizarTexto(cursoNome)) return false;

    const tEntry = normalizarIdentificadorTurmaComparacao(v.turma);
    const tAlvo = normalizarIdentificadorTurmaComparacao(identificadorTurma);
    if (!tEntry || !tAlvo) return false;
    if (tEntry === tAlvo) return true;

    const baseEntry = tEntry.split(' ')[0];
    const baseAlvo = tAlvo.split(' ')[0];
    return tEntry === baseEntry && baseEntry === baseAlvo;
  }

  /**
   * Substitui o nome do curso APENAS nos tokens cujo curso corresponda exatamente a cursoAntigo,
   * preservando identificador de turma e sufixo (INATIVO), sem corromper cursos com nomes parecidos.
   */
  function substituirTokenCurso(cursosString, cursoAntigo, cursoNovo) {
    const antigoNorm = normalizarTexto(cursoAntigo);
    const novoLimpo = String(cursoNovo || '').trim();
    if (!cursosString || !antigoNorm || !novoLimpo) return { alterado: false, cursos: String(cursosString || '') };

    const tokens = String(cursosString)
      .split('|')
      .map(function (t) { return t.trim(); })
      .filter(Boolean);

    let alterado = false;
    const novosTokens = tokens.map(function (tok) {
      const parsed = extrairCursoETurmaBruto(tok);
      if (normalizarTexto(parsed.curso) !== antigoNorm) return tok;
      alterado = true;
      const inat = isTokenInativo(tok);
      if (parsed.turma) {
        return novoLimpo + ' [' + parsed.turma + ']' + (inat ? ' (INATIVO)' : '');
      }
      return novoLimpo + (inat ? ' (INATIVO)' : '');
    });

    return { alterado: alterado, cursos: novosTokens.join(' | ') };
  }

  /**
   * Substitui o identificador da turma apenas no token correspondente, preservando (INATIVO)
   * mesmo que gravado originalmente como (Desistente)/(Evadido)/(Cancelado).
   */
  function substituirTokenTurma(cursosString, cursoNome, identAntigo, identNovo) {
    if (!cursosString || !cursoNome || !identAntigo || !identNovo) {
      return { alterado: false, cursos: String(cursosString || '') };
    }
    const tokens = String(cursosString)
      .split('|')
      .map(function (t) { return t.trim(); })
      .filter(Boolean);

    let alterado = false;
    const novosTokens = tokens.map(function (tok) {
      if (!vinculoCorrespondeTurma(tok, cursoNome, identAntigo, { apenasAtivos: false })) {
        return tok;
      }
      alterado = true;
      const inat = isTokenInativo(tok);
      return String(cursoNome).trim() + ' [' + String(identNovo).trim() + ']' + (inat ? ' (INATIVO)' : '');
    });

    return { alterado: alterado, cursos: novosTokens.join(' | ') };
  }

  /**
   * Conta turmas vinculadas a um curso separadas por estado.
   */
  function contarTurmasPorCurso(cursoNome, turmasList, referenciaHoje) {
    const cNorm = normalizarTexto(cursoNome);
    const resumo = { total: 0, validas: 0, ativas: 0, concluidas: 0, inativas: 0 };
    if (!cNorm || !Array.isArray(turmasList)) return resumo;

    turmasList.forEach(function (t) {
      if (normalizarTexto(t.curso_nome || t.curso || '') !== cNorm) return;
      resumo.total++;
      if (isStatusTurmaInativa(t.status)) {
        resumo.inativas++;
      } else if (turmaEstaConcluida(t, referenciaHoje)) {
        resumo.concluidas++;
        resumo.validas++;
      } else {
        resumo.ativas++;
        resumo.validas++;
      }
    });
    return resumo;
  }

  /**
   * Retorna apenas cursos com status === 'Ativo' que possuam pelo menos uma turma vinculada
   * (Em Andamento ou Concluída), eliminando poluição visual nos seletores operacionais.
   */
  function filtrarCursosComTurmas(cursosList, turmasList, referenciaHoje) {
    if (!Array.isArray(cursosList) || !Array.isArray(turmasList)) return [];
    const cursosComTurmaValida = new Set();

    turmasList.forEach(function (t) {
      if (!t) return;
      if (isStatusTurmaInativa(t.status)) return;
      const cNorm = normalizarTexto(t.curso_nome || t.curso || '');
      if (cNorm) cursosComTurmaValida.add(cNorm);
    });

    return cursosList.filter(function (c) {
      if (!c) return false;
      const stCurso = normalizarTexto(c.status || 'ativo');
      if (stCurso !== 'ativo') return false;
      return cursosComTurmaValida.has(normalizarTexto(c.nome || ''));
    });
  }

  global.KitsuneAcademico = {
    REGEX_TOKEN_INATIVO: REGEX_TOKEN_INATIVO,
    REGEX_ESPERA: REGEX_ESPERA,
    escapeHtml: escapeHtml,
    onlyDigits: onlyDigits,
    normalizarTexto: normalizarTexto,
    maskCPF: maskCPF,
    isValidCPF: isValidCPF,
    isTokenInativo: isTokenInativo,
    isTokenEspera: isTokenEspera,
    normalizarCodigoTurma: normalizarCodigoTurma,
    formatarIdentificadorTurmaExibicao: formatarIdentificadorTurmaExibicao,
    normalizarIdentificadorTurmaComparacao: normalizarIdentificadorTurmaComparacao,
    normalizarStatusTurma: normalizarStatusTurma,
    isStatusTurmaInativa: isStatusTurmaInativa,
    isStatusTurmaConcluida: isStatusTurmaConcluida,
    isStatusTurmaAtiva: isStatusTurmaAtiva,
    turmaComPrazoEncerrado: turmaComPrazoEncerrado,
    turmaEstaEmAndamento: turmaEstaEmAndamento,
    turmaEstaConcluida: turmaEstaConcluida,
    extrairCursoETurmaBruto: extrairCursoETurmaBruto,
    extrairAprovacoesAdmin: extrairAprovacoesAdmin,
    vinculoFoiAprovadoAdmin: vinculoFoiAprovadoAdmin,
    localizarTurma: localizarTurma,
    parseVinculosAluno: parseVinculosAluno,
    vinculoCorrespondeTurma: vinculoCorrespondeTurma,
    substituirTokenCurso: substituirTokenCurso,
    substituirTokenTurma: substituirTokenTurma,
    contarTurmasPorCurso: contarTurmasPorCurso,
    filtrarCursosComTurmas: filtrarCursosComTurmas,
  };
})(window);
