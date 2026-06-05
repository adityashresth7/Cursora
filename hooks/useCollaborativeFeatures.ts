'use client';

import { useEffect, useState, useCallback } from 'react';

interface User {
  name: string;
  color: string;
  lastActive: Date;
}

interface CollaborativeFeatures {
  users: User[];
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected';
  unsavedChanges: boolean;
}

export function useCollaborativeFeatures() {
  const [features, setFeatures] = useState<CollaborativeFeatures>({
    users: [],
    isConnected: false,
    connectionStatus: 'disconnected',
    unsavedChanges: false,
  });

  const updateUsers = useCallback((users: any[]) => {
    const mappedUsers: User[] = users
      .filter((u) => u.user?.name)
      .map((u) => ({
        name: u.user.name,
        color: u.user.color,
        lastActive: new Date(),
      }));

    setFeatures((prev) => ({
      ...prev,
      users: mappedUsers,
    }));
  }, []);

  const setConnectionStatus = useCallback(
    (status: 'connecting' | 'connected' | 'disconnected') => {
      setFeatures((prev) => ({
        ...prev,
        connectionStatus: status,
        isConnected: status === 'connected',
      }));
    },
    []
  );

  const setUnsavedChanges = useCallback((unsaved: boolean) => {
    setFeatures((prev) => ({
      ...prev,
      unsavedChanges: unsaved,
    }));
  }, []);

  return {
    ...features,
    updateUsers,
    setConnectionStatus,
    setUnsavedChanges,
  };
}
