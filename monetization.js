// Leave disabled until AdSense approves the site and consent is integrated.
const specCompareAds = { enabled: false, publisherId: '', slotId: '' };
(() => {
  const placement = document.getElementById('sponsorPlacement');
  const content = document.getElementById('sponsorContent');
  if (!placement || !content) return;
  let started = false;
  function startAds() {
    if (started || !document.getElementById('directSponsor')?.hidden || !specCompareAds.enabled ||
        !/^ca-pub-\d{16}$/.test(specCompareAds.publisherId) || !/^\d+$/.test(specCompareAds.slotId)) return;
    started = true;
    const ad = document.createElement('ins');
    ad.className = 'adsbygoogle'; ad.style.display = 'block';
    ad.dataset.adClient = specCompareAds.publisherId; ad.dataset.adSlot = specCompareAds.slotId;
    ad.dataset.adFormat = 'auto'; ad.dataset.fullWidthResponsive = 'true';
    content.appendChild(ad); placement.hidden = false;
    const script = document.createElement('script');
    script.async = true; script.crossOrigin = 'anonymous';
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(specCompareAds.publisherId);
    script.onload = () => { try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (_) { placement.hidden = true; } };
    script.onerror = () => { placement.hidden = true; };
    document.head.appendChild(script);
  }
  // A real consent integration must dispatch this only when ads may be served.
  window.addEventListener('speccompare:ads-consent-ready', startAds);
})();
