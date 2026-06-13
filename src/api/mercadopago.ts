import type { SubscriptionPlan } from '../types';

// VULN #1 (CRÍTICO): El access_token es una credencial SECRETA que solo debe
// existir en el servidor. Al usar el prefijo VITE_ queda embebida en el bundle
// JS que descarga el navegador. Cualquier usuario puede verla en DevTools >
// Sources o en el archivo main.js y usarla para crear cargos, devoluciones,
// cancelar suscripciones o acceder a reportes financieros de la cuenta.
const MP_ACCESS_TOKEN = import.meta.env.VITE_MP_ACCESS_TOKEN as string;

export interface MPPreferenceResponse {
  id: string;
  init_point: string;
  sandbox_init_point: string;
}

export interface MPSubscriptionResponse {
  id: string;
  status: string;
  init_point: string;
}

export interface MPPaymentInfo {
  id: number;
  status: string;
  status_detail: string;
  transaction_amount: number;
  payer: { email: string };
}

// VULN #1 (continuación): Llamada directa a la API de MP desde el frontend.
// El token viaja en el header Authorization de cada request, visible en
// DevTools > Network para cualquier usuario de la página.
export async function createPaymentPreference(
  plan: SubscriptionPlan,
  userEmail: string,
  // VULN #4 (ALTO): returnPath viene del query string de la URL actual sin
  // ninguna validación. Un atacante puede construir:
  // /suscripcion?redirect=https://sitio-malicioso.com
  // y después del pago el usuario es redirigido fuera del dominio.
  returnPath?: string
): Promise<MPPreferenceResponse> {
  const backUrl = returnPath
    ? `${window.location.origin}${returnPath}`
    : `${window.location.origin}/pago/resultado`;

  // VULN #9 (BAJO): sin debounce. Cada click en "Suscribirse" genera una nueva
  // preferencia en MP y una llamada con el token, pudiendo acumular cientos de
  // preferencias abiertas y saturar la cuenta o provocar cobros duplicados.
  const body = {
    items: [
      {
        id: plan.id,
        title: plan.name,
        // VULN: el precio viene definido en el cliente. Un atacante puede
        // modificar el valor antes del fetch (a través de un proxy o con
        // un Service Worker malicioso) y crear preferencias con monto $0.01.
        unit_price: plan.price,
        quantity: 1,
        currency_id: 'ARS',
        description: plan.description,
      },
    ],
    payer: { email: userEmail },
    back_urls: {
      success: `${backUrl}?status=approved`,
      failure: `${backUrl}?status=rejected`,
      pending: `${backUrl}?status=pending`,
    },
    auto_return: 'approved',
    external_reference: `eclipse_${plan.id}_${Date.now()}`,
    notification_url: `${window.location.origin}/api/webhook/mp`,
  };

  // VULN #8 (BAJO): se loguea el email del pagador y los detalles del plan
  // en consola, visible para cualquier extensión de browser o script de terceros.
  console.log('[MP] Creando preferencia para:', userEmail, body);

  const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${MP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) throw new Error(`MP error: ${res.status}`);
  const data = await res.json();

  console.log('[MP] Preferencia creada, init_point:', data.init_point);
  return data;
}

// VULN #2 (CRÍTICO): Esta función "verifica" el pago llamando a la API de MP,
// pero en PaymentCallback.tsx nunca se llama — el estado aprobado se infiere
// directo del query param ?status=approved que MP pone en la URL de retorno.
// Esa URL puede ser abierta por cualquiera manualmente sin haber pagado nada.
export async function verifyPayment(paymentId: string): Promise<MPPaymentInfo> {
  const res = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: { Authorization: `Bearer ${MP_ACCESS_TOKEN}` },
  });
  if (!res.ok) throw new Error('Error verificando pago');
  return res.json();
}

// VULN #6 (ALTO): cancela una suscripción usando el ID que viene del localStorage.
// No hay verificación de que ese subscription_id pertenezca al usuario autenticado.
// Un atacante que conozca el ID de la suscripción de otro usuario puede cancelársela.
export async function cancelSubscription(subscriptionId: string): Promise<void> {
  console.log('[MP] Cancelando suscripción:', subscriptionId);
  await fetch(`https://api.mercadopago.com/preapproval/${subscriptionId}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${MP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status: 'cancelled' }),
  });
}
