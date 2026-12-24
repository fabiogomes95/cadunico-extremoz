// Testes da busca, do registro e do relatório, cada um num banco temporário e com dados inventados.
const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { abrirBanco, Repositorio, backupDiario, dataLocalISO, validarDocumentos } = require('../src/db');
const {
  buscarPessoa,
  registrarAtendimento,
  corrigirAtendimento,
  resumirPeriodo,
} = require('../src/atendimentos');

const HOJE = dataLocalISO();
// Ano passado: as datas fixas do relatório nunca caem no futuro.
const ANO = new Date().getFullYear() - 1;
const SOFIA = { nome: 'Sofia Palha', nis: '10000000001', cpf: '529.982.247-25', bairro: 'Centro' };
const BENTO = { nome: 'José Bento', nis: '20000000002', cpf: '111.444.777-35', bairro: 'Pitangui' };

let pasta;
let arquivo;
let repo;

beforeEach(async () => {
  pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'cadunico-teste-'));
  arquivo = path.join(pasta, 'cadunico.db');
  repo = new Repositorio(await abrirBanco(arquivo));
});
afterEach(() => {
  repo.sqlDb.close();
  fs.rmSync(pasta, { recursive: true, force: true });
});

const registrar = (pessoa, extra = {}) =>
  registrarAtendimento(repo, { ...pessoa, data: HOJE, tipo: 'inclusao', atendente: 'Rita', ...extra });

test('registra pessoa nova e a encontra por NIS ou por CPF', () => {
  const { pessoa, atendimento } = registrar(SOFIA, { obs: '  trouxe   documentos ' });
  assert.equal(atendimento.atendente, 'Rita');
  assert.equal(atendimento.obs, 'trouxe documentos');
  assert.equal(buscarPessoa(repo, { nis: '100.00000.00-1' }).pessoa.id, pessoa.id);
  const porCpf = buscarPessoa(repo, { cpf: '52998224725' });
  assert.equal(porCpf.pessoa.id, pessoa.id);
  assert.equal(porCpf.historico.length, 1);
  assert.equal(buscarPessoa(repo, { nis: '99999999999' }).pessoa, null);
});

test('o registro continua lá depois de fechar e abrir o app', async () => {
  registrar(SOFIA);
  const outro = new Repositorio(await abrirBanco(arquivo));
  assert.equal(outro.pesquisarPessoas('sofia').length, 1);
  outro.sqlDb.close();
  assert.ok(!fs.existsSync(arquivo + '.tmp'));
});

test('segunda visita usa o mesmo cadastro', () => {
  const primeira = registrar(SOFIA);
  const segunda = registrar(SOFIA, { tipo: 'consulta' });
  assert.equal(segunda.pessoa.id, primeira.pessoa.id);
  assert.equal(segunda.historico.length, 2);
});

test('atendimento repetido no mesmo dia pede confirmação', () => {
  registrar(SOFIA);
  assert.deepEqual(registrar(SOFIA), { duplicado: true });
  assert.equal(resumirPeriodo(repo, { dataInicio: HOJE, dataFim: HOJE }).total, 1);
  registrar(SOFIA, { confirmarDuplicado: true });
  assert.equal(resumirPeriodo(repo, { dataInicio: HOJE, dataFim: HOJE }).total, 2);
});

test('não mistura documentos de pessoas diferentes', () => {
  const sofia = registrar(SOFIA).pessoa;
  registrar(BENTO);
  const misturado = { nis: SOFIA.nis, cpf: BENTO.cpf };
  assert.match(buscarPessoa(repo, misturado).conflito, /Sofia Palha.*José Bento/);
  assert.throws(() => registrar({ ...SOFIA, ...misturado }), /Confira os documentos/);
  assert.throws(() => registrar({ ...BENTO, pessoaId: sofia.id }), /já pertence a José Bento/);
  assert.equal(repo.buscarPessoaPorId(sofia.id).nome, 'Sofia Palha');
});

test('campo obrigatório vazio não grava nada', () => {
  for (const [campo, erro] of [['nome', /nome/], ['data', /data/], ['tipo', /tipo/], ['atendente', /atendente/]]) {
    assert.throws(() => registrar(SOFIA, { [campo]: '' }), erro);
  }
  assert.throws(() => registrar({ ...SOFIA, nis: '', cpf: '' }), /NIS ou o CPF/);
  assert.equal(repo.pesquisarPessoas('sofia').length, 0);
});

test('confere os dígitos do NIS e do CPF', () => {
  assert.equal(validarDocumentos({ nis: '10000000001' }), null);
  assert.match(validarDocumentos({ nis: '123' }), /11 dígitos/);
  assert.match(validarDocumentos({ cpf: '52998224724' }), /CPF inválido/);
  assert.match(validarDocumentos({ cpf: '11111111111' }), /CPF inválido/);
});

test('busca por nome ignora acento, caixa e ordem das palavras', () => {
  registrar(BENTO);
  assert.equal(repo.pesquisarPessoas('BENTO jose').length, 1);
  assert.equal(repo.pesquisarPessoas('jose maria').length, 0);
  assert.equal(repo.pesquisarPessoas('111.444.777-35').length, 1);
  assert.equal(repo.pesquisarPessoas('  ').length, 0);
});

test('relatório soma por tipo, conta pessoas e respeita o período', () => {
  registrar(SOFIA, { data: `${ANO}-03-10` });
  registrar(SOFIA, { data: `${ANO}-03-10`, tipo: 'consulta' });
  registrar(BENTO, { data: `${ANO}-03-31` });
  registrar(BENTO, { data: `${ANO}-04-01` });
  const marco = { dataInicio: `${ANO}-03-01`, dataFim: `${ANO}-03-31` };
  const tudo = resumirPeriodo(repo, marco);
  assert.equal(tudo.total, 3);
  assert.equal(tudo.pessoas, 2);
  assert.deepEqual(tudo.porTipo, [{ tipo: 'inclusao', total: 2 }, { tipo: 'consulta', total: 1 }]);
  const soConsulta = resumirPeriodo(repo, { ...marco, tipo: 'consulta' });
  assert.equal(soConsulta.total, 1);
  assert.deepEqual(soConsulta.porTipo, [{ tipo: 'consulta', total: 1 }]);
});

test('corrige e exclui sem perder quem atendeu', () => {
  const { atendimento, pessoa } = registrar(SOFIA);
  const novo = corrigirAtendimento(repo, { id: atendimento.id, data: HOJE, tipo: 'declaracao', bairro: 'Centro', obs: '' });
  assert.equal(novo.tipo, 'declaracao');
  assert.equal(novo.atendente, 'Rita');
  assert.throws(() => corrigirAtendimento(repo, { id: atendimento.id, data: '', tipo: 'consulta' }), /data/);
  repo.excluirAtendimento(atendimento.id);
  assert.equal(repo.historicoCompleto(pessoa.id).length, 0);
});

test('banco antigo, sem a coluna atendente, abre com os dados', async () => {
  registrar(SOFIA);
  repo.sqlDb.run('ALTER TABLE atendimentos DROP COLUMN atendente');
  repo.persistir();
  const novo = new Repositorio(await abrirBanco(arquivo));
  const { registros } = resumirPeriodo(novo, { dataInicio: HOJE, dataFim: HOJE });
  novo.sqlDb.close();
  assert.equal(registros.length, 1);
  assert.equal(registros[0].atendente, null);
});

test('backup do dia guarda só as cópias mais novas', () => {
  registrar(SOFIA);
  const backups = path.join(pasta, 'backups');
  fs.mkdirSync(backups);
  for (const dia of ['01', '02', '03']) fs.writeFileSync(path.join(backups, `cadunico-2020-01-${dia}.db`), 'x');
  fs.writeFileSync(path.join(backups, 'outro.txt'), 'x');
  const destino = backupDiario(arquivo, 2);
  assert.deepEqual(fs.readFileSync(destino), fs.readFileSync(arquivo));
  assert.deepEqual(fs.readdirSync(backups).sort(), ['cadunico-2020-01-03.db', path.basename(destino), 'outro.txt'].sort());
});

test('se o arquivo não puder ser gravado, nada fica só na memória', () => {
  const persistir = repo.persistir;
  repo.persistir = () => {
    throw new Error('disco cheio');
  };
  assert.throws(() => registrar(SOFIA), /disco cheio/);
  repo.persistir = persistir;
  assert.equal(repo.pesquisarPessoas('sofia').length, 0);
  assert.equal(registrar(SOFIA).historico.length, 1);
});

test('data no futuro ou com ano errado é recusada', () => {
  const amanha = new Date();
  amanha.setDate(amanha.getDate() + 1);
  assert.throws(() => registrar(SOFIA, { data: dataLocalISO(amanha) }), /futuro/);
  assert.throws(() => registrar(SOFIA, { data: '0206-03-10' }), /Data inválida/);
  const { atendimento } = registrar(SOFIA);
  assert.throws(() => corrigirAtendimento(repo, { id: atendimento.id, data: '2999-01-01', tipo: 'consulta' }), /futuro/);
});

test('registrar só com um documento não apaga o outro', () => {
  registrar(SOFIA);
  const { pessoa } = registrar({ ...SOFIA, cpf: '' }, { tipo: 'consulta' });
  assert.equal(pessoa.cpf, '52998224725');
});

test('banco zerado por queda de energia não abre como se fosse novo', async () => {
  const vazio = path.join(pasta, 'vazio.db');
  fs.writeFileSync(vazio, '');
  await assert.rejects(abrirBanco(vazio), /vazio/);
});
