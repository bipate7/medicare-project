import express from "express";
import { requireAuth } from "../lib/auth.js";

export const geoRouter = express.Router();

geoRouter.use(requireAuth);

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function toNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function roundCoord(n, decimals) {
  const p = 10 ** decimals;
  return Math.round(n * p) / p;
}

function haversineKm(aLat, aLon, bLat, bLon) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function buildOverpassQuery(lat, lon, radiusMeters, kinds) {
  const around = `around:${radiusMeters},${lat},${lon}`;
  const parts = [];

  if (kinds.has("hospital")) {
    parts.push(`node["amenity"="hospital"](${around});`);
    parts.push(`way["amenity"="hospital"](${around});`);
    parts.push(`relation["amenity"="hospital"](${around});`);
  }
  if (kinds.has("clinic")) {
    parts.push(`node["amenity"="clinic"](${around});`);
    parts.push(`way["amenity"="clinic"](${around});`);
    parts.push(`relation["amenity"="clinic"](${around});`);
    parts.push(`node["amenity"="doctors"](${around});`);
    parts.push(`way["amenity"="doctors"](${around});`);
    parts.push(`relation["amenity"="doctors"](${around});`);
  }
  if (kinds.has("pharmacy")) {
    parts.push(`node["amenity"="pharmacy"](${around});`);
    parts.push(`way["amenity"="pharmacy"](${around});`);
    parts.push(`relation["amenity"="pharmacy"](${around});`);
  }
  if (kinds.has("blood_bank")) {
    parts.push(`node["healthcare"="blood_bank"](${around});`);
    parts.push(`way["healthcare"="blood_bank"](${around});`);
    parts.push(`relation["healthcare"="blood_bank"](${around});`);
    parts.push(`node["amenity"="blood_donation"](${around});`);
    parts.push(`way["amenity"="blood_donation"](${around});`);
    parts.push(`relation["amenity"="blood_donation"](${around});`);
  }

  const body = parts.length
    ? parts.join("\n")
    : `node["amenity"="hospital"](${around});`;
  return `[out:json][timeout:25];
(
${body}
);
out center tags;`;
}

function normalizeElement(el) {
  const tags = el.tags || {};
  const name =
    tags.name || tags["name:en"] || tags.operator || tags.brand || null;

  const phone =
    tags.phone ||
    tags["contact:phone"] ||
    tags["phone:mobile"] ||
    tags["contact:mobile"] ||
    null;

  const addressParts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:suburb"],
    tags["addr:city"],
    tags["addr:district"],
    tags["addr:state"],
    tags["addr:postcode"],
  ].filter(Boolean);

  const address = addressParts.length ? addressParts.join(", ") : null;

  let lat = null;
  let lon = null;
  if (typeof el.lat === "number" && typeof el.lon === "number") {
    lat = el.lat;
    lon = el.lon;
  } else if (
    el.center &&
    typeof el.center.lat === "number" &&
    typeof el.center.lon === "number"
  ) {
    lat = el.center.lat;
    lon = el.center.lon;
  }

  return {
    id: `${el.type}/${el.id}`,
    osmType: el.type,
    osmId: el.id,
    name,
    kind:
      tags.amenity === "hospital"
        ? "hospital"
        : tags.amenity === "pharmacy"
        ? "pharmacy"
        : tags.healthcare === "blood_bank" || tags.amenity === "blood_donation"
        ? "blood_bank"
        : "clinic",
    phone,
    address,
    lat,
    lon,
    tags: {
      emergency: tags.emergency || null,
      "emergency:phone": tags["emergency:phone"] || null,
      opening_hours: tags.opening_hours || null,
      "healthcare:speciality": tags["healthcare:speciality"] || null,
      healthcare: tags.healthcare || null,
    },
  };
}

const cache = new Map();
const CACHE_TTL_MS = 60_000;

geoRouter.get("/nearby", async (req, res) => {
  const lat0 = toNumber(req.query.lat);
  const lon0 = toNumber(req.query.lon);
  if (lat0 === null || lon0 === null) {
    res.status(400).json({ error: "lat and lon are required" });
    return;
  }

  const lat = clamp(lat0, -90, 90);
  const lon = clamp(lon0, -180, 180);
  const radiusMeters = clamp(
    toNumber(req.query.radiusMeters) ?? 5000,
    500,
    20000
  );
  const limit = clamp(toNumber(req.query.limit) ?? 25, 5, 100);

  const kindsRaw = String(
    req.query.kinds || "hospital,clinic,pharmacy,blood_bank"
  )
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const allowed = new Set(["hospital", "clinic", "pharmacy", "blood_bank"]);
  const kinds = new Set(kindsRaw.filter((k) => allowed.has(k)));
  if (!kinds.size) {
    kinds.add("hospital");
    kinds.add("clinic");
  }

  const cacheKey = JSON.stringify({
    lat: roundCoord(lat, 3),
    lon: roundCoord(lon, 3),
    radiusMeters,
    kinds: Array.from(kinds).sort().join(","),
    limit,
  });

  const hit = cache.get(cacheKey);
  if (hit && Date.now() < hit.expiresAt) {
    res.json({ source: "cache", ...hit.payload });
    return;
  }

  const query = buildOverpassQuery(lat, lon, radiusMeters, kinds);

  try {
    const r = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: new URLSearchParams({ data: query }),
    });

    if (!r.ok) {
      res.status(502).json({ error: "Upstream map service failed" });
      return;
    }

    const data = await r.json();
    const elements = Array.isArray(data.elements) ? data.elements : [];
    const mapped = elements
      .map(normalizeElement)
      .filter((x) => x.lat !== null && x.lon !== null)
      .map((x) => ({
        ...x,
        distanceKm: Math.round(haversineKm(lat, lon, x.lat, x.lon) * 100) / 100,
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, limit);

    const payload = {
      query: {
        lat,
        lon,
        radiusMeters,
        limit,
        kinds: Array.from(kinds),
      },
      results: mapped,
    };

    cache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, payload });
    res.json({ source: "overpass", ...payload });
  } catch {
    res.status(502).json({ error: "Map lookup failed" });
  }
});
