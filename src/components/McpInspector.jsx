import React, { useState } from 'react';
import {
  Terminal,
  Server,
  ChevronDown,
  ChevronRight,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  Activity,
  X,
} from 'lucide-react';
import { MCP_SERVERS, MCP_TOOLS } from '../data/campusData';

// Lightweight daylight JSON syntax highlighter returning safe React nodes
function renderJsonLine(line, idx) {
  // Match `"key": value`
  const keyMatch = line.match(/^(\s*)("[^"]+")(\s*:\s*)(.*)$/);
  if (keyMatch) {
    const [, indent, key, colon, rest] = keyMatch;
    return (
      <div key={idx} className="leading-[1.45]">
        <span>{indent}</span>
        <span className="json-key">{key}</span>
        <span className="text-[#686B78]">{colon}</span>
        {renderJsonValue(rest)}
      </div>
    );
  }
  return (
    <div key={idx} className="leading-[1.45]">
      {renderJsonValue(line)}
    </div>
  );
}

function renderJsonValue(token) {
  const trimmed = token.trim();
  const hasComma = trimmed.endsWith(',');
  const core = hasComma ? trimmed.slice(0, -1) : trimmed;
  const leadingSpace = token.match(/^\s*/)?.[0] || '';

  let className = 'text-[#282C3F]';
  if (/^".*"$/.test(core)) {
    className = 'json-string';
  } else if (/^-?\d+(\.\d+)?$/.test(core)) {
    className = 'json-number';
  } else if (core === 'true' || core === 'false') {
    className = 'json-boolean';
  } else if (core === 'null') {
    className = 'json-null';
  } else if (core === '{' || core === '}' || core === '[' || core === ']' || core === '{}' || core === '[]') {
    className = 'text-[#686B78]';
  }

  return (
    <>
      {leadingSpace}
      <span className={className}>{core}</span>
      {hasComma && <span className="text-[#686B78]">,</span>}
    </>
  );
}

function JsonBlock({ data }) {
  const formatted = JSON.stringify(data, null, 2);
  const lines = formatted.split('\n');
  return (
    <pre
      className="font-mono text-[11px] overflow-x-auto select-text m-0"
      style={{ fontFamily: 'var(--font-mono)' }}
    >
      {lines.map((line, i) => renderJsonLine(line, i))}
    </pre>
  );
}

function TraceCard({ entry, isLatest, defaultExpanded }) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [copied, setCopied] = useState(false);

  const requestObj = {
    jsonrpc: entry.payload.jsonrpc,
    id: entry.payload.id,
    method: entry.payload.method,
    params: entry.payload.params,
  };

  const responseObj = {
    jsonrpc: entry.payload.jsonrpc,
    id: entry.payload.id,
    result: entry.payload.result,
  };

  const handleCopy = (e) => {
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(JSON.stringify(entry.payload, null, 2)).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div
      className={`rounded-xl bg-white border transition-colors trace-enter ${
        isLatest ? 'border-[#FC8019]/50 shadow-[0_2px_10px_rgba(252,128,25,0.08)]' : 'border-[#E5DDD3]'
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => setExpanded((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExpanded((prev) => !prev);
          }
        }}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[#FBF9F5] rounded-t-xl transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[#686B78] shrink-0">
            {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold shrink-0 border ${
              isLatest
                ? 'bg-[#FFF5EE] text-[#E85D1A] border-[#FC8019]/30'
                : 'bg-[#F4F1EC] text-[#282C3F] border-[#E5DDD3]'
            }`}
          >
            {entry.toolName}
          </span>
          <span className="text-[11px] text-[#686B78] font-mono truncate">
            extends {entry.extendsLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#ECF5F1] text-[#1BA672] font-medium">
            <CheckCircle2 className="w-3 h-3" />
            {entry.latencyMs}ms
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#686B78]">
            <Clock className="w-3 h-3" />
            {entry.timestamp}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            title="Copy full JSON-RPC 2.0 payload"
            className="p-1 rounded hover:bg-[#F4F1EC] text-[#686B78] hover:text-[#282C3F] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#1BA672]" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {entry.summary && (
        <div className="px-3.5 pb-2 pt-0 border-b border-[#F4F1EC] flex items-center justify-between gap-2">
          <span className="text-[11.5px] text-[#686B78] truncate pl-5">{entry.summary}</span>
          <span className="text-[10px] font-mono text-[#686B78] shrink-0">id: {entry.id}</span>
        </div>
      )}

      {expanded && (
        <div className="grid grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-[#E5DDD3] bg-[#FBF9F5]/60 rounded-b-xl">
          <div className="p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-semibold tracking-wider uppercase text-[#686B78]">
                Request · method: &quot;tools/call&quot;
              </span>
              <span className="text-[10px] font-mono text-[#686B78]">jsonrpc 2.0</span>
            </div>
            <div className="bg-white border border-[#E5DDD3] rounded-lg p-2.5">
              <JsonBlock data={requestObj} />
            </div>
          </div>

          <div className="p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-semibold tracking-wider uppercase text-[#1BA672]">
                Response · result
              </span>
              <span className="text-[10px] font-mono text-[#1BA672] font-medium">200 OK</span>
            </div>
            <div className="bg-white border border-[#E5DDD3] rounded-lg p-2.5">
              <JsonBlock data={responseObj} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function McpInspector({ logs, activeTool, onClearLogs, onClose }) {
  const activeServer = MCP_TOOLS.find((t) => t.name === activeTool)?.server || null;

  return (
    <section
      aria-label="Live Swiggy MCP Orchestration Inspector"
      className="h-full flex flex-col bg-[#F4F1EC] border-l border-[#E5DDD3] min-h-0"
    >
      {/* Inspector Header */}
      <div className="px-5 pt-4 pb-3 bg-[#F4F1EC] border-b border-[#E5DDD3] shrink-0 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-white border border-[#E5DDD3] flex items-center justify-center shrink-0">
              <Terminal className="w-4 h-4 text-[#FC8019]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[12px] font-bold tracking-[0.06em] uppercase text-[#282C3F] truncate">
                SWIGGY MCP ORCHESTRATION LAYER
              </h2>
              <p className="text-[11px] text-[#686B78] truncate">
                4 campus tool extensions over Swiggy&apos;s production MCP endpoints
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECF5F1] border border-[#1BA672]/25 text-[#1BA672] text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1BA672]" />
              Connected (Localhost MVP)
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                title="Collapse MCP Inspector drawer"
                aria-label="Collapse MCP Inspector drawer"
                className="p-1.5 rounded-lg bg-white border border-[#E5DDD3] text-[#686B78] hover:text-[#282C3F] hover:border-[#FC8019]/50 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Server Chips Row */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#686B78] mr-1">
            Endpoints
          </span>
          {MCP_SERVERS.map((srv) => {
            const isActiveSrv = activeServer === srv.shortLabel;
            return (
              <div
                key={srv.id}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-mono transition-colors ${
                  isActiveSrv
                    ? 'bg-[#FFF5EE] border-[#FC8019] text-[#E85D1A]'
                    : 'bg-white border-[#E5DDD3] text-[#282C3F]'
                }`}
              >
                <Server className={`w-3 h-3 ${isActiveSrv ? 'text-[#FC8019]' : 'text-[#686B78]'}`} />
                <span className="font-medium">{srv.shortLabel}</span>
                <span className="text-[#686B78] text-[10px]">({srv.toolsCount} tools)</span>
              </div>
            );
          })}
        </div>

        {/* Active Tool Registry (4 pills) */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#686B78] mr-1">
            Tools
          </span>
          {MCP_TOOLS.map((tool) => {
            const isFiring = activeTool === tool.name;
            return (
              <div
                key={tool.name}
                title={tool.description}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[11px] font-medium transition-all duration-200 ${
                  isFiring
                    ? 'bg-[#FC8019] border-[#E85D1A] text-white tool-active-pulse'
                    : 'bg-white border-[#E5DDD3] text-[#282C3F]'
                }`}
              >
                <Activity className={`w-3 h-3 ${isFiring ? 'text-white' : 'text-[#1BA672]'}`} />
                {tool.name}
              </div>
            );
          })}
        </div>
      </div>

      {/* Trace Feed Toolbar */}
      <div className="px-5 py-2 flex items-center justify-between border-b border-[#E5DDD3] bg-[#FBF9F5]/70 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-[#282C3F]">
            Live JSON-RPC 2.0 Trace Feed
          </span>
          <span className="px-1.5 py-0.5 rounded bg-white border border-[#E5DDD3] text-[10px] font-mono text-[#686B78]">
            {logs.length} {logs.length === 1 ? 'call' : 'calls'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10.5px] text-[#686B78]">Newest at top · Click any row to toggle</span>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClearLogs}
              className="text-[10.5px] font-medium text-[#686B78] hover:text-[#E85D1A] transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Trace Feed */}
      <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-2.5 min-h-0">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10 border border-dashed border-[#D8CFC4] rounded-xl bg-white/50">
            <Terminal className="w-6 h-6 text-[#686B78] mb-2" />
            <p className="text-[13px] font-semibold text-[#282C3F]">Waiting for campus interactions</p>
            <p className="text-[11.5px] text-[#686B78] max-w-sm mt-1">
              Click the AI Cravings chip, expand a Canteen outlet, load the Hostel Group Basket, or unlock a Night Pod SKU on the left to inspect live JSON-RPC 2.0 traces.
            </p>
          </div>
        ) : (
          logs.map((entry, idx) => (
            <TraceCard
              key={`${entry.id}-${idx}`}
              entry={entry}
              isLatest={idx === 0}
              defaultExpanded={idx < 2}
            />
          ))
        )}
      </div>
    </section>
  );
}
