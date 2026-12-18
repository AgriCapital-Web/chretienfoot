import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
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

export async function createReportageUpload(key: string, contentType: string) {
  const command = new PutObjectCommand({ Bucket: "reportages", Key: key, ContentType: contentType });
  const url = await getSignedUrl(client(), command, { expiresIn: 300 });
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
