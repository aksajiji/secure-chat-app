import { useEffect, useCallback } from 'react';
import { useSocketContext } from '../context/SocketContext';

export const useSocket = (event, handler) => {
  const { socket, isConnected } = useSocketContext();

  useEffect(() => {
    if (!socket || !event || !handler) return;
    socket.on(event, handler);
    return () => {
      socket.off(event, handler);
    };
  }, [socket, event, handler]);

  const emit = useCallback(
    (emitEvent, data) => {
      if (socket && isConnected) {
        socket.emit(emitEvent, data);
      }
    },
    [socket, isConnected]
  );

  return { emit, isConnected };
};