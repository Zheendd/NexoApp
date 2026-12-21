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

function Admin({ services }) {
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

  const loadAdminData = async () => {
    const data = await fetchAdminData()
    if (data) applyAdminData(data)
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
      setMessage('Tasa de cambio actualizada. El catálogo convertirá los precios a CUP con este valor.')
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

  const signOut = async () => {
    if (!auth) return
    try {
      await signOut(auth)
    } catch (signOutError) {
      setError(`No se pudo cerrar sesión: ${signOutError.message}`)
    }
  }

  const isAdmin = Boolean(user)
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
            La versión publicada se compiló sin esta configuración de Firebase.
          </div>
        )}

        {firebaseConfigured && checkingSession && <p className="admin-muted">Verificando sesión…</p>}

        {firebaseConfigured && !checkingSession && !user && (
          <form className="admin-login" onSubmit={signIn}>
            <label>
              Correo electrónico
              <input autoComplete="username" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
            </label>
            <label>
              Contraseña
              <input autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
            </label>
            <button disabled={!email || !password} type="submit">Iniciar sesión</button>
            <p className="admin-muted">El acceso se gestiona mediante Firebase Auth; no hay registro público.</p>
          </form>
        )}

        {firebaseConfigured && !checkingSession && isAdmin && (
          <>
            <div className="admin-session">
              <span>Sesión: {user.email}</span>
              <div>
                <button className="admin-secondary-button" disabled={loadingData} onClick={() => {
                  setLoadingData(true)
                  loadAdminData()
                }} type="button">
                  {loadingData ? 'Actualizando…' : 'Actualizar datos'}
                </button>
                <button className="admin-secondary-button" onClick={signOut} type="button">Cerrar sesión</button>
              </div>
            </div>

            <form className="admin-rate-card" onSubmit={saveExchangeRate}>
              <div>
                <strong>Tasa del dólar</strong>
                <span>Indica cuántos CUP equivalen a 1 USD. La web la usará para convertir los precios.</span>
              </div>
              <label>
                <span>1 USD =</span>
                <input
                  aria-label="Tasa CUP por USD"
                  min="0.01"
                  onChange={(event) => setDraftExchangeRate(event.target.value)}
                  placeholder="Tasa en CUP"
                  step="0.01"
                  type="number"
                  value={draftExchangeRate}
                />
                <span>CUP</span>
              </label>
              <button disabled={savingId === 'rate'} type="submit">{savingId === 'rate' ? 'Guardando…' : 'Guardar tasa'}</button>
            </form>

            <div aria-label="Secciones de administración" className="admin-tabs" role="tablist">
              {tabs.map((tab) => (
                <button
                  aria-selected={activeTab === tab.id}
                  className={activeTab === tab.id ? 'is-active' : ''}
                  id={`tab-${tab.id}`}
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  role="tab"
                  type="button"
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'requests' && (
              <section aria-labelledby="tab-requests" className="admin-tab-content" role="tabpanel">
                <div className="admin-section-heading">
                  <div><h2>Solicitudes recibidas</h2><p>Los nuevos formularios de la web aparecen aquí.</p></div>
                </div>
                {loadingData && <p className="admin-muted">Cargando solicitudes…</p>}
                {!loadingData && !requests.length && <p className="admin-empty">Todavía no hay solicitudes. Cuando un cliente complete el formulario, la verás aquí.</p>}
                <div className="admin-request-list">
                  {requests.map((request) => (
                    <article className="admin-request-card" key={request.id}>
                      <div className="admin-request-top">
                        <div><h3>{request.customer_name}</h3><span>{request.created_at ? new Date(request.created_at).toLocaleString('es-CU') : ''}</span></div>
                        <select
                          aria-label={`Estado de solicitud de ${request.customer_name}`}
                          disabled={savingId === `request:${request.id}`}
                          onChange={(event) => updateRequestStatus(request, event.target.value)}
                          value={request.status || 'new'}
                        >
                          {requestStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                        </select>
                      </div>
                      <div className="admin-request-details">
                        <span><b>Servicio</b>{getServiceTitle(request.service_id)}</span>
                        <span><b>Plan</b>{planLabels[request.plan_id] ?? 'No seleccionado'}</span>
                        <span><b>Precio de referencia</b>{request.currency === 'CUP' && request.cup_per_usd
                          ? `${formatCup(Number(request.price_usd) * Number(request.cup_per_usd))} (${formatUsd(request.price_usd)})`
                          : formatUsd(request.price_usd)}</span>
                      </div>
                      {request.details && <p className="admin-request-message">{request.details}</p>}
                      <a className="admin-contact-link" href={`https://wa.me/${request.whatsapp ? request.whatsapp.replace(/\D/g, '') : ''}`} rel="noreferrer" target="_blank">
                        Contactar por WhatsApp · {request.whatsapp}
                      </a>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {activeTab === 'services' && (
              <section aria-labelledby="tab-services" className="admin-tab-content" role="tabpanel">
                <div className="admin-section-heading">
                  <div><h2>Servicios del catálogo</h2><p>Estos servicios y sus muestras se muestran en la página pública. Los precios se guardan en USD y se convierten a CUP con la tasa configurada.</p></div>
                </div>
                <div className="admin-price-list">
                  {services.map((service) => (
                    <form
                      className="admin-price-row"
                      key={service.id}
                      onSubmit={(event) => {
                        event.preventDefault()
                        saveServicePrice(service)
                      }}
                    >
                      <div className="admin-service-name"><strong>{service.title}</strong><span>{service.description}</span></div>
                      <div className="admin-price-controls">
                        <span>$</span>
                        <input
                          aria-label={`Precio USD de ${service.title}`}
                          min="0"
                          onChange={(event) => setDraftPrices((current) => ({ ...current, [service.id]: event.target.value }))}
                          step="0.01"
                          type="number"
                          value={draftPrices[service.id] ?? prices[service.id] ?? service.price}
                        />
                        <span>USD</span>
                        <small className="admin-price-equivalent">
                          {exchangeRate
                            ? `≈ ${formatCup(Number(draftPrices[service.id] ?? prices[service.id] ?? service.price) * Number(exchangeRate))}`
                            : 'Configura la tasa para ver CUP'}
                        </small>
                        <button disabled={savingId === `service:${service.id}`} type="submit">
                          {savingId === `service:${service.id}` ? 'Guardando…' : 'Guardar'}
                        </button>
                      </div>
                    </form>
                  ))}
                </div>
              </section>
            )}

            {activeTab === 'plans' && (
              <section aria-labelledby="tab-plans" className="admin-tab-content" role="tabpanel">
                <div className="admin-section-heading">
                  <div><h2>Planes de mantenimiento</h2><p>El proyecto incluye 3 meses. Configura los precios USD de las opciones mensuales y anuales posteriores.</p></div>
                </div>
                <div className="admin-price-list">
                  <div className="admin-price-row admin-included-row">
                    <div className="admin-service-name"><strong>3 meses incluidos</strong><span>Cambios y mantenimiento básico después del lanzamiento.</span></div>
                    <span className="admin-included-label">Incluido</span>
                  </div>
                  {[
                    { id: 'monthly', title: 'Plan mensual', period: 'por mes' },
                    { id: 'annual', title: 'Plan anual', period: 'por año' },
                  ].map((plan) => (
                    <form
                      className="admin-price-row"
                      key={plan.id}
                      onSubmit={(event) => {
                        event.preventDefault()
                        savePlanPrice(plan.id)
                      }}
                    >
                      <div className="admin-service-name"><strong>{plan.title}</strong><span>Precio de mantenimiento {plan.period}.</span></div>
                      <div className="admin-price-controls">
                        <span>$</span>
                        <input
                          aria-label={`Precio USD de ${plan.title}`}
                          min="0"
                          onChange={(event) => setDraftPlanPrices((current) => ({ ...current, [plan.id]: event.target.value }))}
                          step="0.01"
                          type="number"
                          value={draftPlanPrices[plan.id] ?? planPrices[plan.id]}
                        />
                        <span>USD</span>
                        <button disabled={savingId === `plan:${plan.id}`} type="submit">
                          {savingId === `plan:${plan.id}` ? 'Guardando…' : 'Guardar'}
                        </button>
                      </div>
                    </form>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {error && <p className="admin-feedback is-error" role="alert">{error}</p>}
        {message && <p className="admin-feedback is-success" role="status">{message}</p>}
      </section>
    </main>
  )
}

export default Admin
