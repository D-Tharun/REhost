import { useState, useRef, useEffect, useCallback } from 'react';

interface HardwareTelemetry {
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

export function useWebSerial() {
  const [isConnected, setIsConnected] = useState(false);
  const [telemetry, setTelemetry] = useState<HardwareTelemetry | null>(null);
  
  const portRef = useRef<any>(null);
  const readerRef = useRef<any>(null);
  const writerRef = useRef<any>(null);
  
  const disconnect = useCallback(async () => {
    try {
      if (readerRef.current) {
        await readerRef.current.cancel();
        readerRef.current = null;
      }
      if (writerRef.current) {
        writerRef.current.releaseLock();
        writerRef.current = null;
      }
      if (portRef.current) {
        await portRef.current.close();
        portRef.current = null;
      }
      setIsConnected(false);
      setTelemetry(null);
    } catch (e) {
      console.error("Disconnect error:", e);
    }
  }, []);

  const connect = async () => {
    try {
      if (!('serial' in navigator)) {
        alert("Web Serial API is not supported in this browser. Please use Google Chrome or Microsoft Edge.");
        return;
      }

      // Request a port and open a connection
      const port = await (navigator as any).serial.requestPort();
      await port.open({ baudRate: 115200 });
      portRef.current = port;

      setIsConnected(true);

      const textDecoder = new TextDecoderStream();
      const readableStreamClosed = port.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;

      const textEncoder = new TextEncoderStream();
      const writableStreamClosed = textEncoder.readable.pipeTo(port.writable);
      writerRef.current = textEncoder.writable.getWriter();

      // Read loop
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          reader.releaseLock();
          break;
        }
        
        buffer += value;
        const lines = buffer.split('\n');
        
        // Keep the last incomplete line in the buffer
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
                  balancing: data.balancing || 0
                });
              }
            }
          } catch (e) {
            // Ignore parse errors (partial json)
          }
        }
      }
    } catch (e) {
      console.error("Serial connection error:", e);
      setIsConnected(false);
    }
  };

  const sendCommand = async (cmd: string) => {
    if (writerRef.current) {
      await writerRef.current.write(cmd + '\n');
    }
  };

  return { isConnected, connect, disconnect, telemetry, sendCommand };
}
