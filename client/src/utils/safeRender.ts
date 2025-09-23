/**
 * Utility functions for safely rendering values in React components
 * to prevent "Objects are not valid as a React child" errors
 */

/**
 * Safely converts any value to a string for React rendering
 */
export const safeString = (value: any): string => {
  if (value === null || value === undefined) {
    return '';
  }
  
  if (typeof value === 'string') {
    return value;
  }
  
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  
  if (typeof value === 'object') {
    // Handle specific object types
    if (value.label && typeof value.label === 'string') {
      return value.label;
    }
    
    if (value.text && typeof value.text === 'string') {
      return value.text;
    }
    
    if (value.name && typeof value.name === 'string') {
      return value.name;
    }
    
    // For other objects, return JSON string or empty string
    try {
      return JSON.stringify(value);
    } catch {
      return '[Object]';
    }
  }
  
  return String(value);
};

/**
 * Safely extracts text from an entity object
 */
export const safeEntityText = (entity: any): string => {
  if (!entity || typeof entity !== 'object') {
    return safeString(entity);
  }
  
  return safeString(entity.text || entity.label || entity.name || '');
};

/**
 * Safely extracts label from an entity object
 */
export const safeEntityLabel = (entity: any): string => {
  if (!entity || typeof entity !== 'object') {
    return '';
  }
  
  return safeString(entity.label || entity.type || '');
};

/**
 * Safely extracts sentiment data
 */
export const safeSentimentData = (sentiment: any): { label: string; score: number } => {
  if (!sentiment || typeof sentiment !== 'object') {
    return { label: '', score: 0 };
  }
  
  return {
    label: safeString(sentiment.label || ''),
    score: typeof sentiment.score === 'number' ? sentiment.score : 0
  };
};

/**
 * Safely renders any React child value
 */
export const safeRender = (value: any): React.ReactNode => {
  if (value === null || value === undefined) {
    return null;
  }
  
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  
  // If it's a React element, return it as is
  if (React.isValidElement && React.isValidElement(value)) {
    return value;
  }
  
  // For objects, convert to string
  return safeString(value);
};

// Re-export React for the safeRender function
import React from 'react';