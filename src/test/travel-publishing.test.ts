import { describe,it,expect } from 'vitest';
import { ownsMedia, postSchema } from '@/lib/post-schema';
import { mediaUploadError, MAX_MEDIA_BYTES } from '@/lib/upload-rules';
import { filterStories } from '@/lib/travel';
describe('Travel publishing rules',()=>{
  it('only accepts media belonging to the publishing owner',()=>{expect(ownsMedia('owner',{cover_path:'owner/cover.jpg',media:[{path:'owner/clip.mp4',type:'video',caption:''}]})).toBe(true);expect(ownsMedia('owner',{cover_path:'someone-else/cover.jpg',media:[]})).toBe(false);expect(ownsMedia('owner',{cover_path:'',media:[{path:'other/clip.mp4',type:'video',caption:''}]})).toBe(false);});
  it('permits private drafts and published stories, not arbitrary visibility',()=>{const input={title:'My journey',destination:'Lisbon',region:'Europe',category:'Personal stories',excerpt:'',content:'My real experience.',cover_path:'',media:[]};expect(postSchema.safeParse({...input,status:'draft'}).success).toBe(true);expect(postSchema.safeParse({...input,status:'published'}).success).toBe(true);expect(postSchema.safeParse({...input,status:'secret'}).success).toBe(false);});
  it('accepts the owner’s photographs and videos within the upload limit',()=>{expect(mediaUploadError({type:'image/jpeg',size:1000})).toBe('');expect(mediaUploadError({type:'video/mp4',size:1000})).toBe('');expect(mediaUploadError({type:'video/mp4',size:MAX_MEDIA_BYTES+1})).toBe('Choose a file smaller than 50 MB.');expect(mediaUploadError({type:'text/html',size:1000})).not.toBe('');expect(mediaUploadError({type:'video/mp4',size:1000},true)).toBe('Choose a photograph for your cover.');});
  it('finds guide destinations without requiring an exact name',()=>{expect(filterStories('Travel guides','lisbon').map(s=>s.destination)).toEqual(['Portugal']);});
});
