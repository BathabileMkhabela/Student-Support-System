import { useState, useCallback } from "react";
import ticketService from "../services/ticketService";
import { toast } from "react-toastify";

export const useTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentTicket, setCurrentTicket] = useState(null);

  const getTickets = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ticketService.getTickets(params);
      const ticketList = response.data?.content || response.data || response || [];
      setTickets(ticketList);
      return ticketList;
    } catch (err) {
      setError(err.toString());
      toast.error("Failed to fetch tickets");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getTicketById = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ticketService.getTicketById(id);
      const ticket = response.data || response;
      setCurrentTicket(ticket);
      return ticket;
    } catch (err) {
      setError(err.toString());
      toast.error("Failed to fetch ticket");
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createTicket = async (ticketData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ticketService.createTicket(ticketData);
      const newTicket = response.data || response;
      toast.success("Ticket created successfully");
      return newTicket;
    } catch (err) {
      setError(err.toString());
      toast.error(err.toString());
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateTicket = async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ticketService.updateTicket(id, data);
      const updated = response.data || response;
      
      // Update the ticket in the list if it exists
      setTickets(prev => prev.map(t => t.id === id ? updated : t));
      if (currentTicket?.id === id) setCurrentTicket(updated);
      
      toast.success("Ticket updated successfully");
      return updated;
    } catch (err) {
      setError(err.toString());
      toast.error(err.toString());
      return null;
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (ticketId, comment) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ticketService.addComment(ticketId, comment);
      toast.success("Comment added");
      return response.data || response;
    } catch (err) {
      setError(err.toString());
      toast.error(err.toString());
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    tickets,
    currentTicket,
    loading,
    error,
    getTickets,
    getTicketById,
    createTicket,
    updateTicket,
    addComment,
  };
};
