import { useState } from "react";
import "./App.css";

const DIAMETER_PX = 260;
const RADIUS_PX = DIAMETER_PX / 2;

type BorderStyle = "plain" | "dashed" | "dotted";

function strokeDash(borderStyle: BorderStyle): string {
  if (borderStyle === "plain") return "0";
  if (borderStyle === "dashed") return "10 8";
  return "3 6"; // dotted
}

function buildSvgContent(opts: {
  line1: string;
  line2: string;
  line3: string;
  borderStyle: BorderStyle;
  markerSize: number;
  fontSize: number;
}): string {
  const { line1, line2, line3, borderStyle, markerSize, fontSize } = opts;
  const dash = strokeDash(borderStyle);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     width="${markerSize}mm"
     height="${markerSize}mm"
     viewBox="0 0 ${DIAMETER_PX} ${DIAMETER_PX}">
  <circle
    cx="${RADIUS_PX}"
    cy="${RADIUS_PX}"
    r="${RADIUS_PX - 6}"
    fill="#111827"
    stroke="#f9fafb"
    stroke-width="4"
    stroke-dasharray="${dash}" />
  <circle
    cx="${RADIUS_PX}"
    cy="${RADIUS_PX}"
    r="${RADIUS_PX - 22}"
    fill="#111827"
    stroke="#9ca3af"
    stroke-width="2" />
  <text
    x="${RADIUS_PX}"
    y="${RADIUS_PX - 50}"
    text-anchor="middle"
    fill="#e5e7eb"
    font-size="${fontSize + 2}"
    font-weight="600">
    ${line1}
  </text>
  <text
    x="${RADIUS_PX}"
    y="${RADIUS_PX}"
    text-anchor="middle"
    fill="#e5e7eb"
    font-size="${fontSize + 4}"
    font-weight="700">
    ${line2}
  </text>
  <text
    x="${RADIUS_PX}"
    y="${RADIUS_PX + 50}"
    text-anchor="middle"
    fill="#d1d5db"
    font-size="${fontSize}">
    ${line3}
  </text>
</svg>`;
}

function App() {
  const [line1, setLine1] = useState("Hole in One");
  const [line2, setLine2] = useState("Your Name");
  const [line3, setLine3] = useState("Par 3 • 8 Iron");
  const [borderStyle, setBorderStyle] = useState<BorderStyle>("plain");
  const [markerSize, setMarkerSize] = useState(38); // mm
  const [fontSize, setFontSize] = useState(11);
  const [copyStatus, setCopyStatus] = useState("");

  const diameterPx = DIAMETER_PX;
  const radiusPx = RADIUS_PX;

  const dash = strokeDash(borderStyle);

  // approximate mapping between preview px and real mm
  const mmPerPx = markerSize / diameterPx;
  const outerRadiusMm = (radiusPx - 6) * mmPerPx;
  const innerRadiusMm = (radiusPx - 22) * mmPerPx;

  const gcodeStub = `; Golf marker rough template
; Diameter ≈ ${markerSize.toFixed(1)} mm
G21    ; units in mm
G90    ; absolute positioning

(Outer circle, radius ${outerRadiusMm.toFixed(2)} mm)
G0 X${outerRadiusMm.toFixed(2)} Y0
G2 X${outerRadiusMm.toFixed(2)} Y0 I-${outerRadiusMm.toFixed(2)} J0

(Inner circle, radius ${innerRadiusMm.toFixed(2)} mm)
G0 X${innerRadiusMm.toFixed(2)} Y0
G2 X${innerRadiusMm.toFixed(2)} Y0 I-${innerRadiusMm.toFixed(2)} J0

(Text engraving notes – to be handled in your CAM software)
; Line 1: ${line1}
; Line 2: ${line2}
; Line 3: ${line3}
`;

  const handleDownloadSvg = () => {
    const svgContent = buildSvgContent({
      line1,
      line2,
      line3,
      borderStyle,
      markerSize,
      fontSize,
    });

    const blob = new Blob([svgContent], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "golf-marker.svg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyGcode = async () => {
    try {
      await navigator.clipboard.writeText(gcodeStub);
      setCopyStatus("G-code stub copied to clipboard.");
      setTimeout(() => setCopyStatus(""), 1500);
    } catch {
      setCopyStatus("Could not copy – select and copy the text manually.");
      setTimeout(() => setCopyStatus(""), 2500);
    }
  };

  return (
    <div className="app">
      <div className="panel panel-left">
        <h1>Golf Marker Designer</h1>
        <p className="subtitle">
          Configure a metal coin marker for a hole-in-one, league, or course
          logo.
        </p>

        <div className="field-group">
          <label>Top text</label>
          <input
            value={line1}
            onChange={(e) => setLine1(e.target.value)}
            placeholder="e.g. HOLE IN ONE"
          />
        </div>

        <div className="field-group">
          <label>Center text</label>
          <input
            value={line2}
            onChange={(e) => setLine2(e.target.value)}
            placeholder="Name / Course"
          />
        </div>

        <div className="field-group">
          <label>Bottom text</label>
          <input
            value={line3}
            onChange={(e) => setLine3(e.target.value)}
            placeholder="Date • Hole • Club"
          />
        </div>

        <div className="field-row">
          <div className="field-group">
            <label>Marker diameter (mm)</label>
            <input
              type="range"
              min={26}
              max={45}
              value={markerSize}
              onChange={(e) => setMarkerSize(Number(e.target.value))}
            />
            <span className="hint">{markerSize} mm</span>
          </div>

          <div className="field-group">
            <label>Font size</label>
            <input
              type="range"
              min={8}
              max={16}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
            />
            <span className="hint">{fontSize} pt (approx)</span>
          </div>
        </div>

        <div className="field-group">
          <label>Border style</label>
          <div className="border-options">
            {(["plain", "dashed", "dotted"] as BorderStyle[]).map((style) => (
              <button
                key={style}
                className={
                  "border-chip" +
                  (borderStyle === style ? " border-chip--active" : "")
                }
                onClick={() => setBorderStyle(style)}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        <div className="export-section">
          <p className="export-note">
            Export the layout as an SVG file or copy a rough G-code template to
            tweak for your specific machine.
          </p>
          <div className="export-actions">
            <button className="btn" onClick={handleDownloadSvg}>
              Download SVG
            </button>
            <button className="btn btn-secondary" onClick={handleCopyGcode}>
              Copy G-code stub
            </button>
          </div>
          <textarea className="gcode-box" readOnly value={gcodeStub} />
          {copyStatus && <p className="copy-status">{copyStatus}</p>}
        </div>
      </div>

      <div className="panel panel-right">
        <h2>Marker preview</h2>
        <svg
          viewBox={`0 0 ${diameterPx} ${diameterPx}`}
          className="marker-svg"
        >
          <circle
            cx={radiusPx}
            cy={radiusPx}
            r={radiusPx - 6}
            fill="#111827"
            stroke="#f9fafb"
            strokeWidth={4}
            strokeDasharray={dash}
          />
          <circle
            cx={radiusPx}
            cy={radiusPx}
            r={radiusPx - 22}
            fill="#111827"
            stroke="#9ca3af"
            strokeWidth={2}
          />
          <text
            x={radiusPx}
            y={radiusPx - 50}
            textAnchor="middle"
            fill="#e5e7eb"
            fontSize={fontSize + 2}
            fontWeight={600}
          >
            {line1}
          </text>
          <text
            x={radiusPx}
            y={radiusPx}
            textAnchor="middle"
            fill="#e5e7eb"
            fontSize={fontSize + 4}
            fontWeight={700}
          >
            {line2}
          </text>
          <text
            x={radiusPx}
            y={radiusPx + 50}
            textAnchor="middle"
            fill="#d1d5db"
            fontSize={fontSize}
          >
            {line3}
          </text>
          <text
            x={radiusPx}
            y={diameterPx - 16}
            textAnchor="middle"
            fill="#6b7280"
            fontSize={10}
          >
            {markerSize} mm diameter (scaled preview)
          </text>
        </svg>
      </div>
    </div>
  );
}

export default App;

