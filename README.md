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

Cadastrados: `gabriel` (Gabriel, (11) 96644-5847), `anik` (Anik, (11) 92061-0125).

### Estoque de carros
Procure `const CARROS`. Campos de cada carro:
- `n` nome, `v` versão, `a` ano, `km`, `p` preço, `l` loja (`'bh'` ou `'carapicuiba'`), `cor`, `cb` câmbio, `pt` portas
- `e` = entrada do catálogo (aparece no card e riscada na proposta)
- `ep` = entrada da proposta (valor final, em destaque)
- `pa` = parcela do catálogo (não aparece na tela)
- `f` = quantas fotos o carro tem em `f/`
- `dc` descrição curta, `d` descrição

O `id` de cada carro é a posição dele na lista (0, 1, 2…) e diz qual foto ele usa em `f/<id>_<j>.jpg`. **Remover ou trocar a ordem de um carro muda o id dos que vêm depois.** Para retirar um carro sem renomear fotos, troque a lista para filtrar (ex.: adicione um campo `off:true` e filtre) ou renomeie as fotos junto.

Regra observada no simulador original (10/12/2026, 8 simulações de teste): a parcela da proposta = parcela do catálogo − R$ 73. A entrada da proposta é própria de cada carro (R$ 796 a R$ 849 abaixo do catálogo) e não depende da faixa de entrada nem da situação do nome. Para carro novo, o valor exato só se descobre simulando no link original.

### Lojas, horários e feriados
`const LOJAS` (endereço, link do Maps, horário por dia) e `const FERIADOS` (datas bloqueadas, formato `AAAA-MM-DD`). `JANELA_DIAS = 2`: o cliente só agenda de hoje até daqui 2 dias, igual ao original.

### Mensagens do WhatsApp
Funções `resumo()`, `msgWhats()` (botão "Falar no WhatsApp") e `msgAgenda()` (botão "Confirmar visita").

## Publicar
Commit e push na `main`. O GitHub Pages atualiza sozinho em 1–2 minutos.

## Envio automático da confirmação (uazapi + Cloudflare Worker)

Quando ligado, o botão "Confirmar visita" manda os dados para o servidor `servidor/worker.js`.
O servidor envia a confirmação, **do número do consultor para o WhatsApp do cliente**, pela uazapi.
Se o envio falhar, a página volta ao jeito antigo (o cliente confirma mandando a mensagem).

Para ligar:
1. **uazapi:** crie a instância e conecte o WhatsApp Business do Gabriel pelo QR code. Anote o endereço do servidor (ex.: `https://xxxx.uazapi.com`) e o token da instância.
2. **Cloudflare (grátis):** Workers & Pages → Create → Worker → nome `acertecar-envio` → Edit code → cole `servidor/worker.js` → Deploy.
3. No Worker → Settings → Variables and Secrets:
   - `UAZAPI_URL` (Text) = endereço do servidor uazapi
   - `UAZAPI_TOKEN` (Secret) = token da instância do Gabriel
4. Copie o endereço do Worker (ex.: `https://acertecar-envio.xxxx.workers.dev`) e coloque em `AUTO_ENVIO_URL` no `index.html`.

O envio só vale para colaboradores com `auto:true` no `COLABS` (hoje só o Gabriel). Para outro colaborador mandar do número dele:
crie a instância dele na uazapi, o segredo `UAZAPI_TOKEN_<CODIGO>` no Worker (ex.: `UAZAPI_TOKEN_ANIK`) e marque `auto:true` nele.
O texto da mensagem enviada ao cliente fica em `montarMensagem()` no `servidor/worker.js`.
Nunca coloque o token da uazapi no `index.html`: ele fica público.
