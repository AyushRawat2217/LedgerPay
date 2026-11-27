import { useRef } from 'react'
import { request } from '../services/api.js'

export function useIdempotentMutation() {
  const pending = useRef(new Map())

  return async (path, body) => {
    const signature = JSON.stringify([path, body])
    const key = pending.current.get(signature) || crypto.randomUUID()
    pending.current.set(signature, key)
    try {
      const result = await request(path, { method: 'POST', body, key })
      pending.current.delete(signature)
      return result
    } catch (error) {
      if (error.status >= 400 && error.status < 500 && error.status !== 429) {
        pending.current.delete(signature)
      }
      throw error
    }
  }
}
