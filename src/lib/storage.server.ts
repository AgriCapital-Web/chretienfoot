import { DeleteObjectCommand, PutBucketCorsCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const endpoint = process.env["AWS_ENDPOINT_URL_S3"];
const region = process.env["AWS_REGION"];
const accessKeyId = process.env["AWS_ACCESS_KEY_ID"];
const secretAccessKey = process.env["AWS_SECRET_ACCESS_KEY"];

function client() {
  if (!endpoint || !region || !accessKeyId || !secretAccessKey) {
    throw new Error("Le stockage Neon n’est pas configuré.");
  }
  return new S3Client({
    endpoint,
    region,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });
}

let corsSetup: Promise<void> | undefined;

async function ensureBucketCors(s3: S3Client) {
  corsSetup ??= s3.send(new PutBucketCorsCommand({
    Bucket: "reportages",
    CORSConfiguration: {
      CORSRules: [{
        AllowedOrigins: [
          "https://chretienfoot.vercel.app",
          "https://chretienfoot-git-fix-launch-og-test-adminagricapitals-projects.vercel.app",
          "http://localhost:5173",
        ],
        AllowedMethods: ["GET", "PUT", "HEAD"],
        AllowedHeaders: ["*"],
        ExposeHeaders: ["ETag"],
        MaxAgeSeconds: 3600,
      }],
    },
  })).then(() => undefined).catch((error) => {
    corsSetup = undefined;
    throw error;
  });
  await corsSetup;
}

export async function createReportageUpload(key: string, contentType: string) {
  const s3 = client();
  await ensureBucketCors(s3);
  const command = new PutObjectCommand({ Bucket: "reportages", Key: key, ContentType: contentType });
  const url = await getSignedUrl(s3, command, { expiresIn: 300 });
  return {
    url,
    key,
    publicUrl: `${endpoint}/reportages/${key}`,
    headers: { "Content-Type": contentType },
  };
}

export async function deleteReportageObjects(keys: string[]) {
  if (!keys.length) return;
  const s3 = client();
  await Promise.all(keys.map((key) =>
    s3.send(new DeleteObjectCommand({ Bucket: "reportages", Key: key })),
  ));
}
