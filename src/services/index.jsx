import axiosClient from './Api'

const apiService = {
  post: (url, data, onSuccess, onError, onFinally, config) => {
    axiosClient
      .post(url, data, config)
      .then(response => {
        if (response.status === 200 && onSuccess) {
          onSuccess(response.data)
        } else {
          if (onError) {
            onError(response.errors)
          }
        }
      })
      .catch(error => {
        if (onError) {
          onError(error)
        }
      })
      .finally(() => {
        if (onFinally) {
          onFinally()
        }
      })
  },

  put: (url, data, onSuccess, onError, onFinally, config) => {
    axiosClient
      .put(url, data, config)
      .then(response => {
        if (response.status === 200 && onSuccess) {
          onSuccess(response.data)
        } else {
          if (onError) {
            onError(response.errors)
          }
        }
      })
      .catch(error => {
        if (onError) {
          onError(error)
        }
      })
      .finally(() => {
        if (onFinally) {
          onFinally()
        }
      })
  },

  delete: (url, onSuccess, onError, onFinally) => {
    axiosClient
      .delete(url)
      .then(response => {
        if (response.status === 200 && onSuccess) {
          onSuccess(response.data)
        } else {
          if (onError) {
            onError(response.errors)
          }
        }
      })
      .catch(error => {
        if (onError) {
          onError(error)
        }
      })
      .finally(() => {
        if (onFinally) {
          onFinally()
        }
      })
  },
  patch: (url, data, onSuccess, onError, onFinally) => {
    axiosClient
      .patch(url, data)
      .then(response => {
        if (response.status === 200 && onSuccess) {
          onSuccess(response.data)
        } else {
          if (onError) {
            onError(response.errors)
          }
        }
      })
      .catch(error => {
        if (onError) {
          onError(error)
        }
      })
      .finally(() => {
        if (onFinally) {
          onFinally()
        }
      })
  }
}

export default apiService
