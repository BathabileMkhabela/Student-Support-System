import api from "../utilities/axiosConfig";

const PRIORITY_TO_INT = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
const INT_TO_PRIORITY = { 1: "LOW", 2: "MEDIUM", 3: "HIGH", 4: "CRITICAL" };

// Normalise a ticket from the backend: convert Integer priority → String label
function normaliseTicket(ticket) {
  if (!ticket) return ticket;
  return {
    ...ticket,
    priority: INT_TO_PRIORITY[ticket.priority] ?? String(ticket.priority) ?? "MEDIUM",
    createdAt: ticket.createdAt ?? ticket.created_at,
    updatedAt: ticket.updatedAt ?? ticket.updated_at,
    assignedTo: ticket.assignedTo ?? ticket.assigned_to,
    createdBy: ticket.createdBy ?? ticket.created_by,
  };
}

class TicketService {
  handleError(error) {
    // Log the actual error for debugging
    console.error("API Error:", {
      status: error.response?.status,
      data: error.response?.data,
      config: error.config
    });
    
    if (error.response?.status === 401 || error.response?.status === 403) {
      return "Session expired. Please log in again.";
    }
    
    return (
      error.response?.data?.message ||
      error.response?.data ||
      error.message ||
      "An error occurred"
    );
  }

  async getTickets() {
    try {
      const response = await api.get("/api/tickets");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.content ?? [];
      return data.map(normaliseTicket);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getMyTickets() {
    try {
      const response = await api.get("/api/tickets/my");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.content ?? [];
      return data.map(normaliseTicket);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getAssignedTickets() {
    try {
      const response = await api.get("/api/tickets/assigned");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.content ?? [];
      return data.map(normaliseTicket);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateStatus(ticketId, status) {
    try {
      await api.put(`/api/tickets/${ticketId}/status`, null, { params: { status } });
      return true;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getTicketById(id) {
    try {
      const response = await api.get(`/api/tickets/${id}`);
      return normaliseTicket(response.data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createTicket(ticketData) {
    try {
      let payload;
      
      // Check if this is FormData (for attachments) - extract JSON fields
      if (ticketData instanceof FormData) {
        payload = {};
        for (let [key, value] of ticketData.entries()) {
          if (key !== "attachments" && key !== "files") {
            payload[key] = value;
          }
        }
      } else {
        payload = { ...ticketData };
      }
      
      console.log("Creating ticket with payload:", payload);
      
      // Send JSON payload
      const response = await api.post("/api/tickets", payload);
      const createdTicket = normaliseTicket(response.data);
      
      // After ticket creation, upload attachments separately if any
      if (ticketData instanceof FormData) {
        const attachments = [];
        for (let [key, value] of ticketData.entries()) {
          if (key === "attachments" || key === "files") {
            attachments.push(value);
          }
        }
        
        if (attachments.length > 0) {
          console.log(`Uploading ${attachments.length} attachments for ticket ${createdTicket.id}`);
          await this.uploadAttachments(createdTicket.id, attachments);
        }
      }
      
      return createdTicket;
    } catch (error) {
      console.error("Create ticket error:", error.response?.data);
      throw this.handleError(error);
    }
  }
  
  // Upload multiple attachments for a ticket
  async uploadAttachments(ticketId, files) {
    try {
      const uploadPromises = files.map(file => {
        const formData = new FormData();
        formData.append("file", file);
        return api.post(`/api/tickets/${ticketId}/attachments`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      });
      await Promise.all(uploadPromises);
      console.log("All attachments uploaded successfully");
    } catch (error) {
      console.error("Failed to upload attachments:", error);
      // Don't throw here - ticket was created successfully
      throw new Error("Ticket created but attachments failed to upload");
    }
  }

  async updateTicket(id, data) {
    try {
      const payload = { ...data };
      if (payload.priority && isNaN(payload.priority)) {
        payload.priority = PRIORITY_TO_INT[payload.priority] ?? 2;
      }
      const response = await api.patch(`/api/tickets/${id}`, payload);
      return normaliseTicket(response.data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async closeTicket(id) {
    try {
      await api.post(`/api/tickets/${id}/close`);
      return true;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async addComment(ticketId, message, isInternal = false) {
    try {
      const response = await api.post(`/api/tickets/${ticketId}/comments`, null, {
        params: { 
          message: message,
          internal: isInternal 
        }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getComments(ticketId) {
    try {
      const response = await api.get(`/api/tickets/${ticketId}/comments`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  async getAttachments(ticketId) {
    try {
      const response = await api.get(`/api/tickets/${ticketId}/attachments`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  async resolveTicket(ticketId) {
    try {
      await api.post(`/api/tickets/${ticketId}/resolve`);
      return true;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  async assignTicket(ticketId, staffId) {
    try {
      await api.post(`/api/tickets/${ticketId}/assign`, null, {
        params: { staffId }
      });
      return true;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  async rateTicket(ticketId, rating, feedback) {
    try {
      await api.post(`/api/tickets/${ticketId}/rating`, null, {
        params: { rating, feedback }
      });
      return true;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getAiSuggestion(subject, description) {
    try {
      const response = await api.post("/api/ai/tickets/analyze", {
        subject,
        description: description ?? subject,
      });
      return response.data; // TicketAiSuggestionDTO: { suggestedReply, ... }
    } catch (error) {
      throw this.handleError(error);
    }
  }
}

const ticketService = new TicketService();
export default ticketService;
export { PRIORITY_TO_INT, INT_TO_PRIORITY, normaliseTicket };