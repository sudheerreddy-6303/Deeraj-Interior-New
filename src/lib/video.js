// Video links → something the browser can play.
// Google Drive share link → Drive player; YouTube link → YouTube player; .mp4 / uploaded file → <video>.
export function videoEmbed(u) {
  const s = String(u || '').trim();
  if (!s) return null;
  let m = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{10,})/);
  if (m) return { kind: 'frame', host: 'drive', id: m[1], src: `https://drive.google.com/file/d/${m[1]}/preview` };
  m = s.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (m) return { kind: 'frame', host: 'youtube', id: m[1], src: `https://www.youtube.com/embed/${m[1]}?rel=0&autoplay=1`, thumb: `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` };
  if (/\.(mp4|webm)(\?|$)/i.test(s) || /\/uploads\//.test(s)) return { kind: 'video', src: s };
  return null;
}
