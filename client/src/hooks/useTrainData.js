import { useState, useEffect, useRef, useCallback } from 'react';
import { useSocket } from './useSocket.js';

const SERVER = 'http://localhost:3001';

export function useTrainData(trainNumber) {
  const { connected, watch, unwatch } = useSocket();
  const [trainInfo,  setTrainInfo]  = useState(null);
  const [liveStatus, setLiveStatus] = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);

  /*
    Keep stable function references in refs.
    socket.on/off need the exact same function object — if we recreate
    them on each render the off() call never matches the on() call.
  */
  const onUpdateRef = useRef(null);
  const onErrorRef  = useRef(null);

  if (!onUpdateRef.current) {
    onUpdateRef.current = (data) => setLiveStatus(data);
  }
  if (!onErrorRef.current) {
    onErrorRef.current = (err) => setError(err?.code ?? 'UNKNOWN_ERROR');
  }

  // Fetch schedule + route geometry via REST whenever the selected train changes
  useEffect(() => {
    if (!trainNumber) {
      setTrainInfo(null);
      setLiveStatus(null);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    setLiveStatus(null);

    fetch(`${SERVER}/api/trains/${encodeURIComponent(trainNumber)}`)
      .then(r => r.json())
      .then(json => {
        if (json.error) throw new Error(json.error);
        setTrainInfo(json.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [trainNumber]);

  // Subscribe to live Socket.IO updates
  useEffect(() => {
    if (!trainNumber || !connected) return;

    watch(trainNumber, onUpdateRef.current, onErrorRef.current);

    return () => {
      unwatch(trainNumber, onUpdateRef.current, onErrorRef.current);
    };
  }, [trainNumber, connected, watch, unwatch]);

  return { trainInfo, liveStatus, loading, error, connected };
}
