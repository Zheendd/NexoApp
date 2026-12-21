import { useEffect, useState } from 'react'
import Brand from './Brand.jsx'
import { db, auth, firebaseConfigured } from './lib/firebase'
import { collection, getDocs, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import './Admin.css'

const planLabels = {
  included: '3 meses incluidos',
  monthly: 'Plan mensual',
  annual: 'Plan anual',
}

const requestStatuses = [
  { value: 'new', label: 'Nueva' },
  { value: 'contacted', label: 'Contactado' },
  { value: 'in_progress', label: 'En proceso' },
  { value: 'closed', label: 'Cerrada' },
]

export default function Admin({ services }) {
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(firebaseConfigured)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [prices, setPrices] = useState({})
  const [draftPrices, setDraftPrices] = useState({})
  const [planPrices, setPlanPrices] = useState({ monthly: '35', annual: '350' })
  const [draftPlanPrices, setDraftPlanPrices] = useState({ monthly: '35', annual: '350' })
  const [exchangeRate, setExchangeRate] = useState('')
  const [draftExchangeRate, setDraftExchangeRate] = useState('')
  const [requests, setRequests] = useState([])
  const [activeTab, setActiveTab] = useState('requests')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [savingId, setSavingId] = useState('')
  const [loadingData, setLoadingData] = useState(firebaseConfigured)

  const fetchAdminData = async () => {
    if (!db) return null
    try {
      const [pricesSnap, settingsSnap, plansSnap, requestsSnap] = await Promise.all([
        getDocs(collection(db, 'service_prices')),
        getDoc(doc(db, 'site_settings', 'general')),
        getDocs(collection(db, 'maintenance_plans')),
        getDocs(collection(db, 'service_requests')),
      ])

      const serviceResult = { data: pricesSnap.docs.map(d => ({ service_id: d.id, ...d.data() })), error: null }
      const settingsResult = { data: settingsSnap.exists() ? settingsSnap.data() : null, error: null }
      const plansResult = { data: plansSnap.docs.map(d => ({ plan_id: d.id, ...d.data() })), error: null }
      
      const requestsData = requestsSnap.docs.map(d => ({ id: d.id, ...d.data() }))
      requestsData.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      const requestsResult = { data: requestsData, error: null }

      return { serviceResult, settingsResult, plansResult, requestsResult }
    } catch (err) {
      return {
        serviceResult: { data: null, error: err },
        settingsResult: { data: null, error: err },
        plansResult: { data: null, error: err },
        requestsResult: { data: null, error: err },
      }
    }
  }

  const applyAdminData = ({ serviceResult, settingsResult, plansResult, requestsResult }) => {
    const errors = [serviceResult.error, settingsResult.error, plansResult.error, requestsResult.error].filter(Boolean)
    if (serviceResult.data) {
      const savedPrices = Object.fromEntries(serviceResult.data.map(({ service_id, price }) => [service_id, String(price)]))
      setPrices(savedPrices)
      setDraftPrices(savedPrices)
    }
    if (settingsResult.data) {
      const rate = settingsResult.data?.cup_per_usd ? String(settingsResult.data.cup_per_usd) : ''
      setExchangeRate(rate)
      setDraftExchangeRate(rate)
    }
    if (plansResult.data) {
      const savedPlans = Object.fromEntries(plansResult.data.map(({ plan_id, price_usd }) => [plan_id, String(price_usd)]))
      setPlanPrices((current) => ({ ...current, ...savedPlans }))
      setDraftPlanPrices((current) => ({ ...current, ...savedPlans }))
    }
    if (requestsResult.data) setRequests(requestsResult.data)
    setLoadingData(false)
    if (!errors.length) {
      setError('')
      return
    }
    const detail = errors.map((item) => item.message).join('; ')
    setError(`No se pudieron cargar algunos datos: ${detail}`)
  }

  useEffect(() => {
    if (!auth) return undefined

    let active = true
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!active) return
      setUser(currentUser)
      setCheckingSession(false)
      setMessage('')
      setError('')
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!db || !user) return undefined

    let active = true
    fetchAdminData()
      .then((data) => {
        if (active && data) applyAdminData(data)
      })
      .catch((loadError) => {
        if (!active) return
        setLoadingData(false)
        setError(`No se pudieron cargar los datos del panel: ${loadError.message}`)
      })

    return () => {
      active = false
    }
  }, [user])

  const signIn = async (event) => {
    event.preventDefault()
    if (!auth) return
    setError('')
    setMessage('')
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (signInError) {
      setError(`No se pudo iniciar sesión: ${signInError.message}`)
    }
  }

  const saveServicePrice = async (service) => {
    if (!db) return
    const nextPrice = Number(draftPrices[service.id])
    if (!Number.isFinite(nextPrice) || nextPrice < 0) {
      setError('Escribe un precio válido, igual o mayor que cero.')
      return
    }

    const key = `service:${service.id}`
    setSavingId(key)
    setError('')
    setMessage('')
    try {
      await setDoc(doc(db, 'service_prices', service.id), {
        price: nextPrice,
        updated_at: new Date().toISOString()
      }, { merge: true })

      setPrices((current) => ({ ...current, [service.id]: String(nextPrice) }))
      setDraftPrices((current) => ({ ...current, [service.id]: String(nextPrice) }))
      setMessage(`Precio de “${service.title}” actualizado correctamente.`)
    } catch (saveError) {
      setError(`No se pudo guardar el precio: ${saveError.message}`)
    } finally {
      setSavingId('')
    }
  }

  const savePlanPrice = async (planId) => {
    if (!db) return
    const nextPrice = Number(draftPlanPrices[planId])
    if (!Number.isFinite(nextPrice) || nextPrice < 0) {
      setError('Escribe un precio válido para el plan, igual o mayor que cero.')
      return
    }

    setSavingId(`plan:${planId}`)
    setError('')
    setMessage('')
    try {
      await setDoc(doc(db, 'maintenance_plans', planId), {
        price_usd: nextPrice,
        updated_at: new Date().toISOString()
      }, { merge: true })

      setPlanPrices((current) => ({ ...current, [planId]: String(nextPrice) }))
      setDraftPlanPrices((current) => ({ ...current, [planId]: String(nextPrice) }))
      setMessage(`Precio de ${planLabels[planId]} actualizado correctamente.`)
    } catch (saveError) {
      setError(`No se pudo guardar el plan: ${saveError.message}`)
    } finally {
      setSavingId('')
    }
  }

  const saveExchangeRate = async (event) => {
    event.preventDefault()
    if (!db) return
    const nextRate = draftExchangeRate === '' ? null : Number(draftExchangeRate)
    if (nextRate !== null && (!Number.isFinite(nextRate) || nextRate <= 0)) {
      setError('La tasa debe ser un número mayor que cero (CUP por 1 USD).')
      return
    }

    setSavingId('rate')
    setError('')
    setMessage('')
    try {
      await setDoc(doc(db, 'site_settings', 'general'), {
        cup_per_usd: nextRate,
        updated_at: new Date().toISOString()
      }, { merge: true })

      setExchangeRate(nextRate === null ? '' : String(nextRate))
      setMessage('Tasa de cambio actualizada correctamente.')
    } catch (saveError) {
      setError(`No se pudo guardar la tasa: ${saveError.message}`)
    } finally {
      setSavingId('')
    }
  }

  const updateRequestStatus = async (request, status) => {
    if (!db) return
    setSavingId(`request:${request.id}`)
    setError('')
    setMessage('')
    try {
      await updateDoc(doc(db, 'service_requests', request.id), { status })
      setRequests((current) => current.map((item) => (
        item.id === request.id ? { ...item, status } : item
      )))
      setMessage('Estado de la solicitud actualizado.')
    } catch (updateError) {
      setError(`No se pudo actualizar la solicitud: ${updateError.message}`)
    } finally {
      setSavingId('')
    }
  }

  const handleSignOut = async () => {
    if (!auth) return
    try {
      await signOut(auth)
    } catch (signOutError) {
      setError(`No se pudo cerrar sesión: ${signOutError.message}`)
    }
  }

  const userIsAdmin = Boolean(user)
  const getServiceTitle = (serviceId) => services.find((service) => service.id === serviceId)?.title
    ?? (serviceId === 'maintenance' ? 'Mantenimiento y soporte' : serviceId)
  const formatUsd = (value) => `$${Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 })} USD`
  const formatCup = (value) => `${Number(value).toLocaleString('es-CU', { maximumFractionDigits: 0 })} CUP`
  const tabs = [
    { id: 'requests', label: `Solicitudes${requests.length ? ` (${requests.length})` : ''}` },
    { id: 'services', label: 'Servicios y precios' },
    { id: 'plans', label: 'Mantenimiento' },
  ]

  return (
    <main className="admin-page">
      <header className="admin-header">
        <Brand className="admin-brand" href="/" />
        <a href="/#inicio">← Volver a la página</a>
      </header>
      <section className="admin-panel">
        <p className="admin-eyebrow">ÁREA PRIVADA</p>
        <h1>Panel de administración</h1>
        <p className="admin-intro">Gestiona tus solicitudes, servicios y precios desde un mismo lugar.</p>

        {!firebaseConfigured && (
          <div className="admin-notice" role="status">
            La versión publicada se compiló sin la configuración correcta de Firebase.
          </div>
        )}

        {firebaseConfigured && checkingSession && <p className="admin-muted">Verificando sesión…</p>}

        {firebaseConfigured && !checkingSession && !user && (
          <form className="admin-form" onSubmit={signIn}>
            <h2>Iniciar sesión</h2>
            <p className="admin-muted">Introduce tus credenciales de administrador para continuar.</p>
            {error && <div className="admin-error">{error}</div>}
            <div className="admin-field">
              <label htmlFor="email">Correo electrónico</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="tu@correo.com"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
              />
            </div>
            <button type="submit" className="admin-button">Entrar al panel</button>
          </form>
        )}

        {firebaseConfigured && !checkingSession && user && (
          <div className="admin-dashboard">
            <div className="admin-user-bar">
              <span>Conectado como <strong>{user.email}</strong></span>
              <button type="button" className="admin-secondary-button" onClick={handleSignOut}>Cerrar sesión</button>
            </div>

            {error && <div className="admin-error">{error}</div>}
            {message && <div className="admin-message">{message}</div>}

            <div className="admin-tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {loadingData && <p className="admin-muted">Cargando datos…</p>}

            {!loadingData && activeTab === 'requests' && (
              <div className="admin-section">
                <h2>Solicitudes de clientes</h2>
                {requests.length === 0 ? (
                  <p className="admin-muted">Aún no hay solicitudes registradas.</p>
                ) : (
                  <div className="admin-requests-list">
                    {requests.map((req) => (
                      <div key={req.id} className="admin-request-card">
                        <div className="admin-request-header">
                          <div>
                            <h3>{req.customer_name}</h3>
                            <span className="admin-request-meta">
                              {req.created_at ? new Date(req.created_at).toLocaleString() : ''} · WhatsApp: <a href={`https://wa.me/${req.whatsapp}`} target="_blank" rel="noreferrer">{req.whatsapp}</a>
                            </span>
                          </div>
                          <select
                            value={req.status || 'new'}
                            onChange={(e) => updateRequestStatus(req, e.target.value)}
                            disabled={savingId === `request:${req.id}`}
                          >
                            {requestStatuses.map((st) => (
                              <option key={st.value} value={st.value}>{st.label}</option>
                            ))}
                          </select>
                        </div>
                        <p className="admin-request-service">
                          <strong>Servicio:</strong> {getServiceTitle(req.service_id)}
                          {req.plan_id && req.plan_id !== 'included' ? ` (${planLabels[req.plan_id] || req.plan_id})` : ''}
                        </p>
                        {req.details && <p className="admin-request-details"><strong>Detalles:</strong> {req.details}</p>}
                        <p className="admin-request-price">
                          <strong>Precio estimado:</strong> {req.currency === 'CUP' ? formatCup(req.price_usd * (req.cup_per_usd || 1)) : formatUsd(req.price_usd)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!loadingData && activeTab === 'services' && (
              <div className="admin-section">
                <h2>Precios de servicios</h2>
                <div className="admin-settings-grid">
                  <form className="admin-rate-form" onSubmit={saveExchangeRate}>
                    <h3>Tasa de cambio (CUP por 1 USD)</h3>
                    <p className="admin-muted">Permite calcular el equivalente en pesos cubanos en la web.</p>
                    <div className="admin-field">
                      <input
                        type="number"
                        step="any"
                        value={draftExchangeRate}
                        onChange={(e) => setDraftExchangeRate(e.target.value)}
                        placeholder="Ej. 320"
                      />
                    </div>
                    <button type="submit" className="admin-button" disabled={savingId === 'rate'}>
                      {savingId === 'rate' ? 'Guardando…' : 'Guardar tasa'}
                    </button>
                  </form>
                </div>

                <div className="admin-prices-list">
                  {services.map((service) => (
                    <div key={service.id} className="admin-price-row">
                      <div>
                        <h3>{service.title}</h3>
                        <p className="admin-muted">{service.description}</p>
                      </div>
                      <div className="admin-price-input-group">
                        <span>$</span>
                        <input
                          type="number"
                          step="any"
                          value={draftPrices[service.id] ?? ''}
                          onChange={(e) => setDraftPrices({ ...draftPrices, [service.id]: e.target.value })}
                        />
                        <span>USD</span>
                        <button
                          type="button"
                          className="admin-secondary-button"
                          onClick={() => saveServicePrice(service)}
                          disabled={savingId === `service:${service.id}`}
                        >
                          {savingId === `service:${service.id}` ? 'Guardando…' : 'Guardar'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!loadingData && activeTab === 'plans' && (
              <div className="admin-section">
                <h2>Planes de mantenimiento</h2>
                <div className="admin-prices-list">
                  {['monthly', 'annual'].map((planId) => (
                    <div key={planId} className="admin-price-row">
                      <div>
                        <h3>{planLabels[planId]}</h3>
                        <p className="admin-muted">Tarifa de soporte y mantenimiento {planId === 'monthly' ? 'mensual' : 'anual'}.</p>
                      </div>
                      <div className="admin-price-input-group">
                        <span>$</span>
                        <input
                          type="number"
                          step="any"
                          value={draftPlanPrices[planId] ?? ''}
                          onChange={(e) => setDraftPlanPrices({ ...draftPlanPrices, [planId]: e.target.value })}
                        />
                        <span>USD</span>
                        <button
                          type="button"
                          className="admin-secondary-button"
                          onClick={() => savePlanPrice(planId)}
                          disabled={savingId === `plan:${planId}`}
                        >
                          {savingId === `plan:${planId}` ? 'Guardando…' : 'Guardar'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
