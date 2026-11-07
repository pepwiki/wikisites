#!/usr/bin/env bash
# Deterministic OG image generation (1200x630 PNG) from inline SVG.
# rsvg-convert renders text reliably; no image-model dependency.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

cat > /tmp/opencode/og-encp.svg << 'EOF'
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0A1628"/>
  <g stroke="#1e293b" stroke-width="1.5" opacity="0.55" fill="none">
    <polygon points="180,90 260,45 340,90 340,180 260,225 180,180"/>
    <polygon points="950,440 1030,395 1110,440 1110,530 1030,575 950,530"/>
    <polygon points="1020,120 1080,86 1140,120 1140,188 1080,222 1020,188"/>
    <polygon points="90,470 150,436 210,470 210,538 150,572 90,538"/>
  </g>
  <g stroke="#C9A84C" stroke-width="2.5" opacity="0.9" fill="none">
    <line x1="340" y1="135" x2="1020" y2="154"/>
    <line x1="260" y1="225" x2="150" y2="436"/>
    <line x1="1110" y1="485" x2="1140" y2="188"/>
  </g>
  <g fill="#C9A84C" opacity="0.9">
    <circle cx="340" cy="135" r="7"/><circle cx="150" cy="436" r="7"/>
    <circle cx="1110" cy="485" r="7"/><circle cx="1140" cy="188" r="7"/>
    <circle cx="1020" cy="154" r="5"/><circle cx="260" cy="225" r="5"/>
  </g>
  <text x="600" y="300" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="96" font-weight="700">
    <tspan fill="#C9A84C">Encyclo</tspan><tspan fill="#ffffff">peptide</tspan>
  </text>
  <rect x="450" y="345" width="300" height="3" fill="#C9A84C"/>
  <text x="600" y="415" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="#94a3b8">The Oligopeptide Reference</text>
  <text x="600" y="460" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#64748b">evidence-graded research index · encyclopeptide.com</text>
</svg>
EOF

cat > /tmp/opencode/og-wiki.svg << 'EOF'
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#020617"/>
  <g stroke="#0f172a" stroke-width="1">
    ${grid}
  </g>
  <g fill="#0d9488" opacity="0.95">
    <circle cx="380" cy="292" r="16"/><circle cx="428" cy="264" r="16"/><circle cx="428" cy="320" r="16"/>
  </g>
  <g stroke="#0d9488" stroke-width="6" fill="none">
    <line x1="380" y1="292" x2="428" y2="264"/><line x1="380" y1="292" x2="428" y2="320"/>
  </g>
  <text x="470" y="325" font-family="Helvetica, Arial, sans-serif" font-size="96" font-weight="700" fill="#ffffff">Wikipept</text>
  <rect x="450" y="370" width="300" height="3" fill="#0d9488"/>
  <text x="600" y="440" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="#94a3b8">Learn peptide science</text>
  <text x="600" y="485" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#64748b">flashcards · quizzes · tools · wikipept.com</text>
</svg>
EOF

# materialize grid lines in wiki card
python3 - << 'PYEOF'
import re
p = "/tmp/opencode/og-wiki.svg"
src = open(p).read()
grid = "\n".join(
    f'<line x1="{x}" y1="0" x2="{x}" y2="630"/>' for x in range(60, 1200, 60)
) + "\n".join([""]) + "\n".join(
    f'<line x1="0" y1="{y}" x2="1200" y2="{y}"/>' for y in range(60, 630, 60)
)
open(p, "w").write(src.replace("${grid}", grid))
PYEOF

rsvg-convert -w 1200 -h 630 /tmp/opencode/og-encp.svg -o "$ROOT/packages/encp/public/og-default.png"
rsvg-convert -w 1200 -h 630 /tmp/opencode/og-wiki.svg -o "$ROOT/packages/wiki/public/og-default.png"
echo "OK: $(ls -la $ROOT/packages/encp/public/og-default.png $ROOT/packages/wiki/public/og-default.png | awk '{print $5, $9}')"