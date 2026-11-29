import React from 'react';
import { ExamDiagramType } from '../types/game';

export const ExamDiagram: React.FC<{ type: ExamDiagramType }> = ({ type }) => {
  return (
    <div className="rounded-xl bg-[#050912] border border-cyan-500/30 p-4">
      <div className="text-[11px] font-mono text-cyan-400 mb-2 uppercase tracking-wider">
        TECHNICAL DIAGRAM // {type.replace('_', ' ')}
      </div>

      {type === 'circuit_logic' && (
        <svg viewBox="0 0 460 170" className="w-full max-w-md h-auto">
          <g stroke="#22D3EE" strokeWidth="2" fill="none">
            {/* Inputs */}
            <line x1="20" y1="35" x2="110" y2="35" />
            <line x1="20" y1="65" x2="110" y2="65" />
            <line x1="65" y1="35" x2="65" y2="115" />
            <line x1="65" y1="115" x2="185" y2="115" />
            <line x1="20" y1="140" x2="90" y2="140" />
            {/* NOT Gate on C */}
            <polygon points="90,126 90,154 120,140" fill="#0B1221" />
            <circle cx="126" cy="140" r="4" fill="#0B1221" />
            <line x1="130" y1="140" x2="185" y2="140" />
            {/* AND Gate (A, B) */}
            <path d="M110,20 L145,20 A28,30 0 0,1 145,80 L110,80 Z" fill="#0B1221" />
            <line x1="173" y1="50" x2="295" y2="50" />
            <line x1="295" y1="50" x2="295" y2="75" />
            <line x1="295" y1="75" x2="320" y2="75" />
            {/* OR Gate (A, NOT C) */}
            <path d="M180,102 Q200,127 180,152 L215,152 Q245,127 215,102 Z" fill="#0B1221" />
            <line x1="230" y1="127" x2="295" y2="127" />
            <line x1="295" y1="127" x2="295" y2="100" />
            <line x1="295" y1="100" x2="320" y2="100" />
            {/* Final OR Gate */}
            <path d="M315,62 Q335,88 315,114 L350,114 Q382,88 350,62 Z" fill="#0B1221" />
            <line x1="366" y1="88" x2="430" y2="88" />
          </g>
          <g fill="#E2E8F0" fontSize="11" fontFamily="monospace">
            <text x="8" y="32">A=1</text>
            <text x="8" y="62">B=0</text>
            <text x="8" y="136">C=1</text>
            <text x="122" y="54" fill="#38BDF8">AND</text>
            <text x="195" y="131" fill="#38BDF8">OR</text>
            <text x="330" y="92" fill="#F59E0B">OR</text>
            <text x="415" y="80" fill="#34D399" fontWeight="bold">Q=?</text>
          </g>
        </svg>
      )}

      {type === 'vector_mechanics' && (
        <svg viewBox="0 0 420 180" className="w-full max-w-md h-auto">
          <defs>
            <marker id="arrowCyan" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#22D3EE" />
            </marker>
            <marker id="arrowAmber" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#F59E0B" />
            </marker>
          </defs>
          <line x1="30" y1="140" x2="390" y2="140" stroke="#334155" strokeWidth="2" />
          <rect x="135" y="95" width="70" height="45" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
          <text x="148" y="122" fill="#E2E8F0" fontSize="12" fontFamily="monospace">m = 5 kg</text>
          <line x1="205" y1="118" x2="320" y2="118" stroke="#22D3EE" strokeWidth="2.5" markerEnd="url(#arrowCyan)" />
          <text x="240" y="110" fill="#22D3EE" fontSize="12" fontFamily="monospace">Fx = 40 N</text>
          <line x1="170" y1="95" x2="170" y2="28" stroke="#F59E0B" strokeWidth="2" markerEnd="url(#arrowAmber)" />
          <text x="180" y="45" fill="#F59E0B" fontSize="11" fontFamily="monospace">N = 30 N</text>
          <line x1="170" y1="140" x2="170" y2="174" stroke="#94A3B8" strokeWidth="2" />
          <text x="180" y="168" fill="#94A3B8" fontSize="11" fontFamily="monospace">Py = 30 N</text>
        </svg>
      )}

      {type === 'data_network' && (
        <svg viewBox="0 0 460 170" className="w-full max-w-lg h-auto">
          <g stroke="#1E293B" strokeWidth="2">
            <line x1="90" y1="85" x2="220" y2="35" />
            <line x1="90" y1="85" x2="220" y2="85" />
            <line x1="90" y1="85" x2="220" y2="135" />
            <line x1="220" y1="35" x2="365" y2="60" />
            <line x1="220" y1="85" x2="365" y2="60" />
            <line x1="220" y1="135" x2="365" y2="120" stroke="#F43F5E" strokeWidth="2.5" strokeDasharray="5 3" />
          </g>
          {[
            { x: 90, y: 85, label: 'INGRESS', sub: '10 Gbps', stroke: '#22D3EE' },
            { x: 220, y: 35, label: 'NODE-A', sub: 'Load 45%', stroke: '#34D399' },
            { x: 220, y: 85, label: 'NODE-C', sub: 'Load 52%', stroke: '#34D399' },
            { x: 220, y: 135, label: 'NODE-D', sub: '98% CRIT', stroke: '#F43F5E' },
            { x: 365, y: 88, label: 'CORE DB', sub: 'Uplink', stroke: '#38BDF8' },
          ].map((n) => (
            <g key={n.label}>
              <rect x={n.x - 42} y={n.y - 20} width="84" height="40" rx="8" fill="#0B1221" stroke={n.stroke} strokeWidth="2" />
              <text x={n.x} y={n.y - 3} textAnchor="middle" fill="#F8FAFC" fontSize="10" fontFamily="monospace" fontWeight="bold">
                {n.label}
              </text>
              <text x={n.x} y={n.y + 12} textAnchor="middle" fill={n.stroke} fontSize="9" fontFamily="monospace">
                {n.sub}
              </text>
            </g>
          ))}
        </svg>
      )}

      {type === 'supply_demand' && (
        <svg viewBox="0 0 420 190" className="w-full max-w-md h-auto">
          <line x1="50" y1="20" x2="50" y2="155" stroke="#64748B" strokeWidth="2" />
          <line x1="50" y1="155" x2="380" y2="155" stroke="#64748B" strokeWidth="2" />
          {/* Demand */}
          <line x1="80" y1="35" x2="340" y2="145" stroke="#22D3EE" strokeWidth="2.5" />
          <text x="320" y="135" fill="#22D3EE" fontSize="11" fontFamily="monospace">Qd = 100-2P</text>
          {/* Supply */}
          <line x1="80" y1="140" x2="340" y2="35" stroke="#F59E0B" strokeWidth="2.5" />
          <text x="295" y="42" fill="#F59E0B" fontSize="11" fontFamily="monospace">Qs = 20+2P</text>
          {/* Intersection */}
          <circle cx="213" cy="89" r="5" fill="#34D399" />
          <line x1="50" y1="89" x2="213" y2="89" stroke="#34D399" strokeDasharray="4 4" />
          <line x1="213" y1="89" x2="213" y2="155" stroke="#34D399" strokeDasharray="4 4" />
          <text x="24" y="93" fill="#34D399" fontSize="11" fontFamily="monospace">P*</text>
          <text x="206" y="172" fill="#34D399" fontSize="11" fontFamily="monospace">Q*</text>
          <text x="15" y="25" fill="#94A3B8" fontSize="11" fontFamily="monospace">Price</text>
          <text x="340" y="172" fill="#94A3B8" fontSize="11" fontFamily="monospace">Qty</text>
        </svg>
      )}

      {type === 'cell_mitochondria' && (
        <svg viewBox="0 0 420 170" className="w-full max-w-md h-auto">
          <ellipse cx="210" cy="85" rx="165" ry="65" fill="#0B1221" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="150" cy="82" r="30" fill="#1E293B" stroke="#22D3EE" strokeWidth="2" />
          <text x="150" y="86" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="monospace">NUCLEUS</text>
          {/* Mitochondria highlighted */}
          <ellipse cx="275" cy="90" rx="44" ry="22" fill="#064E3B" stroke="#34D399" strokeWidth="2.5" />
          <path d="M242,90 Q255,78 265,90 T288,90 T308,90" stroke="#34D399" fill="none" strokeWidth="1.5" />
          <text x="275" y="55" textAnchor="middle" fill="#34D399" fontSize="11" fontFamily="monospace">TARGET ORGANELLE (ATP)</text>
        </svg>
      )}

      {type === 'orbital_arc' && (
        <svg viewBox="0 0 420 180" className="w-full max-w-md h-auto">
          <circle cx="90" cy="95" r="28" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2" />
          <text x="90" y="99" textAnchor="middle" fill="#E0F2FE" fontSize="10" fontFamily="monospace">EARTH</text>
          <circle cx="90" cy="95" r="65" fill="none" stroke="#22D3EE" strokeDasharray="4 4" />
          <circle cx="90" cy="95" r="115" fill="none" stroke="#F59E0B" strokeDasharray="5 3" />
          <path d="M155,95 Q195,28 205,95" fill="none" stroke="#34D399" strokeWidth="2" />
          <circle cx="155" cy="95" r="4" fill="#22D3EE" />
          <circle cx="205" cy="95" r="4" fill="#F59E0B" />
          <text x="135" y="128" fill="#22D3EE" fontSize="10" fontFamily="monospace">LEO (r1)</text>
          <text x="215" y="100" fill="#F59E0B" fontSize="10" fontFamily="monospace">GEO (r2 &gt; r1)</text>
        </svg>
      )}
    </div>
  );
};
