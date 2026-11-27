import { createClient } from "@supabase/supabase-js";

let supabase: ReturnType<typeof createClient> | undefined;

function getStorageConfig() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SECRET_KEY;
  const bucket = process.env.SUPABASE_BUCKET;

  if (!url) {
    throw new Error("Missing SUPABASE_URL");
  }
  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SECRET_KEY");
  }
  if (!bucket) {
    throw new Error("Missing SUPABASE_BUCKET");
  }

  supabase ??= createClient(url, serviceRoleKey);

  return { bucket, client: supabase };
}

export async function uploadPolicy(key: string, buffer: Buffer): Promise<void> {
  const { bucket, client } = getStorageConfig();
  const { error } = await client.storage
    .from(bucket)
    .upload(key, buffer, { contentType: "application/pdf" });

  if (error) {
    throw error;
  }
}

export async function createPolicySignedUrl(key: string): Promise<string> {
  const { bucket, client } = getStorageConfig();
  const { data, error } = await client.storage
    .from(bucket)
    .createSignedUrl(key, 60);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}