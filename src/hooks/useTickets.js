import { useState } from 'react';
import api from '../utilities/axiosConfig';

export const useTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getTickets = async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/tickets', { params });
      setTickets(response.data.data.content || []);
      return response.data.data.content || [];
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch tickets');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getTicketById = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/tickets/${id}`);
      return response.data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch ticket');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createTicket = async (ticketData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/tickets', ticketData);
      return response.data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create ticket');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateTicket = async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(`/tickets/${id}`, data);
      return response.data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update ticket');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    tickets,
    loading,
    error,
    getTickets,
    getTicketById,
    createTicket,
    updateTicket
  };
};