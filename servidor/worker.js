// Servidor do envio automático (Cloudflare Worker, plano grátis).
// Recebe o agendamento do simulador e manda a confirmação do número do consultor
// (via uazapi) para o WhatsApp do cliente.
//
// Variáveis no Cloudflare (Settings → Variables and Secrets):
//   UAZAPI_URL    endereço do seu servidor uazapi, ex.: https://seusubdominio.uazapi.com   (texto)
//   UAZAPI_TOKEN  token da instância do WhatsApp do Gabriel                              (secret)
// Para ligar outro colaborador com o número dele: crie UAZAPI_TOKEN_<CODIGO> (ex.: UAZAPI_TOKEN_ANIK)
// e marque auto:true no COLABS do index.html.

const ORIGENS = ['https://acertecar.github.io'];

const COLABS = {
  gabriel: { nome: 'Gabriel', token: 'UAZAPI_TOKEN' },
  anik: { nome: 'Anik', token: 'UAZAPI_TOKEN_ANIK' },
};

const LOJAS = {
  bh: { nome: 'Belo Horizonte', endereco: 'Av. João Samaha, 700, São João Batista, Belo Horizonte/MG' },
  carapicuiba: { nome: 'Carapicuíba (SP)', endereco: 'Av. Gov. Mário Covas, 69, Jardim Pignatary, Carapicuíba/SP' },
};

const FAIXAS = ['Até R$ 1.000', 'Até R$ 2.000', 'Até R$ 3.000', 'Até R$ 5.000', 'Até R$ 10.000', 'Até R$ 15.000', 'Até R$ 20.000', 'Mais de R$ 20.000'];
const DETALHES = { score_baixo: 'Score baixo', restricao: 'Restrição' };

const txt = (v, n) => String(v ?? '').replace(/[\u0000-\u001f*_~`]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const reais = (v) => `R$ ${Math.max(0, Math.round(Number(v) || 0)).toLocaleString('pt-BR')}`;

function resposta(corpo, status, cors) {
  return new Response(JSON.stringify(corpo), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

function montarMensagem(b, colab) {
  const loja = LOJAS[b.unidade];
  const [y, m, d] = String(b.data).split('-').map(Number);
  const dataTxt = new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const tel = txt(b.telefone, 20);
  const extras = (Array.isArray(b.detalhes) ? b.detalhes : []).map((x) => DETALHES[x]).filter(Boolean);
  const sit = b.situacao === 'limpo' ? '✅ Nome limpo' : b.situacao === 'negativado' ? `⚠️ Negativado${extras.length ? ' · ' + extras.join(', ') : ''}` : '';
  const nums = ['1️⃣', '2️⃣', '3️⃣'];
  const carros = (Array.isArray(b.carros) ? b.carros : []).slice(0, 3).map((c, i) =>
    `${nums[i]} *${txt(c.nome, 70)}*\n      📍 ${c.loja === 'bh' ? 'Belo Horizonte' : 'Carapicuíba'} · 💵 Entrada: *${reais(c.entrada)}*`).join('\n');

  let msg = `Olá, ${txt(b.nome, 60)}! 👋\nAqui é o ${colab.nome}, da *AcerteCar*. Sua visita está confirmada! ✅\n\n`;
  msg += `🏢 *Unidade:* ${loja.nome}\n📌 *Endereço:* ${loja.endereco}\n📅 *Data:* ${dataTxt}\n⏰ *Horário:* ${b.hora}\n\n`;
  msg += `👤 *Nome:* ${txt(b.nome, 60)}\n📱 *WhatsApp:* ${tel}\n📧 *E-mail:* ${txt(b.email, 80)}`;
  if (FAIXAS.includes(b.faixa)) msg += `\n💰 *Entrada disponível:* ${b.faixa}`;
  if (sit) msg += `\n📋 *Situação:* ${sit}`;
  if (carros) msg += `\n\n🚗 *Carros escolhidos:*\n${carros}`;
  msg += `\n\n📄 Chegue com 10 minutos de antecedência e traga documento com foto.\nQualquer dúvida, é só responder aqui. Até breve! 🤝`;
  return msg;
}

export default {
  async fetch(req, env) {
    const origem = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGENS.includes(origem) ? origem : ORIGENS[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return resposta({ ok: true, servico: 'acertecar-envio' }, 200, cors);
    if (!ORIGENS.includes(origem)) return resposta({ ok: false, erro: 'origem' }, 403, cors);

    let b;
    try { b = await req.json(); } catch { return resposta({ ok: false, erro: 'json' }, 400, cors); }

    const colab = COLABS[b.colab];
    const token = colab && env[colab.token];
    if (!colab || !token || !env.UAZAPI_URL) return resposta({ ok: false, erro: 'colaborador_sem_envio' }, 400, cors);

    let numero = String(b.telefone || '').replace(/\D/g, '');
    if (numero.length === 10 || numero.length === 11) numero = '55' + numero;
    if (!/^55\d{10,11}$/.test(numero)) return resposta({ ok: false, erro: 'telefone' }, 400, cors);
    if (txt(b.nome, 60).length < 2) return resposta({ ok: false, erro: 'nome' }, 400, cors);
    if (!LOJAS[b.unidade]) return resposta({ ok: false, erro: 'unidade' }, 400, cors);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.data)) || !/^\d{2}:\d{2}$/.test(String(b.hora))) return resposta({ ok: false, erro: 'data' }, 400, cors);

    const r = await fetch(`${String(env.UAZAPI_URL).replace(/\/+$/, '')}/send/text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', token },
      body: JSON.stringify({ number: numero, text: montarMensagem(b, colab) }),
    });
    if (!r.ok) return resposta({ ok: false, erro: 'uazapi', status: r.status }, 502, cors);
    return resposta({ ok: true }, 200, cors);
  },
};
