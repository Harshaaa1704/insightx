import { Document } from '../types';

/**
 * Validates if a document object is safe for rendering
 */
export const isValidDocument = (document: any): document is Document => {
  if (!document || typeof document !== 'object') {
    return false;
  }

  // Check for required fields
  if (!document.id || !document.filename) {
    return false;
  }

  return true;
};

/**
 * Sanitizes a document object to ensure all properties are safe for rendering
 */
export const sanitizeDocument = (document: any): Document | null => {
  if (!isValidDocument(document)) {
    return null;
  }

  return {
    ...document,
    // Ensure string fields are strings
    id: String(document.id || ''),
    _id: String(document._id || document.id || ''),
    filename: String(document.filename || ''),
    originalName: String(document.originalName || document.filename || ''),
    fileType: String(document.fileType || ''),
    processingStatus: document.processingStatus || 'pending',
    extractedText: document.extractedText ? String(document.extractedText) : undefined,
    summary: document.summary ? String(document.summary) : undefined,
    documentCategory: document.documentCategory ? String(document.documentCategory) : undefined,
    errorMessage: document.errorMessage ? String(document.errorMessage) : undefined,
    uploadedBy: document.uploadedBy ? String(document.uploadedBy) : undefined,
    
    // Ensure numeric fields are numbers
    fileSize: Number(document.fileSize) || 0,
    processingTime: Number(document.processingTime) || 0,
    qualityScore: Number(document.qualityScore) || 0,
    
    // Ensure date fields are strings
    createdAt: String(document.createdAt || new Date().toISOString()),
    updatedAt: String(document.updatedAt || new Date().toISOString()),
    
    // Sanitize complex objects
    entities: Array.isArray(document.entities) 
      ? document.entities.map(entity => ({
          text: String(entity?.text || ''),
          label: String(entity?.label || ''),
          confidence: Number(entity?.confidence) || 0
        }))
      : undefined,
      
    sentiment: document.sentiment && typeof document.sentiment === 'object'
      ? {
          label: String(document.sentiment.label || ''),
          score: Number(document.sentiment.score) || 0
        }
      : undefined,
      
    keyMetrics: document.keyMetrics && typeof document.keyMetrics === 'object'
      ? {
          numbersFound: Number(document.keyMetrics.numbersFound) || 0,
          percentagesFound: Number(document.keyMetrics.percentagesFound) || 0,
          currencyAmounts: Number(document.keyMetrics.currencyAmounts) || 0,
          sampleNumbers: Array.isArray(document.keyMetrics.sampleNumbers) 
            ? document.keyMetrics.sampleNumbers.map(String)
            : [],
          samplePercentages: Array.isArray(document.keyMetrics.samplePercentages)
            ? document.keyMetrics.samplePercentages.map(String)
            : [],
          sampleCurrencies: Array.isArray(document.keyMetrics.sampleCurrencies)
            ? document.keyMetrics.sampleCurrencies.map(String)
            : []
        }
      : undefined,
      
    metadata: document.metadata || undefined,
    fileUrl: document.fileUrl ? String(document.fileUrl) : undefined,
    processingDuration: document.processingDuration ? String(document.processingDuration) : undefined
  };
};

/**
 * Logs document validation errors for debugging
 */
export const logDocumentValidation = (document: any, context: string) => {
  console.log(`[${context}] Document validation:`, {
    isObject: typeof document === 'object',
    hasId: Boolean(document?.id),
    hasFilename: Boolean(document?.filename),
    hasEntities: Boolean(document?.entities),
    hasSentiment: Boolean(document?.sentiment),
    sentimentType: typeof document?.sentiment,
    sentimentLabel: document?.sentiment?.label,
    sentimentLabelType: typeof document?.sentiment?.label,
    entitiesLength: Array.isArray(document?.entities) ? document?.entities.length : 'not array'
  });
};