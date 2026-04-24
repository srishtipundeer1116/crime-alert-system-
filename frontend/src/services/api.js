import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const getCrimes = (params) => api.get('/crimes', { params })
export const getHotspots = () => api.get('/crimes/hotspots')
export const getStats = () => api.get('/crimes/stats')
export const checkAlert = (data) => api.post('/alert/check', data)
export const addCrime = (data) => api.post('/crimes/add', data)
export const seedData = () => api.post('/seed')

export default api
