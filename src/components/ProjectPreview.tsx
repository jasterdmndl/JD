import { useState } from 'react';

interface ProjectPreviewProps {
  projectId: string;
  forcedHiFi?: boolean;
}

/**
 * Dual-layer UI preview for Selected Work:
 * - Base layer: crisp low-fidelity structural wireframe.
 * - Reveal layer: high-fidelity colored production UI wiped in smoothly on hover, tap, or tour.
 */
export function ProjectPreview({ projectId, forcedHiFi = false }: ProjectPreviewProps) {
  const [pinnedHiFi, setPinnedHiFi] = useState(false);
  const showHiFi = pinnedHiFi || forcedHiFi;

  return (
    <div
      className={`preview-frame ${showHiFi ? 'is-hifi' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        setPinnedHiFi((prev) => !prev);
      }}
      role="button"
      tabIndex={0}
      aria-pressed={showHiFi}
      aria-label="Toggle between low-fidelity wireframe and high-fidelity UI preview"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          setPinnedHiFi((prev) => !prev);
        }
      }}
    >
      {/* Base Layer: Low-Fidelity Wireframe */}
      <div className="preview-layer preview-lofi">
        <LoFiMockup projectId={projectId} />
      </div>

      {/* Reveal Layer: High-Fidelity Production UI */}
      <div className="preview-layer preview-hifi">
        <HiFiMockup projectId={projectId} />
      </div>

      {/* Mode Status Pill */}
      <span className="preview-mode-pill mono-meta" aria-hidden="true">
        <span className="preview-label-lofi">Wireframe</span>
        <span className="preview-label-hifi">High-Fidelity</span>
      </span>
    </div>
  );
}

function LoFiMockup({ projectId }: { projectId: string }) {
  switch (projectId) {
    case 'hydrop-deepo':
      return (
        <svg viewBox="0 0 380 238" className="preview-svg" aria-hidden="true">
          {/* Paper wireframe canvas */}
          <rect width="380" height="238" rx="8" fill="#f7f7f5" stroke="#d4d4d0" />
          {/* Left sidebar */}
          <rect x="0.5" y="0.5" width="76" height="237" rx="7" fill="#eeeeeb" stroke="#d4d4d0" />
          <text x="10" y="21" fontSize="9.5" fontWeight="700" fill="#27272a">Hydrop Deepo</text>
          <rect x="9" y="34" width="58" height="15" rx="2" fill="#dcdcd7" stroke="#b8b8b2" />
          <text x="14" y="44.5" fontSize="6.5" fontWeight="600" fill="#27272a">Dashboard</text>
          <rect x="9" y="54" width="58" height="15" rx="2" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="14" y="64.5" fontSize="6.5" fill="#52525b">POS</text>
          <rect x="9" y="74" width="58" height="15" rx="2" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="14" y="84.5" fontSize="6.5" fill="#52525b">Activity Calendar</text>
          <rect x="9" y="94" width="58" height="15" rx="2" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="14" y="104.5" fontSize="6.5" fill="#52525b">Inventory</text>
          <text x="10" y="200" fontSize="6" fill="#71717a">Signed in as Owner</text>
          <rect x="9" y="208" width="58" height="16" rx="2" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="14" y="218.5" fontSize="6.5" fill="#52525b">Log out</text>

          {/* Top breadcrumb */}
          <line x1="77" y1="22" x2="380" y2="22" stroke="#d4d4d0" />
          <text x="88" y="14" fontSize="6" fill="#71717a">Workspace / Dashboard</text>
          <text x="332" y="14" fontSize="6" fill="#71717a">Station date</text>

          {/* Page heading & Back box */}
          <text x="88" y="41" fontSize="11" fontWeight="700" fill="#18181b">Stocks dashboard</text>
          <rect x="334" y="28" width="34" height="15" rx="2" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="340" y="38" fontSize="6" fill="#52525b">&lt; Back</text>

          {/* Filter tabs */}
          <rect x="88" y="49" width="38" height="13" rx="1.5" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="95" y="58" fontSize="6" fill="#52525b">Today</text>
          <rect x="130" y="49" width="44" height="13" rx="1.5" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="135" y="58" fontSize="6" fill="#52525b">This week</text>
          <rect x="178" y="49" width="46" height="13" rx="1.5" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="183" y="58" fontSize="6" fill="#52525b">This month</text>
          <rect x="228" y="49" width="38" height="13" rx="1.5" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="234" y="58" fontSize="6" fill="#52525b">Custom</text>
          <rect x="270" y="49" width="40" height="13" rx="1.5" fill="#dcdcd7" stroke="#b8b8b2" />
          <text x="278" y="58" fontSize="6" fontWeight="600" fill="#27272a">Stocks</text>

          {/* 4 KPI wireframe boxes */}
          <rect x="88" y="70" width="66" height="28" rx="2" fill="#eeeeeb" stroke="#c8c8c2" />
          <text x="94" y="81" fontSize="6" fontWeight="600" fill="#3f3f46">Tracked items</text>
          <text x="94" y="92" fontSize="8" fontWeight="700" fill="#52525b">--</text>

          <rect x="160" y="70" width="66" height="28" rx="2" fill="#eeeeeb" stroke="#c8c8c2" />
          <text x="166" y="81" fontSize="6" fontWeight="600" fill="#3f3f46">In stock</text>
          <text x="166" y="92" fontSize="8" fontWeight="700" fill="#52525b">--</text>

          <rect x="232" y="70" width="66" height="28" rx="2" fill="#eeeeeb" stroke="#c8c8c2" />
          <text x="238" y="81" fontSize="6" fontWeight="600" fill="#3f3f46">Low stock</text>
          <text x="238" y="92" fontSize="8" fontWeight="700" fill="#52525b">--</text>

          <rect x="304" y="70" width="64" height="28" rx="2" fill="#eeeeeb" stroke="#c8c8c2" />
          <text x="310" y="81" fontSize="6" fontWeight="600" fill="#3f3f46">Out of stock</text>
          <text x="310" y="92" fontSize="8" fontWeight="700" fill="#52525b">--</text>

          {/* Middle row: Stock overview + Inventory trend */}
          <rect x="88" y="106" width="132" height="66" rx="2" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="96" y="119" fontSize="7.5" fontWeight="700" fill="#27272a">Stock overview</text>
          <line x1="96" y1="124" x2="212" y2="124" stroke="#e4e4e0" />
          <circle cx="121" cy="147" r="15" fill="none" stroke="#a1a1aa" strokeWidth="1.2" />
          <circle cx="121" cy="147" r="7.5" fill="none" stroke="#a1a1aa" strokeWidth="1" />
          <line x1="121" y1="132" x2="121" y2="139.5" stroke="#a1a1aa" />
          <line x1="136" y1="147" x2="128.5" y2="147" stroke="#a1a1aa" />
          <text x="148" y="140" fontSize="6" fill="#52525b">In stock</text>
          <text x="148" y="149" fontSize="6" fill="#52525b">Low stock</text>
          <text x="148" y="158" fontSize="6" fill="#52525b">Out of stock</text>

          <rect x="228" y="106" width="140" height="66" rx="2" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="236" y="119" fontSize="7.5" fontWeight="700" fill="#27272a">Inventory trend</text>
          <rect x="304" y="110" width="56" height="12" rx="1.5" fill="#ffffff" stroke="#c8c8c2" />
          <text x="310" y="118" fontSize="5.5" fill="#52525b">Select product</text>
          <text x="236" y="133" fontSize="5.5" fill="#71717a">Balance (stock unit)</text>
          <polyline points="244,140 244,162 356,162" fill="none" stroke="#a1a1aa" strokeWidth="1" />
          <text x="318" y="168" fontSize="5" fill="#71717a">Movement date</text>

          {/* Bottom row */}
          <rect x="88" y="179" width="136" height="48" rx="2" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="96" y="191" fontSize="7" fontWeight="700" fill="#27272a">Stock by product type</text>
          <text x="96" y="204" fontSize="6" fill="#52525b">Containers</text>
          <text x="184" y="204" fontSize="6" fontWeight="600" fill="#52525b">-- units</text>
          <line x1="96" y1="209" x2="214" y2="209" stroke="#e4e4e0" />
          <text x="96" y="219" fontSize="6" fill="#52525b">Faucets</text>
          <text x="184" y="219" fontSize="6" fontWeight="600" fill="#52525b">-- units</text>

          <rect x="232" y="179" width="136" height="48" rx="2" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="240" y="191" fontSize="7" fontWeight="700" fill="#27272a">Stock alerts</text>
          <text x="240" y="204" fontSize="6" fill="#52525b">Product</text>
          <text x="326" y="204" fontSize="6" fontWeight="600" fill="#52525b">Stock level</text>
          <line x1="240" y1="209" x2="358" y2="209" stroke="#e4e4e0" />
          <text x="240" y="219" fontSize="6" fill="#52525b">Selected item</text>
          <text x="326" y="219" fontSize="6" fontWeight="600" fill="#52525b">Low stock</text>
        </svg>
      );

    case 'sa-fleur-boutique':
      return (
        <svg viewBox="0 0 380 238" className="preview-svg" aria-hidden="true">
          <rect width="380" height="238" rx="8" fill="#f7f7f5" stroke="#d4d4d0" />
          {/* Header wireframe */}
          <line x1="0" y1="28" x2="380" y2="28" stroke="#d4d4d0" />
          <text x="16" y="18" fontSize="9.5" fontWeight="700" fill="#27272a">SA Fleur Boutique</text>
          <rect x="236" y="10" width="32" height="9" rx="1.5" fill="#e4e4e0" />
          <rect x="276" y="10" width="32" height="9" rx="1.5" fill="#e4e4e0" />
          <rect x="316" y="8" width="46" height="13" rx="2" fill="#dcdcd7" stroke="#b8b8b2" />
          <text x="326" y="17" fontSize="6" fill="#27272a">Bag (0)</text>

          {/* Hero banner placeholder */}
          <rect x="16" y="38" width="348" height="66" rx="3" fill="#eeeeeb" stroke="#c8c8c2" />
          <line x1="16" y1="38" x2="364" y2="104" stroke="#dcdcd7" />
          <line x1="364" y1="38" x2="16" y2="104" stroke="#dcdcd7" />
          <rect x="128" y="56" width="124" height="30" rx="2" fill="#f7f7f5" stroke="#c8c8c2" />
          <text x="148" y="70" fontSize="8" fontWeight="700" fill="#27272a">Seasonal Bouquets</text>
          <text x="159" y="80" fontSize="6" fill="#71717a">Hero Banner Placeholder</text>

          {/* 3 Catalog Wireframe Cards */}
          {[0, 1, 2].map((i) => {
            const x = 16 + i * 120;
            return (
              <g key={i}>
                <rect x={x} y="116" width="108" height="108" rx="3" fill="#ffffff" stroke="#c8c8c2" />
                <rect x={x + 8} y="124" width="92" height="54" rx="2" fill="#eeeeeb" stroke="#d4d4d0" />
                <line x1={x + 8} y1="124" x2={x + 100} y2="178" stroke="#dcdcd7" />
                <line x1={x + 100} y1="124" x2={x + 8} y2="178" stroke="#dcdcd7" />
                <rect x={x + 8} y="185" width="62" height="7" rx="1.5" fill="#d4d4d0" />
                <rect x={x + 8} y="196" width="38" height="6" rx="1.5" fill="#e4e4e0" />
                <rect x={x + 64} y="204" width="36" height="13" rx="2" fill="#eeeeeb" stroke="#b8b8b2" />
                <text x={x + 71} y="213" fontSize="6" fill="#52525b">Add</text>
              </g>
            );
          })}
        </svg>
      );

    case 'mire-sunset-pos':
      return (
        <svg viewBox="0 0 380 238" className="preview-svg" aria-hidden="true">
          <rect width="380" height="238" rx="8" fill="#f7f7f5" stroke="#d4d4d0" />
          {/* Top app bar */}
          <rect x="0.5" y="0.5" width="379" height="26" rx="7" fill="#eeeeeb" stroke="#d4d4d0" />
          <text x="14" y="17" fontSize="9" fontWeight="700" fill="#27272a">Mire Sunset POS</text>
          <rect x="200" y="6" width="52" height="14" rx="2" fill="#ffffff" stroke="#c8c8c2" />
          <text x="208" y="15.5" fontSize="6" fill="#71717a">Search SKU</text>

          {/* Left Category Tabs + 2x3 Product Grid */}
          <rect x="14" y="36" width="44" height="13" rx="2" fill="#dcdcd7" stroke="#b8b8b2" />
          <text x="23" y="45" fontSize="6" fontWeight="600" fill="#27272a">All</text>
          <rect x="64" y="36" width="52" height="13" rx="2" fill="#ffffff" stroke="#c8c8c2" />
          <text x="72" y="45" fontSize="6" fill="#52525b">Drinks</text>
          <rect x="122" y="36" width="52" height="13" rx="2" fill="#ffffff" stroke="#c8c8c2" />
          <text x="132" y="45" fontSize="6" fill="#52525b">Meals</text>

          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const x = 14 + col * 114;
            const y = 58 + row * 56;
            return (
              <g key={idx}>
                <rect x={x} y={y} width="104" height="48" rx="3" fill="#ffffff" stroke="#c8c8c2" />
                <rect x={x + 8} y={y + 8} width="28" height="32" rx="2" fill="#eeeeeb" stroke="#d4d4d0" />
                <rect x={x + 42} y={y + 12} width="50" height="7" rx="1.5" fill="#d4d4d0" />
                <rect x={x + 42} y={y + 24} width="32" height="6" rx="1.5" fill="#e4e4e0" />
              </g>
            );
          })}

          {/* Right Ticket Panel */}
          <rect x="244" y="36" width="122" height="188" rx="3" fill="#eeeeeb" stroke="#c8c8c2" />
          <text x="256" y="52" fontSize="8" fontWeight="700" fill="#27272a">Current Ticket</text>
          <line x1="254" y1="59" x2="356" y2="59" stroke="#d4d4d0" />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x="256" y={68 + r * 24} width="64" height="7" rx="1.5" fill="#d4d4d0" />
              <rect x="330" y={68 + r * 24} width="24" height="7" rx="1.5" fill="#dcdcd7" />
              <line x1="256" y1={82 + r * 24} x2="354" y2={82 + r * 24} stroke="#e0e0dc" />
            </g>
          ))}
          <line x1="254" y1="168" x2="356" y2="168" stroke="#c8c8c2" strokeDasharray="3 2" />
          <text x="256" y="182" fontSize="7" fontWeight="600" fill="#3f3f46">Total</text>
          <text x="328" y="182" fontSize="7.5" fontWeight="700" fill="#3f3f46">--</text>
          <rect x="256" y="194" width="98" height="20" rx="2" fill="#dcdcd7" stroke="#a1a1aa" />
          <text x="284" y="207" fontSize="7" fontWeight="600" fill="#27272a">Checkout</text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 380 238" className="preview-svg" aria-hidden="true">
          <rect width="380" height="238" rx="8" fill="#f7f7f5" stroke="#d4d4d0" />
          {/* Left channel rail */}
          <rect x="0.5" y="0.5" width="84" height="237" rx="7" fill="#eeeeeb" stroke="#d4d4d0" />
          <text x="12" y="22" fontSize="9.5" fontWeight="700" fill="#27272a">Campus Pulse</text>
          <rect x="10" y="36" width="64" height="15" rx="2" fill="#dcdcd7" stroke="#b8b8b2" />
          <text x="15" y="46" fontSize="6.5" fontWeight="600" fill="#27272a">Announcements</text>
          <rect x="10" y="56" width="64" height="15" rx="2" fill="#ffffff" stroke="#c8c8c2" />
          <text x="15" y="66" fontSize="6.5" fill="#52525b">Events</text>
          <rect x="10" y="76" width="64" height="15" rx="2" fill="#ffffff" stroke="#c8c8c2" />
          <text x="15" y="86" fontSize="6.5" fill="#52525b">Organizations</text>

          {/* Feed posts */}
          <text x="98" y="24" fontSize="10" fontWeight="700" fill="#18181b">Campus Feed</text>
          {[0, 1, 2].map((p) => {
            const y = 36 + p * 64;
            return (
              <g key={p}>
                <rect x="98" y={y} width="176" height="56" rx="3" fill="#ffffff" stroke="#c8c8c2" />
                <circle cx="114" cy={y + 18} r="8" fill="#eeeeeb" stroke="#c8c8c2" />
                <rect x="128" y={y + 12} width="84" height="7" rx="1.5" fill="#d4d4d0" />
                <rect x="128" y={y + 23} width="52" height="5" rx="1.5" fill="#e4e4e0" />
                <rect x="106" y={y + 36} width="154" height="5" rx="1.5" fill="#e4e4e0" />
                <rect x="106" y={y + 44} width="112" height="5" rx="1.5" fill="#e4e4e0" />
              </g>
            );
          })}

          {/* Right upcoming schedule box */}
          <rect x="284" y="36" width="84" height="184" rx="3" fill="#eeeeeb" stroke="#c8c8c2" />
          <text x="294" y="52" fontSize="7.5" fontWeight="700" fill="#27272a">Upcoming</text>
          <line x1="294" y1="58" x2="358" y2="58" stroke="#d4d4d0" />
          {[0, 1, 2].map((e) => (
            <g key={e}>
              <rect x="294" y={68 + e * 38} width="64" height="28" rx="2" fill="#ffffff" stroke="#c8c8c2" />
              <rect x="300" y={75 + e * 38} width="44" height="6" rx="1" fill="#d4d4d0" />
              <rect x="300" y={85 + e * 38} width="30" height="5" rx="1" fill="#e4e4e0" />
            </g>
          ))}
        </svg>
      );
  }
}

function HiFiMockup({ projectId }: { projectId: string }) {
  switch (projectId) {
    case 'hydrop-deepo':
      return (
        <svg viewBox="0 0 380 238" className="preview-svg" aria-hidden="true">
          {/* Clean production background */}
          <rect width="380" height="238" rx="8" fill="#f8fafc" />
          {/* Deep Navy Sidebar */}
          <rect x="0" y="0" width="76" height="238" rx="8" fill="#0f243e" />
          <rect x="68" y="0" width="8" height="238" fill="#0f243e" />
          <text x="10" y="19" fontSize="8.5" fontWeight="700" fill="#ffffff">Hydrop Deepo</text>
          <text x="10" y="27" fontSize="4.5" fill="#94a3b8">WATER REFILLING STATION</text>

          <rect x="8" y="36" width="60" height="16" rx="4" fill="#2563eb" />
          <text x="16" y="46.5" fontSize="6.5" fontWeight="600" fill="#ffffff">Dashboard</text>
          <text x="16" y="64" fontSize="6.5" fill="#cbd5e1">POS</text>
          <text x="16" y="79" fontSize="6.5" fill="#cbd5e1">Activity Calendar</text>
          <text x="16" y="94" fontSize="6.5" fill="#cbd5e1">Inventory</text>

          {/* Station Open Emerald Card */}
          <rect x="8" y="108" width="60" height="28" rx="5" fill="#172f4d" stroke="#25466d" />
          <rect x="13" y="114" width="32" height="9" rx="4.5" fill="#10b981" />
          <text x="17" y="120.5" fontSize="5" fontWeight="700" fill="#ffffff">Station open</text>
          <text x="13" y="131" fontSize="4.5" fill="#94a3b8">Ready for refills</text>

          <circle cx="16" cy="218" r="7" fill="#2563eb" />
          <text x="13" y="220" fontSize="5.5" fontWeight="700" fill="#ffffff">OW</text>
          <text x="27" y="217" fontSize="6" fontWeight="600" fill="#ffffff">owner</text>
          <text x="27" y="224" fontSize="5" fill="#94a3b8">Owner</text>

          {/* Top Bar */}
          <rect x="76" y="0" width="304" height="22" fill="#ffffff" />
          <line x1="76" y1="22" x2="380" y2="22" stroke="#e2e8f0" />
          <text x="88" y="14" fontSize="6.5" fontWeight="600" fill="#0f172a">Dashboard</text>
          <text x="316" y="14" fontSize="5.5" fill="#64748b">Nov 30, 2026</text>

          {/* Heading & Segmented Tabs */}
          <text x="88" y="38" fontSize="11" fontWeight="700" fill="#0f172a">Dashboard</text>
          <rect x="318" y="27" width="50" height="13" rx="4" fill="#ffffff" stroke="#e2e8f0" />
          <text x="326" y="36" fontSize="5.5" fill="#334155">Nov 30, 2026</text>

          <rect x="88" y="46" width="178" height="15" rx="7.5" fill="#f1f5f9" />
          <text x="95" y="55.5" fontSize="5.5" fill="#64748b">Today</text>
          <rect x="116" y="48" width="38" height="11" rx="5.5" fill="#ffffff" />
          <text x="122" y="55.5" fontSize="5.5" fontWeight="600" fill="#0f172a">This week</text>
          <text x="160" y="55.5" fontSize="5.5" fill="#64748b">This month</text>
          <text x="200" y="55.5" fontSize="5.5" fill="#64748b">Custom</text>
          <text x="234" y="55.5" fontSize="5.5" fill="#64748b">Stocks</text>

          {/* 4 Crisp KPI Cards */}
          <rect x="88" y="68" width="66" height="32" rx="5" fill="#ffffff" stroke="#e2e8f0" />
          <text x="94" y="77" fontSize="5" fill="#64748b">Total Sales</text>
          <text x="94" y="91" fontSize="9" fontWeight="700" fill="#0f172a">₱725.00</text>

          <rect x="160" y="68" width="66" height="32" rx="5" fill="#ffffff" stroke="#e2e8f0" />
          <text x="166" y="77" fontSize="5" fill="#64748b">Containers Refilled</text>
          <text x="166" y="91" fontSize="9.5" fontWeight="700" fill="#0f172a">3</text>

          <rect x="232" y="68" width="66" height="32" rx="5" fill="#ffffff" stroke="#e2e8f0" />
          <text x="238" y="77" fontSize="5" fill="#64748b">Water Sold (L)</text>
          <text x="238" y="91" fontSize="9.5" fontWeight="700" fill="#0f172a">150 L</text>

          <rect x="304" y="68" width="64" height="32" rx="5" fill="#ffffff" stroke="#e2e8f0" />
          <text x="310" y="77" fontSize="5" fill="#64748b">Transactions</text>
          <text x="310" y="91" fontSize="9.5" fontWeight="700" fill="#0f172a">1</text>

          {/* Sales Trend + Refills by Service */}
          <rect x="88" y="106" width="160" height="72" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <text x="96" y="118" fontSize="7" fontWeight="700" fill="#0f172a">Sales Trend</text>
          <rect x="210" y="110" width="32" height="10" rx="5" fill="#eff6ff" />
          <text x="214" y="117" fontSize="5" fontWeight="600" fill="#2563eb">₱725 total</text>
          <rect x="162" y="132" width="12" height="32" rx="2.5" fill="#2563eb" />
          <text x="161" y="129" fontSize="5" fontWeight="600" fill="#2563eb">₱725</text>
          <text x="160" y="172" fontSize="5" fill="#64748b">Nov 30</text>

          <rect x="254" y="106" width="114" height="72" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <text x="262" y="118" fontSize="7" fontWeight="700" fill="#0f172a">Refills by Service</text>
          <rect x="262" y="128" width="98" height="6" rx="3" fill="#bfdbfe" />
          <rect x="262" y="128" width="66" height="6" rx="3" fill="#2563eb" />
          <circle cx="265" cy="147" r="2" fill="#2563eb" />
          <text x="270" y="149" fontSize="5.5" fontWeight="600" fill="#0f172a">Purified Refill</text>
          <text x="338" y="149" fontSize="5.5" fontWeight="700" fill="#0f172a">₱50.00</text>
          <circle cx="265" cy="162" r="2" fill="#60a5fa" />
          <text x="270" y="164" fontSize="5.5" fontWeight="600" fill="#0f172a">Alkaline Refill</text>
          <text x="338" y="164" fontSize="5.5" fontWeight="700" fill="#0f172a">₱25.00</text>

          {/* Bottom Cards */}
          <rect x="88" y="184" width="136" height="44" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <text x="96" y="197" fontSize="7" fontWeight="700" fill="#0f172a">Faucet Sales</text>
          <rect x="196" y="190" width="22" height="9" rx="4.5" fill="#f1f5f9" />
          <text x="200" y="196.5" fontSize="5" fill="#475569">0 units</text>
          <text x="96" y="214" fontSize="5.5" fill="#64748b">No standalone faucet sales yet</text>

          <rect x="232" y="184" width="136" height="44" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <text x="240" y="197" fontSize="7" fontWeight="700" fill="#0f172a">Container Sales</text>
          <rect x="322" y="190" width="40" height="9" rx="4.5" fill="#eff6ff" />
          <text x="326" y="196.5" fontSize="5" fontWeight="600" fill="#2563eb">3 units · ₱650</text>
          <text x="240" y="214" fontSize="5.5" fontWeight="600" fill="#334155">Round Containers</text>
          <text x="314" y="214" fontSize="5.5" fontWeight="600" fill="#334155">Slim Containers</text>
        </svg>
      );

    case 'sa-fleur-boutique':
      return (
        <svg viewBox="0 0 380 238" className="preview-svg" aria-hidden="true">
          <rect width="380" height="238" rx="8" fill="#fdfaf7" />
          {/* Boutique Header */}
          <line x1="0" y1="28" x2="380" y2="28" stroke="#efe6de" />
          <text x="16" y="18" fontSize="9.5" fontWeight="700" fill="#3b2822">SA Fleur Boutique</text>
          <text x="232" y="17" fontSize="6" fill="#7c635a">Bouquets</text>
          <text x="272" y="17" fontSize="6" fill="#7c635a">Seasonal</text>
          <rect x="316" y="8" width="46" height="14" rx="7" fill="#3b2822" />
          <text x="327" y="17" fontSize="6" fontWeight="600" fill="#fdfaf7">Bag (2)</text>

          {/* Editorial Rose/Sage Hero */}
          <rect x="16" y="38" width="348" height="66" rx="8" fill="#f4e6e2" />
          <circle cx="318" cy="71" r="24" fill="#e6c4bd" />
          <circle cx="318" cy="71" r="11" fill="#c97a72" />
          <text x="32" y="64" fontSize="11" fontWeight="700" fill="#3b2822">Handcrafted Floral Arrangements</text>
          <text x="32" y="77" fontSize="6.5" fill="#7c635a">Fresh seasonal stems arranged for gifting &amp; occasions</text>
          <rect x="32" y="84" width="60" height="13" rx="6.5" fill="#3b2822" />
          <text x="43" y="92.5" fontSize="5.5" fontWeight="600" fill="#fdfaf7">Shop Collection</text>

          {/* 3 Curated Floral Cards */}
          {[
            { name: 'Blush Peony', price: '₱1,250', bg: '#f6ebe8', bloom: '#d98a82', leaf: '#6d8b74' },
            { name: 'Velvet Rose', price: '₱1,890', bg: '#f1ebe4', bloom: '#b85050', leaf: '#5c7a63' },
            { name: 'Meadow Mist', price: '₱980', bg: '#ebf0eb', bloom: '#e0a96d', leaf: '#6d8b74' },
          ].map((item, i) => {
            const x = 16 + i * 120;
            return (
              <g key={item.name}>
                <rect x={x} y="114" width="108" height="112" rx="7" fill="#ffffff" stroke="#efe6de" />
                <rect x={x + 7} y="121" width="94" height="58" rx="5" fill={item.bg} />
                <ellipse cx={x + 48} cy="152" rx="10" ry="6" fill={item.leaf} />
                <ellipse cx={x + 60} cy="152" rx="10" ry="6" fill={item.leaf} />
                <circle cx={x + 54} cy="144" r="11" fill={item.bloom} />
                <text x={x + 9} y="193" fontSize="7.5" fontWeight="600" fill="#3b2822">{item.name}</text>
                <text x={x + 9} y="206" fontSize="7" fontWeight="700" fill="#9a5b52">{item.price}</text>
                <rect x={x + 64} y="198" width="37" height="14" rx="7" fill="#3b2822" />
                <text x={x + 73} y="207" fontSize="5.5" fontWeight="600" fill="#fdfaf7">Order</text>
              </g>
            );
          })}
        </svg>
      );

    case 'mire-sunset-pos':
      return (
        <svg viewBox="0 0 380 238" className="preview-svg" aria-hidden="true">
          <rect width="380" height="238" rx="8" fill="#f8fafc" />
          {/* Dark Slate POS Top Bar */}
          <rect x="0" y="0" width="380" height="28" rx="8" fill="#18181b" />
          <rect x="0" y="16" width="380" height="12" fill="#18181b" />
          <circle cx="16" cy="14" r="5" fill="#f97316" />
          <text x="26" y="17" fontSize="8.5" fontWeight="700" fill="#ffffff">Mire Sunset POS</text>
          <rect x="200" y="7" width="66" height="14" rx="7" fill="#27272a" />
          <text x="210" y="16" fontSize="5.5" fill="#a1a1aa">Search item…</text>
          <rect x="314" y="7" width="52" height="14" rx="7" fill="#22c55e" fillOpacity="0.2" />
          <text x="323" y="16" fontSize="5.5" fontWeight="600" fill="#4ade80">Shift Open</text>

          {/* Sunset Orange Category Tabs */}
          <rect x="14" y="36" width="44" height="14" rx="7" fill="#ea580c" />
          <text x="22" y="45" fontSize="6" fontWeight="600" fill="#ffffff">All (6)</text>
          <rect x="64" y="36" width="52" height="14" rx="7" fill="#ffffff" stroke="#e4e4e7" />
          <text x="77" y="45" fontSize="6" fill="#52525b">Drinks</text>
          <rect x="122" y="36" width="52" height="14" rx="7" fill="#ffffff" stroke="#e4e4e7" />
          <text x="136" y="45" fontSize="6" fill="#52525b">Meals</text>

          {/* Colored Item Tiles */}
          {[
            { name: 'Iced Latte', price: '₱135', swatch: '#fed7aa', dot: '#ea580c' },
            { name: 'Sunset Tea', price: '₱110', swatch: '#fde68a', dot: '#d97706' },
            { name: 'Club Melt', price: '₱185', swatch: '#fecaca', dot: '#dc2626' },
            { name: 'Matcha', price: '₱150', swatch: '#bbf7d0', dot: '#16a34a' },
            { name: 'Croissant', price: '₱95', swatch: '#fef08a', dot: '#ca8a04' },
            { name: 'Cold Brew', price: '₱140', swatch: '#e9d5ff', dot: '#9333ea' },
          ].map((tile, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const x = 14 + col * 114;
            const y = 58 + row * 56;
            return (
              <g key={tile.name}>
                <rect x={x} y={y} width="104" height="48" rx="6" fill="#ffffff" stroke="#e4e4e7" />
                <rect x={x + 8} y={y + 8} width="28" height="32" rx="4" fill={tile.swatch} />
                <circle cx={x + 22} cy={y + 24} r="5" fill={tile.dot} />
                <text x={x + 42} y={y + 20} fontSize="7" fontWeight="600" fill="#18181b">{tile.name}</text>
                <text x={x + 42} y={y + 33} fontSize="6.5" fontWeight="700" fill="#ea580c">{tile.price}</text>
              </g>
            );
          })}

          {/* Right Order Ticket */}
          <rect x="244" y="36" width="122" height="190" rx="8" fill="#ffffff" stroke="#e4e4e7" />
          <text x="256" y="52" fontSize="8" fontWeight="700" fill="#18181b">Order #104</text>
          <line x1="254" y1="59" x2="356" y2="59" stroke="#f4f4f5" />
          {[
            { item: '2× Iced Latte', price: '₱270' },
            { item: '1× Club Melt', price: '₱185' },
            { item: '1× Croissant', price: '₱95' },
          ].map((line, r) => (
            <g key={line.item}>
              <text x="256" y={75 + r * 24} fontSize="6.5" fill="#27272a">{line.item}</text>
              <text x="334" y={75 + r * 24} fontSize="6.5" fontWeight="600" fill="#18181b">{line.price}</text>
              <line x1="256" y1={82 + r * 24} x2="354" y2={82 + r * 24} stroke="#f4f4f5" />
            </g>
          ))}
          <line x1="254" y1="166" x2="356" y2="166" stroke="#e4e4e7" strokeDasharray="3 2" />
          <text x="256" y="182" fontSize="7.5" fontWeight="600" fill="#52525b">Total</text>
          <text x="322" y="182" fontSize="8.5" fontWeight="700" fill="#18181b">₱550.00</text>
          <rect x="256" y="194" width="98" height="22" rx="11" fill="#ea580c" />
          <text x="278" y="208" fontSize="7" fontWeight="700" fill="#ffffff">Charge ₱550</text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 380 238" className="preview-svg" aria-hidden="true">
          <rect width="380" height="238" rx="8" fill="#f8fafc" />
          {/* Left Indigo Channel Rail */}
          <rect x="0" y="0" width="84" height="238" rx="8" fill="#1e1b4b" />
          <rect x="76" y="0" width="8" height="238" fill="#1e1b4b" />
          <text x="12" y="21" fontSize="8.5" fontWeight="700" fill="#ffffff">Campus Pulse</text>
          <rect x="9" y="34" width="66" height="16" rx="4" fill="#4f46e5" />
          <text x="15" y="44.5" fontSize="6" fontWeight="600" fill="#ffffff">Announcements</text>
          <text x="15" y="64" fontSize="6" fill="#c7d2fe">Events</text>
          <text x="15" y="80" fontSize="6" fill="#c7d2fe">Organizations</text>

          <text x="98" y="22" fontSize="9.5" fontWeight="700" fill="#0f172a">Campus Feed</text>
          {[
            { tag: 'Event', bg: '#eef2ff', fg: '#4338ca', title: 'IT Week Hackathon Registration' },
            { tag: 'Advisory', bg: '#fef3c7', fg: '#b45309', title: 'Updated Library Exam Hours' },
            { tag: 'Club', bg: '#dcfce7', fg: '#15803d', title: 'Dev Society React Workshop' },
          ].map((post, p) => {
            const y = 34 + p * 64;
            return (
              <g key={post.title}>
                <rect x="98" y={y} width="176" height="56" rx="6" fill="#ffffff" stroke="#e2e8f0" />
                <circle cx="114" cy={y + 18} r="8" fill="#e0e7ff" />
                <text x="111" y={y + 20.5} fontSize="6" fontWeight="700" fill="#4338ca">CP</text>
                <text x="128" y={y + 17} fontSize="6.8" fontWeight="700" fill="#0f172a">{post.title}</text>
                <rect x="128" y={y + 22} width="34" height="9" rx="4.5" fill={post.bg} />
                <text x="134" y={y + 28.5} fontSize="5" fontWeight="600" fill={post.fg}>{post.tag}</text>
                <text x="106" y={y + 44} fontSize="5.5" fill="#64748b">Posted 2h ago · Tap to view full details</text>
              </g>
            );
          })}

          {/* Upcoming Events Panel */}
          <rect x="284" y="34" width="84" height="186" rx="6" fill="#ffffff" stroke="#e2e8f0" />
          <text x="294" y="50" fontSize="7.5" fontWeight="700" fill="#0f172a">Upcoming</text>
          {[
            { day: 'DEC 12', name: 'UI/UX Sprint' },
            { day: 'DEC 15', name: 'Expo Showcase' },
            { day: 'DEC 19', name: 'Org Fair' },
          ].map((ev, e) => (
            <g key={ev.name}>
              <rect x="294" y={62 + e * 42} width="64" height="32" rx="4" fill="#f8fafc" stroke="#e2e8f0" />
              <text x="300" y={73 + e * 42} fontSize="5" fontWeight="700" fill="#4f46e5">{ev.day}</text>
              <text x="300" y={84 + e * 42} fontSize="6.5" fontWeight="600" fill="#0f172a">{ev.name}</text>
            </g>
          ))}
        </svg>
      );
  }
}
