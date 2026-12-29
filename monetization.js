// Enable only after approval and a real consent integration.
const specCompareAds={enabled:false,publisherId:'',slotId:''};
(function(){
 const placement=document.getElementById('sponsorPlacement'),content=document.getElementById('sponsorContent');
 if(!placement||!content)return;
 if(location.protocol==='file:'){placement.hidden=false;content.textContent='Ad placement preview · inactive';return;}
 let started=false;
 function startAds(){
  if(started||!specCompareAds.enabled||!/^ca-pub-\d{16}$/.test(specCompareAds.publisherId)||!/^\d+$/.test(specCompareAds.slotId))return;
  started=true;const ad=document.createElement('ins');ad.className='adsbygoogle';ad.style.display='block';
  ad.dataset.adClient=specCompareAds.publisherId;ad.dataset.adSlot=specCompareAds.slotId;ad.dataset.adFormat='auto';ad.dataset.fullWidthResponsive='true';
  content.appendChild(ad);placement.hidden=false;
  const script=document.createElement('script');script.async=true;script.crossOrigin='anonymous';
  script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(specCompareAds.publisherId);
  script.onload=()=>{try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){placement.hidden=true;}};
  script.onerror=()=>{placement.hidden=true;};document.head.appendChild(script);
 }
 // Dispatch only when a certified consent integration permits advertising.
 window.addEventListener('speccompare:ads-consent-ready',startAds);
})();