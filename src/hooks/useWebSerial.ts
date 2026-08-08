import { useState, useRef, useCallback, useEffect } from 'react';

export interface HardwareTelemetry {
  va: number;
  vb: number;
  vc: number;
  r1: number;
  r2: number;
  r3: number;
  vu: number;
  vu_before: number;
  vu_after: number;
  balancing: number;
}

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error' | 'disconnected';

export interface ConnectionEvent {
  status: ConnectionStatus;
  message: string;
  timestamp: number;
}

export function useWebSerial() {
  const [isConnected, setIsConnected] = useState(false);
  const [telemetry, setTelemetry] = useState<HardwareTelemetry | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('idle');
  const [lastError, setLastError] = useState<string | null>(null);
  const [connectionEvent, setConnectionEvent] = useState<ConnectionEvent | null>(null);

  const portRef = useRef<any>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<string> | null>(null);
  const writerRef = useRef<WritableStreamDefaultWriter<string> | null>(null);
  const readableStreamClosedRef = useRef<Promise<void> | null>(null);
  const writableStreamClosedRef = useRef<Promise<void> | null>(null);
  const isDisconnectingRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Fire a connection event (consumed by toast UI)
  const fireEvent = useCallback((status: ConnectionStatus, message: string) => {
    setConnectionStatus(status);
    setConnectionEvent({ status, message, timestamp: Date.now() });
    if (status === 'error') {
      setLastError(message);
    }
  }, []);

  const disconnect = useCallback(async () => {
    if (isDisconnectingRef.current) return;
    isDisconnectingRef.current = true;

    try {
      // 1. Cancel the reader — this ends the read loop
      if (readerRef.current) {
        try {
          await readerRef.current.cancel();
        } catch (_) { /* already closed */ }
        readerRef.current = null;
      }

      // 2. Wait for the readable pipe to finish
      if (readableStreamClosedRef.current) {
        try {
          await readableStreamClosedRef.current;
        } catch (_) { /* expected after cancel */ }
        readableStreamClosedRef.current = null;
      }

      // 3. Close the writer
      if (writerRef.current) {
        try {
          await writerRef.current.close();
        } catch (_) { /* already closed */ }
        writerRef.current = null;
      }

      // 4. Wait for the writable pipe to finish
      if (writableStreamClosedRef.current) {
        try {
          await writableStreamClosedRef.current;
        } catch (_) { /* expected after close */ }
        writableStreamClosedRef.current = null;
      }

      // 5. Abort any pending operations
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      // 6. Close the serial port
      if (portRef.current) {
        try {
          await portRef.current.close();
        } catch (_) { /* already closed or unplugged */ }
        portRef.current = null;
      }
    } catch (e) {
      console.error('[WebSerial] Disconnect cleanup error:', e);
    } finally {
      setIsConnected(false);
      setTelemetry(null);
      isDisconnectingRef.current = false;
    }
  }, []);

  const connect = useCallback(async () => {
    // Check browser support
    if (!('serial' in navigator)) {
      fireEvent('error', 'Web Serial API not supported. Use Chrome or Edge.');
      return;
    }

    // If already connected, disconnect first
    if (portRef.current) {
      await disconnect();
    }

    fireEvent('connecting', 'Requesting serial port...');

    try {
      // 1. Request port from user (browser picker dialog)
      const port = await (navigator as any).serial.requestPort();
      portRef.current = port;

      // 2. Listen for physical USB disconnect
      port.addEventListener('disconnect', () => {
        console.log('[WebSerial] Port disconnected (USB unplugged)');
        fireEvent('disconnected', 'ESP32 disconnected (USB unplugged)');
        // Clean up without trying to close the port (it's already gone)
        readerRef.current = null;
        writerRef.current = null;
        readableStreamClosedRef.current = null;
        writableStreamClosedRef.current = null;
        portRef.current = null;
        setIsConnected(false);
        setTelemetry(null);
        isDisconnectingRef.current = false;
      });

      // 3. Open the port at 115200 baud
      fireEvent('connecting', 'Opening serial port at 115200 baud...');
      await port.open({ baudRate: 115200 });

      // 4. Set up readable stream (ESP32 → Browser)
      const textDecoder = new TextDecoderStream();
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      readableStreamClosedRef.current = port.readable.pipeTo(textDecoder.writable, {
        signal: abortController.signal,
      }).catch(() => { /* aborted or disconnected */ });

      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;

      // 5. Set up writable stream (Browser → ESP32)
      const textEncoder = new TextEncoderStream();
      writableStreamClosedRef.current = textEncoder.readable.pipeTo(port.writable).catch(() => {});
      const writer = textEncoder.writable.getWriter();
      writerRef.current = writer;

      // 6. Mark connected
      setIsConnected(true);
      setLastError(null);
      fireEvent('connected', 'ESP32 connected successfully!');

      // 7. Start the read loop
      let buffer = '';
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) {
            break;
          }

          buffer += value;
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            try {
              const trimmed = line.trim();
              if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
                const data = JSON.parse(trimmed);
                if (data.va !== undefined) {
                  setTelemetry({
                    va: data.va,
                    vb: data.vb,
                    vc: data.vc,
                    r1: data.r1 || 0,
                    r2: data.r2 || 0,
                    r3: data.r3 || 0,
                    vu: data.vu || 0,
                    vu_before: data.vu_before || 0,
                    vu_after: data.vu_after || 0,
                    balancing: data.balancing || 0,
                  });
                }
              }
            } catch (_) {
              // Non-JSON line from ESP32 (debug messages, boot text) — ignore
            }
          }
        }
      } catch (readError) {
        // Read loop broken — could be disconnect, cancel, or USB unplug
        if (!isDisconnectingRef.current) {
          console.error('[WebSerial] Read loop error:', readError);
          fireEvent('disconnected', 'Connection lost');
          await disconnect();
        }
      }
    } catch (connectError: any) {
      // User cancelled the port picker, or port.open() failed
      const message = connectError?.message || 'Connection failed';

      if (message.includes('No port selected') || message.includes('user gesture')) {
        fireEvent('idle', 'Connection cancelled');
      } else {
        fireEvent('error', message);
      }

      // Clean up any partial state
      portRef.current = null;
      setIsConnected(false);
    }
  }, [disconnect, fireEvent]);

  const sendCommand = useCallback(async (cmd: string) => {
    if (writerRef.current) {
      try {
        await writerRef.current.write(cmd + '\n');
        console.log('[WebSerial] Sent command:', cmd);
      } catch (e) {
        console.error('[WebSerial] Failed to send command:', e);
        fireEvent('error', 'Failed to send command to ESP32');
      }
    } else {
      console.warn('[WebSerial] Cannot send command — not connected');
    }
  }, [fireEvent]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    isConnected,
    connect,
    disconnect,
    telemetry,
    sendCommand,
    connectionStatus,
    connectionEvent,
    lastError,
  };
}
