/*
  Pattern test: one pass or fail line per BRIEF.md pattern.
  Run: npm run patterns
  If you change the generator or the seed, run this before trusting the data.
*/
import { readFileSync } from "node:fs";
const posts = JSON.parse(readFileSync("src/data/posts.json","utf8"));
const sum=(l,f)=>l.reduce((s,p)=>s+f(p),0), eng=p=>p.likes+p.comments+p.shares+p.saves;
const er=l=>sum(l,eng)/sum(l,p=>p.reach), ssr=l=>sum(l,p=>p.saves+p.shares)/sum(l,p=>p.reach);
const nfr=l=>sum(l,p=>p.non_follower_reach)/sum(l,p=>p.reach), avg=(l,f)=>sum(l,f)/l.length;
const med=xs=>{const s=[...xs].sort((a,b)=>a-b);return s[Math.floor(s.length/2)]};
const fm={};for(const f of ["Reels","Carousel","Static","TikTok video"])fm[f]=med(posts.filter(p=>p.format===f).map(p=>p.reach));
const out=p=>p.reach>5*fm[p.format], clean=posts.filter(p=>!out(p));
const mon=m=>posts.filter(p=>p.date.slice(5,7)===m), jun=mon("06"), nov=mon("11");
const share=(l,f)=>l.filter(f).length/l.length, promo=p=>p.pillar==="Product & Promo";
const pill=k=>clean.filter(p=>p.pillar===k), form=k=>posts.filter(p=>p.format===k);
const P=["Product & Promo","Behind the Brew","Daily Moments","Community","Tips & Pairings"];
const wk=p=>!["Saturday","Sunday"].includes(p.day_of_week);
const base=er(clean);
const ssrRank=[...P].sort((a,b)=>ssr(pill(b))-ssr(pill(a)));
const c={
 promoJun: share(jun,promo)>=0.17&&share(jun,promo)<=0.24,
 promoNov: share(nov,promo)>=0.41&&share(nov,promo)<=0.49,
 decline: (()=>{const d=er(nov.filter(p=>!out(p)))/er(jun.filter(p=>!out(p)))-1;return d<=-0.17&&d>=-0.25})(),
 promoLowestER: P.slice(1).every(k=>er(pill(k))>er(pill(P[0]))*1.5),
 ssrTop2: ["Behind the Brew","Tips & Pairings"].every(k=>ssrRank.slice(0,2).includes(k)),
 videoReach: Math.min(avg(form("Reels"),p=>p.reach),avg(form("TikTok video"),p=>p.reach))>avg(form("Carousel"),p=>p.reach),
 carouselSaves: ["Reels","Static","TikTok video"].every(k=>avg(form("Carousel"),p=>p.saves)>avg(form(k),p=>p.saves)*1.25),
 staticUp: share(nov,p=>p.format==="Static")>share(jun,p=>p.format==="Static")+0.1,
 tiktokNfr: nfr(posts.filter(p=>p.platform==="TikTok"))>nfr(posts.filter(p=>p.platform==="Instagram"))+0.2,
 eveningBest: er(clean.filter(p=>wk(p)&&p.hour>=19&&p.hour<21))>base*1.12,
 sundayBest: er(clean.filter(p=>p.day_of_week==="Sunday"&&p.hour>=9&&p.hour<11))>base*1.12,
 morningWorst: er(clean.filter(p=>wk(p)&&p.hour>=7&&p.hour<11))<base*0.88,
 outliers3: posts.filter(out).length===3 && posts.filter(out).every(p=>p.pillar==="Daily Moments"),
};
const fails=Object.entries(c).filter(([,v])=>!v).map(([k])=>k);
for (const [k, v] of Object.entries(c)) console.log(`${v ? "PASS" : "FAIL"}  ${k}`);
console.log(fails.length ? `\n${fails.length} pattern(s) missing` : "\nAll BRIEF patterns present");
