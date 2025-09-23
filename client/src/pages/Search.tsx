import React, { useState } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import useSearch from '../hooks/useSearch';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'react-hot-toast';

const Search: React.FC = () => {
  const [query, setQuery] = useState('');
  const [documentType, setDocumentType] = useState('');
  const [department, setDepartment] = useState('');
  const [language, setLanguage] = useState('');
  
  const { results, isSearching, error, searchCount, searchDocuments, clearResults } = useSearch();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      toast.error('Please enter a search query');
      return;
    }

    const filters = {
      ...(documentType && { documentType }),
      ...(department && { department }),
      ...(language && { language })
    };

    try {
      await searchDocuments(query, filters);
      if (searchCount === 0 && !error) {
        toast('No documents found matching your search', { icon: 'ℹ️' });
      }
    } catch (error) {
      toast.error('Search failed');
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setDocumentType('');
    setDepartment('');
    setLanguage('');
    clearResults();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Search Documents</h1>
          <p className="text-gray-600">Find information across all your documents</p>
        </div>
        {results.length > 0 && (
          <Button variant="secondary" size="sm" onClick={handleClearSearch}>
            Clear Results
          </Button>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <Card>
          <Card.Body>
            <div className="text-center py-4">
              <div className="text-red-500 text-xl mb-2">⚠️</div>
              <p className="text-red-600">{error}</p>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Search Form */}
      <Card>
        <Card.Header>
          <h2 className="text-lg font-medium text-gray-900">Search Query</h2>
        </Card.Header>
        <Card.Body>
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                Search Query
              </label>
              <div className="flex space-x-4">
                <input
                  id="search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Enter keywords, phrases, or questions..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <Button
                  type="submit"
                  disabled={isSearching || !query.trim()}
                  loading={isSearching}
                  icon={!isSearching ? <span>🔍</span> : undefined}
                >
                  {isSearching ? 'Searching...' : 'Search'}
                </Button>
              </div>
            </div>

            {/* Search Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Document Type
                </label>
                <select 
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Types</option>
                  <option value="pdf">PDF</option>
                  <option value="docx">Word Document</option>
                  <option value="txt">Text File</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select 
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Categories</option>
                  <option value="contract">Contract</option>
                  <option value="report">Report</option>
                  <option value="invoice">Invoice</option>
                  <option value="manual">Manual</option>
                  <option value="policy">Policy</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="processing">Processing</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>
          </form>
        </Card.Body>
      </Card>

      {/* Search Results */}
      <Card>
        <Card.Header>
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">Search Results</h2>
            {searchCount > 0 && (
              <div className="text-sm text-gray-500">
                {searchCount} document{searchCount !== 1 ? 's' : ''} found
              </div>
            )}
          </div>
        </Card.Header>
        <Card.Body>
          {isSearching ? (
            <div className="text-center py-8">
              <LoadingSpinner size="lg" />
              <p className="text-gray-500 mt-4">Searching through your documents...</p>
            </div>
          ) : results.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {query ? 'No search results found' : 'Ready to search'}
              </h3>
              <p className="text-gray-500 mb-4">
                {query 
                  ? 'Try different keywords or adjust your filters'
                  : 'Enter keywords or phrases to search through your documents'
                }
              </p>
              <div className="text-sm text-gray-400">
                <p>Search tips:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Use specific keywords for better results</li>
                  <li>Try different variations of your search terms</li>
                  <li>Use filters to narrow down results</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((result, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-medium text-gray-900">{result.document.filename}</h3>
                        <Badge variant={
                          result.document.processingStatus === 'completed' ? 'success' :
                          result.document.processingStatus === 'failed' ? 'danger' :
                          result.document.processingStatus === 'processing' ? 'warning' : 'gray'
                        }>
                          {result.document.processingStatus}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                        {result.snippet}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span className="flex items-center">
                          📄 {result.document.fileType?.toUpperCase()}
                        </span>
                        <span className="flex items-center">
                          📅 {formatDistanceToNow(new Date(result.document.createdAt), { addSuffix: true })}
                        </span>
                        {result.document.qualityScore && result.document.qualityScore > 0 && (
                          <span className="flex items-center">
                            ⭐ Quality: {result.document.qualityScore.toFixed(1)}%
                          </span>
                        )}
                        <span className="flex items-center">
                          🎯 Relevance: {result.relevanceScore.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      <Button variant="secondary" size="sm">
                        View
                      </Button>
                      <Button variant="primary" size="sm">
                        Open
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Search Tips */}
      {!query && !isSearching && (
        <Card>
          <Card.Header>
            <h2 className="text-lg font-medium text-gray-900">Search Tips</h2>
          </Card.Header>
          <Card.Body>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl mb-3">🎯</div>
                <h3 className="font-medium text-gray-900 mb-2">Be Specific</h3>
                <p className="text-sm text-gray-600">
                  Use specific keywords and phrases for more accurate results
                </p>
              </div>
              
              <div className="text-center">
                <div className="text-3xl mb-3">🔍</div>
                <h3 className="font-medium text-gray-900 mb-2">Use Filters</h3>
                <p className="text-sm text-gray-600">
                  Narrow down results by document type, category, or status
                </p>
              </div>
              
              <div className="text-center">
                <div className="text-3xl mb-3">💡</div>
                <h3 className="font-medium text-gray-900 mb-2">Try Variations</h3>
                <p className="text-sm text-gray-600">
                  If you don't find what you're looking for, try different keywords
                </p>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  );
};

export default Search;