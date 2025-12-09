import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Terminal as TerminalIcon } from 'lucide-react';

interface TerminalProps {
  logs: LogEntry[];
}

const Terminal: React.FC<TerminalProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-gray-950 text-green-400 font-mono text-sm rounded-lg overflow-hidden border border-gray-800 shadow-2xl">
      <div className="flex items-center px-4 py-2 bg-gray-900 border-b border-gray-800">
        <TerminalIcon className="w-4 h-4 mr-2 text-gray-400" />
        <span className="text-gray-400 text-xs">headless-browser-log — node</span>
      </div>
      <div className="flex-1 p-4 overflow-y-auto space-y-1">
        {logs.length === 0 && (
          <div className="opacity-50 italic">Waiting for process to start...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex">
            <span className="opacity-40 mr-3 select-none">[{log.timestamp}]</span>
            <span className={`${
              log.type === 'error' ? 'text-red-400' :
              log.type === 'success' ? 'text-blue-300' :
              log.type === 'warning' ? 'text-yellow-400' :
              'text-green-400'
            }`}>
              {log.type === 'info' && '> '}
              {log.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default Terminal;