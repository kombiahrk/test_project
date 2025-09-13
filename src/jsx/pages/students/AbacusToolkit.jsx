import React, { useState } from "react";

const Abacus = () => {
  const [zoom, setZoom] = useState(1);

  const rods = 17;
  const beadsPerRod = 4;

  // track top beads (0 = up near top, 1 = down near divider)
  const [topBeads, setTopBeads] = useState(Array(rods).fill(0));

  // track bottom beads (0 = down, 1 = up)
  const [beads, setBeads] = useState(
    Array.from({ length: rods }, () => Array(beadsPerRod).fill(0))
  );

  const toggleBead = (col, row) => {
    setBeads((prev) =>
      prev.map((rod, c) =>
        c === col
          ? rod.map((val, r) => (r === row ? (val === 0 ? 1 : 0) : val))
          : rod
      )
    );
  };

  const toggleTopBead = (col) => {
    setTopBeads((prev) =>
      prev.map((val, i) => (i === col ? (val === 0 ? 1 : 0) : val))
    );
  };

  const resetAll = () => {
    setZoom(1); // reset zoom
    setTopBeads(Array(rods).fill(0)); // reset top beads
    setBeads(Array.from({ length: rods }, () => Array(beadsPerRod).fill(0))); // reset bottom beads
  };

  const HexBead = ({ cx, cy, size = 20, active, onClick }) => {
    const points = Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 3) * i;
      return `${cx + size * Math.cos(angle)},${cy + size * Math.sin(angle)}`;
    }).join(" ");

    return (
      <polygon
        points={points}
        fill={active ? "orange" : "url(#beadGradient)"}
        stroke="orange"
        strokeWidth="2"
        style={{ cursor: "pointer" }}
        onClick={onClick}
      />
    );
  };

  return (
    <div className="abacus-container" style={{ textAlign: "center" }}>
      <div
        style={{
          display: "inline-block",
          transform: `scale(${zoom})`,
          background: "#3a2375",
          borderRadius: "20px",
        }}
      >
        <svg width={900} height={280}>
          <defs>
            <linearGradient id="beadGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: "#ffeb3b" }} />
              <stop offset="100%" style={{ stopColor: "#f57c00" }} />
            </linearGradient>
          </defs>

          {/* rods */}
          {[...Array(rods)].map((_, col) => (
            <line
              key={col}
              x1={50 + col * 50}
              y1={70}
              x2={50 + col * 50}
              y2={250}
              stroke="#00f6ff"
              strokeWidth="2"
            />
          ))}

          {/* middle bar */}
          <line
            x1="40"
            y1="120"
            x2={50 + (rods - 1) * 50}
            y2="120"
            stroke="#00f6ff"
            strokeWidth="4"
          />

          {/* top beads (click to move) */}
          {topBeads.map((val, col) => {
            const cy = val === 0 ? 70 : 100;
            return (
              <HexBead
                key={`top-${col}`}
                cx={50 + col * 50}
                cy={cy}
                size={20}
                active={val === 1}
                onClick={() => toggleTopBead(col)}
              />
            );
          })}

          {/* bottom beads (click to move) */}
          {[...Array(rods)].map((_, col) =>
            [...Array(beadsPerRod)].map((_, row) => {
              const isUp = beads[col][row] === 1;
              const cy = isUp ? 130 + row * 30 : 150 + row * 30;
              return (
                <HexBead
                  key={`bottom-${col}-${row}`}
                  cx={50 + col * 50}
                  cy={cy}
                  size={20}
                  active={isUp}
                  onClick={() => toggleBead(col, row)}
                />
              );
            })
          )}
        </svg>
      </div>

      {/* ✅ buttons unchanged except Reset now calls resetAll */}
      <div className="zoom-buttons">
        <button className="buttons" onClick={() => setZoom((z) => z + 0.1)}>
          Zoom In
        </button>
        <button
          className="buttons"
          onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
        >
          Zoom Out
        </button>
        <button className="buttons" onClick={resetAll}>
          Reset
        </button>
      </div>
    </div>
  );
};

export default Abacus;
