const teams=[
 {id:'portugal',country:'PORTUGAL',flag:'🇵🇹',player:'CRISTIANO RONALDO',number:'7',color:'#e32932',glow:'rgba(227,41,50,.48)',image:'assets/portugal.webp',brand:'NIKE',price:'$119.99',title:'Portugal Home Jersey',description:'A vivid red shirt framed by deep-green collar and sleeve details. Its bold national colours and crest give it an unmistakable Portuguese identity.',why:['Rich red fabric with deep-green trim creates a confident national look.','The Portugal crest is the focal point, supported by a clean, athletic silhouette.','Inspired by Cristiano Ronaldo and the passion of Portuguese football.']},
 {id:'argentina',country:'ARGENTINA',flag:'🇦🇷',player:'LIONEL MESSI',number:'10',color:'#79c8e9',glow:'rgba(95,185,230,.48)',image:'assets/argentina.webp',brand:'ADIDAS',price:'$109.99',title:'Argentina Home Jersey',description:'Classic sky-blue and white stripes meet a textured finish and dark trim. A tribute to Argentina’s football heritage and Lionel Messi.',why:['Sky-blue and white vertical stripes make the shirt instantly recognisable.','The AFA crest and three stars celebrate Argentina’s championship history.','Inspired by Lionel Messi and the Albiceleste’s expressive style.']},
 {id:'france',country:'FRANCE',flag:'🇫🇷',player:'KYLIAN MBAPPÉ',number:'10',color:'#4268dc',glow:'rgba(66,104,220,.5)',image:'assets/france.webp',brand:'NIKE',price:'$114.99',title:'France Home Jersey',description:'A deep royal-blue shirt with tricolour collar and sleeve accents. The golden rooster crest adds a striking centre of identity.',why:['Royal-blue body with red, white and blue finishing details.','The golden rooster crest stands out against the rich blue fabric.','Inspired by Kylian Mbappé and the confident flair of Les Bleus.']},
 {id:'spain',country:'SPAIN',flag:'🇪🇸',player:'LAMINE YAMAL',number:'19',color:'#e52c37',glow:'rgba(229,44,55,.5)',image:'assets/spain.webp',brand:'ADIDAS',price:'$104.99',title:'Spain Home Jersey',description:'A powerful red shirt with golden-yellow shoulder and side detailing. Its textured fabric and crest give the design a proud Spanish character.',why:['Vibrant red base with golden-yellow accents.','The Spanish crest and star create a distinctive national focal point.','Inspired by Lamine Yamal and Spain’s exciting new generation.']},
 {id:'japan',country:'JAPAN',flag:'🇯🇵',player:'KEITO NAKAMURA',number:'13',color:'#3157b8',glow:'rgba(49,87,184,.52)',image:'assets/japan.webp',brand:'ADIDAS',price:'$99.99',title:'Japan Home Jersey',description:'A deep navy shirt with a layered, angular fabric pattern and crisp white detailing. The design reflects Japan’s modern football identity.',why:['Deep navy palette with a dynamic, textured graphic finish.','The JFA crest and white shoulder details give the shirt a sharp profile.','Inspired by Keito Nakamura and Japan’s technical, energetic style.']}
];
const stage=document.getElementById('stage');
const pagination=document.getElementById('pagination');
const details=document.getElementById('productDetails');
let selected=0,preview=0,cards=[];
function relativeSlot(i){return i-preview;}
function render(){
 cards.forEach((card,i)=>{
  const slot=relativeSlot(i),t=teams[i];
  card.style.setProperty('--slot',slot);
  card.classList.toggle('is-active',i===preview);
  card.classList.toggle('is-near',Math.abs(slot)===1);
  card.classList.toggle('is-far',Math.abs(slot)===2);
  card.style.zIndex=String(10-Math.abs(slot));
  card.setAttribute('aria-pressed',String(i===selected));
 });
 [...pagination.children].forEach((dot,i)=>dot.classList.toggle('active',i===preview));
 const t=teams[preview];
 document.documentElement.style.setProperty('--accent',t.color);
 document.querySelector('.intro-rule').style.background=t.color;
 document.querySelector('.intro-rule').style.boxShadow=`0 0 18px ${t.color}`;
 document.getElementById('featured').style.setProperty('--accent',t.color);
 document.getElementById('featuredMeta').textContent=`${t.flag} ${t.country} · FEATURED PLAYER`;
 document.getElementById('featuredTitle').textContent=t.title;
 document.getElementById('featuredDescription').textContent=`${t.description} Featured player: ${t.player} · #${t.number}.`;
 document.getElementById('featuredPrice').textContent=t.price;
}
function setPreview(i,makeSelected=false){
 preview=(i+teams.length)%teams.length;
 if(makeSelected)selected=preview;
 render();
}
function buildCards(){
 teams.forEach((t,i)=>{
  const card=document.createElement('button');
  card.type='button';card.className='team-card';card.dataset.team=t.id;
  card.style.setProperty('--team',t.color);card.style.setProperty('--glow',t.glow);
  card.setAttribute('aria-label',`Select ${t.country} jersey, ${t.player}, number ${t.number}`);
  card.innerHTML=`<div class="jersey-wrap"><img src="${t.image}" alt="${t.country} football jersey" draggable="false"></div><div class="info"><div class="country"><span class="flag">${t.flag}</span>${t.country}</div><div class="player">${t.player}</div><div class="number">${t.number}</div><div class="select-label">SELECT JERSEY</div></div>`;
  card.addEventListener('focus',()=>setPreview(i,false));
  card.addEventListener('click',()=>setPreview(i,true));
  stage.appendChild(card);cards.push(card);
  const dot=document.createElement('button');dot.type='button';dot.setAttribute('aria-label',`Show ${t.country}`);
  dot.addEventListener('click',()=>setPreview(i,true));pagination.appendChild(dot);
 });
}
function buildDetails(){
 teams.forEach(t=>{
  const section=document.createElement('article');
  section.className='product-detail';section.id=`detail-${t.id}`;
  section.style.setProperty('--team',t.color);section.style.setProperty('--glow',t.glow);
  section.innerHTML=`<div class="detail-visual"><img class="${t.id}" src="${t.image}" alt="${t.country} jersey" loading="lazy"></div><div class="detail-copy"><div class="detail-topline"><span class="detail-flag">${t.flag}</span><span>${t.country} · ${t.player} #${t.number}</span></div><h3>${t.title}</h3><div class="player-line">Featured player: ${t.player} · Number ${t.number}</div><div class="price">${t.price}</div><div class="brand-chip">JERSEY BRAND · ${t.brand}</div><div style="height:17px"></div><p class="why-title">Jersey highlights</p><ul class="why-list">${t.why.map(item=>`<li>${item}</li>`).join('')}</ul><p class="detail-note">Visual shown is based on the jersey image supplied for this HATRIKE collection.</p><a class="back-top" href="#top">↑ BACK TO SHOWCASE</a></div>`;
  details.appendChild(section);
 });
}
document.getElementById('prev').addEventListener('click',()=>setPreview(preview-1,true));
document.getElementById('next').addEventListener('click',()=>setPreview(preview+1,true));
document.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft')setPreview(preview-1,true);
 if(e.key==='ArrowRight')setPreview(preview+1,true);
});
buildCards();buildDetails();render();
// Only respond to real pointer movement. Repositioning cards cannot retrigger hover.
stage.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 const target=document.elementFromPoint(e.clientX,e.clientY);
 const card=target&&target.closest('.team-card');
 if(card&&stage.contains(card)){
  const i=cards.indexOf(card);
  if(i>=0&&i!==preview)setPreview(i,false);
 }
});
stage.addEventListener('pointerleave',e=>{
 if(e.pointerType==='mouse')setPreview(selected,false);
});
const observer=new IntersectionObserver(entries=>{
 entries.forEach(entry=>{
  if(entry.isIntersecting){
   document.querySelectorAll('.product-detail').forEach(el=>el.classList.remove('is-current'));
   entry.target.classList.add('is-current');
   const idx=teams.findIndex(t=>`detail-${t.id}`===entry.target.id);
   if(idx>=0)setPreview(idx,true);
  }
 });
},{rootMargin:'-28% 0px -48% 0px',threshold:0});
document.querySelectorAll('.product-detail').forEach(el=>observer.observe(el));
