// Add only links issued by an affiliate program you have joined.
// Keys are market codes, then catalog device IDs. An empty config earns no commission.
// Example shape: US: { ip16p: [{ retailer: 'Partner name', url: 'https://…' }] }
// A direct sponsor is also optional. Supply a real agreement and approved copy.
// Shape: { name: 'Partner', headline: '...', description: '...', url: 'https://...' }
window.SpecCompareRevenueConfig = { affiliateLinks: {}, sponsor: null };
