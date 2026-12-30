// Use only program-issued links after approval. No link means no commission.
// Country-specific links take priority over global links.
// affiliateLinks: { KW: { ip16p: [{ retailer:'Retailer', url:'https://…' }] } }
// globalAffiliateLinks: { ip16p: [{ retailer:'AliExpress', label:'View phone on AliExpress', url:'https://…', regions:['KW','ES'] }] }
// Use regions:['*'] only when the offer and product are suitable for all displayed regions.
window.SpecCompareRevenueConfig = {
  affiliateLinks: {},
  globalAffiliateLinks: {
    ip16p: [{retailer:'AliExpress', label:'Search iPhone 16 Pro cases on AliExpress', url:'https://rzekl.com/g/1e8d1144940de7ee5b9816525dc3e8/?ulp=https%3A%2F%2Fwww.aliexpress.com%2Fwholesale%3FSearchText%3DiPhone%252016%2520Pro%2520case', regions:['*']}],
    ip15p: [{retailer:'AliExpress', label:'Search iPhone 15 Pro cases on AliExpress', url:'https://rzekl.com/g/1e8d1144940de7ee5b9816525dc3e8/?ulp=https%3A%2F%2Fwww.aliexpress.com%2Fwholesale%3FSearchText%3DiPhone%252015%2520Pro%2520case', regions:['*']}]
  },
  globalStoreLinks: [{retailer:'AliExpress', label:'Browse AliExpress', url:'https://rzekl.com/g/1e8d1144940de7ee5b9816525dc3e8/?ulp=https%3A%2F%2Fwww.aliexpress.com%2F'}],
  // The generator issued this base for the two example search destinations above.
  affiliateSearchBase: 'https://rzekl.com/g/1e8d1144940de7ee5b9816525dc3e8/',
  // WW does not pay for orders delivered to Russia and CIS countries. Review the
  // separate regional program before enabling tracked links in these markets.
  excludedAffiliateRegions: ['RU','AM','AZ','BY','KZ','KG','MD','TJ','TM','UZ'],
  sponsor: null
};
