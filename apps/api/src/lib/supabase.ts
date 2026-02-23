import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
}

// Server-side only client with service role key
// NEVER expose this to the browser
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false },
});

export const BUCKET_NAME = 'product-images';

export async function uploadImage(
  file: Buffer,
  path: string,
  contentType: string
): Promise<{ storagePath: string; publicUrl: string }> {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(path, file, { contentType, upsert: true });

  if (error) throw new Error(`Upload failed: ${error.message}`);

  const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path);

  return {
    storagePath: data.path,
    publicUrl: urlData.publicUrl,
  };
}

export async function deleteImage(storagePath: string): Promise<void> {
  const { error } = await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
  if (error) throw new Error(`Delete failed: ${error.message}`);
}
