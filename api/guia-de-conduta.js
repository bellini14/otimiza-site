import { sendWelcomeEmail } from './_lib/welcomeEmail.js'
import {
  RDStationConfigurationError,
  RDStationProviderError,
  sendGuideLeadConversion,
  sendNewsletterConversion,
} from './_lib/rdStation.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NEWSLETTER_SOURCE = 'otimiza-guia-de-conduta-newsletter'
const LIMITS = { name: 80, email: 254, companyName: 120 }

function normalize(body) {
  const source = typeof body === 'string' ? JSON.parse(body) : body
  const text = (value) => (typeof value === 'string' ? value.trim() : '')
  return {
    name: text(source?.name),
    email: text(source?.email).toLowerCase(),
    companyName: text(source?.companyName),
    newsletterConsent: source?.newsletterConsent === true,
    website: text(source?.website),
  }
}

function isValid(lead) {
  return (
    lead.name.length > 0 && lead.name.length <= LIMITS.name
    && lead.email.length <= LIMITS.email && EMAIL_PATTERN.test(lead.email)
    && lead.companyName.length > 0 && lead.companyName.length <= LIMITS.companyName
  )
}

export function createGuideLeadHandler({
  sendLead = sendGuideLeadConversion,
  sendNewsletter = sendNewsletterConversion,
  sendWelcome = sendWelcomeEmail,
} = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      return res.status(405).json({ error: 'Método não permitido.' })
    }

    let lead
    try {
      lead = normalize(req.body)
    } catch {
      return res.status(400).json({ error: 'Dados inválidos.' })
    }

    // Honeypot: bots preenchem o campo oculto; respondemos sucesso sem registrar.
    if (lead.website) return res.status(200).json({ message: 'Recebido.' })

    if (!isValid(lead)) {
      return res.status(400).json({ error: 'Revise os campos e tente novamente.' })
    }

    try {
      await sendLead({
        name: lead.name,
        email: lead.email,
        companyName: lead.companyName,
        newsletterConsent: lead.newsletterConsent,
      })
    } catch (error) {
      if (error instanceof RDStationConfigurationError) {
        return res.status(503).json({ error: 'Serviço ainda não configurado. Tente novamente mais tarde.' })
      }
      if (error instanceof RDStationProviderError) {
        return res.status(502).json({ error: 'Não foi possível concluir agora. Tente novamente mais tarde.' })
      }
      console.error('Guide lead request failed.', { category: error?.name || 'unexpected' })
      return res.status(500).json({ error: 'Não foi possível concluir agora. Tente novamente mais tarde.' })
    }

    if (lead.newsletterConsent) {
      try {
        await sendNewsletter({ name: lead.name, email: lead.email, source: NEWSLETTER_SOURCE })
        await sendWelcome({ name: lead.name, email: lead.email })
      } catch (error) {
        console.error('Optional newsletter registration or welcome delivery failed.', {
          source: NEWSLETTER_SOURCE,
          status: error?.status,
          category: error?.name || 'unexpected',
        })
      }
    }

    return res.status(200).json({ message: 'Tudo certo. Seu Guia de Conduta está liberado.' })
  }
}

export default createGuideLeadHandler()
