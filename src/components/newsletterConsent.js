// Aceite obrigatório nos formulários do Inspire (barra lateral, página da newsletter e popup).
// O checkbox não usa `required` do navegador: sem aceite, o formulário não envia nada
// e mostra esta mensagem do próprio site, que é mais visível que o balão do navegador.
export const NEWSLETTER_CONSENT_REQUIRED_MESSAGE =
  'Para assinar, marque a caixa de aceite para receber a newsletter Inspire.'

export function hasNewsletterConsent(form) {
  const consent = form.elements.namedItem('consent')
  if (consent?.checked) return true
  consent?.focus()
  return false
}
