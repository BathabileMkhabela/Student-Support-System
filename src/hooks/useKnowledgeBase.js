// src/hooks/useKnowledgeBase.js
//
// React hook for all Knowledge Base operations.
// Uses knowledgeBaseService — never calls the API directly.

import { useState, useCallback } from 'react';
import knowledgeBaseService from '../services/knowledgeBaseService';

export function useKnowledgeBase() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [rated, setRated]       = useState({}); // { articleId: true | false }

  // ── Text search (or load all when query is empty) ─────────────────────
  const searchArticles = useCallback(async (query = '') => {
    setLoading(true);
    setError(null);
    try {
      const data = await knowledgeBaseService.searchArticles(query);
      setArticles(data);
      return data;
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Failed to load articles.';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Semantic / AI search ──────────────────────────────────────────────
  const semanticSearch = useCallback(async (query) => {
    setLoading(true);
    setError(null);
    try {
      const data = await knowledgeBaseService.semanticSearch(query);
      setArticles(data);
      return data;
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Semantic search failed.';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Get single article by id ──────────────────────────────────────────
  const getArticleById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      return await knowledgeBaseService.getArticleById(id);
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Failed to load article.';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Rate article ──────────────────────────────────────────────────────
  // Prevents re-rating the same article in the same session.
  const rateArticle = useCallback(async (id, helpful) => {
    if (rated[id] !== undefined) return false; // already rated
    try {
      await knowledgeBaseService.rateArticle(id, helpful);
      setRated(prev => ({ ...prev, [id]: helpful }));
      return true;
    } catch (err) {
      console.error('useKnowledgeBase: rateArticle failed', err);
      return false;
    }
  }, [rated]);

  return {
    articles,
    loading,
    error,
    rated,
    searchArticles,
    semanticSearch,
    getArticleById,
    rateArticle,
  };
}