// src/hooks/useTickets.js
import { useState, useCallback } from "react";
import ticketService from "../services/ticketService";

export function useTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSessionExpiry = useCallback(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.dispatchEvent(new Event("authChange"));
    if (!window.location.pathname.includes('/login')) {
      window.location.assign("/login");
    }
  }, []);

  const getTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ticketService.getTickets();
      const list = Array.isArray(data) ? data : [];
      setTickets(list);
      return list;
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return null;
      }
      const msg = typeof err === "string" ? err : "Failed to load tickets.";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleSessionExpiry]);

  const getMyTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ticketService.getMyTickets();
      const list = Array.isArray(data) ? data : [];
      setTickets(list);
      return list;
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return null;
      }
      const msg = typeof err === "string" ? err : "Failed to load tickets.";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleSessionExpiry]);

  const getTicketById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      return await ticketService.getTicketById(id);
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return null;
      }
      setError(typeof err === "string" ? err : "Failed to load ticket.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleSessionExpiry]);

  const createTicket = useCallback(async (ticketData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await ticketService.createTicket(ticketData);
      await getTickets();
      return result;
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return null;
      }
      setError(typeof err === "string" ? err : "Failed to create ticket.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [getTickets, handleSessionExpiry]);

  const updateTicket = useCallback(async (id, patchData) => {
    setLoading(true);
    setError(null);
    try {
      const data = await ticketService.updateTicket(id, patchData);
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)));
      return data;
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return null;
      }
      setError(typeof err === "string" ? err : "Failed to update ticket.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleSessionExpiry]);

  const closeTicket = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      await ticketService.closeTicket(id);
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status: "CLOSED" } : t)));
      return true;
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return null;
      }
      setError(typeof err === "string" ? err : "Failed to close ticket.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleSessionExpiry]);

  const addComment = useCallback(async (ticketId, message, isInternal = false) => {
    setLoading(true);
    setError(null);
    try {
      const result = await ticketService.addComment(ticketId, message, isInternal);
      return result;
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return null;
      }
      setError(typeof err === "string" ? err : "Failed to add comment.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleSessionExpiry]);
  
  const resolveTicket = useCallback(async (ticketId) => {
    setLoading(true);
    setError(null);
    try {
      await ticketService.resolveTicket(ticketId);
      return true;
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return false;
      }
      setError(typeof err === "string" ? err : "Failed to resolve ticket.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [handleSessionExpiry]);
  
  const assignTicket = useCallback(async (ticketId, staffId) => {
    setLoading(true);
    setError(null);
    try {
      await ticketService.assignTicket(ticketId, staffId);
      return true;
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return false;
      }
      setError(typeof err === "string" ? err : "Failed to assign ticket.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [handleSessionExpiry]);
  
  const rateTicket = useCallback(async (ticketId, rating, feedback) => {
    setLoading(true);
    setError(null);
    try {
      await ticketService.rateTicket(ticketId, rating, feedback);
      return true;
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return false;
      }
      setError(typeof err === "string" ? err : "Failed to rate ticket.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [handleSessionExpiry]);

  const getComments = useCallback(async (ticketId) => {
    try {
      return await ticketService.getComments(ticketId);
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return null;
      }
      return null;
    }
  }, [handleSessionExpiry]);

  const getAttachments = useCallback(async (ticketId) => {
    try {
      return await ticketService.getAttachments(ticketId);
    } catch (err) {
      if (err === "SESSION_EXPIRED") {
        handleSessionExpiry();
        return null;
      }
      return null;
    }
  }, [handleSessionExpiry]);

  return {
    tickets,
    loading,
    error,
    getTickets,
    getMyTickets,
    getTicketById,
    createTicket,
    updateTicket,
    closeTicket,
    addComment,
    getComments,
    getAttachments,
    resolveTicket,
    assignTicket,
    rateTicket
  };
}