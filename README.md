# Simulador AcerteCar

Site no ar (GitHub Pages, branch `main`, pasta raiz):
**https://acertecar.github.io/SIMULA-O-DE-PROPOSTA/**

Cópia do simulador da AcerteCar (chatconti, slug `gabriel-7009`), com o WhatsApp e o agendamento indo para o consultor do link. Não tem servidor: tudo acontece na página, e o envio é um link `wa.me` com a mensagem pronta.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | A página inteira (estilo, dados e código) |
| `logo.jpg` | Logo do cabeçalho |
| `c1.jpg` `c2.jpg` `c3.jpg` | Fotos de clientes (topo e tela de cálculo) |
| `fachada.jpg` | Fachada da loja de BH |
| `thumb.jpg` | Banner da prévia do link no WhatsApp (1200×630) |
| `f/<n>_<j>.jpg` | Fotos dos carros: `n` = posição do carro em `CARROS`, `j` = foto (0 = capa) |
| `.nojekyll` | Faz o GitHub Pages servir os arquivos como estão |

## Como atualizar (tudo em `index.html`)

### Colaboradores (links de afiliado)
Procure `const COLABS`. Cada linha é um colaborador:
```js
anik: {nome:'Anik', whats:'5511920610125'}
```
- O código (`anik`) vira o final do link: `https://acertecar.github.io/SIMULA-O-DE-PROPOSTA/#anik`
- Use só letras minúsculas, números e hífen no código.
- `whats` = 55 + DDD + número, sem espaços.
- Link sem `#` ou com código que não existe cai no `gabriel`.

Cadastrados: `gabriel` (Gabriel, (11) 96644-5847), `anik` (Anik, (11) 92061-0125), `fabio` (Fábio, (11) 91501-9172), `dennis` (Dennis, (11) 91338-6208), `rayane` (Rayane, (11) 99434-7826).

### Estoque de carros
Procure `const CARROS`. Campos de cada carro:
- `n` nome, `v` versão, `a` ano, `km`, `p` preço, `l` loja (`'bh'` ou `'carapicuiba'`), `cor`, `cb` câmbio, `pt` portas
- `e` = entrada do catálogo (aparece no card e riscada na proposta)
- `ACRESCIMO_ENTRADA` (logo acima) é somado em `e` e `ep` de todos os carros (hoje R$ 1.300). Os valores da tabela continuam os originais.
- `ep` = entrada da proposta (valor final, em destaque)
- `pa` = parcela do catálogo (não aparece na tela)
- `f` = quantas fotos o carro tem em `f/`
- `dc` descrição curta, `d` descrição

O `id` de cada carro é a posição dele na lista (0, 1, 2…) e diz qual foto ele usa em `f/<id>_<j>.jpg`. **Remover ou trocar a ordem de um carro muda o id dos que vêm depois.** Para retirar um carro sem renomear fotos, troque a lista para filtrar (ex.: adicione um campo `off:true` e filtre) ou renomeie as fotos junto.

Regra observada no simulador original (10/12/2026, 8 simulações de teste): a parcela da proposta = parcela do catálogo − R$ 73. A entrada da proposta é própria de cada carro (R$ 796 a R$ 849 abaixo do catálogo) e não depende da faixa de entrada nem da situação do nome. Para carro novo, o valor exato só se descobre simulando no link original.

### Lojas, horários e feriados
`const LOJAS` (endereço, link do Maps, horário por dia) e `const FERIADOS` (datas bloqueadas, formato `AAAA-MM-DD`). `JANELA_DIAS = 2`: o cliente só agenda de hoje até daqui 2 dias; dias em `FERIADOS` não contam, então no recesso a agenda pula para os primeiros dias liberados. `LIBERADO_ATE` ('AAAA-MM-DD') abre a agenda até essa data, além da janela; deixe `''` para voltar só à janela. Carapicuíba: seg a sex 09:00–17:30, sábado 09:00–13:30 (horários de 30 em 30 min; o fim no código é exclusivo).

### Mensagens do WhatsApp
Funções `resumo()`, `msgWhats()` (botão "Falar no WhatsApp") e `msgAgenda()` (botão "Confirmar visita").

## Publicar
Commit e push na `main`. O GitHub Pages atualiza sozinho em 1–2 minutos.

## Envio automático da confirmação (CRM + uazapi)

Ligado. O botão "Confirmar visita" manda os dados para a função `simulador-confirmacao` do CRM
(repositório `acertecar/customer-cycle`, pasta `supabase/functions/simulador-confirmacao`).
Ela usa a **linha oficial conectada no CRM** do colaborador do link e envia a confirmação, com a simulação,
**do número do colaborador para o WhatsApp do cliente**. Se o envio falhar, a página volta ao jeito antigo
(o cliente confirma mandando a mensagem).

- Endereço: `AUTO_ENVIO_URL` no `index.html`. Vazio = desligado.
- Só vale para colaboradores com `auto:true` no `COLABS` (hoje todos os cadastrados).
- Novo colaborador com envio automático: ele precisa ter a linha **oficial** conectada no CRM, e o código + telefone
  dele também entram em `COLABS` no arquivo `mensagem.ts` da função (depois, publicar a função).
- O texto da mensagem fica em `montarMensagem()` no `mensagem.ts` da função.
- Os envios ficam registrados em `envios_automaticos_log` (tipo `simulador_confirmacao`). Limite: 4 por cliente a cada 30 min (números da equipe não entram) e 40 por linha por hora.
- A pasta `servidor/` (Cloudflare Worker) é a alternativa antiga e não está em uso.
