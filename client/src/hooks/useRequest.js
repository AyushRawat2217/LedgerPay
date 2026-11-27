import { useEffect, useState } from 'react'
import { request } from '../services/api.js'

export function useRequest(path) {
  const [state, setState] = useState({ loading: true, data: null, error: '' })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState({ loading: true, data: null, error: '' })
    request(path, { signal: controller.signal })
      .then(data => setState({ loading: false, data, error: '' }))
      .catch(error => {
        if (error.name !== 'AbortError') setState({ loading: false, data: null, error: error.message })
      })
    return () => controller.abort()
  }, [path, version])

  return { ...state, refresh: () => setVersion(value => value + 1) }
}
