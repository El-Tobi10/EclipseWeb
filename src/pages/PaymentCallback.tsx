import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import type { SubscriptionState } from '../types';
import './Subscription.css';

const STORAGE_KEY = 'eclipse_subscription';
const PLAN_NAMES: Record<string, string> = {
  eclipse_basic: 'Basic',
  eclipse_premium: 'Premium',
  eclipse_anual: 'Anual',
};

export default function PaymentCallback() {
  const [searchParams] = useSearchParams();
  const [result, setResult] = useState<'loading' | 'success' | 'failure' | 'pending'>('loading');

  useEffect(() => {
    // VULN #2 (CRÍTICO): el estado del pago se determina exclusivamente
    // leyendo el query param ?status= que Mercado Pago agrega a la URL de
    // retorno. Esta URL puede ser accedida directamente por cualquier persona:
    //
    //   /pago/resultado?status=approved&payment_id=12345&external_reference=eclipse_premium_000
    //
    // No se llama a verifyPayment() para confirmar con la API de MP que el
    // pago realmente fue aprobado. El resultado: cualquier usuario puede
    // activarse la suscripción sin pagar simplemente visitando esa URL.
    const status = searchParams.get('status');
    const paymentId = searchParams.get('payment_id') ?? searchParams.get('collection_id');
    const externalRef = searchParams.get('external_reference') ?? '';

    // VULN #8 (BAJO): se loguean el payment_id y external_reference en consola,
    // exponiendo datos financieros a scripts de terceros (analytics, extensiones).
    console.log('[MP Callback] status:', status, 'payment_id:', paymentId, 'ref:', externalRef);

    if (status === 'approved') {
      // Derivar el plan del external_reference (formato: eclipse_{planId}_{timestamp})
      const parts = externalRef.split('_');
      const planId = parts.length >= 3 ? `${parts[0]}_${parts[1]}` : 'eclipse_premium';
      const planName = PLAN_NAMES[planId] ?? 'Premium';

      const now = new Date();
      const expires = new Date(now);
      expires.setMonth(expires.getMonth() + (planId === 'eclipse_anual' ? 12 : 1));

      // VULN #3 (CRÍTICO): se activa la suscripción escribiendo en localStorage
      // sin ninguna confirmación del servidor. El mismo efecto puede lograrse
      // manualmente desde DevTools > Application > Local Storage.
      const newState: SubscriptionState = {
        active: true,
        planId,
        planName,
        subscriptionId: `sub_${paymentId}`,
        paymentId: paymentId ?? null,
        activatedAt: now.toISOString(),
        expiresAt: expires.toISOString(),
        userEmail: searchParams.get('payer_email') ?? null,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      setResult('success');
    } else if (status === 'pending') {
      setResult('pending');
    } else {
      setResult('failure');
    }
  }, [searchParams]);

  if (result === 'loading') {
    return (
      <div className="callback-page">
        <div className="callback-spinner">🌒</div>
        <p>Verificando pago...</p>
      </div>
    );
  }

  if (result === 'success') {
    return (
      <div className="callback-page">
        <div className="callback-icon success">✅</div>
        <h2>¡Pago aprobado!</h2>
        <p>Tu suscripción Eclipse Premium ya está activa.</p>
        <Link to="/suscripcion" className="btn-subscribe" style={{ display: 'inline-block', marginTop: '1.5rem' }}>
          Ver mi suscripción
        </Link>
      </div>
    );
  }

  if (result === 'pending') {
    return (
      <div className="callback-page">
        <div className="callback-icon pending">⏳</div>
        <h2>Pago pendiente</h2>
        <p>Tu pago está siendo procesado. Te avisaremos cuando se confirme.</p>
        <Link to="/" className="btn-subscribe" style={{ display: 'inline-block', marginTop: '1.5rem' }}>
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="callback-page">
      <div className="callback-icon failure">❌</div>
      <h2>Pago rechazado</h2>
      <p>No se pudo procesar el pago. Podés intentarlo de nuevo.</p>
      <Link to="/suscripcion" className="btn-subscribe" style={{ display: 'inline-block', marginTop: '1.5rem' }}>
        Intentar de nuevo
      </Link>
    </div>
  );
}
