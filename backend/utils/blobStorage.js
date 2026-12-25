
const {
  issueSignedToken,
  presignUrl,
  head,
  get,
  del
} = require("@vercel/blob");

const jwt = require("jsonwebtoken");
const { Readable } = require("stream");
const crypto = require("crypto");

const EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "application/pdf": ".pdf",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
  "video/x-msvideo": ".avi",
  "video/mpeg": ".mpeg",
  "video/ogg": ".ogv"
};

exports.createPrivateUpload = async ({
  folder,
  userId,
  purpose,
  contentType,
  fileSize,
  maxSize,
  claims = {}
}) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  const extension = EXTENSIONS[contentType];

  if (!extension) {
    throw new Error("This file format is not supported.");
  }

  if (
    !Number.isFinite(fileSize) ||
    fileSize <= 0 ||
    fileSize > maxSize
  ) {
    throw new Error("The selected file has an invalid size.");
  }

  const pathname =
    `${folder}/${userId}/${crypto.randomUUID()}${extension}`;

  const validUntil = Date.now() + 10 * 60 * 1000;

  const signedToken = await issueSignedToken({
    pathname,
    operations: ["put"],
    allowedContentTypes: [contentType],
    maximumSizeInBytes: fileSize,
    validUntil
  });

  const { presignedUrl } = await presignUrl(signedToken, {
    operation: "put",
    pathname,
    access: "private",
    allowedContentTypes: [contentType],
    maximumSizeInBytes: fileSize,
    validUntil,
    allowOverwrite: false
  });

  const uploadIntent = jwt.sign(
    {
      ...claims,
      sub: userId,
      purpose,
      pathname,
      contentType,
      fileSize,
      maxSize
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "20m"
    }
  );

  return {
    uploadUrl: presignedUrl,
    uploadIntent
  };
};

exports.verifyPrivateUpload = async (
  uploadIntent,
  userId,
  purpose
) => {
  if (!uploadIntent) {
    throw new Error("Upload confirmation is missing.");
  }

  const payload = jwt.verify(
    uploadIntent,
    process.env.JWT_SECRET,
    { algorithms: ["HS256"] }
  );

  if (
    payload.sub !== userId ||
    payload.purpose !== purpose ||
    typeof payload.pathname !== "string"
  ) {
    throw new Error("Invalid upload confirmation.");
  }

  const expectedPrefix =
    purpose === "academy-material" ? "materials/" : "receipts/";

  if (!payload.pathname.startsWith(expectedPrefix + userId + "/")) {
    throw new Error("Invalid storage location.");
  }

  const blob = await head(payload.pathname, {
    access: "private"
  });

  if (
    blob.size !== payload.fileSize ||
    blob.size > payload.maxSize ||
    blob.contentType !== payload.contentType
  ) {
    await del(payload.pathname).catch(() => {});

    throw new Error("Uploaded file verification failed.");
  }

  return { payload, blob };
};

exports.streamPrivateBlob = async (
  pathname,
  res,
  fallbackMime
) => {
  const result = await get(pathname, {
    access: "private"
  });

  if (!result || result.statusCode !== 200) {
    throw new Error("Private file is unavailable.");
  }

  res.setHeader(
    "Content-Type",
    result.blob.contentType || fallbackMime || "application/octet-stream"
  );

  res.setHeader("Content-Disposition", "inline");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");

  Readable.fromWeb(result.stream).pipe(res);
};

exports.deletePrivateBlob = async (pathname) => {
  if (pathname) {
    await del(pathname).catch((error) => {
      console.error("Blob cleanup failed:", error.message);
    });
  }
};
