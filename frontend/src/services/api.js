import axios from 'axios'

// Only public frontend configuration belongs here. Authentication is handled
// by an HTTP-only cookie, so no token or secret is stored in this app.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
})

export default api
