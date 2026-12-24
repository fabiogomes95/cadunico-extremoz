# Design do Controle de Atendimentos

Ferramenta de balcão público: clara, sóbria e previsível, para quem registra dezenas de atendimentos por dia. Substitui uma planilha do Word, então tudo tem rótulo e ordem fixa.

Os valores ficam no topo de `src/renderer/style.css`.

## Cores

| Papel | Token | HEX | Uso |
| --- | --- | --- | --- |
| Fundo (60%) | `--fundo` | `#f4f6f9` | Janela |
| Superfície (30%) | `--painel` | `#ffffff` | Painéis e campos |
| | `--borda` | `#dde3ea` | Bordas e linhas de tabela |
| Acento (10%) | `--azul` | `#1b4f8a` | Topo, botão principal e foco |
| | `--azul-escuro` | `#123a66` | Abas, títulos de painel e botão sob o mouse |
| Texto | `--texto` | `#1f2937` | Conteúdo |
| | `--texto-suave` | `#6b7280` | Rótulos e dicas |
| Estado | `--sucesso` | `#1a7f3c` | Confirmação de registro |
| | `--erro` | `#b3261e` | Erro e excluir |

## Tipografia e medidas

- Segoe UI, a fonte do Windows. 14 px nos campos, 13 px nas tabelas e 12 px nos rótulos.
- Conteúdo até 1000 px. Painel com raio de 10 px e campo com 6 px.

## Padrões

- Três abas: Novo Atendimento, Consultar Pessoa e Relatórios.
- O registro segue a ordem do atendimento: localizar, conferir os dados, registrar.
- Um botão principal por aba (`.btn-primario`).
- Resultado e erro aparecem na linha `.dica`, abaixo dos botões, que tem altura reservada.

## A corrigir

- `alert()` e `confirm()` nativos ao salvar e excluir no histórico.
- Falta `tabular-nums` em datas, NIS, CPF e totais.
