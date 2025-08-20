// apiService.js
import axios from 'axios';

const API_BASE_URL = 'https://gss-initiative-api-bsgscaf2a0c9cbcq.eastus-01.azurewebsites.net/api'; // your API URL

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Generic CRUD operations
const createCRUDService = (endpoint) => ({
  getAll: () => api.get(endpoint),
  getById: (id) => api.get(`${endpoint}/${id}`),
  create: (data) => api.post(endpoint, data),
  update: (id, data) => api.put(`${endpoint}/${id}`, data),
  delete: (id) => api.delete(`${endpoint}/${id}`),
});

// Entity services
export const programsService = createCRUDService('/programs');
export const initiativesService = createCRUDService('/initiatives');
export const engineersService = createCRUDService('/engineers');
export const competenciesService = createCRUDService('/competencies');
export const demandsService = createCRUDService('/demands');
export const allocationsService = createCRUDService('/allocations');
export const rolesService = createCRUDService('/roles');

// Combined data service for dashboard
export const dataService = {
  getAllData: async () => {
    try {
      const [
        programsRes,
        initiativesRes,
        engineersRes,
        competenciesRes,
        demandsRes,
        allocationsRes,
        rolesRes
      ] = await Promise.all([
        programsService.getAll(),
        initiativesService.getAll(),
        engineersService.getAll(),
        competenciesService.getAll(),
        demandsService.getAll(),
        allocationsService.getAll(),
        rolesService.getAll(),
      ]);

      return {
        programs: programsRes.data,
        initiatives: initiativesRes.data,
        engineers: engineersRes.data,
        competencies: competenciesRes.data,
        demand: demandsRes.data,
        allocations: allocationsRes.data,
        roles: rolesRes.data,
        engineerRoles: [] // if needed
      };
    } catch (error) {
      console.error('Error fetching data:', error);
      throw error;
    }
  }
};

export default api;