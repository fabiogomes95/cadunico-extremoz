# Controle de Atendimentos do Cadastro Único

App de desktop para Windows que substitui a planilha do Word na recepção do
Cadastro Único de Extremoz/RN: registra cada atendimento, mostra o histórico da
pessoa e gera relatórios. Em uso na recepção.

![Atendimento com a pessoa encontrada pelo NIS](docs/img/atendimento.webp)

![Relatório por período, com o resumo por tipo](docs/img/relatorio.webp)

Os prints usam dados inventados.

## O que faz

- **Atendimento guiado:** o formulário só abre depois da busca por NIS ou CPF, e
  fecha se o documento mudar, para não registrar na pessoa errada.
- **Atendente:** cada registro guarda quem atendeu.
- **Repetido:** o mesmo tipo para a mesma pessoa no mesmo dia pede confirmação.
- **Consulta:** busca por nome (sem depender de acento), NIS ou CPF, com histórico,
  edição e exclusão.
- **Relatórios:** por período e tipo, com exportação para Excel, CSV e PDF.
- **Backup:** automático ao abrir o app, com as últimas 30 cópias, e manual para
  um pendrive.

## Instalar

Ainda não há instalador publicado. Para gerar um:

```bash
npm install
npm run dist
```

O `.exe` (Windows de 64 bits) sai em `dist/`. Ele não tem assinatura digital, então
o Windows mostra o aviso do SmartScreen: "Mais informações" → "Executar assim mesmo".

## Desenvolver

```bash
npm install
npm start
npm test
```

- `src/main.js`: janela, exportação e backup
- `src/preload.js`: ponte entre a tela e o banco
- `src/db.js`: tabelas e consultas
- `src/atendimentos.js`: regras da busca, do registro e do relatório
- `src/renderer/`: a tela, em HTML, CSS e JavaScript puros

`scripts/seed-teste.js` grava dados fictícios no banco do app. **Nunca rode no
computador da recepção.**

## Dados

- Ficam só no computador, em `%APPDATA%/cadunico-atendimentos/cadunico.db`. Não usa
  servidor, internet nem login, e foi feito para **um único computador**.
- São guardados nome, NIS, CPF e bairro da pessoa, e data, tipo, atendente e
  observação de cada atendimento.
- **Restaurar um backup:** feche o app e copie o arquivo de `backups/`, na mesma
  pasta, por cima do `cadunico.db`.

## Stack

Electron, SQLite em arquivo único (`sql.js`) e `xlsx` para as planilhas.

## Documentação

- [Design](DESIGN.md)
- [Versões](CHANGELOG.md)
