import { useEffect, useRef } from 'react';
import { useUser } from '../context/UserContext';
import { socketService } from '../services/socketService';

export const useSocket = () => {
  const { user } = useUser();
  const isConnected = useRef(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    
    if (token && user && !isConnected.current) {
      socketService.connect(token);
      isConnected.current = true;
    }

    return () => {
      if (isConnected.current) {
        socketService.disconnect();
        isConnected.current = false;
      }
    };
  }, [user]);

  return {
    socket: socketService,
    isConnected: isConnected.current
  };
};