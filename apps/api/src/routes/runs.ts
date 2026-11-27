import { createHash, randomUUID } from "node:crypto";
import express from "express";
import multer from "multer";
import { prisma } from "../lib/db";
import { createPolicySignedUrl, uploadPolicy } from "../lib/storage";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.get("/", async (_req, res, next) => {
  try {
    const runs = await prisma.run.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fileName: true,
        state: true,
        createdAt: true,
        error: true,
      },
      take: 50,
    });

    res.json(runs);
  } catch (error) {
    next(error);
  }
});

router.get("/:id/file", async (req, res, next) => {
  try {
    const run = await prisma.run.findUnique({
      where: { id: req.params.id },
      select: { fileKey: true },
    });

    if (!run) {
      res.status(404).json({ error: "Run not found." });
      return;
    }

    const signedUrl = await createPolicySignedUrl(run.fileKey);
    res.redirect(signedUrl);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const run = await prisma.run.findUnique({
      where: { id: req.params.id },
    });

    if (!run) {
      res.status(404).json({ error: "Run not found." });
      return;
    }

    res.json(run);
  } catch (error) {
    next(error);
  }
});

router.post("/", upload.single("file"), async (req, res, next) => {
  const file = req.file;

  if (!file) {
    res.status(400).json({ error: "A PDF file is required in the 'file' field." });
    return;
  }

  if (!file.buffer.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
    res.status(400).json({ error: "The uploaded file is not a valid PDF." });
    return;
  }

  const id = randomUUID();
  const fileKey = `${id}/original.pdf`;
  const fileHash = createHash("sha256").update(file.buffer).digest("hex");

  try {
    await uploadPolicy(fileKey, file.buffer);
    const run = await prisma.run.create({
      data: {
        id,
        fileName: file.originalname,
        fileKey,
        fileHash,
      },
    });

    res.status(201).json({ id: run.id, state: run.state });
  } catch (error) {
    next(error);
  }
});

router.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      res.status(413).json({ error: "The uploaded file exceeds the 10 MB limit." });
      return;
    }

    next(error);
  },
);

export { router as runsRouter };