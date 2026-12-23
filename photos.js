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

const fhReading = {
 'oura ring 4':['TechRadar','The reviewer found the ring comfortable enough to keep wearing and liked the battery life. The monthly membership made it harder to recommend on price.','https://www.techradar.com/health-fitness/oura-ring-4-review','4nzGkmOoJ3U'],
 'dyson airwrap':['Allure','In a test of the Airwrap Complete on three hair types, one editor needed several tries to wrap long, straight strands around the barrel. She preferred starting with damp hair.','https://www.allure.com/review/dyson-airwrap-hair-styler-hot-tool','bsdWlmpaup0'],
 'rhode glazing milk':['NYLON','The thicker essence was easy to place without it running through the reviewer’s fingers. It added hydration, though she saw little visible change alongside her other Rhode products.','https://www.nylon.com/beauty/hailey-bieber-rhode-skin-glazing-milk-review','TLAcIvaQIvQ'],
 'rhode barrier butter':['NewBeauty','A tester with dry skin found that a small amount spread easily like a cream but left the richer finish of a balm.','https://www.newbeauty.com/view/rhode-makeup-skin-care-editor-review'],
 'shark flexstyle':['TechRadar','The reviewer found the attachments easy to snap into place. The range of compatible tools was broad, though the Airwrap offered more options.','https://www.techradar.com/reviews/shark-flexstyle-air-styling-and-hair-drying-system-review','BEM3HGX5vvE'],
 'sony wh1000xm5':['SoundGuys','The testers called out the deep, wide ear pads as a welcome change for listeners with larger ears.','https://www.soundguys.com/sony-wh-1000xm5-review-71783/']
};
function fhGuide(e){
 const key=(e.query||e.product?.name||'').toLowerCase().replace(/[-!?]/g,'').replace(/\b(review[s]?|headphones)\b/g,'').trim().replace(/\s+/g,' ');
 return Object.hasOwn(fhReading,key)?fhReading[key]:null;
}
function fhReviewBlock(W,e){
 const note=fhGuide(e), videos=new Map();
 if(note?.[3]) videos.set(note[3],e.query+' · Video review');
 for(const v of e.videoReviews||[]){
   const id=/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/.exec(v.url)?.[1];
   if(id)videos.set(id,v.title);
 }
 if(!note&&!videos.size)return null;
 const link={target:'_blank',rel:'noopener noreferrer'};
 return W.jsxs('section',{className:'fh-read',children:[
 note&&W.jsxs('a',{...link,href:note[2],children:[W.jsx('small',{children:'EDITORIAL REVIEW   /   '+note[0]}),W.jsx('p',{children:note[1]}),W.jsx('span',{children:'Read the full review ↗'})]}),
 ...Array.from(videos).slice(0,2).map(([id,title])=>W.jsxs('a',{...link,className:'fh-film',href:'https://www.youtube.com/watch?v='+id,children:[
 W.jsx('img',{src:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',alt:'',onError:ev=>ev.currentTarget.hidden=true}),
 W.jsxs('div',{children:[W.jsx('small',{children:'WATCH ON YOUTUBE ↗'}),W.jsx('div',{children:title})]})]},id)),
 !e.experiences?.length&&W.jsx('div',{className:'fh-source',children:'No owner excerpts to show. These sources are separate from owner ratings.'})
 ]});
}
