import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { requireRole } from "@/lib/guards";
import { getSession } from "@/lib/session";

const f = createUploadthing();

async function requireSignedInAccount() {
  const session = await getSession();
  if (!session) throw new UploadThingError("Sign in before uploading profile images.");
  return { userId: session.user.id };
}

export const uploadRouter = {
  courseIcon: f({ image: { maxFileSize: "2MB", maxFileCount: 1 } })
    .middleware(async () => {
      const session = await getSession();
      if (!session || !["admin", "volunteer"].includes(session.user.role)) {
        throw new UploadThingError("Only admins and volunteers can upload course icons.");
      }
      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ file, metadata }) => ({ uploadedBy: metadata.userId, imageUrl: file.ufsUrl })),
  productIcon: f({ image: { maxFileSize: "2MB", maxFileCount: 1 } })
    .middleware(async () => {
      const user = await requireRole("admin");
      return { userId: user.id };
    })
    .onUploadComplete(async ({ file, metadata }) => {
      if (file.type !== "image/png") throw new UploadThingError("Product icons must be PNG files.");
      return { uploadedBy: metadata.userId, imageUrl: file.ufsUrl };
    }),
  profileAvatar: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(requireSignedInAccount)
    .onUploadComplete(async ({ file, metadata }) => ({ uploadedBy: metadata.userId, imageUrl: file.ufsUrl })),
  profileBackground: f({ image: { maxFileSize: "8MB", maxFileCount: 1 } })
    .middleware(requireSignedInAccount)
    .onUploadComplete(async ({ file, metadata }) => ({ uploadedBy: metadata.userId, imageUrl: file.ufsUrl })),
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;
