// Analysis for the two overdue preregistered control reads, Paper 2 "Discovery, not adoption"
// (doi 10.5281/zenodo.22880411). Input: rows.jsonl from scripts/filter-classify.mjs --rows
// (verified-only tiers come straight out of that classifier; nothing re-derived here except
// path/day aggregation and the Poisson CI, lifted verbatim from argus-raw/analysis/stats.mjs).
import { readFileSync } from 'node:fs';

const WINDOW_START = Date.parse('2026-09-17T23:47:00Z'); // cache-effective start, both experiments
const CLAUDEBOT_READ = Date.parse('2026-09-24T00:00:00Z'); // day-7 read date (ClaudeBot)
const BINGBOT_READ = Date.parse('2026-10-01T00:00:00Z');   // day-14 read date (Bingbot)
const NOW = Date.now();

function load(file) {
  return readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => {
    try { return JSON.parse(l); } catch { return null; }
  }).filter(Boolean);
}

// Poisson exact (Garwood) 95% CI via chi-square quantile, bisection on regularized gamma.
// Lifted verbatim from argus-raw/analysis/stats.mjs so this read uses the same statistics
// as the deposited paper.
function lgamma(x){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];let y=x,t=x+5.5;t-=(x+0.5)*Math.log(t);let s=1.000000000190015;for(const cc of c)s+=cc/++y;return -t+Math.log(2.5066282746310005*s/x);}
function gammainc(a,x){
  if(x<a+1){let ap=a,sum=1/a,del=sum;for(let n=0;n<500;n++){ap++;del*=x/ap;sum+=del;if(Math.abs(del)<Math.abs(sum)*1e-14)break;}return sum*Math.exp(-x+a*Math.log(x)-lgamma(a));}
  let b=x+1-a,c=1/1e-300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-14)break;}return 1-Math.exp(-x+a*Math.log(x)-lgamma(a))*h;
}
function chi2inv(p,k){let lo=0,hi=1e4;for(let i=0;i<200;i++){const m=(lo+hi)/2;(gammainc(k/2,m/2)<p?lo=m:hi=m);}return (lo+hi)/2;}
const poisCI = (k) => [k === 0 ? 0 : chi2inv(0.025, 2*k)/2, chi2inv(0.975, 2*k+2)/2];

const day = (t) => t.slice(0, 10);
const pathOf = (r) => (r.path || '').split('?')[0].toLowerCase();

function reportSite(label, rows, pathsOfInterest, bots) {
  console.log(`\n${'='.repeat(78)}\n${label}\n${'='.repeat(78)}`);
  const V = rows.filter((r) => r.verdict === 'VERIFIED');
  console.log(`total rows ${rows.length}, VERIFIED ${V.length}`);
  for (const p of pathsOfInterest) {
    const sub = V.filter((r) => pathOf(r) === p);
    console.log(`\n-- ${p} -- VERIFIED total ${sub.length}`);
    for (const bot of bots) {
      const s2 = sub.filter((r) => r.bot === bot);
      if (!s2.length) { console.log(`   ${bot.padEnd(16)} 0`); continue; }
      const days = [...new Set(s2.map((r) => day(r.t)))].sort();
      console.log(`   ${bot.padEnd(16)} ${s2.length}  days=[${days[0]}..${days[days.length-1]}]  distinct-days=${days.length}  ips=${new Set(s2.map(r=>r.ip)).size}`);
    }
  }
  return V;
}

// ---------- leftymediaco.com: filename control ----------
const leftyRows = load(process.argv[2]);
const leftyPaths = ['/ai/llms.txt', '/ai-control/context.txt', '/robots.txt'];
const leftyBots = ['claudebot', 'bingbot', 'gptbot', 'googlebot', 'oai-searchbot', 'chatgpt-user', 'perplexitybot'];
const leftyV = reportSite('LEFTYMEDIACO.COM — filename control (/ai-control/context.txt vs /ai/llms.txt)', leftyRows, leftyPaths, leftyBots);

function perDayPathBot(V, p, bot) {
  const sub = V.filter((r) => pathOf(r) === p && r.bot === bot);
  const byDay = new Map();
  for (const r of sub) byDay.set(day(r.t), (byDay.get(day(r.t)) || 0) + 1);
  return byDay;
}

function windowCount(V, p, bot, startMs, endMs) {
  return V.filter((r) => pathOf(r) === p && r.bot === bot && Date.parse(r.t) >= startMs && Date.parse(r.t) < endMs).length;
}

console.log('\n--- FILENAME CONTROL: per-day series, ClaudeBot & Bingbot, both paths ---');
console.log(['day', 'claude_llms', 'claude_ctx', 'bing_llms', 'bing_ctx'].join('\t'));
{
  const allDays = [...new Set(leftyV.filter(r => ['/ai/llms.txt','/ai-control/context.txt'].includes(pathOf(r))).map(r => day(r.t)))].sort();
  for (const d of allDays) {
    const cl = leftyV.filter(r => day(r.t) === d && r.bot === 'claudebot' && pathOf(r) === '/ai/llms.txt').length;
    const cc = leftyV.filter(r => day(r.t) === d && r.bot === 'claudebot' && pathOf(r) === '/ai-control/context.txt').length;
    const bl = leftyV.filter(r => day(r.t) === d && r.bot === 'bingbot' && pathOf(r) === '/ai/llms.txt').length;
    const bc = leftyV.filter(r => day(r.t) === d && r.bot === 'bingbot' && pathOf(r) === '/ai-control/context.txt').length;
    console.log([d, cl, cc, bl, bc].join('\t'));
  }
}

// day-7 verdict (ClaudeBot): window = WINDOW_START .. WINDOW_START+7d
const day7End = WINDOW_START + 7 * 86400000;
const claudeLlms7 = windowCount(leftyV, '/ai/llms.txt', 'claudebot', WINDOW_START, day7End);
const claudeCtx7 = windowCount(leftyV, '/ai-control/context.txt', 'claudebot', WINDOW_START, day7End);
const [lo7, hi7] = poisCI(claudeLlms7);
console.log(`\nClaudeBot, 7-day window [${new Date(WINDOW_START).toISOString()} .. ${new Date(day7End).toISOString()}), 1 site-day-block (1 site x 7 days):`);
console.log(`  llms.txt fetches = ${claudeLlms7}  (rate/day ${(claudeLlms7/7).toFixed(2)}, 95% Poisson CI on COUNT [${lo7.toFixed(2)}, ${hi7.toFixed(2)}])`);
console.log(`  context.txt fetches = ${claudeCtx7}`);
console.log(`  VERDICT (filename control, ClaudeBot, prereg day 9/24): context.txt count ${claudeCtx7} ${claudeCtx7 >= lo7 && claudeCtx7 <= hi7 ? 'IS' : 'is NOT'} within llms.txt's 95% Poisson CI [${lo7.toFixed(2)}, ${hi7.toFixed(2)}] -> ${claudeCtx7 >= lo7 && claudeCtx7 <= hi7 ? 'SUPPORTED' : (claudeCtx7 === 0 ? 'FALSIFIED (stayed at zero)' : 'FALSIFIED (outside interval)')}`);

// day-14 verdict (Bingbot)
const day14End = WINDOW_START + 14 * 86400000;
const bingLlms14 = windowCount(leftyV, '/ai/llms.txt', 'bingbot', WINDOW_START, day14End);
const bingCtx14 = windowCount(leftyV, '/ai-control/context.txt', 'bingbot', WINDOW_START, day14End);
const [lo14, hi14] = poisCI(bingLlms14);
console.log(`\nBingbot, 14-day window [${new Date(WINDOW_START).toISOString()} .. ${new Date(day14End).toISOString()}):`);
console.log(`  llms.txt fetches = ${bingLlms14}  (rate/day ${(bingLlms14/14).toFixed(2)}, 95% Poisson CI on COUNT [${lo14.toFixed(2)}, ${hi14.toFixed(2)}])`);
console.log(`  context.txt fetches = ${bingCtx14}`);
console.log(`  VERDICT (filename control, Bingbot, prereg day 10/1): context.txt count ${bingCtx14} ${bingCtx14 >= lo14 && bingCtx14 <= hi14 ? 'IS' : 'is NOT'} within llms.txt's 95% Poisson CI [${lo14.toFixed(2)}, ${hi14.toFixed(2)}] -> ${bingCtx14 >= lo14 && bingCtx14 <= hi14 ? 'SUPPORTED' : (bingCtx14 === 0 ? 'FALSIFIED (stayed at zero)' : 'FALSIFIED (outside interval)')}`);

// full-to-date counts too, for context
console.log('\n--- FULL WINDOW TO DATE (apply -> now), both paths, all bots ---');
for (const p of ['/ai/llms.txt', '/ai-control/context.txt']) {
  for (const bot of ['claudebot', 'bingbot', 'gptbot']) {
    const n = windowCount(leftyV, p, bot, WINDOW_START, NOW);
    console.log(`  ${p.padEnd(26)} ${bot.padEnd(10)} ${n}`);
  }
}

// ---------- Site-F: announcement control ----------
const scottyRows = load(process.argv[3]);
const scottyPaths = ['/llms.txt', '/robots.txt'];
const scottyBots = ['claudebot', 'bingbot', 'gptbot', 'googlebot', 'oai-searchbot'];
const scottyV = reportSite('site-F.COM — announcement control (/llms.txt via new Sitemap: line)', scottyRows, scottyPaths, scottyBots);

console.log('\n--- ANNOUNCEMENT CONTROL: robots.txt reads and llms.txt reads, per day ---');
for (const bot of ['claudebot', 'bingbot']) {
  const robotsHits = scottyV.filter(r => pathOf(r) === '/robots.txt' && r.bot === bot && Date.parse(r.t) >= WINDOW_START).sort((a,b)=>Date.parse(a.t)-Date.parse(b.t));
  const llmsHits = scottyV.filter(r => pathOf(r) === '/llms.txt' && r.bot === bot && Date.parse(r.t) >= WINDOW_START).sort((a,b)=>Date.parse(a.t)-Date.parse(b.t));
  console.log(`\n${bot}: robots.txt verified fetches after apply = ${robotsHits.length}`);
  if (robotsHits.length) {
    console.log(`   first robots.txt read: ${robotsHits[0].t}`);
    console.log(`   all robots.txt read days: ${[...new Set(robotsHits.map(r=>day(r.t)))].join(', ')}`);
  } else {
    console.log('   robots.txt NEVER read by this bot (verified) since apply -- experiment uninformative for this bot');
  }
  console.log(`${bot}: llms.txt verified fetches after apply = ${llmsHits.length}`);
  if (llmsHits.length) {
    console.log(`   first llms.txt read: ${llmsHits[0].t}`);
    console.log(`   per-day counts:`);
    const byDay = new Map();
    for (const r of llmsHits) byDay.set(day(r.t), (byDay.get(day(r.t))||0)+1);
    for (const [d,n] of [...byDay.entries()].sort()) console.log(`     ${d}  ${n}`);
  }
  if (robotsHits.length) {
    const firstRobots = Date.parse(robotsHits[0].t);
    const windowDays = bot === 'claudebot' ? 7 : 14;
    const windowEnd = firstRobots + windowDays * 86400000;
    const llmsInWindow = llmsHits.filter(r => Date.parse(r.t) >= firstRobots && Date.parse(r.t) < windowEnd).length;
    const rate = llmsInWindow / windowDays;
    const target = bot === 'claudebot' ? 6 : 2;
    console.log(`\n   VERDICT (${bot}, prereg ${windowDays}-day window from first robots.txt read ${robotsHits[0].t}):`);
    console.log(`   llms.txt fetches in window = ${llmsInWindow} over ${windowDays} days = ${rate.toFixed(2)}/day (predicted: 0 -> ~${target}/day)`);
    if (llmsInWindow === 0) {
      console.log(`   -> KILL CONDITION MET for ${bot}: robots.txt was read, llms.txt fetches stayed at 0. The robots.txt line is not the mechanism for this bot.`);
    } else {
      console.log(`   -> fetches moved off zero (${rate.toFixed(2)}/day vs predicted ~${target}/day) -> SUPPORTED direction` + (rate < target * 0.34 || rate > target * 3 ? ' but FAR from the predicted magnitude -- flag' : ''));
    }
  } else {
    console.log(`\n   VERDICT (${bot}): robots.txt never read (verified) in-window -- test UNINFORMATIVE for ${bot} per prereg's second, weaker prediction.`);
  }
}

console.log('\n--- site-F full window to date, both paths, all bots ---');
for (const p of scottyPaths) {
  for (const bot of scottyBots) {
    const n = windowCount(scottyV, p, bot, WINDOW_START, NOW);
    console.log(`  ${p.padEnd(14)} ${bot.padEnd(14)} ${n}`);
  }
}
