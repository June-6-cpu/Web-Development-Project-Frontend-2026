import { useEffect, useRef, useState } from 'react'
import './AiAssistant.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5151'
const CHAT_BASE_URL = import.meta.env.VITE_CHAT_BASE_URL || 'http://localhost:3002'
const TOKEN_KEY = 'talabat_ai_token'
const USER_KEY = 'talabat_ai_user'
const GREETING = {
  role: 'assistant',
  content: 'Hi! I’m your AI food-ordering assistant. I can help you find restaurants, explore menus, manage your cart, and make recommendations.',
}

async function request(baseUrl, path, { token, ...options } = {}) {
  const headers = new Headers(options.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')

  const response = await fetch(`${baseUrl}${path}`, { ...options, headers })
  const body = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(body?.message || body?.error || `Request failed (${response.status}).`)
    error.status = response.status
    throw error
  }
  return body
}

function getRole(user) {
  return (user?.role ?? user?.Role ?? '').toLowerCase()
}

function LoginForm({ onLogin, busy, error }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function submit(event) {
    event.preventDefault()
    await onLogin(email, password)
  }

  return (
    <form className="assistant-login" onSubmit={submit}>
      <div className="assistant-mark">AI</div>
      <p className="assistant-eyebrow">YOUR FOOD COMPANION</p>
      <h2>Meet your AI Assistant</h2>
      <p className="assistant-muted">Sign in to get personalized help with restaurants, menus, and your cart.</p>
      {error && <div className="assistant-alert" role="alert">{error}</div>}
      <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      <button className="assistant-primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  )
}

function AiAssistant({ onClose, authToken, authUser }) {
  const [token, setToken] = useState(() => authToken ?? sessionStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => {
    if (authUser) return authUser
    try {
      return JSON.parse(sessionStorage.getItem(USER_KEY) || 'null')
    } catch {
      return null
    }
  })
  const [checkingSession, setCheckingSession] = useState(() => Boolean(authToken || sessionStorage.getItem(TOKEN_KEY)))
  const [loginBusy, setLoginBusy] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(() => Boolean(authToken || sessionStorage.getItem(TOKEN_KEY)))
  const [messages, setMessages] = useState([GREETING])
  const [cart, setCart] = useState(null)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (!token) return undefined

    let active = true
    request(API_BASE_URL, '/api/auth/me', { token })
      .then((currentUser) => {
        if (!active) return
        if (getRole(currentUser) !== 'customer') {
          sessionStorage.removeItem(TOKEN_KEY)
          sessionStorage.removeItem(USER_KEY)
          setToken(null)
          setUser(null)
          setError('Please sign in with a customer account to use the AI Assistant.')
          return
        }
        setUser(currentUser)
        sessionStorage.setItem(USER_KEY, JSON.stringify(currentUser))
      })
      .catch((sessionError) => {
        if (!active) return
        if (sessionError.status === 401) {
          sessionStorage.removeItem(TOKEN_KEY)
          sessionStorage.removeItem(USER_KEY)
          setToken(null)
          setUser(null)
        }
        setError(sessionError.message)
      })
      .finally(() => {
        if (active) setCheckingSession(false)
      })

    return () => { active = false }
  }, [token])

  useEffect(() => {
    if (!token) return undefined

    let active = true
    request(CHAT_BASE_URL, '/api/chat/history', { token })
      .then((history) => {
        if (!active) return
        const restored = history.map((message) => ({
          role: message.role,
          content: message.content,
        }))
        setMessages(restored.length ? restored : [GREETING])
      })
      .catch((historyError) => {
        if (active) setError(historyError.message)
      })
      .finally(() => {
        if (active) setHistoryLoading(false)
      })

    return () => { active = false }
  }, [token])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function login(email, password) {
    setLoginBusy(true)
    setError('')
    try {
      const result = await request(API_BASE_URL, '/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      const nextToken = result?.token ?? result?.Token
      const nextUser = result?.user ?? result?.User
      if (!nextToken || !nextUser) throw new Error('The server returned an invalid login response.')
      if (getRole(nextUser) !== 'customer') {
        throw new Error('Please sign in with a customer account to use the AI Assistant.')
      }
      sessionStorage.setItem(TOKEN_KEY, nextToken)
      sessionStorage.setItem(USER_KEY, JSON.stringify(nextUser))
      setHistoryLoading(true)
      setToken(nextToken)
      setUser(nextUser)
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setLoginBusy(false)
    }
  }

  function signOut() {
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
    setCart(null)
    setMessages([GREETING])
    setHistoryLoading(false)
    setError('')
  }

  async function sendMessage(event, message = draft) {
    event?.preventDefault()
    const text = message.trim()
    if (!text || sending || !token) return

    setError('')
    setSending(true)
    setMessages((current) => [...current, { role: 'user', content: text }])
    setDraft('')
    try {
      const result = await request(CHAT_BASE_URL, '/api/chat', {
        token,
        method: 'POST',
        body: JSON.stringify({ message: text }),
      })
      setMessages((current) => [...current, { role: 'assistant', content: result.reply }])
      setCart(result.cart)
    } catch (chatError) {
      setError(chatError.message)
      if (chatError.status === 401) signOut()
    } finally {
      setSending(false)
    }
  }

  const cartItems = cart?.items ?? cart?.Items ?? []
  const cartTotal = cart?.total ?? cart?.Total

  return (
    <div className="assistant-overlay" role="dialog" aria-modal="true" aria-labelledby="assistant-title">
      <section className="assistant-window">
        <header className="assistant-topbar">
          <div className="assistant-brand">
            <span className="assistant-brand-mark">AI</span>
            <div><strong id="assistant-title">AI Assistant</strong><span>Here to help with your food order</span></div>
          </div>
          <div className="assistant-top-actions">
            {user && <><span className="assistant-user-name">{user.fullName ?? user.FullName}</span>{(!authToken || token !== authToken) && <button className="assistant-text-button" onClick={signOut}>Sign out</button>}</>}
            <button className="assistant-close" aria-label="Close AI Assistant" onClick={onClose}>×</button>
          </div>
        </header>

        {checkingSession ? (
          <div className="assistant-loading">Checking your session…</div>
        ) : !token || !user ? (
          <LoginForm onLogin={login} busy={loginBusy} error={error} />
        ) : (
          <div className="assistant-workspace">
            <main className="assistant-chat">
              <div className="assistant-chat-heading">
                <div><p className="assistant-eyebrow">TALABAT FOOD ASSISTANT</p><h2>What are you craving?</h2></div>
                <span className="assistant-online"><i />AI online</span>
              </div>
              {error && <div className="assistant-inline-alert" role="alert">{error}</div>}
              <div className="assistant-messages" aria-live="polite">
                {historyLoading && <p className="assistant-history-loading">Loading your conversation…</p>}
                {messages.map((message, index) => (
                  <article className={`assistant-message ${message.role === 'user' ? 'mine' : ''}`} key={`${index}-${message.role}`}>
                    {message.role !== 'user' && <span className="assistant-avatar">AI</span>}
                    <div className="assistant-message-body">
                      <span>{message.role === 'user' ? 'You' : 'AI Assistant'}</span>
                      <p>{message.content}</p>
                    </div>
                  </article>
                ))}
                {sending && <article className="assistant-message"><span className="assistant-avatar">AI</span><div className="assistant-typing">Thinking…</div></article>}
                <div ref={messagesEndRef} />
              </div>
              <div className="assistant-suggestions" aria-label="Suggested questions">
                {['Find a restaurant', 'Show my cart', 'Recommend something'].map((suggestion) => (
                  <button key={suggestion} disabled={sending} onClick={() => sendMessage(null, suggestion)}>{suggestion}</button>
                ))}
              </div>
              <form className="assistant-compose" onSubmit={sendMessage}>
                <textarea aria-label="Message the AI Assistant" maxLength="4000" required value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about restaurants, menus, or your cart…" />
                <div><span>Don’t share card numbers or verification codes.</span><button className="assistant-primary" type="submit" disabled={sending || !draft.trim()}>{sending ? 'Sending…' : 'Send'}</button></div>
              </form>
            </main>
            <aside className="assistant-cart">
              <div className="assistant-cart-heading"><span className="assistant-cart-icon">▱</span><div><h3>Your cart</h3><span>Updated with your conversation</span></div></div>
              {cart ? (
                <>
                  {cartItems.length ? (
                    <div className="assistant-cart-items">
                      {cartItems.map((item, index) => (
                        <div className="assistant-cart-item" key={item.menuItemId ?? item.MenuItemId ?? index}>
                          <span>{item.title ?? item.Title ?? item.name ?? item.Name ?? 'Menu item'} × {item.quantity ?? item.Quantity ?? 1}</span>
                          {(item.lineTotal ?? item.LineTotal) != null && <strong>${Number(item.lineTotal ?? item.LineTotal).toFixed(2)}</strong>}
                        </div>
                      ))}
                    </div>
                  ) : <p className="assistant-cart-empty">Your cart is empty.</p>}
                  {cartTotal != null && <div className="assistant-cart-total"><span>Total</span><strong>${Number(cartTotal).toFixed(2)}</strong></div>}
                </>
              ) : (
                <p className="assistant-cart-empty">Ask the assistant about your cart to see it here.</p>
              )}
              <div className="assistant-cart-note">Cart changes are made only when you explicitly ask.</div>
            </aside>
          </div>
        )}
      </section>
    </div>
  )
}

export default AiAssistant
