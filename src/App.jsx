import { useCallback, useEffect, useState } from 'react'
import Admin from './Admin.jsx'
import Brand from './Brand.jsx'
import { sql, neonConfigured } from './lib/neon'
import './App.css'

const phoneNumber = '5355731721'
const currentYear = new Date().getFullYear()

/* ---------- Sanitización contra XSS ---------- */
function escapeHtml(unsafe) {
  if (typeof unsafe !== 'string') return ''
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

/* ---------- Servicios ---------- */
const services = [
  {
    id: 'websites',
    number: '01',
    icon: 'web',
    title: 'Páginas web',
    description:
      'Una web profesional, rápida y adaptable a móviles para presentar tu negocio y convertir visitas en clientes.',
    price: '120',
    unit: 'proyecto',
    preview: 'web',
    features: ['Diseño a tu medida', 'Adaptable a móviles', 'Botón de WhatsApp'],
  },
  {
    id: 'online-stores',
    number: '02',
    icon: 'shop',
    title: 'Tiendas online',
    description:
      'Muestra tu catálogo, recibe pedidos y facilita que tus clientes encuentren y compren tus productos.',
    price: '350',
    unit: 'proyecto',
    preview: 'store',
    features: ['Catálogo de productos', 'Carrito de compra', 'Gestión sencilla'],
    featured: true,
  },
  {
    id: 'booking-apps',
    number: '03',
    icon: 'calendar',
    title: 'Reservas y turnos',
    description:
      'Organiza las citas de tu salón, restaurante o negocio sin depender de mensajes perdidos.',
    price: '180',
    unit: 'proyecto',
    preview: 'booking',
    features: ['Agenda de citas', 'Horarios disponibles', 'Confirmación de reservas'],
  },
  {
    id: 'android-apps',
    number: '04',
    icon: 'phone',
    title: 'Aplicaciones Android',
    description:
      'Lleva tu idea al móvil con una aplicación práctica, diseñada alrededor de lo que necesita tu negocio.',
    price: '500',
    unit: 'proyecto',
    preview: 'mobile',
    features: ['Diseño para Android', 'Funciones a medida', 'Acompañamiento técnico'],
  },
  {
    id: 'custom-systems',
    number: '05',
    icon: 'code',
    title: 'Sistemas a medida',
    description:
      'Herramientas web para automatizar tareas, administrar información y hacer más fácil el trabajo diario.',
    price: '300',
    unit: 'proyecto',
    preview: 'dashboard',
    features: ['Funciones personalizadas', 'Panel de gestión', 'Escalable contigo'],
  },
  // Nuevos servicios enfocados en negocios y empresas cubanas
  {
    id: 'paladar-website',
    number: '06',
    icon: 'shop',
    title: 'Web para Paladares y Restaurantes',
    description:
      'Carta digital, reservas de mesa, entrega a domicilio y galería de platos para que tu paladar llegue a más clientes.',
    price: '200',
    unit: 'proyecto',
    preview: 'store',
    features: ['Carta digital', 'Reservas online', 'Delivery y takeaway'],
  },
  {
    id: 'artesanias-store',
    number: '07',
    icon: 'web',
    title: 'Tienda de Artesanías y Productos Locales',
    description:
      'Vende tus creaciones artesanales, productos de la huerta urbana o manufacturas cubanas con una tienda online lista para recibir pedidos.',
    price: '250',
    unit: 'proyecto',
    preview: 'web',
    features: ['Catálogo de productos', 'Pagos por transferencia', 'Envío a provincias'],
  },
  {
    id: 'casa-particular-bookings',
    number: '08',
    icon: 'calendar',
    title: 'Reservas para Casas Particulares',
    description:
      'Sistema de reservas directo para tu casa particular, con calendario de disponibilidad y confirmación automática por WhatsApp.',
    price: '180',
    unit: 'proyecto',
    preview: 'booking',
    features: ['Calendario de habitaciones', 'Reserva directa', 'Tarifas por temporada'],
  },
  {
    id: 'cuentapropista-web',
    number: '09',
    icon: 'code',
    title: 'Página de Presentación para Cuentapropistas',
    description:
      'Una web elegante y sencilla para barberías, talleres mecánicos, costureras y pequeños emprendimientos que quieren mostrarse con profesionalismo.',
    price: '150',
    unit: 'proyecto',
    preview: 'web',
    features: ['Información de contacto', 'Servicios y precios', 'Ubicación y mapa'],
  },
  {
    id: 'bodega-inventory',
    number: '10',
    icon: 'dashboard',
    title: 'Gestión de Inventario para Bodegas y Tiendas',
    description:
      'Sistema ligero para controlar productos, ventas diarias y stock de tu bodega o tienda por cuenta propia, accesible desde cualquier dispositivo.',
    price: '350',
    unit: 'proyecto',
    preview: 'dashboard',
    features: ['Control de stock', 'Registro de ventas', 'Reportes sencillos'],
  },
]

const maintenancePlans = [
  {
    id: 'included',
    title: '3 meses incluidos',
    description: 'Acompañamiento, cambios y mantenimiento básico durante los primeros 3 meses después del lanzamiento.',
    period: 'por proyecto',
    price: 0,
  },
  {
    id: 'monthly',
    title: 'Plan mensual',
    description: 'Continúa con soporte y mejoras para que tu solución siga al día y funcionando.',
    period: 'por mes',
    price: 35,
  },
  {
    id: 'annual',
    title: 'Plan anual',
    description: 'Un año de acompañamiento continuo con una tarifa conveniente para tu negocio.',
    period: 'por año',
    price: 350,
  },
]

const faqs = [
  {
    question: '¿Los precios son definitivos?',
    answer:
      'Son precios iniciales de referencia. El total depende de las funciones, el contenido y el alcance de cada proyecto. Antes de empezar, recibirás una propuesta clara.',
  },
  {
    question: '¿Puedo pedir algo que no aparece en el catálogo?',
    answer:
      'Sí. Cuéntame tu idea y vemos juntos qué solución tiene más sentido para tu negocio.',
  },
  {
    question: '¿Cómo comenzamos?',
    answer:
      'Escríbeme por WhatsApp con una breve descripción de tu proyecto. Conversamos sobre tus objetivos y te preparo una propuesta.',
  },
]

function Icon({ name, className = '' }) {
  const paths = {
    web: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M8 6.5h.01M11 6.5h.01" /></>,
    shop: <><path d="M4 9h16l-1 11H5L4 9Z" /><path d="m3 9 2-5h14l2 5M9 20v-6h6v6M9 9a3 3 0 0 0 6 0" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>,
    phone: <><rect x="6" y="2.5" width="12" height="19" rx="2" /><path d="M10 18.5h4" /></>,
    code: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></>,
    dashboard: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M3 15h18" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  )
}

function whatsappLink(message) {
  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(escapeHtml(message))}`
}

function formatPrice(value, currency) {
  return new Intl.NumberFormat(currency === 'CUP' ? 'es-CU' : 'en-US', {
    maximumFractionDigits: currency === 'CUP' ? 0 : 2,
  }).format(value)
}

/* ---------- Muestras visuales simples y limpias ---------- */
function ServiceSample({ type, title }) {
  return (
    <div aria-label={`Muestra ilustrativa de ${escapeHtml(title)}`} className={`service-sample sample-${type}`} role="img">
      <div className="sample-frame">
        <div className="sample-header">
          <div className="sample-dot sample-dot-red" />
          <div className="sample-dot sample-dot-yellow" />
          <div className="sample-dot sample-dot-green" />
        </div>
        <div className="sample-body">
          {type === 'mobile' && (
            <div className="sample-mobile">
              <div className="sample-screen">
                <div className="sample-header-bar">
                  <span>Mi negocio</span>
                  <span>•••</span>
                </div>
                <div className="sample-content">
                  <span>TODO EN UN LUGAR</span>
                  <b>Tu negocio,<br />en tu móvil.</b>
                </div>
                <div className="sample-grid">
                  <span>▦</span><span>◷</span><span>♙</span><span>⌂</span>
                </div>
              </div>
            </div>
          )}
          {type === 'web' && (
            <div className="sample-browser-view">
              <div className="sample-browser-bar">
                <span>mi-negocio.com</span>
              </div>
              <div className="sample-content">
                <small>BIENVENIDO A</small>
                <b>Tu espacio<br />favorito.</b>
              </div>
            </div>
          )}
          {type === 'store' && (
            <div className="sample-browser-view">
              <div className="sample-browser-bar">
                <span>tienda.com</span>
              </div>
              <div className="sample-content">
                <small>HECHO CON CARIÑO</small>
                <b>Pequeños detalles,<br />grandes momentos.</b>
              </div>
              <div className="sample-products">
                <span>✿</span><span>Ramo silvestre</span>
                <span>◈</span><span>Jarrón artesanal</span>
                <span>❋</span><span>Kit regalo</span>
              </div>
            </div>
          )}
          {type === 'booking' && (
            <div className="sample-browser-view">
              <div className="sample-browser-bar">
                <span>reservas.com</span>
              </div>
              <div className="sample-content">
                <b>Reserva tu turno</b>
                <small>Selecciona un horario</small>
              </div>
              <div className="sample-calendar">
                <span>LUN</span><span>MAR</span><span>MIE</span><span>JUE</span><span>VIE</span>
                <span>16</span><span>17</span><span>18</span><span>19</span><span>20</span>
                <span>23</span><span>24</span><span>25</span><span>26</span><span>27</span>
              </div>
              <div className="sample-times">
                <span>10:00</span><span>11:30</span><span className="active">14:00</span><span>16:00</span>
              </div>
            </div>
          )}
          {type === 'dashboard' && (
            <div className="sample-browser-view">
              <div className="sample-browser-bar">
                <span>panel.com</span>
              </div>
              <div className="sample-dashboard">
                <aside className="sample-sidebar">
                  <span>◈</span><span>▦</span><span>◷</span><span>♙</span>
                </aside>
                <div className="sample-dash-content">
                  <b>Resumen general</b>
                  <div className="sample-stats">
                    <span>▦</span><span>◷</span><span>♙</span>
                  </div>
                  <div className="sample-chart">
                    <span>▱</span><span>▱</span><span>▱</span><span>▱</span><span>▱</span><span>▱</span><span>▱</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          {type === 'maintenance' && (
            <div className="sample-browser-view">
              <div className="sample-browser-bar">
                <span>soporte.com</span>
              </div>
              <div className="sample-content">
                <div className="sample-status-ok">
                  <span>✓</span>
                  <div>
                    <b>Todo está al día</b>
                    <small>Tu web funciona correctamente</small>
                  </div>
                </div>
                <div className="sample-line">
                  <span>✓</span>
                  <div>
                    <b>Actualizaciones</b>
                    <small>Completadas</small>
                  </div>
                </div>
                <div className="sample-line">
                  <span>✓</span>
                  <div>
                    <b>Copia de seguridad</b>
                    <small>Hoy, 09:30</small>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Toast({ message, type, onRemove }) {
  if (!message) return null
  return (
    <div
      className={`toast toast-${type}`}
      role="alert"
      aria-live="polite"
      style={{ animation: 'slideIn 0.3s ease forwards' }}
    >
      <span className="toast-icon">{type === 'success' ? '✓' : '!'}</span>
      <span className="toast-message">{escapeHtml(message)}</span>
      <button aria-label="Cerrar notificación" className="toast-close" onClick={onRemove} type="button">×</button>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [prices, setPrices] = useState({})
  const [planPrices, setPlanPrices] = useState({})
  const [exchangeRate, setExchangeRate] = useState(null)
  const [currency, setCurrency] = useState('USD')
  const [requestForm, setRequestForm] = useState({
    customerName: '',
    whatsapp: '',
    serviceId: 'websites',
    planId: 'included',
    details: '',
  })
  const [requestState, setRequestState] = useState({ loading: false, error: '', message: '' })
  const [toast, setToast] = useState(null)
  const [isAdminPage, setIsAdminPage] = useState(window.location.hash === '#admin')
  const [priceNotice, setPriceNotice] = useState(
    neonConfigured
      ? ''
      : 'Precios de referencia. El catálogo editable estará disponible al conectar Neon.',
  )

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 5000)
  }

  const fetchCatalog = useCallback(async () => {
    if (!neonConfigured || !sql) return null
    try {
      const [pricesResult, settingsResult, plansResult] = await Promise.all([
        sql`SELECT service_id, price FROM service_prices`,
        sql`SELECT cup_per_usd FROM site_settings WHERE id = 1 LIMIT 1`,
        sql`SELECT plan_id, price_usd FROM maintenance_plans`,
      ])

      return [
        { data: pricesResult, error: null },
        { data: settingsResult[0] || null, error: null },
        { data: plansResult, error: null },
      ]
    } catch (err) {
      return [
        { data: null, error: err },
        { data: null, error: err },
        { data: null, error: err },
      ]
    }
  }, [])

  const applyCatalog = useCallback(([serviceResult, settingsResult, plansResult]) => {
    const errors = [serviceResult.error, settingsResult.error, plansResult.error].filter(Boolean)
    if (errors.length) console.error('No se pudieron cargar todos los datos del catálogo:', errors)
    if (serviceResult.data) {
      setPrices(Object.fromEntries(serviceResult.data.map(({ service_id, price }) => [service_id, String(price)])))
    }
    if (plansResult.data) {
      setPlanPrices(Object.fromEntries(plansResult.data.map(({ plan_id, price_usd }) => [plan_id, Number(price_usd)])))
    }
    if (!settingsResult.error) {
      setExchangeRate(settingsResult.data?.cup_per_usd ? Number(settingsResult.data.cup_per_usd) : null)
    }
    setPriceNotice(errors.length
      ? 'El catálogo no pudo actualizar todos los precios. Los importes en USD son referenciales; confirma el total por WhatsApp.'
      : '')
  }, [])

  const refreshCatalog = useCallback(async () => {
    const data = await fetchCatalog()
    if (data) applyCatalog(data)
  }, [applyCatalog, fetchCatalog])

  useEffect(() => {
    let active = true
    fetchCatalog()
      .then((data) => {
        if (active && data) applyCatalog(data)
      })
      .catch((error) => {
        if (active) {
          console.error('No se pudo cargar el catálogo:', error)
          setPriceNotice('No se pudo conectar con el catálogo de precios. Confirma los importes por WhatsApp.')
        }
      })
    return () => {
      active = false
    }
  }, [applyCatalog, fetchCatalog])

  useEffect(() => {
    const handleHashChange = () => {
      const adminPage = window.location.hash === '#admin'
      setIsAdminPage(adminPage)
      if (!adminPage) refreshCatalog()
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [refreshCatalog])

  const closeMenu = () => setMenuOpen(false)

  const priceInCurrency = (priceUsd) => (
    currency === 'CUP' && exchangeRate ? priceUsd * exchangeRate : priceUsd
  )

  const displayedCurrency = currency === 'CUP' ? 'CUP' : 'USD'

  const scrollToRequestForm = (serviceId, planId = 'included') => {
    setRequestForm((current) => ({ ...current, serviceId, planId }))
    document.getElementById('solicitar')?.scrollIntoView({ behavior: 'smooth' })
  }

  const submitRequest = async (event) => {
    event.preventDefault()
    if (!sql) {
      setRequestState({
        loading: false,
        error: 'El formulario de solicitudes requiere conexión con Neon. Puedes contactarme directamente por WhatsApp.',
        message: '',
      })
      return
    }

    const selectedService = services.find((service) => service.id === requestForm.serviceId)
    const selectedPlan = maintenancePlans.find((plan) => plan.id === requestForm.planId)
    const priceUsd = requestForm.serviceId === 'maintenance'
      ? planPrices[requestForm.planId] ?? selectedPlan?.price ?? 0
      : Number(prices[requestForm.serviceId] ?? selectedService?.price ?? 0)

    setRequestState({ loading: true, error: '', message: '' })
    try {
      await sql`
        INSERT INTO service_requests (customer_name, whatsapp, service_id, plan_id, details, currency, price_usd, cup_per_usd, status)
        VALUES (${escapeHtml(requestForm.customerName.trim())}, ${escapeHtml(requestForm.whatsapp.trim())}, ${requestForm.serviceId}, ${requestForm.planId}, ${escapeHtml(requestForm.details.trim())}, ${currency}, ${priceUsd}, ${currency === 'CUP' ? exchangeRate : null}, 'new')
      `

      setRequestState({
        loading: false,
        error: '',
        message: '¡Solicitud enviada! Te contactaré por WhatsApp para conversar los detalles.',
      })
      showToast('Solicitud enviada correctamente', 'success')
      setRequestForm((current) => ({
        ...current,
        customerName: '',
        whatsapp: '',
        details: '',
      }))
    } catch (err) {
      setRequestState({
        loading: false,
        error: `No se pudo enviar la solicitud. También puedes escribirme por WhatsApp.`,
        message: '',
      })
      showToast('No se pudo enviar la solicitud', 'error')
    }
  }

  if (isAdminPage) {
    return <Admin services={services} />
  }

  return (
    <div className="site-shell">
      {toast && <Toast message={toast.message} type={toast.type} onRemove={() => setToast(null)} />}
      <header className="site-header">
        <Brand onClick={closeMenu} />
        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          type="button"
        >
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
        <nav aria-label="Navegación principal" className={menuOpen ? 'main-nav is-open' : 'main-nav'}>
          <a href="#servicios" onClick={closeMenu}>Servicios</a>
          <a href="#proceso" onClick={closeMenu}>Cómo trabajo</a>
          <a href="#preguntas" onClick={closeMenu}>Preguntas</a>
          <a className="nav-admin-link" href="#admin" onClick={closeMenu}>Admin</a>
          <a
            className="nav-cta"
            href={whatsappLink('Hola, quiero conversar sobre un proyecto.')}
            onClick={closeMenu}
            rel="noreferrer"
            target="_blank"
          >
            Hablemos <Icon name="arrow" />
          </a>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="inicio">
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" /> NEXOAPP · DESARROLLO DIGITAL</p>
            <h1>Tu negocio merece<br />una gran <span>presencia digital.</span></h1>
            <p className="hero-description">
              Creo páginas web, tiendas online y aplicaciones que ayudan a negocios como el tuyo a crecer y conectar con más clientes.
            </p>
            <div className="hero-actions">
              <a
                className="button button-primary"
                href={whatsappLink('Hola, vi tu página y quiero solicitar una cotización.')}
                rel="noreferrer"
                target="_blank"
              >
                Cuéntame tu idea <Icon name="arrow" />
              </a>
              <a className="text-link" href="#servicios">Ver servicios <span>↓</span></a>
            </div>
            <div className="hero-proof">
              <span className="proof-icon"><Icon name="check" /></span>
              <p><strong>Trato directo y personalizado</strong><br />Desde la primera idea hasta el lanzamiento.</p>
            </div>
          </div>

          <div aria-label="Vista previa de una página web para un negocio" className="hero-art" role="img">
            <div className="art-glow" />
            <div className="browser-card">
              <div className="browser-bar">
                <span /><span /><span />
                <div className="browser-address">tu-negocio.com</div>
              </div>
              <div className="mock-page">
                <div className="mock-nav"><i /> <span /><span /><span /></div>
                <div className="mock-content">
                  <div className="mock-copy">
                    <span className="mock-kicker">HECHO PARA TI</span>
                    <b>Una idea<br />que florece.</b>
                    <i />
                    <div className="mock-button" />
                  </div>
                  <div className="mock-flower"><span /><i /><b /></div>
                </div>
                <div className="mock-bottom"><span /><span /><span /></div>
              </div>
            </div>
            <div className="floating-card floating-top"><span className="floating-icon"><Icon name="spark" /></span><span><b>Diseño único</b><small>Hecho para tu marca</small></span></div>
            <div className="floating-card floating-bottom"><span className="online-indicator" /><span><b>Listo para crecer</b><small>Tu próximo paso empieza aquí</small></span></div>
            <span className="art-sparkle sparkle-one">✳</span>
            <span className="art-sparkle sparkle-two">✳</span>
          </div>
          <a className="scroll-cue" href="#servicios"><span /> Desliza para descubrir</a>
        </section>

        <section aria-label="Ventajas" className="benefit-strip">
          <p>IDEAS QUE SE CONVIERTEN EN SOLUCIONES</p>
          <div className="benefit-item"><span className="benefit-icon">✳</span>Diseño pensado para tus clientes</div>
          <div className="benefit-item"><span className="benefit-icon">✳</span>Comunicación directa</div>
          <div className="benefit-item"><span className="benefit-icon">✳</span>Precios claros desde el inicio</div>
        </section>

        <section className="section" id="servicios">
          <div className="section-inner">
            <div className="section-heading">
              <div>
                <p className="eyebrow">LO QUE PUEDO HACER POR TI</p>
                <h2>Soluciones digitales<br />para <span>hacerte crecer.</span></h2>
              </div>
              <p className="section-intro">Cada negocio es distinto. Elige un punto de partida y adaptemos juntos la solución a lo que realmente necesitas.</p>
            </div>

            <div className="currency-toolbar">
              <div>
                <strong>Ver precios en</strong>
                {exchangeRate
                  ? <span>1 USD = {formatPrice(exchangeRate, 'CUP')} CUP</span>
                  : <span>La tasa CUP se habilitará cuando el administrador la configure.</span>}
              </div>
              <div aria-label="Moneda de precios" className="currency-switch" role="group">
                <button aria-pressed={currency === 'USD'} onClick={() => setCurrency('USD')} type="button">USD</button>
                <button
                  aria-pressed={currency === 'CUP'}
                  disabled={!exchangeRate}
                  onClick={() => setCurrency('CUP')}
                  type="button"
                >
                  CUP
                </button>
              </div>
            </div>

            <div className="services-grid">
              {services.map((service) => (
                <article className={service.featured ? 'service-card featured' : 'service-card'} key={service.id}>
                  <div className="service-number">{service.number}</div>
                  <ServiceSample title={service.title} type={service.preview} />
                  <div className="service-topline">
                    <span className="service-icon"><Icon name={service.icon} /></span>
                  </div>
                  <h3>{escapeHtml(service.title)}</h3>
                  <p className="service-description">{escapeHtml(service.description)}</p>
                  <ul className="service-features">
                    {service.features.map((feature) => (
                      <li key={feature} className="service-feature"><Icon name="check" />{escapeHtml(feature)}</li>
                    ))}
                  </ul>
                  <div className="service-price">
                    <span className="price">{currency === 'USD' ? '$' : ''}{formatPrice(priceInCurrency(Number(prices[service.id] ?? service.price)), displayedCurrency)}</span>
                    <span className="unit">{displayedCurrency} / {service.unit}</span>
                  </div>
                  <button
                    aria-label={`Solicitar ${escapeHtml(service.title)}`}
                    className="service-link"
                    onClick={() => scrollToRequestForm(service.id)}
                    type="button"
                  >
                    <Icon name="arrow" />
                  </button>
                  {service.featured && <span className="popular-tag">MÁS SOLICITADO</span>}
                </article>
              ))}
            </div>

            <div className="cta-strip">
              <h2>¿Tienes una idea para tu negocio?</h2>
              <p>Hablemos sobre tu proyecto y te preparo una propuesta sin compromiso.</p>
              <a
                className="button button-primary"
                href={whatsappLink('Hola, quiero solicitar una cotización para mi negocio.')}
                rel="noreferrer"
                target="_blank"
              >
                Empezar conversación <Icon name="arrow" />
              </a>
            </div>

            <div className="payment-note"><span>↗</span><p><strong>Acepto pagos por transferencia.</strong> Los precios en CUP se calculan con la tasa actual configurada. El importe final se confirma antes de comenzar.</p></div>
            {priceNotice && <p className="price-note" role="status">{priceNotice}</p>}
            {!priceNotice && <p className="price-note">Precios iniciales orientativos. Cada proyecto se cotiza según sus funciones y alcance.</p>}

            <section aria-labelledby="maintenance-title" className="plans-section">
              <div className="plans-heading">
                <div><p className="eyebrow">SEGUIMOS CONTIGO DESPUÉS DEL LANZAMIENTO</p><h3 id="maintenance-title">Mantenimiento y soporte</h3></div>
                <p>Todos los proyectos incluyen 3 meses de cambios y mantenimiento. Después, puedes continuar mes a mes o con un plan anual.</p>
              </div>
              <div className="plans-grid">
                {maintenancePlans.map((plan) => {
                  const price = planPrices[plan.id] ?? plan.price
                  return (
                    <article className={`plan-card ${plan.id === 'included' ? 'plan-included' : ''}`} key={plan.id}>
                      <span className="plan-badge">{plan.id === 'included' ? 'INCLUIDO' : plan.id === 'annual' ? '12 MESES' : 'FLEXIBLE'}</span>
                      <h3>{escapeHtml(plan.title)}</h3>
                      <p>{escapeHtml(plan.description)}</p>
                      <div className="plan-price">
                        {plan.id === 'included'
                          ? <strong>Sin costo adicional</strong>
                          : <><span>{currency === 'USD' ? '$' : ''}</span><strong>{formatPrice(priceInCurrency(Number(price)), displayedCurrency)}</strong><small>{displayedCurrency} / {plan.period.replace('por ', '')}</small></>}
                      </div>
                      <div className="plan-features">
                        {plan.id === 'monthly' && (
                          <>
                            <div className="plan-feature"><Icon name="check" />Soporte mensual</div>
                            <div className="plan-feature"><Icon name="check" />Actualizaciones incluidas</div>
                          </>
                        )}
                        {plan.id === 'annual' && (
                          <>
                            <div className="plan-feature"><Icon name="check" />Soporte anual prioritario</div>
                            <div className="plan-feature"><Icon name="check" />Mantenimiento completo</div>
                            <div className="plan-feature"><Icon name="check" />Mejor precio del año</div>
                          </>
                        )}
                      </div>
                      <button className="button button-secondary plan-button" onClick={() => scrollToRequestForm(plan.id === 'included' ? 'websites' : 'maintenance', plan.id)} type="button">
                        {plan.id === 'included' ? 'Solicitar un proyecto' : 'Consultar este plan'} <Icon name="arrow" />
                      </button>
                      {plan.id === 'included' && <span className="plan-badge plan-badge-included">INCLUIDO EN TU PROYECTO</span>}
                    </article>
                  )
                })}
              </div>
            </section>

            <section aria-labelledby="request-title" className="request-section" id="solicitar">
              <div className="request-copy">
                <p className="eyebrow">CUÉNTAME QUÉ NECESITAS</p>
                <h3 id="request-title">Solicita tu proyecto</h3>
                <p>Déjame tus datos y me pondré en contacto contigo por WhatsApp para definir la propuesta.</p>
                <div className="request-transfer"><span>✓</span> Acepto pagos por transferencia bancaria.</div>
                <a href={whatsappLink('Hola, quiero consultar por un servicio.')} rel="noreferrer" target="_blank">¿Prefieres WhatsApp? Escríbeme directamente <Icon name="arrow" /></a>
              </div>
              <form className="contact-form" onSubmit={submitRequest}>
                <label>
                  Tu nombre
                  <input autoComplete="name" maxLength="100" minLength="2" onChange={(event) => setRequestForm((current) => ({ ...current, customerName: event.target.value }))} required value={requestForm.customerName} />
                </label>
                <label>
                  Tu WhatsApp
                  <input autoComplete="tel" maxLength="40" minLength="6" onChange={(event) => setRequestForm((current) => ({ ...current, whatsapp: event.target.value }))} placeholder="+53 ..." required value={requestForm.whatsapp} />
                </label>
                <label>
                  Servicio que te interesa
                  <select
                    onChange={(event) => setRequestForm((current) => ({
                      ...current,
                      serviceId: event.target.value,
                      planId: event.target.value === 'maintenance' ? 'monthly' : 'included',
                    }))}
                    value={requestForm.serviceId}
                  >
                    {services.map((service) => <option key={service.id} value={service.id}>{escapeHtml(service.title)}</option>)}
                    <option value="maintenance">Solo mantenimiento y soporte</option>
                  </select>
                </label>
                <label>
                  Plan de mantenimiento
                  <select onChange={(event) => setRequestForm((current) => ({ ...current, planId: event.target.value }))} value={requestForm.planId}>
                    {maintenancePlans.map((plan) => <option key={plan.id} value={plan.id}>{escapeHtml(plan.title)}</option>)}
                  </select>
                </label>
                <label className="request-details">
                  Cuéntame un poco más
                  <textarea maxLength="2000" onChange={(event) => setRequestForm((current) => ({ ...current, details: event.target.value }))} placeholder="¿Qué te gustaría crear para tu negocio?" rows="3" value={requestForm.details} />
                </label>
                <button className="button button-primary request-submit" disabled={requestState.loading} type="submit">
                  {requestState.loading ? 'Enviando…' : 'Enviar solicitud'} <Icon name="arrow" />
                </button>
                {requestState.error && <p className="request-feedback is-error" role="alert">{escapeHtml(requestState.error)}</p>}
                {requestState.message && <p className="request-feedback is-success" role="status">{escapeHtml(requestState.message)}</p>}
              </form>
            </section>
          </div>
        </section>

        <section className="section process-section" id="proceso">
          <div className="section-inner">
            <div className="process-heading">
              <p className="eyebrow">SENCILLO, CLARO Y SIN COMPLICACIONES</p>
              <h2>De la idea al<br /><span>lanzamiento.</span></h2>
              <p>Un proceso cercano para que siempre sepas qué está pasando y cuál es el siguiente paso.</p>
              <a
                className="button button-secondary"
                href={whatsappLink('Hola, quiero comenzar un proyecto.')}
                rel="noreferrer"
                target="_blank"
              >
                Empezar una conversación <Icon name="arrow" />
              </a>
            </div>
            <div className="process-steps">
              <article><span>01</span><div><h3>Me cuentas tu idea</h3><p>Hablamos de tu negocio, tus clientes y lo que quieres lograr.</p></div></article>
              <article><span>02</span><div><h3>Definimos el plan</h3><p>Te propongo una solución, tiempos y un precio claro antes de empezar.</p></div></article>
              <article><span>03</span><div><h3>Diseño y desarrollo</h3><p>Construyo tu proyecto y te mantengo al tanto para que puedas aportar.</p></div></article>
              <article><span>04</span><div><h3>Publicamos y crecemos</h3><p>Lanzamos tu solución y seguimos mejorándola según lo que necesites.</p></div></article>
            </div>
          </div>
        </section>

        <section className="section faq-section" id="preguntas">
          <div className="section-inner">
            <div className="faq-heading">
              <p className="eyebrow">ANTES DE EMPEZAR</p>
              <h2>¿Tienes preguntas?</h2>
              <p>Si tienes otra duda, escríbeme y la conversamos.</p>
              <a className="text-link" href={whatsappLink('Hola, tengo una consulta sobre tus servicios.')} rel="noreferrer" target="_blank">
                Pregúntame por WhatsApp <Icon name="arrow" />
              </a>
            </div>
            <div className="faq-grid">
              {faqs.map((faq, index) => (
                <article className={openFaq === index ? 'faq-item is-open' : 'faq-item'} key={faq.question}>
                  <button aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)} type="button">
                    <span>{escapeHtml(faq.question)}</span><b>{openFaq === index ? '−' : '+'}</b>
                  </button>
                  {openFaq === index && <p>{escapeHtml(faq.answer)}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="contact-banner">
          <div className="contact-orb orb-one" /><div className="contact-orb orb-two" />
          <div className="contact-content">
            <p className="eyebrow">EL PRÓXIMO PASO ES TUYO</p>
            <h2>¿Listo para darle vida<br />a tu <span>proyecto?</span></h2>
            <p>Cuéntame qué tienes en mente. Lo demás lo construimos juntos.</p>
            <a
              className="button button-primary"
              href={whatsappLink('Hola, quiero darle vida a mi proyecto.')}
              rel="noreferrer"
              target="_blank"
            >
              <Icon name="message" /> Escríbeme por WhatsApp
            </a>
            <span className="contact-number">+{phoneNumber}</span>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-grid">
          <div>
            <a className="footer-brand" href="/">NEXO<span>APP</span></a>
            <p className="footer-desc">Soluciones digitales hechas con intención para negocios que quieren crecer.</p>
          </div>
          <div className="footer-col">
            <h4>Servicios</h4>
            <ul>
              <li><a href="#servicios">Páginas web</a></li>
              <li><a href="#servicios">Tiendas online</a></li>
              <li><a href="#servicios">Reservas y turnos</a></li>
              <li><a href="#servicios">Apps Android</a></li>
              <li><a href="#servicios">Sistemas a medida</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Negocios cubanos</h4>
            <ul>
              <li><a href="#servicios">Web para paladares</a></li>
              <li><a href="#servicios">Tienda de artesanías</a></li>
              <li><a href="#servicios">Casas particulares</a></li>
              <li><a href="#servicios">Cuentapropistas</a></li>
              <li><a href="#servicios">Gestión para bodegas</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {currentYear} NexoApp · Hecho para crecer contigo</span>
          <div className="footer-social">
            <a href={whatsappLink('Hola, quiero consultar sobre tus servicios.')} rel="noreferrer" target="_blank" title="WhatsApp">
              <Icon name="message" />
            </a>
          </div>
        </div>
      </footer>

      <a
        aria-label="Contactar por WhatsApp"
        className="whatsapp-float"
        href={whatsappLink('Hola, quiero consultar sobre tus servicios.')}
        rel="noreferrer"
        target="_blank"
      >
        <Icon name="message" /><span>Hablemos</span>
      </a>
    </div>
  )
}

export default App
