import { useState, useEffect } from 'react';

interface ExtractionState {
  isExtracting: boolean;
  subjectId: string | null;
  startTime: number | null;
}

// Global state management for extraction process
class ExtractionStateManager {
  private state: ExtractionState = {
    isExtracting: false,
    subjectId: null,
    startTime: null
  };
  
  private listeners: Set<(state: ExtractionState) => void> = new Set();
  
  subscribe(listener: (state: ExtractionState) => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  
  getState(): ExtractionState {
    return { ...this.state };
  }
  
  setState(newState: Partial<ExtractionState>) {
    this.state = { ...this.state, ...newState };
    this.listeners.forEach(listener => listener(this.state));
  }
  
  startExtraction(subjectId: string) {
    this.setState({
      isExtracting: true,
      subjectId,
      startTime: Date.now()
    });
  }
  
  stopExtraction() {
    this.setState({
      isExtracting: false,
      subjectId: null,
      startTime: null
    });
  }
  
  isExtractingForSubject(subjectId: string): boolean {
    return this.state.isExtracting && this.state.subjectId === subjectId;
  }
}

// Singleton instance
const extractionManager = new ExtractionStateManager();

export function useGlobalExtractionState(subjectId?: string) {
  const [state, setState] = useState<ExtractionState>(extractionManager.getState());
  
  useEffect(() => {
    const unsubscribe = extractionManager.subscribe(setState);
    return unsubscribe;
  }, []);
  
  const startExtraction = (targetSubjectId: string) => {
    extractionManager.startExtraction(targetSubjectId);
  };
  
  const stopExtraction = () => {
    extractionManager.stopExtraction();
  };
  
  const isExtracting = subjectId ? extractionManager.isExtractingForSubject(subjectId) : state.isExtracting;
  
  return {
    isExtracting,
    startExtraction,
    stopExtraction,
    extractionSubjectId: state.subjectId,
    extractionStartTime: state.startTime,
    extractionState: state
  };
}
