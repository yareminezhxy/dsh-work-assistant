    async function requestApi(options) {
      let response
      try {
        response = await fetch(API_PATH, {
          credentials: 'same-origin',
          cache: 'no-store',
          ...options,
          headers: {
            accept: 'application/json',
            ...(options.headers || {}),
          },
        })
      } catch {
        throw new ApiError('network', 'network')
      }
      let payload
      try {
        payload = await response.json()
      } catch {
        payload = undefined
      }
      if (!response.ok || !payload || payload.ok !== true) {
        throw new ApiError(
          payload && typeof payload.error === 'string' ? payload.error : `HTTP ${response.status}`,
          payload && typeof payload.code === 'string' ? payload.code : 'request_failed',
        )
      }
      return payload
    }

    function fetchAssistantState() {
      return requestApi({ method: 'GET' })
    }

    function performAssistantAction(action, payload) {
      return requestApi({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, payload: payload || {} }),
      })
    }

    async function previewLocalFile(path) {
      const response = await requestApi({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'preview-local-file', payload: { path } }),
      })
      return response.preview
    }
