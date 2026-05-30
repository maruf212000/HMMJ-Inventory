import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { subscribeToCounters, claimCounter, releaseCounter } from '../services/counterService';
import { useAuth } from './AuthContext';
import type { Counter } from '../types';

interface CounterContextType {
  counters: Counter[];
  activeCounter: Counter | null;
  isLoadingCounters: boolean;
  selectCounter: (counterId: string) => Promise<boolean>;
  leaveCounter: () => Promise<void>;
}

const CounterContext = createContext<CounterContextType>({
  counters: [],
  activeCounter: null,
  isLoadingCounters: true,
  selectCounter: async () => false,
  leaveCounter: async () => {},
});

export const useCounter = () => useContext(CounterContext);

export const CounterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [counters, setCounters] = useState<Counter[]>([]);
  const [activeCounter, setActiveCounter] = useState<Counter | null>(null);
  const [isLoadingCounters, setIsLoadingCounters] = useState(true);

  // Subscribe to counter updates
  useEffect(() => {
    const unsubscribe = subscribeToCounters((updatedCounters) => {
      setCounters(updatedCounters);
      setIsLoadingCounters(false);

      // Update active counter data if we have one selected
      if (activeCounter) {
        const updated = updatedCounters.find(c => c.id === activeCounter.id);
        if (updated) {
          // If the counter is no longer active OR no longer owned by this user, clear activeCounter
          if (!updated.isActive || updated.currentUserId !== user?.id) {
            setActiveCounter(null);
          } else {
            setActiveCounter(updated);
          }
        } else {
          setActiveCounter(null);
        }
      }
    });

    return () => unsubscribe();
  }, [activeCounter?.id, user?.id]);

  const selectCounter = useCallback(async (counterId: string): Promise<boolean> => {
    if (!user) return false;

    const success = await claimCounter(counterId, user.id, user.name);
    if (success) {
      const counter = counters.find(c => c.id === counterId);
      if (counter) {
        setActiveCounter({
          ...counter,
          isActive: true,
          currentUserId: user.id,
          currentUserName: user.name,
        });
      }
    }
    return success;
  }, [user, counters]);

  const leaveCounter = useCallback(async () => {
    if (activeCounter) {
      await releaseCounter(activeCounter.id);
      setActiveCounter(null);
    }
  }, [activeCounter]);

  // When user logs out, automatically leave active counter
  useEffect(() => {
    if (!user && activeCounter) {
      leaveCounter();
    }
  }, [user, activeCounter, leaveCounter]);

  return (
    <CounterContext.Provider
      value={{
        counters,
        activeCounter,
        isLoadingCounters,
        selectCounter,
        leaveCounter,
      }}
    >
      {children}
    </CounterContext.Provider>
  );
};
