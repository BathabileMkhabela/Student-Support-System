import api from "../utilities/axiosConfig";

class KnowledgeBaseService {
  async searchArticles(query = '') {
    try {
      const q = query.trim();
      const response = await api.get('/api/kb/search', { params: { query: q } });
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ── Semantic / AI search (vector similarity, returns top 3) ──────────
  async semanticSearch(query) {
    try {
      const response = await api.get('/api/kb/semantic-search', {
        params: { query: query.trim() },
      });
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ── Get single article by id ─────────────────────────────────────────
  async getArticleById(id) {
    try {
      const response = await api.get(`/api/kb/articles/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ── Create article ────────────────────────────────────────────────────
  async createArticle(data) {
    try {
      const response = await api.post('/api/kb/articles', data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ── Update article ────────────────────────────────────────────────────
  async updateArticle(id, data) {
    try {
      const response = await api.put(`/api/kb/articles/${id}`, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ── Delete article ────────────────────────────────────────────────────
  async deleteArticle(id) {
    try {
      await api.delete(`/api/kb/articles/${id}`);
      return true;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ── Rate article (helpful = true | false) ────────────────────────────
  // Backend: POST /api/kb/articles/{id}/rate?helpful=true
  async rateArticle(id, helpful) {
    try {
      await api.post(`/api/kb/articles/${id}/rate`, null, {
        params: { helpful },
      });
      return true;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ── Error handler ─────────────────────────────────────────────────────
  handleError(error) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      return 'Session expired. Please log in again.';
    }
    return (
      error.response?.data?.message ||
      error.response?.data ||
      error.message ||
      'An error occurred'
    );
  }
}

const knowledgeBaseService = new KnowledgeBaseService();
export default knowledgeBaseService;