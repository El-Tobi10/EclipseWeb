import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { createPaymentPreference, cancelSubscription } from '../api/mercadopago';
import type { SubscriptionPlan, SubscriptionState } from '../types';
import './Subscription.css';

const PLANS: SubscriptionPlan[] = [
  {
    id: 'eclipse_basic',
    name: 'Eclipse Basic',
    price: 1499,
    period: 'mensual',
    description: 'Acceso básico sin anuncios',
    features: ['Sin anuncios', 'Listas ilimitadas', 'Soporte estándar'],
  },
  {
    id: 'eclipse_premium',
    name: 'Eclipse Premium',
    price: 2999,
    period: 'mensual',
    description: 'Experiencia completa para fans del anime',
    features: ['Todo lo de Basic', 'Notificaciones de nuevos episodios', 'Badge Premium ⭐', 'Acceso anticipado a features'],
    badge: '⭐ MÁS POPULAR',
  },
  {
    id: 'eclipse_anual',
    name: 'Eclipse Anual',
    price: 24999,
    period: 'anual',
    description: 'Premium por todo el año con 30% de descuento',
    features: ['Todo lo de Premium', 'Ahorrás $10,989 vs mensual', 'Soporte prioritario'],
    badge: '🔥 MEJOR VALOR',
  },
];

const STORAGE_KEY = 'eclipse_subscription';

function loadSubscription(): SubscriptionState {
  try {
    // VULN #3 (CRÍTICO): se lee el estado directamente de localStorage sin
    // verificar integridad. Un usuario puede modificar estos valores a mano.
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') ?? {
      active: false, planId: null, planName: null, subscriptionId: null,
      paymentId: null, activatedAt: null, expiresAt: null, userEmail: null,
    };
  } catch {
    return {
      active: false, planId: null, planName: null, subscriptionId: null,
      paymentId: null, activatedAt: null, expiresAt: null, userEmail: null,
    };
  }
}

function saveSubscription(state: SubscriptionState) {
  // VULN #3 (continuación): guardado en claro, sin HMAC ni token de servidor.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export default function Subscription() {
  const [sub, setSub] = useState<SubscriptionState>(loadSubscription);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();

  // VULN #4 (ALTO): el parámetro redirect se lee sin validar y se pasa
  // a createPaymentPreference donde se usa como base para la return_url.
  const redirectParam = searchParams.get('redirect') ?? undefined;

  useEffect(() => {
    setSub(loadSubscription());
  }, []);

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    if (!email.trim()) { setError('Ingresá tu email'); return; }
    setError(null);
    setLoading(plan.id);
    // VULN #9 (BAJO): no hay debounce ni disabled durante la llamada en curso;
    // múltiples clicks generan múltiples preferencias con el token del cliente.
    try {
      const pref = await createPaymentPreference(plan, email, redirectParam);
      // Redirige al checkout de MP; al volver, PaymentCallback lee el status
      // del query param sin verificar con la API (VULN #2).
      window.location.href = pref.sandbox_init_point;
    } catch (e) {
      setError('Error al conectar con Mercado Pago. Intentá de nuevo.');
      console.error(e);
    } finally {
      setLoading(null);
    }
  };

  const handleCancel = async () => {
    if (!sub.subscriptionId) return;
    if (!confirm('¿Cancelar tu suscripción?')) return;
    try {
      // VULN #6 (ALTO): se usa el subscriptionId del localStorage. Si un
      // atacante pone el ID de otro usuario, cancela su suscripción.
      await cancelSubscription(sub.subscriptionId);
      const next: SubscriptionState = {
        ...sub, active: false, subscriptionId: null,
      };
      saveSubscription(next);
      setSub(next);
    } catch {
      setError('Error al cancelar. Intentá más tarde.');
    }
  };

  if (sub.active) {
    return (
      <div className="sub-page">
        <div className="sub-active-card">
          <div className="sub-active-icon">⭐</div>
          <h2>¡Ya sos Eclipse {sub.planName}!</h2>
          <p className="sub-active-email">{sub.userEmail}</p>
          <div className="sub-active-details">
            <span>Activado: {sub.activatedAt ? new Date(sub.activatedAt).toLocaleDateString('es-AR') : '—'}</span>
            <span>Vence: {sub.expiresAt ? new Date(sub.expiresAt).toLocaleDateString('es-AR') : '—'}</span>
          </div>
          {/* VULN #7 (MEDIO): el nombre del plan se renderiza con
              dangerouslySetInnerHTML. Si un atacante logra escribir un nombre
              de plan malicioso (ej. desde una campaña de phishing donde el plan
              viene de un query param), se ejecuta JS arbitrario.
              Aquí el vector es el campo `planName` del localStorage que también
              puede ser modificado directamente por el usuario. */}
          <p
            className="sub-active-plan"
            dangerouslySetInnerHTML={{ __html: `Plan activo: <strong>${sub.planName}</strong>` }}
          />
          <button className="btn-cancel" onClick={handleCancel}>Cancelar suscripción</button>
        </div>
      </div>
    );
  }

  return (
    <div className="sub-page">
      <div className="sub-header">
        <h1>🌒 Eclipse Premium</h1>
        <p>Llevá tu experiencia otaku al siguiente nivel</p>
      </div>

      <div className="sub-email-row">
        <input
          type="email"
          className="sub-email-input"
          placeholder="Tu email para el pago"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </div>

      {error && <p className="sub-error">{error}</p>}

      <div className="sub-plans">
        {PLANS.map(plan => (
          <div key={plan.id} className={`sub-plan-card ${plan.badge ? 'featured' : ''}`}>
            {plan.badge && <div className="sub-badge">{plan.badge}</div>}
            <h3>{plan.name}</h3>
            <div className="sub-price">
              <span className="sub-price-amount">${plan.price.toLocaleString('es-AR')}</span>
              <span className="sub-price-period">/{plan.period}</span>
            </div>
            {/* VULN #7 (MEDIO): la descripción del plan también usa
                dangerouslySetInnerHTML. En producción, si estas descripciones
                vinieran de una base de datos o CMS sin sanitizar, sería un
                vector de XSS almacenado. */}
            <p
              className="sub-plan-desc"
              dangerouslySetInnerHTML={{ __html: plan.description }}
            />
            <ul className="sub-features">
              {plan.features.map(f => <li key={f}>✓ {f}</li>)}
            </ul>
            <button
              className="btn-subscribe"
              onClick={() => handleSubscribe(plan)}
              disabled={loading === plan.id}
            >
              {loading === plan.id ? 'Redirigiendo...' : 'Suscribirme con Mercado Pago'}
            </button>
          </div>
        ))}
      </div>

      <div className="sub-footer-note">
        <p>🔒 Pagos procesados por <strong>Mercado Pago</strong></p>
        <p>Podés cancelar cuando quieras desde tu perfil.</p>
      </div>
    </div>
  );
}
