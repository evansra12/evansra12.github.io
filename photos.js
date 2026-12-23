// Export adapter for two generations of the product API. Do not guess from names.
function fhImages(product) {
  if(!product)return [];
  const seen = new Set();
  const granted=Array.isArray(product.media);
  const rows=granted ? product.media : [product.image,...(Array.isArray(product.images)?product.images:[])].map(url=>({url,cutout:false}));
  return rows.filter(m=>{
    if(!m || typeof m.url!=='string' || seen.has(m.url))return false;
    if(granted && (!Number.isFinite(m.expires)||m.expires<=Date.now()||m.destination))return false;
    try{
      const u=new URL(m.url);
      if(u.protocol!=='https:'||u.username||u.password||u.port)return false;
      if(!granted&&!/^encrypted-tbn[0-3]\.gstatic\.com$/.test(u.hostname))return false;
      seen.add(m.url);
      return true;
    }catch{return false}
  }).slice(0,5);
}
