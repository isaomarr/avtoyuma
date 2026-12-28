// check-crud.mjs — Checkpoint 1 (Dərs 9) · Avtoyuma
// Server açıq olmalıdır (npm run dev). İkinci terminalda: node check-crud.mjs
// Layihə B: yalnız CONFIG-i öz resursunuza uyğun dəyişin, aşağıdakı koda toxunmayın.

const CONFIG = {
  baseUrl: "http://localhost:3001",
  resource: "/washes",
  // POST üçün düzgün body — 201 qaytarmalıdır
  validBody: {
    name: "Checkpoint Test Wash",
    city: "Baku",
    address: "Test str. 1",
    boxCount: 2,
    status: "ACTIVE",
    amenities: ["vacuum"],
  },
  // PATCH üçün bir sahə — dəyəri validBody-dəkindən fərqli olsun
  patchBody: { boxCount: 4 },
  // POST üçün səhv body — 400 qaytarmalıdır
  invalidBody: { name: "" },
};

const url = (path = "") => `${CONFIG.baseUrl}${CONFIG.resource}${path}`;
let passed = 0;
let failed = 0;

function check(name, ok, details) {
  if (ok) {
    passed++;
    console.log(`PASS  ${name}`);
  } else {
    failed++;
    console.log(`FAIL  ${name}`);
    console.log(`      ${details}`);
  }
}

async function send(method, path, body) {
  const res = await fetch(url(path), {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

async function main() {
  console.log(`check-crud → ${url()}\n`);

  // 1. CREATE
  const created = await send("POST", "", CONFIG.validBody);
  const id = created.data?.id;
  check(
    "1 create  POST → 201 və id",
    created.status === 201 && Number.isInteger(id),
    `status ${created.status}, body ${JSON.stringify(created.data)}`
  );
  if (!Number.isInteger(id)) {
    console.log("\nid olmadan davam etmək olmur — dayandım.");
    return;
  }

  // 2. READ
  const read = await send("GET", `/${id}`);
  const firstKey = Object.keys(CONFIG.validBody)[0];
  check(
    `2 read    GET /${id} → 200, ${firstKey} eynidir`,
    read.status === 200 && read.data?.[firstKey] === CONFIG.validBody[firstKey],
    `status ${read.status}, body ${JSON.stringify(read.data)}`
  );

  // 3. UPDATE — sonra yenidən oxuyuruq: dəyişiklik həqiqətən saxlanılıbmı?
  const [patchKey, patchValue] = Object.entries(CONFIG.patchBody)[0];
  const updated = await send("PATCH", `/${id}`, CONFIG.patchBody);
  const reread = await send("GET", `/${id}`);
  check(
    `3 update  PATCH /${id} → 200, ${patchKey} = ${JSON.stringify(patchValue)} saxlanılıb`,
    updated.status === 200 && reread.data?.[patchKey] === patchValue,
    `PATCH status ${updated.status}; sonrakı GET: ${JSON.stringify(reread.data)}`
  );

  // 4. DELETE
  const deleted = await send("DELETE", `/${id}`);
  check(`4 delete  DELETE /${id} → 204`, deleted.status === 204, `status ${deleted.status}`);

  // 5. 404 — silinmiş resurs
  const gone = await send("GET", `/${id}`);
  check(`5 404     GET /${id} silinəndən sonra → 404`, gone.status === 404, `status ${gone.status}`);

  // 6. 400 — səhv body
  const invalid = await send("POST", "", CONFIG.invalidBody);
  check(
    "6 400     POST səhv body → 400",
    invalid.status === 400,
    `status ${invalid.status}, body ${JSON.stringify(invalid.data)}`
  );
}

try {
  await main();
} catch (error) {
  failed++;
  console.log(`FAIL  server-ə qoşulmaq olmadı: ${error.cause?.code ?? error.message}`);
  console.log("      Server işləyir? Birinci terminalda: npm run dev");
}

console.log(`\n${passed} PASS · ${failed} FAIL`);
console.log(failed === 0 && passed === 6 ? "Checkpoint 1: YAŞIL" : "Checkpoint 1: hələ yaşıl deyil");
process.exitCode = failed === 0 && passed === 6 ? 0 : 1;
