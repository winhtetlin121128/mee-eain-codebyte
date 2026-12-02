import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { requireRole } from "@/lib/guards";

const f = createUploadthing();

export const uploadRouter = {
  productIcon: f({ image: { maxFileSize: "2MB", maxFileCount: 1 } })
    .middleware(async () => {
      const user = await requireRole("admin");
      return { userId: user.id };
    })
    .onUploadComplete(async ({ file, metadata }) => {
      if (file.type !== "image/png") throw new UploadThingError("Product icons must be PNG files.");
      return { uploadedBy: metadata.userId, imageUrl: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;
