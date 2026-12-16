import { afterEach, expect, it, vi } from "vitest";
import { GET } from "@/app/api/photos/route";
import { placeById } from "@/lib/locations";

afterEach(() => vi.unstubAllGlobals());

it("serves only licensed Commons metadata for a matching city article", async () => {
  const place = placeById("g5586437")!;
  const image = "https://thumb.wikimedia.org/Boise.jpg";
  const request = vi.fn(async (input: URL | string) => {
    const url = new URL(input);
    if (url.hostname === "en.wikipedia.org") {
      return Response.json({
        query: {
          pages: [
            { title: "Boise", pageimage: "Other Boise.jpg", coordinates: [{ lat: 0, lon: 0 }] },
            {
              title: "Boise, Idaho",
              pageimage: "Boise.jpg",
              coordinates: [{ lat: place.latitude, lon: place.longitude }],
            },
          ],
        },
      });
    }
    expect(url.hostname).toBe("commons.wikimedia.org");
    expect(url.searchParams.get("titles")).toBe("File:Boise.jpg");
    return Response.json({
      query: {
        pages: [
          {
            title: "File:Boise.jpg",
            imageinfo: [
              {
                width: 1280,
                height: 720,
                mime: "image/jpeg",
                thumburl: image,
                descriptionurl: "https://commons.wikimedia.org/wiki/File:Boise.jpg",
                extmetadata: {
                  Artist: { value: "<b>Author</b>" },
                  LicenseShortName: { value: "CC BY 4.0" },
                  LicenseUrl: { value: "https://creativecommons.org/licenses/by/4.0/" },
                },
              },
            ],
          },
        ],
      },
    });
  });
  vi.stubGlobal("fetch", request);
  const response = await GET(new Request("https://radio.example/api/photos?id=" + place.id));
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toContain("s-maxage=604800");
  expect(await response.json()).toMatchObject({
    photo: { provider: "wikimedia", author: "Author", src: image, thumb: image },
  });
  expect(request).toHaveBeenCalledTimes(3);
});

it("keeps the placeholder for a homonym and rejects an arbitrary URL", async () => {
  const fetch = vi.fn(async () =>
    Response.json({
      query: {
        pages: [{ title: "Boise", pageimage: "Boise.jpg", coordinates: [{ lat: 0, lon: 0 }] }],
      },
    }),
  );
  vi.stubGlobal("fetch", fetch);
  const invalid = await GET(
    new Request("https://radio.example/api/photos?id=https://example.test"),
  );
  expect(invalid.status).toBe(400);
  expect(fetch).not.toHaveBeenCalled();

  const response = await GET(new Request("https://radio.example/api/photos?id=g5586437"));
  expect(await response.json()).toEqual({ photo: null });
  expect(fetch.mock.calls).toHaveLength(2);
});
