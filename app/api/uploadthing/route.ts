import { createRouteHandler } from "uploadthing/next";
import { uploadRouter } from "./core";

function getUploadThingToken() {
  const token = process.env.UPLOADTHING_TOKEN?.trim();
  if (token) return token;

  // Compatibility for projects still using UploadThing's legacy API key pair.
  const apiKey = process.env.UPLOADTHING_SECRET?.trim();
  const appId = process.env.UPLOADTHING_APP_ID?.trim();
  if (!apiKey || !appId) return undefined;

  return Buffer.from(
    JSON.stringify({ apiKey, appId, regions: ["sea1"] }),
  ).toString("base64");
}

const token = getUploadThingToken();

export const { GET, POST } = createRouteHandler({
  router: uploadRouter,
  ...(token ? { config: { token } } : {}),
});
