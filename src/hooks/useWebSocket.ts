import { useEffect, useRef, useState } from 'react'

interface UseWebSocketOptions {
  onMessage?: (data: any) => void
  onError?: (error: Event) => void
  onOpen?: () => void
  onClose?: () => void
  reconnectAttempts?: number
  reconnectInterval?: number
}

export const useWebSocket = (url: string, options: UseWebSocketOptions = {}) => {
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const websocketRef = useRef<WebSocket | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const maxReconnectAttempts = options.reconnectAttempts ?? 5
  const reconnectInterval = options.reconnectInterval ?? 3000

  const connect = () => {
    try {
      const ws = new WebSocket(url)
      websocketRef.current = ws

      ws.onopen = () => {
        setIsConnected(true)
        setError(null)
        reconnectAttemptsRef.current = 0
        options.onOpen?.()
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          options.onMessage?.(data)
        } catch (err) {
          console.error('WebSocket message parsing error:', err)
        }
      }

      ws.onerror = (error) => {
        setError('WebSocket connection error')
        options.onError?.(error)
      }

      ws.onclose = () => {
        setIsConnected(false)
        options.onClose?.()

        // Attempt to reconnect
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          setTimeout(() => {
            reconnectAttemptsRef.current++
            connect()
          }, reconnectInterval)
        }
      }
    } catch (err) {
      setError('Failed to create WebSocket connection')
    }
  }

  const disconnect = () => {
    if (websocketRef.current) {
      websocketRef.current.close()
      websocketRef.current = null
    }
  }

  const sendMessage = (data: any) => {
    if (websocketRef.current && isConnected) {
      websocketRef.current.send(JSON.stringify(data))
    }
  }

  useEffect(() => {
    connect()
    return disconnect
  }, [url])

  return {
    isConnected,
    error,
    sendMessage,
    disconnect,
  }
}