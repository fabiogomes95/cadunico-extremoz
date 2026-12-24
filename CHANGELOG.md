# Mudanças

O que mudou em cada versão, da mais nova para a mais antiga.

## [Não publicado]

Já em uso na recepção.

### Adicionado
- **Atendente:** cada registro guarda quem atendeu, no histórico e nos relatórios.
- Cartão "Pessoa encontrada" ou "Novo cadastro" depois da busca.
- Aviso ao registrar o mesmo tipo de atendimento para a mesma pessoa no mesmo dia.
- Total de pessoas diferentes nos relatórios.

### Alterado
- O formulário só abre depois da busca, e fecha se o NIS ou o CPF mudar.
- Visual novo, com as cores nacionais e a fonte Raleway.
- A busca por nome ignora acentos e maiúsculas.
- "Excluir" só aparece ao editar, e as confirmações usam janelas do próprio app.
- O tipo de atendimento precisa ser escolhido: não vem mais preenchido.

### Corrigido
- NIS de uma pessoa com CPF de outra é percebido já na busca.
- Clicar duas vezes em Registrar não envia mais o atendimento em dobro.

## [0.1.0] - 2026-11-25

Primeira versão numerada, antes da implantação na recepção.

### Adicionado
- **Atendimentos:** registro com data, tipo, NIS, CPF, bairro e observação, com edição e exclusão.
- **Consulta:** busca por nome, NIS ou CPF, com o histórico da pessoa.
- **Relatórios** por período e tipo, com exportação para Excel, CSV e PDF.
- **Backup** automático ao abrir o app, com as últimas 30 cópias, e botão para backup manual.
- Conferência dos números de NIS e CPF, e aviso quando já pertencem a outra pessoa.
- Bairros sugeridos conforme o uso.
- Instalador para Windows.

### Corrigido
- Depois das 21h, o atendimento era registrado com a data do dia seguinte.
- Trocar de pessoa podia alterar o cadastro da anterior.
- Duas janelas abertas podiam apagar dados uma da outra.
