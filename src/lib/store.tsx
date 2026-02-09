'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import {
  AppState,
  User,
  Car,
  Application,
  Message,
  TimelineEvent,
  Notification,
} from './types';
import {
  initialUsers,
  initialCars,
  initialApplications,
  initialWallet,
  initialNotifications,
} from './data';
import { generateId } from './utils';

type Action =
  | { type: 'SET_CURRENT_USER'; payload: User | null }
  | { type: 'ADD_CAR'; payload: Car }
  | { type: 'UPDATE_CAR'; payload: { id: string; updates: Partial<Car> } }
  | { type: 'ADD_APPLICATION'; payload: Application }
  | { type: 'UPDATE_APPLICATION'; payload: { id: string; updates: Partial<Application> } }
  | { type: 'ADD_MESSAGE'; payload: { applicationId: string; message: Message } }
  | { type: 'ADD_TIMELINE_EVENT'; payload: { applicationId: string; event: TimelineEvent } }
  | { type: 'DEDUCT_WALLET'; payload: { amount: number; description: string; applicationId: string } }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'RESET_DATA' };

const STORAGE_KEY = 'carly-finance-state';

function getInitialState(): AppState {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fall through to default
    }
  }
  return {
    currentUser: null,
    cars: initialCars,
    applications: initialApplications,
    wallet: initialWallet,
    notifications: initialNotifications,
  };
}

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_CURRENT_USER':
      return { ...state, currentUser: action.payload };

    case 'ADD_CAR':
      return { ...state, cars: [...state.cars, action.payload] };

    case 'UPDATE_CAR':
      return {
        ...state,
        cars: state.cars.map((car) =>
          car.id === action.payload.id ? { ...car, ...action.payload.updates } : car
        ),
      };

    case 'ADD_APPLICATION':
      return { ...state, applications: [...state.applications, action.payload] };

    case 'UPDATE_APPLICATION':
      return {
        ...state,
        applications: state.applications.map((app) =>
          app.id === action.payload.id ? { ...app, ...action.payload.updates } : app
        ),
      };

    case 'ADD_MESSAGE':
      return {
        ...state,
        applications: state.applications.map((app) =>
          app.id === action.payload.applicationId
            ? { ...app, messages: [...app.messages, action.payload.message] }
            : app
        ),
      };

    case 'ADD_TIMELINE_EVENT':
      return {
        ...state,
        applications: state.applications.map((app) =>
          app.id === action.payload.applicationId
            ? { ...app, timeline: [...app.timeline, action.payload.event] }
            : app
        ),
      };

    case 'DEDUCT_WALLET':
      return {
        ...state,
        wallet: {
          balance: state.wallet.balance - action.payload.amount,
          transactions: [
            ...state.wallet.transactions,
            {
              id: generateId(),
              type: 'debit',
              amount: action.payload.amount,
              description: action.payload.description,
              timestamp: new Date().toISOString(),
              applicationId: action.payload.applicationId,
            },
          ],
        },
      };

    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
      };

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };

    case 'RESET_DATA':
      return {
        currentUser: null,
        cars: initialCars,
        applications: initialApplications,
        wallet: initialWallet,
        notifications: initialNotifications,
      };

    default:
      return state;
  }
}

type AppContextType = {
  state: AppState;
  setCurrentUser: (user: User | null) => void;
  addCar: (car: Car) => void;
  updateCar: (id: string, updates: Partial<Car>) => void;
  addApplication: (app: Application) => void;
  updateApplication: (id: string, updates: Partial<Application>) => void;
  addMessage: (applicationId: string, message: Message) => void;
  addTimelineEvent: (applicationId: string, event: TimelineEvent) => void;
  deductWallet: (amount: number, description: string, applicationId: string) => void;
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;
  resetData: () => void;
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, getInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or unavailable
    }
  }, [state]);

  const setCurrentUser = useCallback((user: User | null) => {
    dispatch({ type: 'SET_CURRENT_USER', payload: user });
  }, []);

  const addCar = useCallback((car: Car) => {
    dispatch({ type: 'ADD_CAR', payload: car });
  }, []);

  const updateCar = useCallback((id: string, updates: Partial<Car>) => {
    dispatch({ type: 'UPDATE_CAR', payload: { id, updates } });
  }, []);

  const addApplication = useCallback((app: Application) => {
    dispatch({ type: 'ADD_APPLICATION', payload: app });
  }, []);

  const updateApplication = useCallback((id: string, updates: Partial<Application>) => {
    dispatch({ type: 'UPDATE_APPLICATION', payload: { id, updates } });
  }, []);

  const addMessage = useCallback((applicationId: string, message: Message) => {
    dispatch({ type: 'ADD_MESSAGE', payload: { applicationId, message } });
  }, []);

  const addTimelineEvent = useCallback((applicationId: string, event: TimelineEvent) => {
    dispatch({ type: 'ADD_TIMELINE_EVENT', payload: { applicationId, event } });
  }, []);

  const deductWallet = useCallback((amount: number, description: string, applicationId: string) => {
    dispatch({ type: 'DEDUCT_WALLET', payload: { amount, description, applicationId } });
  }, []);

  const addNotification = useCallback((notification: Notification) => {
    dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id });
  }, []);

  const resetData = useCallback(() => {
    dispatch({ type: 'RESET_DATA' });
  }, []);

  const value: AppContextType = {
    state,
    setCurrentUser,
    addCar,
    updateCar,
    addApplication,
    updateApplication,
    addMessage,
    addTimelineEvent,
    deductWallet,
    addNotification,
    markNotificationRead,
    resetData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
