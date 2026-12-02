(() => {
 'use strict';
 const catalog=[
 {
  "id": "coupang",
  "name": "酷澎 Coupang",
  "tag": "分潤推薦",
  "headline": "日常好物，慢慢挑。",
  "short": "逛逛日常好物",
  "description": "從日用品到生活小物，挑選真正需要的東西。商品與活動依酷澎頁面為準。",
  "cta": "逛酷澎好物",
  "url": "https://coupa.ng/coVErF",
  "logo": "assets/brands/coupang.png",
  "affiliate": true,
  "theme": "coupang"
 },
 {
  "id": "mepay",
  "name": "魔儲 MEPay",
  "tag": "分潤推薦",
  "headline": "遊戲補給，準備出發。",
  "short": "魔儲遊戲補給",
  "description": "前往杰德的魔儲創作者頁，查看遊戲儲值與點數卡。推薦碼 RVZ，適用方式依平台說明。",
  "cta": "查看魔儲補給",
  "url": "https://mepay.com.tw/creator/RVZ",
  "logo": "assets/brands/mepay.png",
  "affiliate": true,
  "theme": "mepay"
 },
 {
  "id": "shopee",
  "name": "蝦皮分享好康商店",
  "tag": "分潤推薦",
  "headline": "把喜歡的，放進生活。",
  "short": "蝦皮好康商店",
  "description": "看看我在蝦皮整理的商品推薦，先逛逛，再決定。",
  "cta": "逛逛推薦商店",
  "url": "https://collshp.com/rea_vix_zead?view=storefront",
  "logo": "assets/brands/shopee.png",
  "affiliate": true,
  "theme": "shopee"
 },
 {
  "id": "twitch",
  "name": "Twitch 頻道",
  "tag": "直播支持",
  "headline": "來聊天室，留一點陪伴。",
  "short": "來直播間坐坐",
  "description": "追蹤、聊天，或查看頻道當下的訂閱方式。安靜看台，也是一份支持。",
  "cta": "前往直播間",
  "url": "https://www.twitch.tv/rea_vix_zead",
  "logo": null,
  "affiliate": false,
  "theme": "twitch"
 },
 {
  "id": "hivebee",
  "name": "HiveBee 贊助",
  "tag": "直播支持",
  "headline": "替下一場直播，加點能量。",
  "short": "HiveBee 贊助",
  "description": "透過 HiveBee 支持杰德繼續創作。付費支持依自己的狀況與意願選擇。",
  "cta": "前往 HiveBee",
  "url": "https://www.hivebee.com.tw/ReaVixZead/donate",
  "logo": "assets/brands/hivebee.svg",
  "affiliate": false,
  "theme": "hivebee"
 },
 {
  "id": "opay",
  "name": "歐付寶贊助",
  "tag": "直播支持",
  "headline": "一份心意，一起收藏。",
  "short": "送上一份心意",
  "description": "使用歐付寶的第三方贊助入口；付款與留言方式依平台頁面說明。",
  "cta": "前往歐付寶",
  "url": "https://payment.opay.tw/Broadcaster/Donate/5CC0559ED98B603A4CF3B829C1A68800",
  "logo": "assets/brands/opay.png",
  "affiliate": false,
  "theme": "opay"
 }
];
 const root=document.querySelector('[data-partner-ads]');
 if(!root)return;
 const slots=[...root.querySelectorAll('[data-partner-slot]')];
 const next=root.querySelector('[data-partner-next]'),toggle=root.querySelector('[data-partner-toggle]');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let current=[],timer,paused=motion.matches,hovered=false,focused=false;
 const node=(tag,text,className)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;};
 function creative(ad){
  const a=node('a',undefined,'partner-ad-link partner-theme-'+ad.theme);
  a.href=ad.url;a.target='_blank';a.rel=(ad.affiliate?'sponsored ':'')+'noopener noreferrer';a.dataset.partnerId=ad.id;
  a.append(node('span',ad.tag,'partner-ad-type'));
  if(ad.logo){const logo=node('img');logo.src=ad.logo;logo.alt=ad.name;logo.width=76;logo.height=30;a.append(logo);}
  else a.append(node('span','TWITCH','partner-wordmark'));
  a.append(node('strong',ad.short),node('span',ad.affiliate?'逛逛推薦':'自願支持','partner-ad-cta'));
  return a;
 }
 function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
 function show(){
  // The two slots are different, and neither repeats the previous pair.
  const pool=shuffle(catalog.filter(ad=>!current.includes(ad.id)));
  const selected=pool.slice(0,slots.length);
  selected.forEach((ad,i)=>slots[i].replaceChildren(creative(ad)));
  current=selected.map(ad=>ad.id);
 }
 function schedule(){clearTimeout(timer);if(!paused&&!hovered&&!focused&&!document.hidden)timer=setTimeout(()=>{show();schedule();},14000);}
 function label(){toggle.textContent=paused?'播放':'暫停';toggle.setAttribute('aria-label',paused?'播放推薦輪播':'暫停推薦輪播');toggle.setAttribute('aria-pressed',String(paused));}
 next.disabled=false;toggle.disabled=false;show();label();schedule();
 next.addEventListener('click',()=>{show();schedule();});
 toggle.addEventListener('click',()=>{paused=!paused;label();schedule();});
 root.addEventListener('pointerenter',()=>{hovered=true;schedule();});
 root.addEventListener('pointerleave',()=>{hovered=false;schedule();});
 root.addEventListener('focusin',()=>{focused=true;schedule();});
 root.addEventListener('focusout',()=>{focused=false;schedule();});
 document.addEventListener('visibilitychange',schedule);
 motion.addEventListener('change',()=>{if(motion.matches){paused=true;label();schedule();}});
})();


