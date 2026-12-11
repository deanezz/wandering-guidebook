import { MEDIA_LINK_SECONDS } from '@/lib/price-search';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { mediaUploadError } from '@/lib/upload-rules';

// A cover photo picker for the owner: uploads to their private folder and shows a preview only they can load.
export function CoverField({ label, value, onChange }: { label: string; value: string; onChange: (path: string) => void }) {
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setPreview('');
    if (value) void supabase.storage.from('travel-media').createSignedUrl(value,MEDIA_LINK_SECONDS).then((result) => { if (active) setPreview(result.data?.signedUrl ?? ''); });
    return () => { active = false; };
  }, [value]);

  async function upload(file: File | undefined) {
    if (!file) return;
    const issue = mediaUploadError(file, true);
    if (issue) { setError(issue); return; }
    setError(''); setBusy(true);
    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error('Please sign in again.');
      const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const path = `${data.user.id}/${crypto.randomUUID()}.${extension}`;
      const result = await supabase.storage.from('travel-media').upload(path, file, { contentType: file.type, upsert: false });
      if (result.error) throw new Error('This upload could not be completed. Try a smaller photo.');
      onChange(path);
    } catch (e) { setError(e instanceof Error ? e.message : 'Upload failed. Please try again.'); } finally { setBusy(false); }
  }

  return <div className="cover-field">
    {value && <div className="cover-preview">{preview ? <img src={preview} alt="Cover preview"/> : <p role="status">Loading the photo…</p>}<button type="button" aria-label="Remove cover photo" onClick={() => onChange('')}><X size={16}/></button></div>}
    <label className="editor-label">{label}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy} onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ''; }}/></label>
    {busy && <p role="status" className="editor-success">Uploading…</p>}
    {error && <p role="alert" className="editor-error">{error}</p>}
  </div>;
}
