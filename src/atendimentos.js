// Regras do atendimento: busca da pessoa, registro, correção e resumo do período.
// Fica fora do main.js para poder ser testado sem abrir o Electron.
const { validarDocumentos, dataLocalISO } = require('./db');

// Ano digitado errado (2062, 0206) sumiria do relatório sem ninguém notar.
function validarData(data) {
  if (!data) throw new Error('Informe a data do atendimento.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || data < '2000-01-01') {
    throw new Error('Data inválida. Confira o ano digitado.');
  }
  if (data > dataLocalISO()) throw new Error('A data do atendimento não pode ser no futuro.');
}

function buscarPessoa(repo, { nis, cpf }) {
  const { donoNis, donoCpf } = repo.donosDosDocumentos({ nis, cpf });
  if (donoNis && donoCpf && donoNis.id !== donoCpf.id) {
    return {
      pessoa: null,
      historico: [],
      conflito: `O NIS é de ${donoNis.nome} e o CPF é de ${donoCpf.nome}. Busque só por um deles.`,
    };
  }
  const pessoa = donoNis || donoCpf;
  if (!pessoa) return { pessoa: null, historico: [] };
  return { pessoa, historico: repo.historicoDoAno(pessoa.id, new Date().getFullYear()) };
}

function registrarAtendimento(repo, payload) {
  const { nome, nis, cpf, bairro, data, tipo, obs, pessoaId, atendente, confirmarDuplicado } = payload;

  if (!nome || !nome.trim()) throw new Error('Informe o nome da pessoa.');
  const erroDoc = validarDocumentos({ nis, cpf });
  if (erroDoc) throw new Error(erroDoc);
  validarData(data);
  if (!tipo) throw new Error('Selecione o tipo de atendimento.');
  if (!atendente || !String(atendente).trim()) {
    throw new Error('Informe o nome da atendente (no topo da tela).');
  }

  // Proteção contra misturar cadastros: NIS e CPF são conferidos separadamente.
  const { donoNis, donoCpf } = repo.donosDosDocumentos({ nis, cpf });
  if (donoNis && donoCpf && donoNis.id !== donoCpf.id) {
    throw new Error(
      `O NIS é de ${donoNis.nome} e o CPF é de ${donoCpf.nome}. Confira os documentos.`
    );
  }
  const dono = donoNis || donoCpf;

  if (pessoaId && dono && dono.id !== pessoaId) {
    throw new Error(
      `Este NIS/CPF já pertence a ${dono.nome}. Clique em "Limpar" e busque a pessoa certa.`
    );
  }

  // Aviso de duplicidade: mesma pessoa, mesma data, mesmo tipo.
  const idExistente = pessoaId || (dono && dono.id);
  if (idExistente && !confirmarDuplicado && repo.existeAtendimentoIgual({ pessoaId: idExistente, data, tipo })) {
    return { duplicado: true };
  }

  // Cadastro e atendimento entram juntos: falha no meio não deixa pessoa sem registro.
  const { pessoa, atendimento } = repo.gravar(() => {
    const gravada = idExistente
      ? repo.atualizarPessoa(idExistente, { nome, nis, cpf, bairro })
      : repo.criarPessoa({ nome, nis, cpf, bairro });
    return {
      pessoa: gravada,
      atendimento: repo.registrarAtendimento({ pessoaId: gravada.id, data, tipo, bairro, obs, atendente }),
    };
  });

  const anoAtual = new Date().getFullYear();
  const historico = repo.historicoDoAno(pessoa.id, anoAtual);

  return { pessoa, atendimento, historico };
}

function corrigirAtendimento(repo, { id, data, tipo, bairro, obs }) {
  validarData(data);
  if (!tipo) throw new Error('Selecione o tipo de atendimento.');
  return repo.atualizarAtendimento(id, { data, tipo, bairro, obs });
}

// Base única da tela, da planilha e do PDF, para os três mostrarem os mesmos números.
function resumirPeriodo(repo, { dataInicio, dataFim, tipo }) {
  const filtro = { dataInicio, dataFim, tipo: tipo || null };
  const registros = repo.listarAtendimentos(filtro);
  return {
    registros,
    porTipo: repo.totaisPorTipo(filtro),
    total: registros.length,
    pessoas: new Set(registros.map((r) => r.pessoa_id)).size,
  };
}

module.exports = { buscarPessoa, registrarAtendimento, corrigirAtendimento, resumirPeriodo };
