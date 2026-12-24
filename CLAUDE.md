# Controle de Atendimentos do Cadastro Único

App de desktop (Electron) para a recepção do Cadastro Único de Extremoz/RN. HTML, CSS e JavaScript puros, com SQLite em arquivo (`sql.js`). Roda em **um único computador Windows**, sem servidor nem internet.

## Comandos
- `npm start`
- `npm run dist`: gera o instalador em `dist/`.
- `npm test`: regras e banco, em arquivo temporário. A tela e a exportação não têm teste: confira registrar, consultar, editar, excluir e exportar.

## Dados pessoais
- O repositório é **público** e o sistema guarda nome, NIS e CPF: nunca comitar banco, backup, exportação ou print com dado real.
- `scripts/seed-teste.js` grava dados fictícios. **Nunca** rodar no PC da recepção.

## Regras
- A tela só fala com o banco por `src/preload.js`; consultas ficam em `src/db.js` e regras do atendimento, em `src/atendimentos.js`.
- Toda gravação é atômica (`.tmp` e troca). Não gravar direto em `cadunico.db`.
- Manter a trava de instância única: duas janelas apagam dados uma da outra.
- Datas em horário local, nunca UTC.
- NIS ou CPF de outra pessoa é recusado no banco, não só na tela.
- Visual: siga o `DESIGN.md`.

## Versões
O número muda em `package.json` e `package-lock.json`.
