import { defaultCreateTransport, readSmtpConfiguration, NewsletterEmailProviderError } from './newsletterEmail.js'

const SITE = 'https://www.otm.com.br'
const INTRO = 'Sua inscrição está confirmada. Enquanto a próxima edição não chega, aproveite nossas últimas publicações.'
const QUERY = '*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current) && publishedAt <= now()] | order(publishedAt desc)[0...3]{title,"slug":slug.current,publishedAt,eyebrow,"image":mainImage.asset->url}'
const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;')

export async function fetchLatestWelcomePosts({ fetchImpl = globalThis.fetch } = {}) {
  try {
    const response = await fetchImpl(`https://igy822g7.api.sanity.io/v2024-03-21/data/query/production?query=${encodeURIComponent(QUERY)}`, { signal: AbortSignal.timeout(4000) })
    if (!response.ok) throw new Error('CMS unavailable')
    const { result } = await response.json()
    return Array.isArray(result) ? result.filter(post => typeof post?.title === 'string' && typeof post?.slug === 'string').slice(0, 3) : []
  } catch {
    console.warn('Welcome email content unavailable; using Inspire link.')
    return []
  }
}

function articleUrl(post) {
  const date = /^(\d{4})-(\d{2})-(\d{2})T/.exec(post.publishedAt || '')
  return `${SITE}${date ? `/${date[1]}/${date[2]}/${date[3]}` : '/inspire'}/${encodeURIComponent(post.slug)}`
}

function imageUrl(source) {
  try {
    const url = new URL(source)
    if (url.protocol !== 'https:' || url.hostname !== 'cdn.sanity.io' || !url.pathname.startsWith('/images/igy822g7/production/')) return ''
    url.search = 'w=600&h=420&fit=crop&auto=format'
    return url.href
  } catch { return '' }
}

// Padrão visual Otimiza: ardósia, branco e névoa, com o vermelho só como sinal
// (o ponto antes dos rótulos). Sem degradê, sombra ou cores fora da paleta.
const COLOR = { slate: '#5A6471', deep: '#23272C', ink: '#3F4752', mist: '#C9D2E1', soft: '#F2F4F8', line: '#DFE5EE', red: '#F7114C' }
const FONT = "'Segoe UI',Arial,Helvetica,sans-serif"
const eyebrow = label => `<p style="margin:0;font-family:${FONT};font-size:11px;line-height:16px;letter-spacing:.14em;text-transform:uppercase;color:${COLOR.slate}"><span style="color:${COLOR.red}">&#9679;</span>&nbsp;&nbsp;${escape(label)}</p>`

export function buildWelcomeEmail({ name = '', posts = [] } = {}) {
  const greeting = name.trim() ? `Olá, ${name.trim()}!` : 'Olá!'
  const selected = posts.filter(post => typeof post?.title === 'string' && typeof post?.slug === 'string').slice(0, 3)
  const cards = selected.map(post => {
    const href = escape(articleUrl(post))
    const image = imageUrl(post.image)
    const title = post.title.replace(/^Dica de leitura:\s*|^Dica para assistir:\s*/i, '')
    // Bloco de artigos mantém a identidade do Inspire (cartões arredondados, rótulo amarelo).
    return `<td class="stack" width="${Math.floor(100 / selected.length)}%" valign="top" style="padding:0 4px"><table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:14px"><tr><td>${image ? `<a href="${href}" style="display:block"><img src="${escape(image)}" width="192" alt="${escape(post.title)}" style="display:block;width:100%;height:auto;border:0;border-radius:14px 14px 0 0"></a>` : ''}</td></tr><tr><td style="padding:16px 14px 10px;font-family:Arial,Helvetica,sans-serif;color:#434b54"><span style="display:inline-block;padding:3px 6px;background:#ffe978;font-size:11px;line-height:17px">${escape(post.eyebrow || 'Inspire')}</span><h2 class="story-title" style="margin:14px 0 4px;font-size:18px;line-height:24px;font-weight:600;min-height:96px"><a href="${href}" style="color:#434b54;text-decoration:none">${escape(title)}</a></h2><a href="${href}" style="display:inline-block;padding:13px 0;font-size:13px;line-height:18px;font-weight:bold;color:#434b54">Ler conteúdo &rarr;</a></td></tr></table></td>`
  }).join('')
  const gallery = cards ? `<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="table-layout:fixed"><tr>${cards}</tr></table>` : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="background:#ffffff;border-radius:14px;padding:18px"><a href="${SITE}/inspire" style="display:inline-block;padding:12px;font-size:16px;font-weight:bold;color:#434b54">Explorar o Inspire &rarr;</a></td></tr></table>`
  const html = `<!doctype html><html lang="pt-BR" xmlns:o="urn:schemas-microsoft-com:office:office"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no"><!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]--><title>Bem-vindo ao Inspire!</title><style>html{-webkit-font-smoothing:antialiased}h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}a:focus-visible{outline:2px solid ${COLOR.slate};outline-offset:3px}@media(max-width:600px){.outer{padding:0 0 24px!important}.pad{padding:28px 24px!important}.head{padding:24px!important}.gallery{padding:0 12px 24px!important}.stack{display:block!important;width:100%!important;box-sizing:border-box;padding:0 0 12px!important}.story-title{min-height:0!important}h1{font-size:28px!important;line-height:34px!important}}</style></head><body style="margin:0;padding:0;background:${COLOR.soft};font-family:${FONT};color:${COLOR.deep}"><div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">Sua inscrição no Inspire está confirmada. Confira nossas últimas publicações.</div><table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background:${COLOR.soft}"><tr><td class="outer" align="center" style="padding:32px 18px 40px"><!--[if mso]><table role="presentation" width="600"><tr><td><![endif]--><table role="presentation" width="600" border="0" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px"><tr><td class="head" bgcolor="${COLOR.slate}" style="background:${COLOR.slate};padding:28px 32px"><a href="${SITE}" style="display:inline-block"><img src="${SITE}/otimiza-email-logo-branco.png" width="176" alt="Otimiza" style="display:block;width:176px;max-width:100%;height:auto;border:0"></a></td></tr><tr><td class="pad" bgcolor="#ffffff" style="background:#ffffff;padding:36px 32px 34px;font-family:${FONT};color:${COLOR.deep}"><a href="${SITE}/inspire" style="display:inline-block;margin:0 0 30px"><img src="${SITE}/inspire-email-logo.png" width="132" alt="Inspire" style="display:block;width:132px;height:auto;border:0"></a>${eyebrow('Inscrição confirmada')}<h1 style="margin:14px 0 22px;font-family:${FONT};font-size:32px;line-height:38px;font-weight:600;letter-spacing:-.02em;color:${COLOR.deep}">Bem-vindo ao Inspire!</h1><p style="margin:0 0 10px;font-family:${FONT};font-size:17px;line-height:27px;font-weight:600;color:${COLOR.deep}">${escape(greeting)}</p><p style="margin:0;font-family:${FONT};font-size:16px;line-height:26px;color:${COLOR.ink}">${INTRO}</p></td></tr><tr><td bgcolor="#e1e6ef" style="background:#e1e6ef;padding:30px 28px 0;font-family:Arial,Helvetica,sans-serif;color:#434b54"><h2 style="margin:0 0 16px 4px;font-size:20px;line-height:27px;font-weight:600">Para começar a leitura</h2></td></tr><tr><td class="gallery" bgcolor="#e1e6ef" style="background:#e1e6ef;padding:0 28px 30px">${gallery}</td></tr><tr><td align="left" bgcolor="#ffffff" style="background:#ffffff;padding:30px 32px 36px"><table role="presentation" border="0" cellspacing="0" cellpadding="0"><tr><td align="center" bgcolor="${COLOR.slate}" style="background:${COLOR.slate};border-radius:4px"><a href="${SITE}/inspire" style="display:inline-block;padding:15px 28px;border:1px solid ${COLOR.slate};border-radius:4px;font-family:${FONT};font-size:16px;line-height:22px;font-weight:600;text-decoration:none;color:#ffffff">Acesse o Inspire &rarr;</a></td></tr></table></td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>`
  const text = ['Bem-vindo ao Inspire!', '', greeting, INTRO, '', ...selected.map(post => `${post.title}\n${articleUrl(post)}`), `Acesse o Inspire: ${SITE}/inspire`].join('\n')
  return { html, text }
}

export async function sendWelcomeEmail(subscriber, { env = globalThis.process?.env || {}, createTransport = defaultCreateTransport, getPosts = fetchLatestWelcomePosts } = {}) {
  const { host, port, user, pass, sender } = readSmtpConfiguration(env)
  const posts = await getPosts()
  const message = buildWelcomeEmail({ name: subscriber.name, posts })
  try {
    const transport = await createTransport({ host, port, secure: port === 465 || port === 8465 || port === 443, auth: { user, pass }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 })
    await transport.sendMail({ from: sender, to: subscriber.email, replyTo: 'otm@otm.com.br', subject: 'Bem-vindo ao Inspire!', ...message })
  } catch { throw new NewsletterEmailProviderError() }
}
