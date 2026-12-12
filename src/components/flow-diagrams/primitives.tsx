"use client";

import type { StationIconKind } from "@/core/principles/flow-diagrams";

export type NodeTone = "neutral" | "good" | "warn" | "bad";

export function toneColor(tone: NodeTone = "neutral"): string {
  switch (tone) {
    case "good":
      return "#10b981";
    case "warn":
      return "#f59e0b";
    case "bad":
      return "#f43f5e";
    default:
      return "#a1a1aa";
  }
}

export function StationGraphic({
  icon,
  tone = "neutral",
}: {
  icon: StationIconKind;
  tone?: NodeTone;
}) {
  const accent = toneColor(tone);

  switch (icon) {
    case "user":
    case "browser":
      return (
        <g transform="translate(-24, -44)">
          <rect x="4" y="4" width="40" height="28" rx="4" fill="#181818" stroke="#d4d4d8" strokeWidth="1.8" />
          <rect x="9" y="9" width="13" height="12" rx="2" fill={accent} />
          <rect x="25" y="9" width="14" height="5" rx="1.5" fill="#52525b" />
          <rect x="25" y="16" width="14" height="5" rx="1.5" fill="#3f3f46" />
          <path d="M0 34 L48 34 L44 39 L4 39 Z" fill="#3f3f46" stroke="#d4d4d8" strokeWidth="1.4" />
        </g>
      );
    case "database":
      return (
        <g transform="translate(-20, -44)">
          <ellipse cx="20" cy="10" rx="17" ry="6" fill="#272727" stroke={accent} strokeWidth="1.8" />
          <path d="M3 10 L3 31 C3 35 11 38 20 38 C29 38 37 35 37 31 L37 10" fill="#181818" stroke={accent} strokeWidth="1.8" />
          <path d="M3 20 C3 24 11 27 20 27 C29 27 37 24 37 20" fill="none" stroke={accent} strokeWidth="1.6" />
          <circle cx="11" cy="18" r="1.8" fill={accent} />
          <circle cx="11" cy="29" r="1.8" fill={accent} />
        </g>
      );
    case "search":
      return (
        <g transform="translate(-22, -44)">
          <rect x="2" y="6" width="21" height="27" rx="3" fill="#181818" stroke="#71717a" strokeWidth="1.6" />
          <line x1="6" y1="13" x2="18" y2="13" stroke="#71717a" strokeWidth="1.8" />
          <line x1="6" y1="19" x2="16" y2="19" stroke="#71717a" strokeWidth="1.8" />
          <circle cx="29" cy="20" r="10" fill="#131209" stroke={accent} strokeWidth="2.2" />
          <line x1="36" y1="27" x2="43" y2="35" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    case "cache":
      return (
        <g transform="translate(-20, -44)">
          <rect x="4" y="5" width="32" height="30" rx="6" fill="#181818" stroke={accent} strokeWidth="1.8" />
          <path d="M22 10 L14 21 L20 21 L17 31 L27 19 L21 19 Z" fill={accent} />
        </g>
      );
    case "shield":
      return (
        <g transform="translate(-19, -44)">
          <path
            d="M19 4 L34 9 L34 21 C34 30 27 35 19 39 C11 35 4 30 4 21 L4 9 Z"
            fill="#181818"
            stroke={accent}
            strokeWidth="2"
          />
          <path d="M13 20 L17 25 L26 15" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case "gateway":
      return (
        <g transform="translate(-20, -44)">
          <polygon points="20,4 37,13 37,29 20,38 3,29 3,13" fill="#181818" stroke={accent} strokeWidth="1.8" />
          <circle cx="20" cy="21" r="6" fill={accent} />
        </g>
      );
    case "queue":
    case "dlq":
      return (
        <g transform="translate(-24, -40)">
          <rect x="2" y="8" width="44" height="22" rx="4" fill="#181818" stroke={accent} strokeWidth="1.8" />
          <rect x="7" y="13" width="8" height="12" rx="1.5" fill={accent} />
          <rect x="20" y="13" width="8" height="12" rx="1.5" fill={accent} opacity="0.7" />
          <rect x="33" y="13" width="8" height="12" rx="1.5" fill={accent} opacity="0.4" />
        </g>
      );
    case "react":
      return (
        <g transform="translate(-20, -44)">
          <ellipse cx="20" cy="20" rx="16" ry="7" fill="none" stroke={accent} strokeWidth="1.6" />
          <ellipse cx="20" cy="20" rx="16" ry="7" fill="none" stroke={accent} strokeWidth="1.6" transform="rotate(60 20 20)" />
          <ellipse cx="20" cy="20" rx="16" ry="7" fill="none" stroke={accent} strokeWidth="1.6" transform="rotate(120 20 20)" />
          <circle cx="20" cy="20" r="3.5" fill={accent} />
        </g>
      );
    case "tests":
      return (
        <g transform="translate(-20, -44)">
          <polygon points="20,5 37,35 3,35" fill="#181818" stroke={accent} strokeWidth="1.8" />
          <line x1="10" y1="25" x2="30" y2="25" stroke={accent} strokeWidth="1.6" />
          <line x1="14" y1="17" x2="26" y2="17" stroke={accent} strokeWidth="1.6" />
        </g>
      );
    case "pipeline":
    case "worker":
    case "server":
    default:
      return (
        <g transform="translate(-20, -44)">
          <rect x="3" y="5" width="34" height="32" rx="5" fill="#181818" stroke={accent} strokeWidth="1.8" />
          <line x1="9" y1="14" x2="31" y2="14" stroke="#52525b" strokeWidth="1.8" />
          <line x1="9" y1="21" x2="31" y2="21" stroke="#52525b" strokeWidth="1.8" />
          <line x1="9" y1="28" x2="24" y2="28" stroke="#52525b" strokeWidth="1.8" />
          <circle cx="29" cy="28" r="2.2" fill={accent} />
        </g>
      );
  }
}

export function StationNode({
  x,
  y,
  label,
  icon,
  tone = "neutral",
  highlighted = false,
  width = 122,
  showIcon = true,
}: {
  x: number;
  y: number;
  label: string;
  icon: StationIconKind;
  tone?: NodeTone;
  highlighted?: boolean;
  width?: number;
  showIcon?: boolean;
}) {
  const stroke = highlighted ? "#ffffff" : toneColor(tone);
  const half = width / 2;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {showIcon && <StationGraphic icon={icon} tone={tone} />}
      <rect x={-half} y="3" width={width} height="26" rx="10" fill="#000000" stroke="#313131" strokeWidth="1.4" />
      <rect
        x={-half}
        y="-4"
        width={width}
        height="26"
        rx="10"
        fill={highlighted ? "#272727" : "#1f1f1f"}
        stroke={stroke}
        strokeWidth={highlighted ? 2.2 : 1.5}
      />
      <text
        x="0"
        y="13"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), monospace"
      >
        {label}
      </text>
    </g>
  );
}

export function PillBox({
  x,
  y,
  label,
  tone = "neutral",
  highlighted = false,
  width = 96,
  height = 28,
}: {
  x: number;
  y: number;
  label: string;
  tone?: NodeTone;
  highlighted?: boolean;
  width?: number;
  height?: number;
}) {
  const stroke = highlighted ? "#ffffff" : toneColor(tone);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx="8"
        fill={highlighted ? "#272727" : "#181818"}
        stroke={stroke}
        strokeWidth={highlighted ? 2 : 1.4}
      />
      <text
        x="0"
        y="4"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), monospace"
      >
        {label}
      </text>
    </g>
  );
}

export function ConveyorTrack({
  id,
  d,
  orbColor,
  durationSec,
  orbCount = 2,
  animate,
  dashed = false,
  railWidth = 12,
}: {
  id: string;
  d: string;
  orbColor: string;
  durationSec: number;
  orbCount?: number;
  animate: boolean;
  dashed?: boolean;
  railWidth?: number;
}) {
  return (
    <g>
      {dashed ? (
        <path
          d={d}
          fill="none"
          stroke="#3f3f46"
          strokeWidth="2.2"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
      ) : (
        <>
          <path d={d} fill="none" stroke="#313131" strokeWidth={railWidth} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke="#181818" strokeWidth={railWidth - 3.5} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke="#3f3f46" strokeWidth={railWidth - 4.5} strokeDasharray="2 11" strokeLinejoin="round" />
        </>
      )}

      <path id={id} d={d} fill="none" stroke="none" />

      {animate &&
        Array.from({ length: orbCount }).map((_, idx) => (
          <circle key={idx} r="5" fill={orbColor} stroke="#000000" strokeWidth="1.4">
            <animateMotion
              dur={`${durationSec}s`}
              begin={`${-((durationSec / orbCount) * idx)}s`}
              repeatCount="indefinite"
            >
              <mpath href={`#${id}`} />
            </animateMotion>
          </circle>
        ))}
    </g>
  );
}
