import { afterEach, expect, it, vi } from "vitest";
import { GET as stream } from "@/app/api/stations/[uuid]/stream/route";
import { classify, merge } from "@/lib/directory";
import { directory, findStations } from "@/lib/radio-browser";
import { placeById } from "@/lib/locations";
const sj = placeById("g3837213")!;
const row = {
  stationuuid: "582c9d03-8af4-49ac-a1b1-8f019920ca13",
  countrycode: "AR",
  name: "FM San Juan 91.7",
  state: "San Juan",
  url_resolved: "https://example.org/live",
  lastcheckok: 1,
};
afterEach(() => vi.unstubAllGlobals());
it("distinguishes region, text, generic coordinates and weak evidence", () => {
  const result = classify(row, sj);
  expect(result).toMatchObject({ match: "name", frequency: 91.7, secure: true });
  expect(result).not.toHaveProperty("url_resolved");
  expect(classify({ ...row, homepage: "https://example.org" }, sj)).not.toHaveProperty("homepage");
  expect(merge([result, null, result])).toHaveLength(1);
  expect(classify({ ...row, name: "FM Jáchal" }, sj)).toBeNull();
  expect(classify({ ...row, name: "FM Jáchal" }, sj, true)?.match).toBe("region");
  expect(classify({ ...row, name: "AM 1020" }, sj)).toBeNull();
  expect(
    classify({ ...row, name: "Radio 89.3", geo_lat: -31.54, geo_long: -68.52 }, sj)?.explicit,
  ).toBe(false);
  expect(
    classify(
      { ...row, name: "FM 93.7", countrycode: "US", geo_lat: 40.7128, geo_long: -74.006 },
      placeById("g5101798"),
    ),
  ).toBeNull();
  expect(classify({ ...row, stationuuid: "invalid" })).toBeNull();
});
it("merges partial pages and retries the provider", async () => {
  const mock = vi.fn(async (url: string) => {
    if (url.includes("geo_lat")) throw Error("offline");
    return Response.json([row]);
  });
  vi.stubGlobal("fetch", mock);
  const response = await directory(sj, false, 0, 20);
  expect(response.partial).toBe(true);
  expect(response.items).toHaveLength(1);
  expect(mock).toHaveBeenCalledTimes(4);
});
it("distinguishes empty results from outages", async () => {
  vi.stubGlobal("fetch", async () => Response.json([]));
  expect((await directory(sj, false, 0, 20)).items).toEqual([]);
  vi.stubGlobal("fetch", async () => Response.json({}, { status: 503 }));
  await expect(directory(sj, false, 0, 20)).rejects.toThrow();
});
it("omits empty country filters for name search", async () => {
  const mock = vi.fn(async (url: string) => {
    expect(new URL(url).searchParams.has("countrycode")).toBe(false);
    return Response.json([row]);
  });
  vi.stubGlobal("fetch", mock);
  expect((await findStations("FM", "", 0, 20)).items).toHaveLength(1);
});

it("redirects only a matching FM UUID to its public HTTPS media URL", async () => {
  const endpoint = new Request(
    "https://radio-arias.example/api/stations/" + row.stationuuid + "/stream",
  );
  const resolve = (uuid: string) => stream(endpoint, { params: Promise.resolve({ uuid }) });
  let responseRow: unknown = row;
  const fetchDirectory = vi.fn(async () => Response.json([responseRow]));
  vi.stubGlobal("fetch", fetchDirectory);

  expect((await resolve("invalid")).status).toBe(400);
  expect(fetchDirectory).not.toHaveBeenCalled();
  const result = await resolve(row.stationuuid);
  expect(result.status).toBe(302);
  expect(result.headers.get("Location")).toBe(row.url_resolved);
  expect(result.headers.get("Cache-Control")).toBe("no-store");
  expect(fetchDirectory).toHaveBeenCalledTimes(1);
  expect(fetchDirectory.mock.calls[0]).toHaveLength(2);

  for (const change of [
    { stationuuid: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc1" },
    { name: "AM 1020" },
    { url_resolved: "http://example.org/live" },
    { url_resolved: "https://127.0.0.1/live" },
    { url_resolved: "https://user:password@example.org/live" },
    { url_resolved: "javascript:alert(1)" },
  ]) {
    responseRow = { ...row, ...change };
    expect((await resolve(row.stationuuid)).status).toBe(404);
  }

  fetchDirectory.mockRejectedValue(new Error("offline"));
  expect((await resolve(row.stationuuid)).status).toBe(503);
});

it("keeps local, regional and incompatible listings when expanding", async () => {
  const local = { ...row, state: "" };
  const regional = {
    ...row,
    stationuuid: "f34ae431-42cd-4ef1-8a24-f4eca8a70cc1",
    name: "FM Jáchal",
  };
  const incompatible = {
    ...row,
    stationuuid: "51c93b5d-e6ce-4180-b7be-960741698b13",
    name: "Otra FM San Juan",
    url_resolved: "https://127.1/live",
  };
  vi.stubGlobal("fetch", async (url: string) =>
    Response.json(url.includes("stateExact") ? [regional, incompatible] : [local, incompatible]),
  );
  const first = await directory(sj, true, 0, 2);
  expect(first.items.map((item) => item.id)).toEqual([local.stationuuid, regional.stationuuid]);
  expect(first.items[1]?.match).toBe("region");
  expect(first.next).toBe(2);
  const next = await directory(sj, true, 2, 2);
  expect(next.items).toMatchObject([{ id: incompatible.stationuuid, secure: false }]);
  expect(next.next).toBeNull();
});

it("shares a simultaneous lookup and releases the pending entry after success or failure", async () => {
  const fetchStations = vi.fn(async () => Response.json([row]));
  vi.stubGlobal("fetch", fetchStations);
  const lookup = () => findStations("San Juan", "AR", 0, 20);
  const [first, second] = await Promise.all([lookup(), lookup()]);
  expect(first).toEqual(second);
  expect(fetchStations).toHaveBeenCalledTimes(1);
  fetchStations.mockRejectedValueOnce(Error("offline")).mockRejectedValueOnce(Error("offline"));
  await expect(Promise.all([lookup(), lookup()])).rejects.toThrow("Directory unavailable");
  expect(fetchStations).toHaveBeenCalledTimes(3);
  expect((await lookup()).items).toHaveLength(1);
  expect(fetchStations).toHaveBeenCalledTimes(4);
});

it("keeps Brooklyn and San Juan separate even for stations with the same name", () => {
  const brooklyn = placeById("g5110302")!;
  const mega = {
    ...row,
    name: "La Mega 97.9",
    state: "",
    countrycode: "US",
    geo_lat: 40.764655,
    geo_long: -73.985968,
  };
  expect(classify(mega, brooklyn)).toMatchObject({
    match: "nearby",
    area: "Zona de Brooklyn, Estados Unidos",
  });
  expect(classify({ ...mega, state: "New York" }, brooklyn)?.area).toBe("New York, Estados Unidos");
  expect(classify(mega, sj)).toBeNull();
  expect(classify({ ...mega, countrycode: "AR" }, brooklyn)).toBeNull();
  expect(classify({ ...mega, geo_lat: -31.54, geo_long: -68.52 }, brooklyn)).toBeNull();
});
