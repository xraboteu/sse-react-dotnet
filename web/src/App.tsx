import { useState, useEffect, useRef } from 'react'

interface EventData {
  type: string
  value: number
  at: string
}

interface Message {
  id: number
  data: EventData
  receivedAt: string
}

function App() {
  const [connected, setConnected] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [eventCount, setEventCount] = useState(0)
  const eventSourceRef = useRef<EventSource | null>(null)

  const connect = () => {
    if (eventSourceRef.current) {
      return
    }

    const eventSource = new EventSource('http://localhost:5000/api/events')
    eventSourceRef.current = eventSource

    eventSource.addEventListener('message', (event) => {
      try {
        const data: EventData = JSON.parse(event.data)
        const message: Message = {
          id: parseInt(event.lastEventId || '0'),
          data,
          receivedAt: new Date().toISOString()
        }

        setMessages((prev) => {
          const updated = [message, ...prev]
          return updated.slice(0, 50)
        })
        setEventCount((prev) => prev + 1)
      } catch (error) {
        console.error('Erreur lors du parsing du message:', error)
      }
    })

    eventSource.onerror = (error) => {
      console.warn('Erreur EventSource (reconnexion automatique):', error)
    }

    setConnected(true)
  }

  const disconnect = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
      eventSourceRef.current = null
      setConnected(false)
    }
  }

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
    }
  }, [])

  return (
    <div className="container">
      <header>
        <h1>SSE Demo - Server-Sent Events</h1>
        <p>Démonstration de temps réel avec React et ASP.NET Core</p>
      </header>

      <div className="controls">
        <button onClick={connect} disabled={connected}>
          Connect
        </button>
        <button onClick={disconnect} disabled={!connected}>
          Disconnect
        </button>
        <div className="status">
          <span className={`status-indicator ${connected ? 'connected' : 'disconnected'}`}></span>
          <span>{connected ? 'Connecté' : 'Déconnecté'}</span>
        </div>
        <div className="counter">
          <strong>Événements reçus :</strong> {eventCount}
        </div>
      </div>

      <div className="messages-container">
        <h2>Messages ({messages.length})</h2>
        <div className="messages-list">
          {messages.length === 0 ? (
            <p className="empty">Aucun message reçu. Cliquez sur "Connect" pour démarrer.</p>
          ) : (
            messages.map((msg) => (
              <div key={`${msg.id}-${msg.receivedAt}`} className="message">
                <div className="message-header">
                  <span className="message-id">ID: {msg.id}</span>
                  <span className="message-time">{new Date(msg.receivedAt).toLocaleTimeString()}</span>
                </div>
                <div className="message-body">
                  <div><strong>Type:</strong> {msg.data.type}</div>
                  <div><strong>Value:</strong> {msg.data.value}</div>
                  <div><strong>At:</strong> {new Date(msg.data.at).toLocaleString()}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default App

