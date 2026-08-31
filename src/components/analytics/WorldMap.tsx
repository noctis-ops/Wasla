"use client";

import { useMemo, useState } from "react";
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from "react-simple-maps";
import { COUNTRY_NAMES } from "@/lib/geo-shared";

/**
 * خريطة عالمية حقيقية (react-simple-maps + TopoJSON عبر data/world-countries.json).
 * تُحسَب النقاط من إحداثيات centroids لكل دولة بدل أماكن ثابتة يدوياً.
 */
const GEO_URL = "/world-countries.json";

export function WorldMap({ countries }: { countries: { country: string | null; count: number }[] }) {
  const top = useMemo(() => {
    const m = new Map(countries.filter((c) => c.country).map((c) => [c.country as string, c.count]));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [countries]);

  const max = Math.max(1, ...top.map(([, c]) => c));
  const [hover, setHover] = useState<{ code: string; count: number; x: number; y: number } | null>(null);

  return (
    <div className="space-y-4">
      <ComposableMap projection="geoMercator" projectionConfig={{ scale: 150, center: [15, 25] }} className="w-full">
        <ZoomableGroup zoom={1}>
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const code = geo.properties?.id ?? geo.properties?.ISO_A2 ?? geo.properties?.iso_a2 ?? null;
                const entry = code ? top.find(([c]) => c === code) : undefined;
                const count = entry?.[1] ?? 0;
                const isHot = Boolean(entry);
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={isHot ? "#7c3aed" : "#241b45"}
                    stroke="#2e2460"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: "none" },
                      hover: { fill: isHot ? "#a855f7" : "#332a63", outline: "none" },
                      pressed: { outline: "none" },
                    }}
                    onMouseEnter={(e) => {
                      const { clientX, clientY } = e;
                      setHover({ code: code ?? "unknown", count, x: clientX, y: clientY });
                    }}
                    onMouseLeave={() => setHover(null)}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>

      {hover && (
        <div className="pointer-events-none fixed z-50 whitespace-nowrap rounded-r2 bg-wasla-deep px-3 py-1.5 text-xs text-t1 shadow-lg ring-1 ring-white/10" style={{ left: hover.x + 12, top: hover.y + 12 }}>
          {COUNTRY_NAMES[hover.code] ?? hover.code} · <span className="font-mono text-wasla-green">{hover.count}</span>
        </div>
      )}

      {top.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {top.slice(0, 10).map(([code, count]) => (
            <span key={code} className="rounded-full bg-white/5 px-3 py-1 text-xs text-t2">
              {COUNTRY_NAMES[code] ?? code} <span className="font-mono text-t3">{count}</span>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-center text-sm text-t3">لا توجد بيانات جغرافية بعد — ستظهر الخريطة عند أول زيارة.</p>
      )}
    </div>
  );
}
