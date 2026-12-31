// Run from the Meridian repository with Node 24. See docs/authoring.md.
const {parseArgs} = require('node:util');
const path = require('node:path');
const {create, list, keyOf} = require('./story/files.cjs');
const {inspect} = require('./story/inspect.cjs');
const {brief, board, integration} = require('./story/outputs.cjs');

const root = path.resolve(__dirname,'..');
const usage = `Meridian story tools

  node tools/story.cjs list
  node tools/story.cjs new <slug> [--title "Story title"] [--topic "Maths topic"]
  node tools/story.cjs check <slug> [--release]
  node tools/story.cjs check --all [--release]
  node tools/story.cjs brief <slug>
  node tools/story.cjs board <slug>
  node tools/story.cjs media <slug> [--voices-only] [--mp3] [--next-voice | --check-voices | --stage | --apply [--replace-art]]
  node tools/story.cjs refs <slug> [--frame <id>] [--query "subject" [--local] [--limit 1-8] [--refresh]]
  node tools/story.cjs play <slug> [--chrome] [--screenshots]

Use --json with any command. Board and screenshots go to tests/bin/.
Media prepares a local artwork and narration plan. See docs/media.md.
Refs lists saved images. Use --query to search Wikimedia Commons or add --local for Meridian art.
Play uses Playwright with an isolated browser profile. See docs/authoring.md.`;

function summary(report, release) {
  return [
    `${report.title || report.slug} · ${report.slug}`,
    ...(report.rooms ? [`${report.format} · ${report.rooms.length} rooms · ${report.lines.length} script lines`,
      report.steps.map(group => group.join(' + ')).join(' → ')] : []),
    ...(report.notes || []).map(msg => 'Note: ' + msg),
    ...report.errors.map(msg => 'Error: ' + msg),
    report.errors.length ? `${report.errors.length} issue(s) found.` : 'Passed ' + (release ? 'story integration' : 'draft') + ' checks.'
  ].join('\n');
}

async function main() {
  const {values:opts, positionals:args} = parseArgs({allowPositionals:true, options:{
    title:{type:'string'},topic:{type:'string'},json:{type:'boolean'},release:{type:'boolean'},
    'voices-only':{type:'boolean'},mp3:{type:'boolean'},'check-voices':{type:'boolean'},'next-voice':{type:'boolean'},
    stage:{type:'boolean'},apply:{type:'boolean'},'replace-art':{type:'boolean'},
    query:{type:'string'},frame:{type:'string'},local:{type:'boolean'},limit:{type:'string'},refresh:{type:'boolean'},
    chrome:{type:'boolean'},all:{type:'boolean'},screenshots:{type:'boolean'},help:{type:'boolean',short:'h'}
  }});
  const [cmd, slug] = args;
  if (opts.help || !cmd || cmd === 'help') return console.log(usage);
  const flags = {list:[], new:['title','topic'], check:['release','all'], brief:[], board:[],
    media:['voices-only','mp3','next-voice','check-voices','stage','apply','replace-art'],refs:['query','frame','local','limit','refresh'],play:['chrome','screenshots']};
  if (!Object.hasOwn(flags,cmd) || args.length !== (cmd === 'list' || opts.all ? 1 : 2)) throw Error(usage);
  for (const flag of Object.keys(opts)) if (flag !== 'json' && !flags[cmd].includes(flag))
    throw Error('Unexpected --' + flag + ' for ' + cmd);
  const print = (data, text) => console.log(opts.json ? JSON.stringify(data,null,2) : text);
  if (cmd === 'list') {
    const stories = list(root).map(slug => ({slug,key:keyOf(root,slug)}));
    return print(stories,stories.map(s => s.slug.padEnd(24) + (s.key || 'no save key yet')).join('\n'));
  }
  if (cmd === 'new') {
    const result = create(root,slug,opts);
    return print(result,`Created ${slug}/ with example puzzles and temporary art. Edit ${slug}/story.js.
Run node tools/story.cjs check ${slug}
Run node tools/serve.cjs and open ${result.url}
The menu and offline files are unchanged.`);
  }
  if (opts.all) {
    const reports = list(root).map(id => {
      try { return inspect(root,id,opts.release); }
      catch (e) { return {slug:id,errors:[e.message]}; }
    });
    if (reports.some(r => r.errors.length)) process.exitCode = 1;
    return print(reports,reports.map(r => summary(r,opts.release)).join('\n\n'));
  }
  const report = inspect(root,slug,opts.release);
  if (cmd === 'refs') {
    const result = await require('./story/media.cjs').refs(root,report,opts);
    return print(result,[
      `${result.references.length} reference(s) for ${slug}` + (result.cached ? ' · cached' : ''),
      ...result.references.flatMap(r=>[
        [r.frame || 'Whole story',r.title,r.provider,r.artist,r.license].filter(Boolean).join(' · '),
        r.path,...(r.source ? [r.source] : [])
      ]),
      ...result.notes,
      ...(opts.query === undefined ? ['Use --query "subject" to search Commons or add --local for Meridian artwork.'] : []),
      path.join(result.folder,'index.html')
    ].join('\n'));
  }
  if (cmd === 'media') {
    const work = await require('./story/media.cjs').media(root,report,opts);
    if (opts['next-voice']) return console.log(JSON.stringify(work,null,2));
    if (work.issues.length) process.exitCode = 1;
    return print(work,[
      `${work.title} · ${work.frames.length} images · ${work.sheets.length} optional sheets`,
      `${work.coverage.recorded} of ${work.coverage.total} unique lines recorded · ${work.coverage.missingInputs} without takes · ${work.coverage.blocked.length} blocked`,
      ...(work.coverage.reviewFirst.length ? [`Listen first to ${work.coverage.reviewFirst.length} flagged takes in Voice lines.`] : []),
      ...work.notes,...work.issues,
      ...(work.installed ? [`Installed ${work.installed.length} files. Rebuild assets.js before release.`] :
        work.issues.length ? ['Resolve the issues before installing.'] :
        work.staged ? [`${work.staged} staged. Review before using --apply.`] :
        work.voicesOnly && !work.batches.length ? [] : ['Place originals in the input folder, then use --stage before --apply.']),
      path.join(work.folder,'index.html')
    ].join('\n'));
  }
  if (cmd === 'brief') {
    report.integration = integration(root,report);
    return print(report,brief(report));
  }
  if (cmd === 'board') {
    const file = board(root,report);
    return print({file},file);
  }
  if (report.errors.length) process.exitCode = 1;
  if (cmd === 'play' && !report.errors.length) {
    if (report.format !== 'starter') throw Error('Play follows starter controls. Use the custom playthrough for ' + slug + ' in tests/.');
    const {play} = require('./story/play.cjs');
    const shots = opts.screenshots ? path.join(root,'tests','bin',slug + '-play') : undefined;
    const result = await play(root,report,opts.chrome,shots);
    return print(result,`Passed ${result.browser} on phone and desktop. Solved ${result.rooms} rooms in each run and checked save, hints, ending and reset.` +
      (shots ? '\nScreenshots in ' + shots : ''));
  }
  print(report,summary(report,opts.release));
}

main().catch(error => {
  process.exitCode = 1;
  if (process.argv.includes('--json')) console.log(JSON.stringify({errors:[error.message]}));
  else console.error(error.message);
});
