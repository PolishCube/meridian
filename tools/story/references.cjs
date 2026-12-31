const fs = require('node:fs');
const {digest,list,local,read,validId,write} = require('./files.cjs');
const {commons} = require('./commons.cjs');

const words = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];

// Use captions as well as filenames, without importing any other draft's story module.
function collection(root,query,limit) {
  const terms = words(query);
  const captions = new Map(), matches = [];
  const menu = read(local(root,'index.html'));
  for (const [,file,alt] of menu.matchAll(/src="\.\/([^"]+\/cover\.webp)" alt="([^"]+)"/g)) captions.set(file,alt);
  for (const slug of ['shared',...list(root)]) {
    const docs = read(local(root,'docs/'+slug+'.md'));
    for (const [,alt,file] of docs.matchAll(/!\[([^\]]+)\]\(\.\.\/([^)]+\.webp)\)/g)) captions.set(file,alt);
    const art = local(root,slug+'/art');
    const files = fs.existsSync(art) ? fs.readdirSync(art,{withFileTypes:true})
      .filter(e=>e.isFile() && e.name.endsWith('.webp') && validId(e.name.slice(0,-5)))
      .map(e=>'art/'+e.name) : [];
    if (fs.existsSync(local(root,slug+'/cover.webp'))) files.push('cover.webp');
    for (const name of files) {
      const file = slug+'/'+name;
      const stem = name.replace(/^art\//,'').slice(0,-5);
      const title = captions.get(file) || stem.replaceAll('-',' ');
      const tokens = words(slug+' '+stem+' '+title);
      if (!terms.every(term=>tokens.includes(term))) continue;
      const rank = stem === terms.join('-') ? 2 : terms.every(term=>words(stem).includes(term)) ? 1 : 0;
      matches.push({file,title,rank});
    }
  }
  matches.sort((a,b)=>b.rank-a.rank || a.file.localeCompare(b.file));
  const results = [], seen = new Set();
  for (const {file,title} of matches) {
    const hash = digest(fs.readFileSync(local(root,file)));
    if (seen.has(hash)) continue; // A starter can share several images with the original story.
    seen.add(hash);
    results.push({file,title});
    if (results.length === limit) break;
  }
  return results;
}

// Persist only relative paths. Check each saved result before exposing a local path to an agent.
function load(root,folder,name) {
  const {provider,frame,query,limit,results} = JSON.parse(read(local(root,folder+'/'+name)));
  if (!['Meridian','Wikimedia Commons'].includes(provider) || (frame !== null && !validId(frame)) ||
      typeof query !== 'string' || !Array.isArray(results)) throw Error('Invalid saved search.');
  const references = [];
  for (const item of results) {
    const file = item.file;
    const allowed = provider === 'Meridian'
      ? /^[a-z][a-z0-9-]*\/(cover|art\/[a-z][a-z0-9-]*)\.webp$/.test(file)
      : file.startsWith(folder+'/') && /^[a-f0-9]{24}\.webp$/.test(file.slice(folder.length+1));
    if (!allowed) throw Error('Unexpected reference path.');
    const path = local(root,file);
    const stat = fs.statSync(path,{throwIfNoEntry:false});
    if (stat?.isFile() && stat.size)
      references.push({...item,provider,frame,query,path});
  }
  return {references,limit,missing:results.length-references.length};
}

function savedReferences(root,base,notes) {
  const folder = base+'/references';
  const dir = local(root,folder);
  if (!fs.existsSync(dir)) return [];
  const references = [];
  for (const name of fs.readdirSync(dir).filter(name=>/^[a-f0-9]{16}\.json$/.test(name)).sort()) {
    try {
      const group = load(root,folder,name);
      references.push(...group.references);
      if (group.missing) notes.push('Missing reference files in '+name+'. Repeat the search to restore them.');
    } catch (e) { notes.push('Skipped reference list '+name+' — '+e.message); }
  }
  return references.sort((a,b)=>(a.frame || '').localeCompare(b.frame || '') || a.query.localeCompare(b.query));
}

async function search(root,base,opts) {
  const query = opts.query.trim().replace(/\s+/g,' ');
  if (!words(query).length || query.length > 160) throw Error('Give --query a subject of 1 to 160 characters.');
  if (!/^[1-8]$/.test(opts.limit ?? '4')) throw Error('Use --limit from 1 to 8.');
  const limit = Number(opts.limit ?? 4);
  const frame = opts.frame ?? null, provider = opts.local ? 'Meridian' : 'Wikimedia Commons';
  const folder = base+'/references';
  const name = digest(JSON.stringify([provider,frame,query.toLowerCase()])).slice(0,16)+'.json';
  const manifest = folder+'/'+name;
  const notes = [];
  if (!opts.local && !opts.refresh && fs.existsSync(local(root,manifest))) {
    try {
      const group = load(root,folder,name);
      if (!group.missing && group.limit >= limit)
        return {references:group.references.slice(0,limit),cached:true,notes};
    } catch (e) {
      if (!(e instanceof SyntaxError)) throw e;
      notes.push('Rebuilding unreadable reference list '+name+'.');
    }
  }
  let results;
  if (opts.local) results = collection(root,query,limit);
  else {
    try { results = await commons(root,folder,query,limit,notes); }
    catch (e) { throw Error('Commons search failed — '+e.message+' Try again or use --local to search Meridian artwork.'); }
  }
  if (!results.length) {
    notes.push('No suitable images found. Try a shorter subject or a different search.');
    return {references:[],cached:false,notes};
  }
  write(root,manifest,JSON.stringify({provider,query,frame,limit,results},null,2)+'\n');
  return {references:load(root,folder,name).references,cached:false,notes};
}

module.exports = {savedReferences,search};
