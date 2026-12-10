// Seeds the berth database: ports, voyages, containers, holds.
// Idempotent: drops and rebuilds the four collections.
import { MongoClient } from "mongodb";
import fs from "node:fs";

const envPath = new URL("../.env.local", import.meta.url);
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI missing");
const dbName = process.env.MONGODB_DB || "berth";

const H = 3600000;
const now = Date.now();
const iso = (h) => new Date(now + h * H).toISOString();

const ports = [
  { code: "EGALY", name: "Alexandria", country: "Egypt", berths: 14, teuYear: 1900000, timezone: "Africa/Cairo" },
  { code: "EGPSD", name: "Port Said", country: "Egypt", berths: 11, teuYear: 3100000, timezone: "Africa/Cairo" },
  { code: "EGSUZ", name: "Suez", country: "Egypt", berths: 6, teuYear: 900000, timezone: "Africa/Cairo" },
  { code: "GRPIR", name: "Piraeus", country: "Greece", berths: 12, teuYear: 5200000, timezone: "Europe/Athens" },
  { code: "ITGOA", name: "Genoa", country: "Italy", berths: 9, teuYear: 2600000, timezone: "Europe/Rome" },
  { code: "NLRTM", name: "Rotterdam", country: "Netherlands", berths: 22, teuYear: 14400000, timezone: "Europe/Amsterdam" },
  { code: "SAJED", name: "Jeddah", country: "Saudi Arabia", berths: 16, teuYear: 4700000, timezone: "Asia/Riyadh" },
  { code: "AEJEA", name: "Jebel Ali", country: "UAE", berths: 19, teuYear: 14000000, timezone: "Asia/Dubai" },
];

const voyages = [
  {
    id: "voy_meridian_14",
    ref: "MRD-14E",
    vessel: "Meridian Trader",
    imo: "9482771",
    carrier: "Meridian Line",
    service: "East Med Express",
    calls: [
      { code: "NLRTM", name: "Rotterdam", arrive: iso(-190), depart: iso(-176), berth: "R-14", status: "done" },
      { code: "ITGOA", name: "Genoa", arrive: iso(-98), depart: iso(-84), berth: "G-03", status: "done" },
      { code: "EGALY", name: "Alexandria", arrive: iso(-9), depart: iso(9), berth: "A-07", status: "alongside" },
      { code: "SAJED", name: "Jeddah", arrive: iso(46), depart: iso(62), berth: "J-11", status: "expected" },
    ],
  },
  {
    id: "voy_kestrel_09",
    ref: "KST-09W",
    vessel: "Kestrel Bay",
    imo: "9733014",
    carrier: "Kestrel Marine",
    service: "Red Sea Shuttle",
    calls: [
      { code: "AEJEA", name: "Jebel Ali", arrive: iso(-70), depart: iso(-52), berth: "J-22", status: "done" },
      { code: "SAJED", name: "Jeddah", arrive: iso(-6), depart: iso(11), berth: "J-04", status: "alongside" },
      { code: "EGSUZ", name: "Suez", arrive: iso(38), depart: iso(50), berth: "S-02", status: "expected" },
      { code: "EGPSD", name: "Port Said", arrive: iso(62), depart: iso(76), berth: "P-09", status: "expected" },
    ],
  },
  {
    id: "voy_atlas_21",
    ref: "ATL-21N",
    vessel: "Atlas Venture",
    imo: "9611220",
    carrier: "Atlas Container",
    service: "Levant Loop",
    calls: [
      { code: "GRPIR", name: "Piraeus", arrive: iso(-40), depart: iso(-26), berth: "P-05", status: "done" },
      { code: "EGPSD", name: "Port Said", arrive: iso(-2), depart: iso(13), berth: "P-02", status: "alongside" },
      { code: "EGALY", name: "Alexandria", arrive: iso(28), depart: iso(41), berth: "A-12", status: "expected" },
    ],
  },
];

const rows = [
  // code, iso, kind, pol, pod, gross, tempSet, tempNow, status, voyage, consignee, commodity, value, condition
  ["MRKU4820193", "45R1", "Reefer 40ft", "NLRTM", "EGALY", 31400, 4.0, 4.2, "at_berth", "voy_meridian_14", "Nile Cold Chain", "Frozen poultry", 186000, "A"],
  ["TGHU7712045", "42G1", "Dry 40ft", "ITGOA", "EGALY", 26800, null, null, "at_berth", "voy_meridian_14", "Delta Home", "Ceramic tiles", 42000, "B"],
  ["MSDU1140882", "22G1", "Dry 20ft", "NLRTM", "SAJED", 18900, null, null, "in_transit", "voy_meridian_14", "Jeddah Tools", "Hand tools", 61000, "A"],
  ["CMAU9033471", "45R1", "Reefer 40ft", "ITGOA", "SAJED", 29750, -18.0, -16.2, "held", "voy_meridian_14", "Red Sea Foods", "Frozen beef", 244000, "A"],
  ["HLXU6620814", "42G1", "Dry 40ft", "NLRTM", "EGALY", 27100, null, null, "in_yard", "voy_meridian_14", "Cairo Print Co", "Paper reels", 38000, "A"],
  ["OOLU3390477", "45G1", "Dry 40ft HC", "AEJEA", "EGPSD", 28600, null, null, "at_berth", "voy_kestrel_09", "Sinai Plastics", "Polymer resin", 92000, "A"],
  ["SEGU2209931", "45R1", "Reefer 40ft", "AEJEA", "EGPSD", 30200, 2.0, 2.1, "in_transit", "voy_kestrel_09", "Alex Dairy", "Chilled dairy", 155000, "A"],
  ["FCIU8810446", "22G1", "Dry 20ft", "SAJED", "EGSUZ", 17400, null, null, "in_transit", "voy_kestrel_09", "Suez Spares", "Machine parts", 47000, "B"],
  ["BMOU5507218", "42G1", "Dry 40ft", "AEJEA", "EGPSD", 25900, null, null, "held", "voy_kestrel_09", "Port Said Trading", "Textiles", 71000, "C"],
  ["TEMU4401873", "45R1", "Reefer 40ft", "GRPIR", "EGALY", 30900, 13.0, 13.4, "at_berth", "voy_atlas_21", "Levant Pharma", "Pharma, ambient", 410000, "A"],
  ["TCNU7719025", "42G1", "Dry 40ft", "GRPIR", "EGPSD", 26400, null, null, "at_berth", "voy_atlas_21", "Nile Textiles", "Cotton piece goods", 133000, "A"],
  ["GESU3307412", "45G1", "Dry 40ft HC", "GRPIR", "EGALY", 27900, null, null, "in_yard", "voy_atlas_21", "Cairo Furnish", "Flat-pack furniture", 58000, "A"],
  ["MSCU9914402", "22G1", "Dry 20ft", "ITGOA", "EGALY", 16800, null, null, "released", "voy_atlas_21", "Giza Electrics", "Switchgear", 87000, "A"],
  ["HLBU2203819", "42G1", "Dry 40ft", "NLRTM", "EGALY", 27300, null, null, "delivered", "voy_meridian_14", "Delta Home", "Sanitary ware", 39000, "A"],
  ["SUDU6602117", "45R1", "Reefer 40ft", "SAJED", "EGALY", 30500, -20.0, -19.8, "in_transit", "voy_kestrel_09", "Alex Seafood", "Frozen fish", 198000, "A"],
  ["CBHU8830147", "42G1", "Dry 40ft", "AEJEA", "EGALY", 25100, null, null, "in_yard", "voy_kestrel_09", "Cairo Build", "Steel fixings", 52000, "B"],
  ["DFSU1190553", "45G1", "Dry 40ft HC", "EGALY", "ITGOA", 28400, null, null, "in_transit", "voy_meridian_14", "Genoa Import", "Cotton yarn", 164000, "A"],
  ["TLLU4402991", "22G1", "Dry 20ft", "EGPSD", "GRPIR", 17100, null, null, "in_yard", "voy_atlas_21", "Piraeus Metals", "Scrap alloy", 29000, "C"],
];

const containers = rows.map((r, i) => {
  const [code, isoType, kind, pol, pod, gross, tempSet, tempNow, status, voyageId, consignee, commodity, value, condition] = r;
  const tare = isoType.startsWith("2") ? 2200 : isoType.startsWith("45") ? 3900 : 3750;
  const events = [
    { at: iso(-240 + i * 2), label: "Booked", note: `${pol} → ${pod}`, by: "Booking desk" },
    { at: iso(-200 + i * 2), label: "Gated in", note: `Seal applied at ${pol}`, by: "Gate 3" },
  ];
  if (["at_berth", "in_yard", "released", "delivered", "held", "in_transit"].includes(status)) {
    events.push({ at: iso(-120 + i), label: "Loaded", note: `On board, bay ${10 + (i % 40)}`, by: "Lashing crew" });
  }
  if (["at_berth", "in_yard", "released", "delivered", "held"].includes(status)) {
    events.push({ at: iso(-8 + (i % 5)), label: "Discharged", note: `Alongside at ${pod}`, by: "Terminal" });
  }
  if (status === "held") {
    events.push({ at: iso(-6 + (i % 3)), label: "Hold placed", note: "Opened by the desk", by: "Console" });
  }
  if (status === "released") events.push({ at: iso(-3), label: "Released to consignee", note: "Customs cleared", by: "Console" });
  if (status === "delivered") events.push({ at: iso(-30), label: "Delivered", note: "Empty returned to depot", by: "Console" });
  return {
    id: `ctr_${code.toLowerCase()}`,
    code,
    iso: isoType,
    kind,
    seal: `SL${String(100000 + i * 7331).slice(0, 6)}`,
    tareKg: tare,
    payloadKg: gross - tare,
    grossKg: gross,
    status,
    voyageId,
    pol,
    pod,
    tempSetC: tempSet,
    tempNowC: tempNow,
    humidityPct: tempSet === null ? null : 65,
    lastInspection: iso(-30 + i),
    condition,
    consignee,
    commodity,
    valueUsd: value,
    events,
  };
});

const holds = containers
  .filter((c) => c.status === "held")
  .map((c, i) => ({
    id: `hold_${c.code.toLowerCase()}`,
    containerId: c.id,
    containerCode: c.code,
    reason: i === 0 ? "temperature" : i === 1 ? "documents" : "customs",
    openedAt: iso(-6 + i),
    openedBy: "Console",
    status: "open",
    note: i === 0 ? "Reefer 1.8°C above setpoint on discharge" : i === 1 ? "Certificate of origin missing" : "Customs query raised at gate",
  }));

const client = new MongoClient(uri);
await client.connect();
const db = client.db(dbName);
for (const name of ["ports", "voyages", "containers", "holds"]) await db.collection(name).deleteMany({});
await db.collection("ports").insertMany(ports);
await db.collection("voyages").insertMany(voyages);
await db.collection("containers").insertMany(containers);
if (holds.length) await db.collection("holds").insertMany(holds);
await db.collection("containers").createIndex({ code: 1 }, { unique: true });
await db.collection("containers").createIndex({ status: 1 });
await db.collection("holds").createIndex({ status: 1, containerId: 1 });
console.log(
  JSON.stringify(
    { db: dbName, ports: ports.length, voyages: voyages.length, containers: containers.length, holds: holds.length },
    null,
    2,
  ),
);
await client.close();
