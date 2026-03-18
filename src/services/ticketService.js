import api from "./api";

class TicketService {
  // Get all tickets with optional filters
  async getTickets(params = {}) {
    try {
      const response = await api.get("/tickets", { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Get single ticket by ID
  async getTicketById(id) {
    try {
      const response = await api.get(`/tickets/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Create new ticket
  async createTicket(ticketData) {
    try {
      const response = await api.post("/tickets", ticketData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Update ticket
  async updateTicket(id, data) {
    try {
      const response = await api.patch(`/tickets/${id}`, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Add comment to ticket
  async addComment(ticketId, comment) {
    try {
      const response = await api.post(`/tickets/${ticketId}/comments`, { text: comment });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  handleError(error) {
    return error.response?.data?.message || error.message || "An error occurred";
  }
}

export default new TicketService();
