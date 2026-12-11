export const MAX_MEDIA_BYTES=50*1024*1024;
export const allowedMediaTypes=['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime'];
export function mediaUploadError(file:{size:number;type:string},cover=false){if(file.size>MAX_MEDIA_BYTES)return 'Choose a file smaller than 50 MB.';if(!allowedMediaTypes.includes(file.type))return 'Choose a JPG, PNG, WebP, GIF, MP4, WebM, or MOV file.';if(cover&&!file.type.startsWith('image/'))return 'Choose a photograph for your cover.';return '';}
