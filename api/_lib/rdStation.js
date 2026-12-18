export const NEWSLETTER_SOURCES = new Set([
  'otimiza-inspire-newsletter-page',
  'otimiza-inspire-sidebar',
  'otimiza-contact-page-newsletter',
  'otimiza-inspire-article-contact-newsletter',
  'otimiza-inspire-newsroom-contact-newsletter',
  'inspire-popup',
  'otimiza-guia-de-conduta-newsletter',
])

export const GUIDE_LEAD_SOURCE = 'otimiza-guia-de-conduta'

// Tag fixa aplicada a toda inscrição no Inspire. A segmentação do Inspire no RD
// filtra por ela, então novos formulários entram no envio sem ajuste no RD.
// As tags de uma conversão são somadas às que o contato já tem; nada é removido.
export const INSPIRE_SUBSCRIBER_TAG = 'assinante-inspire'

export class RDStationConfigurationError extends Error {
  constructor(message = 'RD Station is not configured.') {
    super(message)
    this.name = 'RDStationConfigurationError'
  }
}

export class RDStationProviderError extends Error {
  constructor(status) {
    super(`RD Station rejected the conversion with status ${status}.`)
    this.name = 'RDStationProviderError'
    this.status = status
  }
}

export async function sendNewsletterConversion(
  { email, name, source },
  { env = globalThis.process?.env || {}, fetchImpl = globalThis.fetch } = {},
) {
  if (!NEWSLETTER_SOURCES.has(source)) throw new Error('Invalid newsletter source.')

  const apiKey = env.RD_STATION_API_KEY?.trim()
  if (!apiKey) throw new RDStationConfigurationError()

  const payload = {
    conversion_identifier: source,
    email,
    tags: source === 'inspire-popup' ? [INSPIRE_SUBSCRIBER_TAG, 'inspire-popup'] : [INSPIRE_SUBSCRIBER_TAG],
    ...(name?.trim() ? { name: name.trim() } : {}),
    legal_bases: [{ category: 'communications', type: 'consent', status: 'granted' }],
  }
  const response = await fetchImpl(
    `https://api.rd.services/platform/conversions?api_key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: 'CONVERSION', event_family: 'CDP', payload }),
    },
  )

  if (!response.ok) throw new RDStationProviderError(response.status)
}

export async function sendGuideLeadConversion(
  { email, name, companyName, newsletterConsent = false },
  { env = globalThis.process?.env || {}, fetchImpl = globalThis.fetch } = {},
) {
  const apiKey = env.RD_STATION_API_KEY?.trim()
  if (!apiKey) throw new RDStationConfigurationError()

  const payload = {
    conversion_identifier: GUIDE_LEAD_SOURCE,
    email,
    tags: ['guia-de-conduta'],
    ...(name?.trim() ? { name: name.trim() } : {}),
    ...(companyName?.trim() ? { company_name: companyName.trim() } : {}),
    ...(newsletterConsent === true
      ? { legal_bases: [{ category: 'communications', type: 'consent', status: 'granted' }] }
      : {}),
  }
  const response = await fetchImpl(
    `https://api.rd.services/platform/conversions?api_key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: 'CONVERSION', event_family: 'CDP', payload }),
      signal: AbortSignal.timeout(15000),
    },
  )

  if (!response.ok) throw new RDStationProviderError(response.status)
}
