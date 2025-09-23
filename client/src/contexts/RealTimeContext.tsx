import React, { createContext, useContext, useEffect, useState, ReactNode, useRef, useCallback } from 'react';
import { websocketService, WebSocketMessage } from '../services/websocket';
import { Document } from '../types';

interface RealTimeContextType {
  connectionStatus: 'connecting' | 'open' | 'closed';
  subscribeToDocument: (documentId: string, callback: (update: DocumentUpdate) => void) => () => void;
  subscribeToDocumentUpdates: (callback: (update: DocumentUpdate) => void) => () => void;
}

export interface DocumentUpdate {
  documentId: string;
  status?: Document['processingStatus'];
  progress?: number;
  message?: string;
  summary?: string;
  qualityScore?: number;
  error?: string;
}

const RealTimeContext = createContext<RealTimeContextType | undefined>(undefined);

interface RealTimeProviderProps {
  children: ReactNode;
}

export const RealTimeProvider: React.FC<RealTimeProviderProps> = ({ children }) => {
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'open' | 'closed'>('connecting');
  const documentCallbacksRef = useRef<Map<string, Set<(update: DocumentUpdate) => void>>>(new Map());
  const generalCallbacksRef = useRef<Set<(update: DocumentUpdate) => void>>(new Set());

  useEffect(() => {
    // Monitor connection status
    const checkConnection = () => {
      setConnectionStatus(websocketService.getConnectionState());
    };

    const interval = setInterval(checkConnection, 1000);
    checkConnection(); // Initial check

    return () => {
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    // Subscribe to WebSocket messages
    const unsubscribe = websocketService.subscribe((message: WebSocketMessage) => {
      if (message.type === 'document_status_update' || message.type === 'processing_progress') {
        const update: DocumentUpdate = {
          documentId: message.data.documentId,
          status: message.data.status,
          progress: message.data.progress,
          message: message.data.message,
          summary: message.data.summary,
          qualityScore: message.data.qualityScore,
          error: message.data.error,
        };

        // Notify document-specific callbacks
        const docCallbacks = documentCallbacksRef.current.get(message.data.documentId);
        if (docCallbacks) {
          docCallbacks.forEach(callback => callback(update));
        }

        // Notify general callbacks
        generalCallbacksRef.current.forEach(callback => callback(update));
      }
    });

    return unsubscribe;
  }, []);

  const subscribeToDocument = useCallback((documentId: string, callback: (update: DocumentUpdate) => void) => {
    const callbacks = documentCallbacksRef.current.get(documentId) || new Set();
    callbacks.add(callback);
    documentCallbacksRef.current.set(documentId, callbacks);

    // Return unsubscribe function
    return () => {
      const callbacks = documentCallbacksRef.current.get(documentId);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          documentCallbacksRef.current.delete(documentId);
        }
      }
    };
  }, []);

  const subscribeToDocumentUpdates = useCallback((callback: (update: DocumentUpdate) => void) => {
    generalCallbacksRef.current.add(callback);

    // Return unsubscribe function
    return () => {
      generalCallbacksRef.current.delete(callback);
    };
  }, []);

  const value: RealTimeContextType = {
    connectionStatus,
    subscribeToDocument,
    subscribeToDocumentUpdates,
  };

  return (
    <RealTimeContext.Provider value={value}>
      {children}
    </RealTimeContext.Provider>
  );
};

export const useRealTime = (): RealTimeContextType => {
  const context = useContext(RealTimeContext);
  if (!context) {
    throw new Error('useRealTime must be used within a RealTimeProvider');
  }
  return context;
};