# Design do Controle de Atendimentos

Ferramenta de balcão público: clara, sóbria e previsível, para quem registra dezenas de atendimentos por dia. Usa as cores nacionais, no estilo dos sistemas de governo. Substitui uma planilha do Word, então tudo tem rótulo e ordem fixa.

Os valores ficam no topo de `src/renderer/style.css`.

## Cores

| Papel | Token | HEX | Uso |
| --- | --- | --- | --- |
| Fundo (60%) | `--fundo` | `#f3f4f1` | Janela |
| Superfície (30%) | `--papel` | `#ffffff` | Topo, painéis e campos |
| | `--linha`, `--linha-suave` | `#cfd4da`, `#e4e7ea` | Bordas e linhas de tabela |
| Acento (10%) | `--azul` | `#002776` | Título, aba ativa, topo do painel e botão principal |
| | `--azul-escuro` | `#00173f` | Barra institucional e botão sob o mouse |
| | `--azul-claro` | `#e6ecf6` | Cabeçalho de tabela |
| Institucional | `--verde`, `--ouro` | `#00703c`, `#ffcd07` | Identidade no topo; o ouro também marca o foco |
| Texto | `--texto`, `--texto-suave` | `#15191e`, `#545d68` | Conteúdo; rótulos e dicas |
| Estado | `--verde` | `#00703c` | Pessoa encontrada e registro feito |
| | `--vermelho` | `#b0251b` | Erro e excluir |

## Tipografia e medidas

- Raleway, embutida no app para funcionar sem internet, com Segoe UI como reserva. Corpo de 15 px.
- `tabular-nums` já vale para o app inteiro.
- Conteúdo até 1040 px. Botão de 40 px, com raio de 3 px. Painel reto, com a borda de cima em azul.

## Padrões

- Três abas: Novo Atendimento, Consultar Pessoa e Relatórios.
- O registro segue a ordem do atendimento, com passos numerados: localizar, conferir os dados, registrar.
- Um botão principal por bloco (`.btn-primario`).
- Confirmação e erro usam o `#modal` do app, nunca `alert()` ou `confirm()`.
- Excluir só aparece ao editar, em vermelho.

## A corrigir

- Plural fixo em `atendimento(s)` e `pessoa(s)`: trocar por texto que muda com o número.
