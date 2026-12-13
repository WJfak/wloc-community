import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const workerDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = path.resolve(workerDir, "..");

async function loadScript(name) {
  return readFile(path.join(repoDir, "dist", name), "utf8");
}

function runSettings(script, url, initialValue) {
  const store = new Map();
  if (initialValue !== undefined) {
    store.set("wloc_settings", JSON.stringify(initialValue));
  }
  let payload;
  const context = vm.createContext({
    $environment: { "surge-version": "5.0" },
    $script: { startTime: Date.now() },
    $argument: "logLevel=off",
    $request: { url, method: "GET", headers: {} },
    $persistentStore: {
      read(key) {
        return store.has(key) ? store.get(key) : null;
      },
      write(value, key) {
        store.set(key, value);
        return true;
      },
    },
    $done(value) {
      payload = value;
    },
    console: { log() {} },
    setTimeout,
    clearTimeout,
    Uint8Array,
    ArrayBuffer,
  });

  vm.runInContext(script, context);
  assert.ok(payload?.response?.body, "settings script should return a JSON response");
  return {
    result: JSON.parse(payload.response.body),
    stored: store.has("wloc_settings") ? JSON.parse(store.get("wloc_settings")) : undefined,
  };
}

async function runWloc(script, { argument, saved } = {}) {
  const logs = [];
  let payload;
  let resolveDone;
  const done = new Promise((resolve) => { resolveDone = resolve; });
  const context = vm.createContext({
    $environment: { "stash-version": "3.2.5" },
    $script: { startTime: Date.now() },
    $argument: argument || "logLevel=info",
    $request: {
      url: "https://gs-loc-cn.apple.com/clls/wloc",
      method: "POST",
      headers: {},
    },
    $response: {
      status: 200,
      headers: { "Content-Type": "application/octet-stream" },
      body: new Uint8Array(),
    },
    $persistentStore: {
      read() {
        return saved === undefined ? null : JSON.stringify(saved);
      },
      write() {
        return true;
      },
    },
    $done(value) {
      payload = value;
      resolveDone(value);
    },
    console: {
      log(...args) {
        logs.push(args.join(" "));
      },
    },
    setTimeout,
    clearTimeout,
    Uint8Array,
    ArrayBuffer,
  });

  vm.runInContext(script, context);
  await Promise.race([
    done,
    new Promise((_, reject) => setTimeout(() => reject(new Error("wloc script did not call $done")), 1000)),
  ]);
  return { payload, logs: logs.join("\n") };
}

const saveUrl = (query) => `https://gs-loc.apple.com/wloc-settings/save?${query}`;

test("settings save and query preserve longitude/latitude zero", async () => {
  const script = await loadScript("wloc-settings.js");
  const saved = runSettings(script, saveUrl("lon=0&lat=0&acc=25&randomRadius=0"));
  assert.equal(saved.result.success, true);
  assert.equal(saved.result.longitude, 0);
  assert.equal(saved.result.latitude, 0);
  assert.equal(saved.stored.longitude, 0);
  assert.equal(saved.stored.latitude, 0);

  const queried = runSettings(
    script,
    saveUrl("action=query"),
    { longitude: 0, latitude: 0, accuracy: 25, randomRadius: 0 }
  );
  assert.equal(queried.result.success, true);
  assert.equal(queried.result.longitude, 0);
  assert.equal(queried.result.latitude, 0);
});

test("settings save rejects missing, empty, malformed, and out-of-range coordinates without writing", async () => {
  const script = await loadScript("wloc-settings.js");
  const previous = { longitude: 113.9, latitude: 22.5, accuracy: 25, randomRadius: 0 };
  const invalidQueries = [
    "lat=22.5",
    "lon=113.9",
    "lon=&lat=22.5",
    "lon=113.9&lat=",
    "lon=abc&lat=22.5",
    "lon=113.9abc&lat=22.5",
    "lon=181&lat=22.5",
    "lon=113.9&lat=-91",
  ];

  for (const query of invalidQueries) {
    const outcome = runSettings(script, saveUrl(query), previous);
    assert.equal(outcome.result.success, false, query);
    assert.deepEqual(outcome.stored, previous, query);
  }
});

test("settings save accepts comma decimals and validates optional numeric fields", async () => {
  const script = await loadScript("wloc-settings.js");
  const valid = runSettings(
    script,
    saveUrl("lon=113%2C94114&lat=22%2C544577&acc=30&randomRadius=12.5")
  );
  assert.equal(valid.result.success, true);
  assert.equal(valid.result.longitude, 113.94114);
  assert.equal(valid.result.latitude, 22.544577);
  assert.equal(valid.result.accuracy, 30);
  assert.equal(valid.result.randomRadius, 12.5);

  for (const query of [
    "lon=0&lat=0&acc=0",
    "lon=0&lat=0&acc=abc",
    "lon=0&lat=0&randomRadius=-1",
    "lon=0&lat=0&randomRadius=abc",
  ]) {
    const outcome = runSettings(script, saveUrl(query));
    assert.equal(outcome.result.success, false, query);
    assert.equal(outcome.stored, undefined, query);
  }
});

test("settings rejects duplicate recognized parameters and unknown actions", async () => {
  const script = await loadScript("wloc-settings.js");
  for (const query of [
    "lon=0&lon=1&lat=0",
    "action=save&action=clear&lon=0&lat=0",
    "action=unknown&lon=0&lat=0",
  ]) {
    const outcome = runSettings(script, saveUrl(query));
    assert.equal(outcome.result.success, false, query);
    assert.equal(outcome.stored, undefined, query);
  }
});

test("settings query rejects incomplete or invalid stored coordinates", async () => {
  const script = await loadScript("wloc-settings.js");
  for (const stored of [
    { longitude: 0 },
    { latitude: 0 },
    { longitude: "abc", latitude: 0 },
    { longitude: 181, latitude: 0 },
  ]) {
    const outcome = runSettings(script, saveUrl("action=query"), stored);
    assert.equal(outcome.result.success, false, JSON.stringify(stored));
  }
});

test("wloc resolver recognizes saved and module coordinates at zero", async () => {
  const script = await loadScript("wloc.js");

  const savedZero = await runWloc(script, {
    argument: "longitude=113.94114&latitude=22.544577&logLevel=info",
    saved: { longitude: 0, latitude: 0, accuracy: 25, randomRadius: 0 },
  });
  assert.match(savedZero.logs, /使用已保存坐标: 0,0/);

  const moduleZero = await runWloc(script, {
    argument: "longitude=0&latitude=0&accuracy=25&randomRadius=0&logLevel=debug",
  });
  assert.match(moduleZero.logs, /lon=0 lat=0/);
});

test("wloc resolver does not mix a partial saved pair with module coordinates", async () => {
  const script = await loadScript("wloc.js");
  const outcome = await runWloc(script, {
    argument: "longitude=10&latitude=20&accuracy=25&randomRadius=0&logLevel=debug",
    saved: { longitude: 0, accuracy: 30, randomRadius: 5 },
  });

  assert.match(outcome.logs, /lon=10 lat=20/);
  assert.doesNotMatch(outcome.logs, /使用已保存坐标/);
});

test("wloc resolver passes through when coordinates are invalid", async () => {
  const script = await loadScript("wloc.js");
  const outcome = await runWloc(script, {
    argument: "longitude=abc&latitude=20&accuracy=25&randomRadius=0&logLevel=info",
    saved: { longitude: 181, latitude: 0 },
  });

  assert.match(outcome.logs, /透传模式：未设置有效坐标/);
  assert.equal(outcome.payload.status, 200);
});
