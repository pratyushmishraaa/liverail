import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SERVER = 'http://localhost:3001';

/*
  Single shared socket for the app lifetime.
  watch/unwatch manage Socket.IO room subscriptions.
  We use `socket.off` with the exact same function reference on cleanup
  so listeners never accumulate across re-renders.
*/

export function useSocket() {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = io(SERVER, { transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect',    () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const watch = useCallback((number, onUpdate, onError) => {
    const s = socketRef.current;
    if (!s) return;
    // Remove any previous listener for this event before adding a new one
    // so we never accumulate duplicates across strict-mode double-mounts
    s.off('train:update', onUpdate);
    s.off('train:error',  onError);
    s.emit('train:watch', number);
    s.on('train:update',  onUpdate);
    if (onError) s.on('train:error', onError);
  }, []);

  const unwatch = useCallback((number, onUpdate, onError) => {
    const s = socketRef.current;
    if (!s) return;
    s.emit('train:unwatch', number);
    s.off('train:update', onUpdate);
    if (onError) s.off('train:error', onError);
  }, []);

  return { connected, watch, unwatch, socket: socketRef };
}
