import api from './api'

// Missions
export const missionsService = {
  getAll: () => api.get('/missions'),
  getBySlug: (slug: string) => api.get(`/missions/${slug}`),
  complete: (slug: string, data: { answers: Record<string, string>; score: number }) =>
    api.post(`/missions/${slug}/complete`, data),
}

// Village
export const villageService = {
  getMyVillage: () => api.get('/village'),
  getStudentVillage: (userId: string) => api.get(`/village/user/${userId}`),
  unlockBuilding: (buildingId: string) => api.post('/village/unlock-building', { buildingId }),
  update: (data: { name?: string; description?: string }) => api.post('/village/update', data),
}

// Daily Challenges
export const challengesService = {
  getToday: () => api.get('/challenges/today'),
  getAll: () => api.get('/challenges'),
  complete: (date: string, data: { score: number }) =>
    api.post('/challenges/complete', { date, ...data }),
}

// Avatars
export const avatarsService = {
  getAll: () => api.get('/avatars'),
  getById: (id: string) => api.get(`/avatars/${id}`),
  select: (avatarId: string) => api.post(`/avatars/select/${avatarId}`),
}

// STEM Fun Facts
export const funFactsService = {
  getRandom: (category?: string) => {
    const params = category ? `?category=${category}` : ''
    return api.get(`/fun-facts/random${params}`)
  },
  getAll: (page?: number, limit?: number, category?: string, difficulty?: number) => {
    const params = new URLSearchParams()
    if (page) params.append('page', String(page))
    if (limit) params.append('limit', String(limit))
    if (category) params.append('category', category)
    if (difficulty) params.append('difficulty', String(difficulty))
    const queryString = params.toString()
    return api.get(`/fun-facts${queryString ? '?' + queryString : ''}`)
  },
  getById: (id: string) => api.get(`/fun-facts/${id}`),
  like: (id: string) => api.post(`/fun-facts/${id}/like`),
}

export default {
  missions: missionsService,
  village: villageService,
  challenges: challengesService,
  avatars: avatarsService,
  funFacts: funFactsService,
}
