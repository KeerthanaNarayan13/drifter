import { useState, useEffect, useRef, useCallback } from "react";
import * as d3 from "d3";
import { LONDON, getTripCoords } from "../constants/data";
import { fmtShort } from "../utils/dates";
import { useTheme } from "../contexts/ThemeContext";

function decodeTopo(topology, objectName) {
  const tf = topology.transform;
  const arcs = topology.arcs;
  const decodedArcs = arcs.map(arc => {
    let x = 0, y = 0;
    return arc.map(pt => {
      x += pt[0]; y += pt[1];
      return tf ? [x * tf.scale[0] + tf.translate[0], y * tf.scale[1] + tf.translate[1]] : [x, y];
    });
  });
  function resolveArc(idx) {
    if (idx >= 0) return decodedArcs[idx].slice();
    return decodedArcs[~idx].slice().reverse();
  }
  function resolveRing(indices) {
    let coords = [];
    indices.forEach(idx => { const arc = resolveArc(idx); if (coords.length) arc.shift(); coords = coords.concat(arc); });
    return coords;
  }
  const obj = topology.objects[objectName];
  if (!obj) return { type: "FeatureCollection", features: [] };
  const geoms = obj.type === "GeometryCollection" ? obj.geometries : [obj];
  const features = geoms.map(geom => {
    let geometry = null;
    if (geom.type === "Polygon") geometry = { type: "Polygon", coordinates: geom.arcs.map(resolveRing) };
    else if (geom.type === "MultiPolygon") geometry = { type: "MultiPolygon", coordinates: geom.arcs.map(poly => poly.map(resolveRing)) };
    return geometry ? { type: "Feature", id: geom.id, properties: geom.properties || {}, geometry } : null;
  }).filter(Boolean);
  return { type: "FeatureCollection", features };
}

export default function WorldMap({ travels, onMarkerClick, bucketList = [], onMapClick, onBucketClick, homeBase }) {
  const theme = useTheme();
  const { NEON_TEAL, NEON_PURPLE, BG, CARD, DIM, WHITE, MONO, DISPLAY } = theme;

  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const tooltipRef = useRef(null);
  const [mapData, setMapData] = useState(null);
  const [tooltip, setTooltip] = useState(null);
  const [currentZoom, setCurrentZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const transformRef = useRef(d3.zoomIdentity);
  const projectionRef = useRef(null);
  const zoomRef = useRef(null);
  const rafRef = useRef(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const travelsRef = useRef(travels);
  const bucketRef = useRef(bucketList);
  const homeBaseRef = useRef(homeBase);
  const onMarkerClickRef = useRef(onMarkerClick);
  const onMapClickRef = useRef(onMapClick);
  const onBucketClickRef = useRef(onBucketClick);
  travelsRef.current = travels;
  bucketRef.current = bucketList;
  homeBaseRef.current = homeBase;
  onMarkerClickRef.current = onMarkerClick;
  onMapClickRef.current = onMapClick;
  onBucketClickRef.current = onBucketClick;

  useEffect(() => {
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
      .then(r => r.json())
      .then(topo => setMapData({ land: decodeTopo(topo, "land"), countries: decodeTopo(topo, "countries") }))
      .catch(() => {
        fetch("https://unpkg.com/world-atlas@2.0.2/countries-110m.json")
          .then(r => r.json())
          .then(topo => setMapData({ land: decodeTopo(topo, "land"), countries: decodeTopo(topo, "countries") }));
      });
  }, []);

  const getHit = useCallback((screenX, screenY) => {
    if (!containerRef.current || !projectionRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    const t = transformRef.current;
    const mx = (screenX - rect.left - t.x) / t.k;
    const my = (screenY - rect.top - t.y) / t.k;
    const hitR = 14 / t.k;
    let best = null, bestD = Infinity, bestType = null;
    // Pending bucket items have highest priority — so a dream dest always opens the form
    // even if a travel pin exists at the same location
    bucketRef.current.forEach(b => {
      if (!b.coords || b.done) return;
      const pt = projectionRef.current(b.coords);
      if (!pt) return;
      const d = Math.hypot(pt[0] - mx, pt[1] - my);
      if (d < hitR && d < bestD) { bestD = d; best = b; bestType = "bucket"; }
    });
    // Travel markers
    travelsRef.current.forEach(tr => {
      const dest = getTripCoords(tr);
      if (!dest) return;
      const pt = projectionRef.current(dest);
      if (!pt) return;
      const d = Math.hypot(pt[0] - mx, pt[1] - my);
      if (d < hitR && d < bestD) { bestD = d; best = tr; bestType = "travel"; }
    });
    // Done bucket items have lowest priority (travel pin wins at same location)
    bucketRef.current.forEach(b => {
      if (!b.coords || !b.done) return;
      const pt = projectionRef.current(b.coords);
      if (!pt) return;
      const d = Math.hypot(pt[0] - mx, pt[1] - my);
      if (d < hitR && d < bestD) { bestD = d; best = b; bestType = "bucket"; }
    });
    // Home base marker (lowest priority)
    if (homeBaseRef.current?.coords) {
      const pt = projectionRef.current(homeBaseRef.current.coords);
      if (pt) {
        const d = Math.hypot(pt[0] - mx, pt[1] - my);
        if (d < hitR && d < bestD) { best = homeBaseRef.current; bestType = "home"; }
      }
    }
    return best ? { data: best, type: bestType } : null;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mapData) return;
    const ctx = canvas.getContext("2d");
    const { w, h } = sizeRef.current;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const t = transformRef.current;
    const projection = d3.geoNaturalEarth1()
      .fitSize([w * 0.9, h * 0.88], { type: "Sphere" })
      .translate([w / 2, h / 2]);
    projectionRef.current = projection;
    const path = d3.geoPath().projection(projection).context(ctx);

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.scale(t.k, t.k);

    // Graticule
    ctx.beginPath();
    path(d3.geoGraticule10());
    ctx.strokeStyle = `${NEON_TEAL}07`;
    ctx.lineWidth = 0.4 / t.k;
    ctx.stroke();

    // Land fill
    ctx.beginPath();
    mapData.land.features.forEach(f => path(f.geometry));
    ctx.fillStyle = `${NEON_TEAL}08`;
    ctx.fill();

    // Continent borders — glow pass
    ctx.save();
    ctx.beginPath();
    mapData.land.features.forEach(f => path(f.geometry));
    ctx.strokeStyle = `${NEON_TEAL}40`;
    ctx.lineWidth = 5 / t.k;
    ctx.shadowColor = NEON_TEAL;
    ctx.shadowBlur = 20 / t.k;
    ctx.stroke();
    ctx.restore();

    // Continent borders — core pass
    ctx.save();
    ctx.beginPath();
    mapData.land.features.forEach(f => path(f.geometry));
    ctx.strokeStyle = NEON_TEAL;
    ctx.lineWidth = 2.2 / t.k;
    ctx.shadowColor = NEON_TEAL;
    ctx.shadowBlur = 8 / t.k;
    ctx.globalAlpha = 0.9;
    ctx.stroke();
    ctx.restore();

    // Country borders (fade in at zoom > 2)
    const cAlpha = t.k > 2 ? Math.min(0.5, (t.k - 2) * 0.18) : 0;
    if (cAlpha > 0) {
      ctx.save();
      ctx.beginPath();
      mapData.countries.features.forEach(f => path(f.geometry));
      ctx.strokeStyle = NEON_TEAL;
      ctx.lineWidth = 0.5 / t.k;
      ctx.globalAlpha = cAlpha;
      ctx.setLineDash([3 / t.k, 4 / t.k]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Route lines + home base marker
    const homePt = homeBaseRef.current?.coords ?? LONDON;
    const lonPx = projection(homePt);
    if (lonPx) {
      travelsRef.current.forEach(tr => {
        const dest = getTripCoords(tr);
        if (!dest) return;
        const dp = projection(dest);
        if (!dp) return;
        ctx.beginPath();
        ctx.moveTo(lonPx[0], lonPx[1]);
        ctx.lineTo(dp[0], dp[1]);
        ctx.strokeStyle = `${NEON_TEAL}15`;
        ctx.lineWidth = 0.6 / t.k;
        ctx.setLineDash([4 / t.k, 6 / t.k]);
        ctx.stroke();
        ctx.setLineDash([]);
      });
      ctx.save();
      ctx.beginPath();
      ctx.arc(lonPx[0], lonPx[1], 3.2 / t.k, 0, Math.PI * 2);
      ctx.fillStyle = NEON_TEAL;
      ctx.shadowColor = NEON_TEAL;
      ctx.shadowBlur = 10 / t.k;
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(lonPx[0], lonPx[1], 1.2 / t.k, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
    }

    // Travel markers (purple pins)
    travelsRef.current.forEach(tr => {
      const dest = getTripCoords(tr);
      if (!dest) return;
      const px = projection(dest);
      if (!px) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(px[0], px[1], 9 / t.k, 0, Math.PI * 2);
      ctx.strokeStyle = `${NEON_PURPLE}40`;
      ctx.lineWidth = 0.8 / t.k;
      ctx.shadowColor = NEON_PURPLE;
      ctx.shadowBlur = 14 / t.k;
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(px[0], px[1], 4.5 / t.k, 0, Math.PI * 2);
      ctx.fillStyle = NEON_PURPLE;
      ctx.shadowColor = NEON_PURPLE;
      ctx.shadowBlur = 16 / t.k;
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(px[0], px[1], 1.6 / t.k, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffffdd";
      ctx.fill();
    });

    // Bucket list markers
    const GHOST = `${NEON_TEAL}30`;
    bucketRef.current.forEach(b => {
      if (!b.coords) return;
      const px = projection(b.coords);
      if (!px) return;

      if (b.done) {
        // Completed: teal diamond with checkmark
        const s = 5.5 / t.k;
        ctx.save();
        ctx.translate(px[0], px[1]);
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.rect(-s, -s, s * 2, s * 2);
        ctx.strokeStyle = `${NEON_TEAL}50`;
        ctx.lineWidth = 1.5 / t.k;
        ctx.shadowColor = NEON_TEAL;
        ctx.shadowBlur = 10 / t.k;
        ctx.stroke();
        ctx.beginPath();
        ctx.rect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2);
        ctx.fillStyle = `${NEON_TEAL}35`;
        ctx.fill();
        ctx.restore();
        ctx.save();
        const cs = 2.5 / t.k;
        ctx.beginPath();
        ctx.moveTo(px[0] - cs, px[1]);
        ctx.lineTo(px[0] - cs * 0.2, px[1] + cs * 0.8);
        ctx.lineTo(px[0] + cs, px[1] - cs * 0.6);
        ctx.strokeStyle = NEON_TEAL;
        ctx.lineWidth = 1.2 / t.k;
        ctx.shadowColor = NEON_TEAL;
        ctx.shadowBlur = 6 / t.k;
        ctx.stroke();
        ctx.restore();
      } else {
        // Pending: hollow dashed ring (ghost marker)
        ctx.save();
        ctx.beginPath();
        ctx.arc(px[0], px[1], 7 / t.k, 0, Math.PI * 2);
        ctx.strokeStyle = GHOST;
        ctx.lineWidth = 1.2 / t.k;
        ctx.setLineDash([3 / t.k, 3 / t.k]);
        ctx.shadowColor = NEON_TEAL;
        ctx.shadowBlur = 6 / t.k;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(px[0], px[1], 2.5 / t.k, 0, Math.PI * 2);
        ctx.strokeStyle = GHOST;
        ctx.lineWidth = 0.8 / t.k;
        ctx.stroke();
      }
    });

    ctx.restore();
  }, [mapData, travels, bucketList, theme.isDark, homeBase]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      sizeRef.current = { w, h };
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      draw();
    };
    resize();
    window.addEventListener("resize", resize);

    const sel = d3.select(canvas);
    let zoomStartTransform = null;
    let zoomStartMouse = null;

    const zoomBehavior = d3.zoom()
      .scaleExtent([1, 24])
      .filter(event => {
        if (event.type === "wheel") return true;
        if (event.type === "mousedown" || event.type === "touchstart") return true;
        if (event.type === "dblclick") return true;
        return true;
      })
      .on("start", event => {
        setIsPanning(true);
        setTooltip(null);
        zoomStartTransform = transformRef.current ? { x: transformRef.current.x, y: transformRef.current.y, k: transformRef.current.k } : null;
        zoomStartMouse = event.sourceEvent ? { x: event.sourceEvent.clientX, y: event.sourceEvent.clientY } : null;
      })
      .on("zoom", event => {
        transformRef.current = event.transform;
        setCurrentZoom(event.transform.k);
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(draw);
      })
      .on("end", event => {
        setIsPanning(false);
        if (!zoomStartTransform || !zoomStartMouse || !event.sourceEvent) return;
        const t = transformRef.current;
        const movedTransform = Math.abs(t.x - zoomStartTransform.x) > 2 || Math.abs(t.y - zoomStartTransform.y) > 2 || Math.abs(t.k - zoomStartTransform.k) > 0.01;
        const se = event.sourceEvent;
        const movedMouse = Math.abs(se.clientX - zoomStartMouse.x) > 5 || Math.abs(se.clientY - zoomStartMouse.y) > 5;
        if (!movedTransform && !movedMouse) {
          const hit = getHit(se.clientX, se.clientY);
          if (hit) {
            setTooltip(null);
            if (hit.type === "travel") onMarkerClickRef.current(hit.data);
            else if (hit.type === "bucket" && !hit.data.done && onBucketClickRef.current) onBucketClickRef.current(hit.data);
          } else if (projectionRef.current && onMapClickRef.current) {
            const rect = container.getBoundingClientRect();
            const px = (se.clientX - rect.left - t.x) / t.k;
            const py = (se.clientY - rect.top - t.y) / t.k;
            const lngLat = projectionRef.current.invert([px, py]);
            if (lngLat && isFinite(lngLat[0]) && isFinite(lngLat[1]) && Math.abs(lngLat[1]) < 85) {
              onMapClickRef.current(lngLat);
            }
          }
        }
        zoomStartTransform = null;
        zoomStartMouse = null;
      });

    sel.call(zoomBehavior);
    zoomRef.current = { behavior: zoomBehavior, sel };

    const handleMouseMove = e => {
      if (e.buttons > 0) { setTooltip(null); return; }
      const hit = getHit(e.clientX, e.clientY);
      if (hit) {
        const rect = container.getBoundingClientRect();
        setTooltip({ x: e.clientX - rect.left, y: e.clientY - rect.top, type: hit.type, data: hit.data });
        canvas.style.cursor = "pointer";
      } else {
        setTooltip(null);
        canvas.style.cursor = "grab";
      }
    };
    const handleMouseLeave = () => setTooltip(null);

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [draw, getHit]);

  useEffect(() => { draw(); }, [draw, mapData, travels, bucketList]);

  const zoomBtn = dir => {
    const z = zoomRef.current;
    if (!z) return;
    z.sel.transition().duration(300).call(z.behavior.scaleBy, dir === "in" ? 1.6 : 1 / 1.6);
  };

  return (
    <div ref={containerRef} style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: BG }}>
      <canvas ref={canvasRef} style={{ display: "block", position: "absolute", top: 0, left: 0, cursor: "grab", touchAction: "none" }} />

      {tooltip && !isPanning && (
        <div ref={tooltipRef} style={{
          position: "absolute", left: tooltip.x, top: tooltip.y - 72,
          transform: "translateX(-50%)", pointerEvents: "none", zIndex: 30,
          background: `${CARD}f5`, border: `1px solid ${tooltip.type === "home" || tooltip.type === "bucket" ? NEON_TEAL : NEON_PURPLE}45`,
          borderRadius: 8, padding: "8px 14px", backdropFilter: "blur(14px)",
          boxShadow: `0 0 20px ${tooltip.type === "home" || tooltip.type === "bucket" ? NEON_TEAL : NEON_PURPLE}20, 0 6px 24px rgba(0,0,0,0.6)`,
          whiteSpace: "nowrap",
        }}>
          {tooltip.type === "home" ? (
            <>
              <div style={{ fontSize: 9, fontFamily: MONO, color: NEON_TEAL, letterSpacing: "2.5px", marginBottom: 3 }}>HOME</div>
              <div style={{ fontSize: 12, fontFamily: DISPLAY, fontWeight: 600, color: WHITE, lineHeight: 1.2 }}>{tooltip.data.city}</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 12, fontFamily: DISPLAY, fontWeight: 600, color: WHITE, lineHeight: 1.2 }}>
                {tooltip.data.city}, {tooltip.data.country}
              </div>
              <div style={{ fontSize: 9, fontFamily: MONO, color: tooltip.type === "bucket" ? NEON_TEAL : NEON_PURPLE, marginTop: 3, letterSpacing: "0.5px" }}>
                {tooltip.type === "bucket"
                  ? (tooltip.data.done ? `✓ visited ${fmtShort(tooltip.data.doneDate)}` : "dream destination")
                  : `${fmtShort(tooltip.data.startDate)} – ${fmtShort(tooltip.data.endDate)}`}
              </div>
            </>
          )}
          <div style={{
            position: "absolute", bottom: -5, left: "50%",
            transform: "translateX(-50%) rotate(45deg)",
            width: 8, height: 8, background: `${CARD}f5`,
            borderRight: `1px solid ${tooltip.type === "home" || tooltip.type === "bucket" ? NEON_TEAL : NEON_PURPLE}45`,
            borderBottom: `1px solid ${tooltip.type === "home" || tooltip.type === "bucket" ? NEON_TEAL : NEON_PURPLE}45`,
          }} />
        </div>
      )}

      <div style={{ position: "absolute", bottom: 20, right: 20, display: "flex", flexDirection: "column", gap: 3, zIndex: 20 }}>
        {[{ l: "+", d: "in" }, { l: "−", d: "out" }].map(({ l, d }) => (
          <button key={d} onClick={() => zoomBtn(d)} style={{
            width: 32, height: 32, background: `${CARD}cc`, border: `1px solid ${NEON_TEAL}22`,
            color: NEON_TEAL, fontSize: 16, borderRadius: 6, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: MONO, transition: "all 0.2s", backdropFilter: "blur(8px)",
          }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = `0 0 10px ${NEON_TEAL}30`}
          onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>{l}</button>
        ))}
      </div>

      {!mapData && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 11, color: DIM, letterSpacing: "2px" }}>
          LOADING MAP…
        </div>
      )}
      <div style={{ position: "absolute", bottom: 20, left: 20, fontSize: 9, fontFamily: MONO, color: DIM, letterSpacing: "1px" }}>
        {currentZoom.toFixed(1)}×
      </div>
    </div>
  );
}
