const API_URL = 'http://localhost:3001/api';

class PortfolioService {
  // Helper para manejar respuestas
  async handleResponse(response) {
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error en la petición');
    }
    return response.json();
  }

  // Obtener todas las cryptos
  async getAll() {
    try {
      const response = await fetch(`${API_URL}/portfolio`);
      return this.handleResponse(response);
    } catch (error) {
      console.error('Error fetching portfolio:', error);
      throw error;
    }
  }

  // Obtener una crypto
  async getOne(id) {
    const response = await fetch(`${API_URL}/portfolio/${id}`);
    return this.handleResponse(response);
  }

  // Crear nueva crypto
  async create(cryptoData) {
    const response = await fetch(`${API_URL}/portfolio`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cryptoData),
    });
    return this.handleResponse(response);
  }

  // Actualizar crypto
  async update(id, cryptoData) {
    const response = await fetch(`${API_URL}/portfolio/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cryptoData),
    });
    return this.handleResponse(response);
  }

  // Actualizar solo cantidad
  async updateAmount(id, amount) {
    const response = await fetch(`${API_URL}/portfolio/${id}/amount`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount }),
    });
    return this.handleResponse(response);
  }

  // Eliminar crypto
  async delete(id) {
    const response = await fetch(`${API_URL}/portfolio/${id}`, {
      method: 'DELETE',
    });
    return this.handleResponse(response);
  }

  // Obtener estadísticas
  async getStats() {
    const response = await fetch(`${API_URL}/portfolio/stats/summary`);
    return this.handleResponse(response);
  }
}

export default new PortfolioService();