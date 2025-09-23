import { useState, useCallback } from 'react';
import { documentService } from '../services/api';
import { Document } from '../types';

interface SearchFilters {
  documentType?: string;
  department?: string;
  language?: string;
  dateFrom?: string;
  dateTo?: string;
}

interface SearchResult {
  document: Document;
  relevanceScore: number;
  snippet: string;
  matchedFields: string[];
}

interface UseSearchResult {
  results: SearchResult[];
  isSearching: boolean;
  error: string | null;
  searchCount: number;
  searchDocuments: (query: string, filters?: SearchFilters) => Promise<void>;
  clearResults: () => void;
}

const useSearch = (): UseSearchResult => {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchCount, setSearchCount] = useState(0);

  const handleSearch = useCallback(async (query: string, filters: SearchFilters = {}) => {
    if (!query.trim()) return;

    setIsSearching(true);
    setError(null);

    try {
      const response = await documentService.searchDocuments(query.trim(), 1, 20);

      // Transform the response to match our SearchResult interface
      const searchResults: SearchResult[] = response.documents?.map((doc: Document) => ({
        document: doc,
        relevanceScore: doc.qualityScore || 0,
        snippet: doc.extractedText?.substring(0, 200) + '...' || '',
        matchedFields: ['content']
      })) || [];

      setResults(searchResults);
      setSearchCount(response.total || 0);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Search failed');
      setResults([]);
      setSearchCount(0);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
    setSearchCount(0);
  }, []);

  return {
    results,
    isSearching,
    error,
    searchCount,
    searchDocuments: handleSearch,
    clearResults
  };
};

export default useSearch;