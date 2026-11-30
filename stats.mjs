// Rates, intervals, tests, and the ClaudeBot sequence check. Input: fleet.rows.jsonl (any host naming).
import { readFileSync } from 'node:fs';
const rows = readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(JSON.parse);
const V = rows.filter(r => r.verdict === 'VERIFIED');
const isL = r => /llms[^/]*\.txt$/.test(r.path.split('?')[0].toLowerCase());
const isRobots = r => r.path.split('?')[0] === '/robots.txt';
const isSitemap = r => /sitemap[^/]*\.xml$/.test(r.path.split('?')[0]);
const day = t => t.slice(0, 10); const T = r => Date.parse(r.t);
const hosts = [...new Set(V.map(r => r.host))].sort();
// Poisson exact CI via chi-square quantiles (Garwood). Use a small chi2 inverse by bisection on the regularized gamma.
function lgamma(x){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];let y=x,t=x+5.5;t-=(x+0.5)*Math.log(t);let s=1.000000000190015;for(const cc of c)s+=cc/++y;return -t+Math.log(2.5066282746310005*s/x);}
function gammainc(a,x){ // regularized lower P(a,x)
  if(x<a+1){let ap=a,sum=1/a,del=sum;for(let n=0;n<500;n++){ap++;del*=x/ap;sum+=del;if(Math.abs(del)<Math.abs(sum)*1e-14)break;}return sum*Math.exp(-x+a*Math.log(x)-lgamma(a));}
  let b=x+1-a,c=1/1e-300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-14)break;}return 1-Math.exp(-x+a*Math.log(x)-lgamma(a))*h;}
function chi2inv(p,k){let lo=0,hi=1e4;for(let i=0;i<200;i++){const m=(lo+hi)/2;(gammainc(k/2,m/2)<p?lo=m:hi=m);}return (lo+hi)/2;}
const poisCI = (k) => [k === 0 ? 0 : chi2inv(0.025, 2*k)/2, chi2inv(0.975, 2*k+2)/2];
console.log('== 1. Verified llms.txt reads per site-day, 95% Poisson CI');
console.log(['site','days','llms','per day','CI low','CI high','all verified','llms per 1000 verified'].join('\t'));
const agg = {};
for (const h of hosts) {
  const s = V.filter(r => r.host === h); const days = new Set(s.map(r => day(r.t))).size; const k = s.filter(isL).length; const [lo, hi] = poisCI(k);
  agg[h] = { days, k, n: s.length };
  console.log([h, days, k, (k/days).toFixed(2), (lo/days).toFixed(2), (hi/days).toFixed(2), s.length, (1000*k/s.length).toFixed(1)].join('\t'));
}
// Fisher exact: Site F (no announcement) vs six announced sites pooled. Table: [llms, non-llms].
const F = hosts.find(h => /site-F/.test(h));
const a = agg[F].k, b = agg[F].n - agg[F].k;
const c = hosts.filter(h => h !== F).reduce((s,h)=>s+agg[h].k,0), d = hosts.filter(h => h !== F).reduce((s,h)=>s+agg[h].n-agg[h].k,0);
const lchoose=(n,k)=>lgamma(n+1)-lgamma(k+1)-lgamma(n-k+1);
const hyper=(a,b,c,d)=>Math.exp(lchoose(a+b,a)+lchoose(c+d,c)-lchoose(a+b+c+d,a+c));
let p=0;const p0=hyper(a,b,c,d);for(let x=0;x<=Math.min(a+b,a+c);x++){const y=a+c-x;if(y<0||y>c+d)continue;const px=hyper(x,a+b-x,y,c+d-y);if(px<=p0*(1+1e-9))p+=px;}
console.log(`\n== 2. Fisher exact, ${F} vs pooled announced: llms ${a}/${a+b} vs ${c}/${c+d}; two-sided p = ${p.toExponential(2)}; announced-site rate = ${(100*c/(c+d)).toFixed(1)}% of verified requests, expected reads at ${F} if same rate = ${(agg[F].n*c/(c+d)).toFixed(1)}`);
// Root vs announced: absolute verified reads
const root = V.filter(r => r.path.split('?')[0] === '/llms.txt').length, ann = V.filter(r => r.path.split('?')[0] === '/ai/llms.txt').length;
console.log(`\n== 3. Verified reads: /llms.txt (root, exists on 7 sites) = ${root}; /ai/llms.txt (announced, 6 sites) = ${ann}`);
// ClaudeBot sequence: for each llms read, nearest robots and sitemap read by same bot+host, seconds before
console.log('\n== 4. ClaudeBot sequence: seconds from the nearest preceding robots.txt / sitemap fetch (same site) to each llms.txt fetch');
for (const bot of ['claudebot','bingbot','gptbot']) {
  const rs = V.filter(r => r.bot === bot);
  const byH = new Map(); for (const r of rs) (byH.get(r.host) || byH.set(r.host, []).get(r.host)).push(r);
  const dR = [], dS = []; let n = 0;
  for (const [h, list] of byH) {
    list.sort((x,y)=>T(x)-T(y));
    const R = list.filter(isRobots).map(T), S = list.filter(isSitemap).map(T);
    for (const l of list.filter(isL)) { n++; const t = T(l);
      const pr = R.filter(x => x <= t).at(-1); const ps = S.filter(x => x <= t).at(-1);
      dR.push(pr === undefined ? Infinity : (t - pr)/1000); dS.push(ps === undefined ? Infinity : (t - ps)/1000); }
  }
  const q = (arr, f) => arr.filter(f).length;
  const med = arr => { const a = arr.filter(Number.isFinite).sort((x,y)=>x-y); return a.length ? a[Math.floor(a.length/2)] : NaN; };
  console.log(`${bot}: ${n} llms reads | robots.txt within 60s before: ${q(dR,x=>x<=60)} (${(100*q(dR,x=>x<=60)/n).toFixed(0)}%), within 10min: ${q(dR,x=>x<=600)} (${(100*q(dR,x=>x<=600)/n).toFixed(0)}%), median gap ${med(dR)}s | sitemap within 60s before: ${q(dS,x=>x<=60)} (${(100*q(dS,x=>x<=60)/n).toFixed(0)}%), within 10min: ${q(dS,x=>x<=600)} (${(100*q(dS,x=>x<=600)/n).toFixed(0)}%), median gap ${med(dS)}s`);
}
// Daily series for the figure
console.log('\n== 5. Daily verified llms.txt reads by bot (for the figure)');
const days = [...new Set(V.map(r => day(r.t)))].sort();
console.log(['day','claudebot','bingbot','gptbot','other'].join(','));
for (const dd of days) { const L = V.filter(r => isL(r) && day(r.t) === dd); const c = b => L.filter(r => r.bot === b).length; console.log([dd, c('claudebot'), c('bingbot'), c('gptbot'), L.length - c('claudebot') - c('bingbot') - c('gptbot')].join(',')); }
