// Search only the Commons file namespace. Download small raster previews, never page HTML.
const {setTimeout: delay} = require('node:timers/promises');
const {sharp} = require('./art.cjs');
const {digest,write} = require('./files.cjs');

const headers = {'User-Agent':'MeridianStoryTools/1.0 (https://github.com/PolishCube/meridian)'};
const formats = new Set(['image/jpeg','image/png','image/webp']);
const maxBytes = 8 * 1024 * 1024;

async function request(url, image = false) {
  const response = await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(15000)});
  const type = response.headers.get('content-type')?.split(';')[0];
  if (!response.ok || (image ? !formats.has(type) : type !== 'application/json')) {
    await response.body?.cancel();
    const error = Error(response.ok ? 'Unexpected response type ' + type : 'Commons returned HTTP ' + response.status);
    error.status = response.status;
    throw error;
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of response.body) {
    length += chunk.length;
    if (length > maxBytes) throw Error('Response exceeds 8 MiB.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

// Artist and licence fields can contain links and HTML entities. Keep only display text.
function plain(value) {
  const entities = {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' '};
  return String(value || '').replace(/<[^>]*>/g,' ')
    .replace(/&(amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi,(match,key) => {
      if (key[0] !== '#') return entities[key.toLowerCase()];
      const n = Number(key.slice(1).replace(/^x/i,'0x'));
      return n <= 0x10ffff ? String.fromCodePoint(n) : '';
    }).replace(/\s+/g,' ').trim() || null;
}

async function pages(query,limit) {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.search = new URLSearchParams({
    action:'query',format:'json',formatversion:2,generator:'search',gsrnamespace:6,
    gsrsearch:query + ' filetype:bitmap',gsrlimit:limit+4,prop:'imageinfo',
    iiprop:'url|size|mime|sha1|extmetadata',iiurlwidth:960,
    iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl'
  });
  for (let attempt=0;;attempt++) {
    const data = JSON.parse(await request(url));
    if (!attempt && data.error?.code === 'cirrussearch-too-busy-error') {
      await delay(1500);
      continue;
    }
    if (data.error) throw Error(plain(data.error.info) || data.error.code);
    return (data.query?.pages || []).sort((a,b)=>a.index-b.index);
  }
}

function mediaUrl(value) {
  return typeof value === 'string' && /^https:\/\/(thumb|upload)\.wikimedia\.org\/wikipedia\/commons\//.test(value);
}

async function commons(root,folder,query,limit,notes) {
  const decode = sharp();
  const candidates = await pages(query,limit);
  const prior = notes.length;
  const results = [], seen = new Set();
  for (const page of candidates) {
    const info = page.imageinfo?.[0];
    if (!formats.has(info?.mime) || !mediaUrl(info.url) || !mediaUrl(info.thumburl || info.url) ||
        !info.descriptionurl?.startsWith('https://commons.wikimedia.org/wiki/File:') ||
        seen.has(info.sha1 || info.url)) continue;
    seen.add(info.sha1 || info.url);
    try {
      const bytes = await request(info.thumburl || info.url,true);
      const image = decode(bytes,{limitInputPixels:16_000_000});
      const meta = await image.metadata();
      if (!['jpeg','png','webp'].includes(meta.format) || meta.pages > 1)
        throw Error('Expected a single JPEG, PNG or WebP.');
      const preview = await image.rotate().resize(1200,1200,{fit:'inside',withoutEnlargement:true})
        .webp({quality:90}).toBuffer({resolveWithObject:true});
      const file = folder + '/' + digest(preview.data).slice(0,24) + '.webp';
      if (results.some(r=>r.file === file)) continue;
      write(root,file,preview.data);
      const fields = info.extmetadata || {};
      const licenseUrl = fields.LicenseUrl?.value;
      results.push({file,title:page.title.replace(/^File:/,''),
        width:preview.info.width,height:preview.info.height,
        source:info.descriptionurl,imageUrl:info.url,artist:plain(fields.Artist?.value),
        license:plain(fields.LicenseShortName?.value),licenseUrl:licenseUrl?.startsWith('https://') ? licenseUrl : null});
      if (results.length >= limit) break;
    } catch (e) {
      notes.push(page.title + ' — ' + e.message);
      if (e.status === 429) break;
    }
  }
  if (!results.length && notes.length > prior) throw Error('Could not download a Commons preview. ' + notes.slice(prior).join(' '));
  return results;
}

module.exports = {commons};
