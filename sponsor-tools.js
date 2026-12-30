(() => {
  const root = document.getElementById('directSponsor');
  const sponsor = window.SpecCompareRevenueConfig?.sponsor;
  if (!root || !sponsor) return;
  try {
    if (!sponsor.name || !sponsor.headline || !sponsor.description || new URL(sponsor.url).protocol !== 'https:') return;
    const label = document.createElement('div'); label.className = 'sponsor-label'; label.textContent = 'SPONSORED · ' + sponsor.name;
    const heading = document.createElement('h2'); heading.textContent = sponsor.headline;
    const description = document.createElement('p'); description.textContent = sponsor.description;
    const link = document.createElement('a'); link.className = 'shop-link'; link.textContent = 'Visit sponsor ↗';
    link.href = sponsor.url; link.target = '_blank'; link.rel = 'sponsored nofollow noopener noreferrer';
    link.setAttribute('aria-label', 'Visit ' + sponsor.name + ' (opens in a new tab)');
    root.replaceChildren(label, heading, description, link); root.hidden = false;
  } catch (_) { /* An incomplete sponsor configuration stays hidden. */ }
})();
