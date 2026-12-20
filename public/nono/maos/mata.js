// Mão da Mata Viva no PC (solo contra o Nono). A mesa (nuvem/src/mata-tv.html com ?pc=1) é o tabuleiro:
// lá o Angelo marca até 2 no monte/campina e compra, e o tatu escolhe a carta da campina.
// Aqui, no painel (620px): sua vez, a mão (privada) com as cartas no visual da TV, a jogada em andamento e o diário.
// Mesmas ações do celular (MataTela.kt): comprar até 2 (monte/campina) OU jogar 1 carta pagando com cartas da mão.
(() => {
  const K = { fundo: '#0A0A0F', card: '#14141B', card2: '#1C1C25', borda: '#23232D', roxo: '#7B6CFF', roxoC: '#A99BFF', roxoF: '#2A2150', txt: '#F2F1F7', suave: '#9C9BB0', verde: '#3FD39A', rosa: '#FF7A90', chuva: '#6FB6E0', ouro: '#f3d27a' };
  const EU = 'angelo';

  // ---------- arte das cartas: copiada da mesa da TV (nuvem/src/mata-tv.html), ids com prefixo "mv" ----------
  const TV = (() => {
    /*COPIA-TV-INICIO*/
// ---------------- util ----------------
let UID=0;const uid=p=>'mv'+p+(++UID);
function rnd(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const leafIcon=(c,n,sz=30)=>`<svg viewBox="0 0 30 30" width="${sz}" height="${sz}"><path d="M15 2C24 6 28 14 26 22C22 27 12 29 5 25C2 17 6 7 15 2Z" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><path d="M7 24Q15 15 23 6" stroke="rgba(255,255,255,.35)" stroke-width="1" fill="none"/></svg><b>${n}</b>`;
function blobs(R,cx,cy,rx,ry,n,cols,rmin,rmax,op=.75){let s='';for(let i=0;i<n;i++){const a=R()*Math.PI*2,d=Math.sqrt(R());const x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(rmin+R()*(rmax-rmin)).toFixed(1)}" fill="${cols[Math.floor(R()*cols.length)]}" opacity="${(op*(.6+R()*.4)).toFixed(2)}"/>`}return s}
// copa em camadas: sombra, meio-tom e luz, com folhas (elipses giradas)
function crown(R,cx,cy,rx,ry,n,p,lmin=1.4,lmax=3.4,thin=.55){let s='';const leaf=(x,y,l,c,o)=>`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${l.toFixed(1)}" ry="${(l*thin).toFixed(1)}" transform="rotate(${(R()*180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${c}" opacity="${o}"/>`;
 const pt=()=>{const a=R()*Math.PI*2,d=Math.pow(R(),.6);return[cx+Math.cos(a)*rx*d,cy+Math.sin(a)*ry*d]};
 for(let i=0;i<n*.7;i++){const[x,y]=pt();s+=leaf(x+1.4,y+1.8,lmin+R()*(lmax-lmin)*1.1,p.d,.75)}
 for(let i=0;i<n;i++){const[x,y]=pt();s+=leaf(x,y,lmin+R()*(lmax-lmin),p.m[Math.floor(R()*p.m.length)],(.75+R()*.25).toFixed(2))}
 for(let i=0;i<n*.45;i++){let[x,y]=pt();if(y>cy+ry*.15||x>cx+rx*.45){x=cx-(x-cx)*.6-rx*.15;y=cy-Math.abs(y-cy)*.7}s+=leaf(x,y,lmin*.8+R()*(lmax-lmin)*.7,p.l,(.65+R()*.3).toFixed(2))}
 return s}
function grass(R,x0,x1,y,n,cols,hmin=3,hmax=8){let s='';for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),h=hmin+R()*(hmax-hmin),b=(R()-.5)*h*.8;s+=`<path d="M${x.toFixed(1)} ${y}q${(b*.3).toFixed(1)} ${(-h*.6).toFixed(1)} ${b.toFixed(1)} ${(-h).toFixed(1)}" stroke="${cols[i%cols.length]}" stroke-width="${(.5+R()*.6).toFixed(2)}" fill="none" stroke-linecap="round"/>`}return s}
function fern(x,y,len,ang,col,sc=1){let s=`<g transform="translate(${x} ${y}) rotate(${ang}) scale(${sc})"><path d="M0 0Q${len*.3} ${-len*.5} ${len*.15} ${-len}" stroke="${col}" stroke-width="1" fill="none"/>`;for(let t=.1;t<.95;t+=.08){const px=len*.3*2*(1-t)*t+len*.15*t*t,py=-len*.5*2*(1-t)*t-len*t*t,w=(1-t)*len*.32;s+=`<path d="M${px.toFixed(1)} ${py.toFixed(1)}q${(-w*.6).toFixed(1)} ${(-w*.1).toFixed(1)} ${(-w).toFixed(1)} ${(w*.35).toFixed(1)}M${px.toFixed(1)} ${py.toFixed(1)}q${(w*.6).toFixed(1)} ${(-w*.25).toFixed(1)} ${w.toFixed(1)} ${(w*.1).toFixed(1)}" stroke="${col}" stroke-width="${(1.6*(1-t)+.5).toFixed(2)}" fill="none" stroke-linecap="round"/>`}return s+'</g>'}
function sky(id,top,bot){return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>`}

// ---------------- árvores (viewBox 0 0 100 110) ----------------
const TREES={
 ipe:{nome:'Yellow Ipê',lat:'Handroanthus albus',c:'#c8901a',regra:'End of game: 1 point for each Ipê in your forest.',pts:'1',custo:1,
  svg(){const R=rnd(11),g=uid('g'),h=uid('h');const P={d:'#a8650a',m:['#f3c432','#eab021','#f8d550','#f0bb2a','#e29a16'],l:'#fff1a6'};return `<defs>${sky(g,'#f8f0d8','#efe1b8')}<radialGradient id="${h}" cx=".3" cy=".2" r=".8"><stop offset="0" stop-color="#fff6d0" stop-opacity=".9"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient></defs><rect width="100" height="110" fill="url(#${g})"/><rect width="100" height="110" fill="url(#${h})"/>
  <g filter="url(#mvwash)" opacity=".55"><ellipse cx="50" cy="104" rx="48" ry="8" fill="#a9b37a"/><circle cx="52" cy="42" r="36" fill="#f7da84"/></g>
  <ellipse cx="52" cy="104" rx="22" ry="3" fill="#5a4a22" opacity=".25" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)" stroke-linecap="round" fill="none"><g stroke="#5e3f26"><path d="M50 106C49 92 51 80 48 66" stroke-width="5.4"/><path d="M48 70C40 62 34 56 26 46" stroke-width="2.8"/><path d="M49 66C57 58 64 52 73 42" stroke-width="3"/><path d="M48 66C49 56 50 46 52 30" stroke-width="2.4"/><path d="M33 53L21 49M30 50L26 40M66 49L79 51M68 47L72 37M51 42L43 30M52 36L60 26" stroke-width="1.3"/></g><path d="M51.8 104C51 92 52.6 80 50 67" stroke="#3b2717" stroke-width="1.6" opacity=".7"/><path d="M48.4 100C48 90 49 82 47 70" stroke="#a07a52" stroke-width=".8" opacity=".7"/></g>
  <g filter="url(#mvwc)">${crown(R,28,44,19,13,90,P,1.3,3)}${crown(R,72,40,19,13,90,P,1.3,3)}${crown(R,50,27,22,14,110,P,1.3,3.2)}</g>
  <g filter="url(#mvwc)">${grass(R,4,96,105,70,['#6f8a3c','#8fa64e','#56702c'],2,6)}${blobs(R,50,104,36,3,40,['#e9a91d','#f3c432','#f8d550'],.5,1.2,.95)}</g>`}},
 arau:{nome:'Araucaria',lat:'Araucaria angustifolia',c:'#2f5d3a',regra:'End of game: 1 point per card placed on this tree.',pts:'+',custo:2,
  svg(){const R=rnd(23),g=uid('g'),h=uid('h');const P={d:'#152e1c',m:['#2e5a37','#3a6e44','#264d2f','#4a8150'],l:'#8fbf78'};let br='';[[24,44],[34,40],[45,34],[56,26],[66,17]].forEach(([y,w],i)=>{[-1,1].forEach(s=>{const ex=50+s*w,ey=y-9+i*1.2;br+=`<path d="M50 ${y+7}Q${(50+s*w*.65).toFixed(1)} ${y+6} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#4b3524" stroke-width="${(1.9-i*.25).toFixed(2)}" fill="none" stroke-linecap="round"/>`;br+=crown(R,ex-s*4,ey-1.5,9-i*1.1,4.2-i*.4,46-i*5,P,1.1,2.4,.28)})});return `<defs>${sky(g,'#e4eee2','#efe5c8')}<radialGradient id="${h}" cx=".3" cy=".15" r=".8"><stop offset="0" stop-color="#fbf7e4" stop-opacity=".9"/><stop offset="1" stop-color="#fbf7e4" stop-opacity="0"/></radialGradient></defs><rect width="100" height="110" fill="url(#${g})"/><rect width="100" height="110" fill="url(#${h})"/>
  <g filter="url(#mvwash)" opacity=".5"><ellipse cx="50" cy="104" rx="46" ry="7" fill="#9fb07e"/><ellipse cx="50" cy="26" rx="46" ry="18" fill="#bcd2b2"/></g>
  <g opacity=".35" filter="url(#mvwash)"><path d="M14 108L15 60M86 108L85 66" stroke="#7d8f78" stroke-width="2"/>${crown(R,15,58,9,3,24,{d:'#7d9a80',m:['#9fb89a'],l:'#c9d8c2'},1,2,.3)}${crown(R,85,64,8,3,22,{d:'#7d9a80',m:['#9fb89a'],l:'#c9d8c2'},1,2,.3)}</g>
  <ellipse cx="50" cy="104" rx="16" ry="2.4" fill="#3a3a22" opacity=".25" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)"><path d="M48.3 108L49.2 18L50.8 18L51.8 108Z" fill="#5a3f2a"/><path d="M50.6 108L50.4 18L50.8 18L51.8 108Z" fill="#3a2718"/>${[...Array(18)].map((_,i)=>`<path d="M48.8 ${24+i*4.6}h2.6" stroke="#7a5a3e" stroke-width=".5"/>`).join('')}${br}${crown(R,50,13,46,5.5,150,P,1.1,2.6,.28)}</g>
  <g filter="url(#mvwc)">${grass(R,4,96,106,60,['#6f8a3c','#8fa64e','#56702c'],2,6)}${blobs(R,40,104,3,1,4,['#6b3a1e'],.8,1.2,1)}</g>`}},
 jeq:{nome:'Jequitibá',lat:'Cariniana legalis',c:'#6b7d2a',regra:'End of game: 3 points if it is the tallest tree in the forest.',pts:'3',custo:2,
  svg(){const R=rnd(37),g=uid('g'),h=uid('h');const P={d:'#2a3d14',m:['#5f7d2c','#6f8f33','#4f6b25','#83a33e'],l:'#c3d873'};return `<defs>${sky(g,'#eef0da','#ebdfbd')}<radialGradient id="${h}" cx=".28" cy=".15" r=".85"><stop offset="0" stop-color="#fbf8e2" stop-opacity=".9"/><stop offset="1" stop-color="#fbf8e2" stop-opacity="0"/></radialGradient></defs><rect width="100" height="110" fill="url(#${g})"/><rect width="100" height="110" fill="url(#${h})"/>
  <g filter="url(#mvwash)" opacity=".5"><ellipse cx="50" cy="104" rx="48" ry="8" fill="#a3ab72"/><ellipse cx="50" cy="38" rx="48" ry="30" fill="#c9d39c"/></g>
  <ellipse cx="52" cy="104" rx="26" ry="3.2" fill="#3a3a22" opacity=".3" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)"><path d="M34 108C42 101 44 90 44.5 70L55.5 70C56 90 58 101 67 108Z" fill="#6a4c33"/><path d="M51 108C53 96 53.5 86 53.5 70L55.5 70C56 90 58 101 67 108Z" fill="#45301f"/><path d="M47 80L48 104M51 84L50.5 104M45 92L40 106" stroke="#4d3522" stroke-width=".6"/><path d="M45.5 76L46 100" stroke="#a5835e" stroke-width=".7" opacity=".7"/>
  <path d="M46 74C40 66 32 62 22 58M54 74C60 66 68 60 79 56M50 72L50 46M46 74C44 66 40 58 36 50M54 73C57 66 60 58 64 50" stroke="#5a3f2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  ${crown(R,24,48,16,12,90,P,2,4.4)}${crown(R,76,46,16,12,90,P,2,4.4)}${crown(R,50,34,24,16,140,P,2,4.6)}${crown(R,36,30,14,10,60,P,2,4)}${crown(R,64,30,14,10,60,P,2,4)}</g>
  <g filter="url(#mvwc)">${grass(R,4,96,106,70,['#6f8a3c','#8fa64e','#56702c'],2,6)}${fern(30,106,12,-35,'#4f7a32',.9)}${fern(70,106,12,35,'#5a8a38',.9)}</g>`}},
 jucara:{nome:'Juçara palm',lat:'Euterpe edulis',c:'#6b2f5a',regra:'Bears fruit: birds on this tree are worth +1.',pts:'0',custo:1,
  svg(){const R=rnd(51),g=uid('g');let fr='';for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*0.42+(R()-.5)*.1,L=34+R()*8,ex=50+Math.cos(a)*L,ey=20+Math.sin(a)*L*.55+L*.38,cx=50+Math.cos(a)*L*.55,cy=12+Math.sin(a)*L*.2;fr+=`<path d="M50 20Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#3f6b33" stroke-width="1" fill="none"/>`;for(let t=.12;t<1;t+=.07){const px=(1-t)*(1-t)*50+2*(1-t)*t*cx+t*t*ex,py=(1-t)*(1-t)*20+2*(1-t)*t*cy+t*t*ey;fr+=`<path d="M${px.toFixed(1)} ${py.toFixed(1)}l${(-2+R()*1.5).toFixed(1)} ${(4+R()*2).toFixed(1)}M${px.toFixed(1)} ${py.toFixed(1)}l${(1+R()*1.5).toFixed(1)} ${(4+R()*2).toFixed(1)}" stroke="${R()<.5?'#4f8a3c':'#3a6a2e'}" stroke-width=".8"/>`}}let rings='';for(let y=30;y<106;y+=4)rings+=`<path d="M48.4 ${y}h3.6" stroke="#8c8270" stroke-width=".5"/>`;return `<defs>${sky(g,'#ece6df','#efe4c6')}</defs><rect width="100" height="110" fill="url(#${g})"/>
  <g filter="url(#mvwash)" opacity=".5"><ellipse cx="50" cy="104" rx="40" ry="6" fill="#aab489"/><circle cx="50" cy="26" r="30" fill="#d7c9d8"/></g>
  <ellipse cx='50' cy='105' rx='14' ry='2.2' fill='#3a3a22' opacity='.25' filter='url(#mvsoft)'/><g opacity='.3' filter='url(#mvwash)'>${crown(R,16,70,12,30,40,{d:'#8aa080',m:['#a8bc9c'],l:'#d0dcc4'},1.5,3)}${crown(R,86,76,10,26,34,{d:'#8aa080',m:['#a8bc9c'],l:'#d0dcc4'},1.5,3)}</g><g filter="url(#mvwc)"><path d="M48.5 108C48 80 49 50 49 22L51 22C51 50 52 80 51.5 108Z" fill="#b5ab97"/><path d="M50.3 108C50.6 80 51 50 51 22L51 22C51 50 52 80 51.5 108Z" fill="#8a7f6a"/>${rings}<path d="M49 22L51 22L51.5 30L48.5 30Z" fill="#7a9a4a"/>${fr}${blobs(R,47,34,5,4,22,['#3b1236','#5a1f4f','#24081f'],.9,1.6,1)}<path d="M50 28Q44 30 43 38" stroke="#7a5a2a" stroke-width=".7" fill="none"/></g><g filter="url(#mvwc)">${grass(R,4,96,106,70,['#6f8a3c','#8fa64e','#56702c'],2,6)}${fern(36,106,14,-40,'#4f7a32',.9)}${fern(64,106,13,38,'#5a8a38',.9)}</g>`}}
};

// ---------------- espécies (viewBox 0 0 100 100) ----------------
const SP={
 tucano:{nome:'Toco toucan',lat:'Ramphastos toco',tipo:'Bird',c:'#d9661b',regra:'+2 if the tree bears fruit',pts:'2',custo:2,bg:['#f6ead0','#f1d9b0'],
  svg(){const R=rnd(321),bk=uid('bk'),bd=uid('bd'),th=uid('th'),gl=uid('gl'),tl=uid('tl');
  let tex='';for(let i=0;i<16;i++){const x=10+R()*34,y=31+R()*8;tex+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(-3-R()*4).toFixed(1)} ${(R()*1-.3).toFixed(1)}" stroke="#b5521a" stroke-width=".35" opacity="${(.25+R()*.3).toFixed(2)}"/>`}
  let sc='';for(let r=0;r<6;r++)for(let c=0;c<4;c++){const x=52+c*3.4+(r%2)*1.7-r*.5,y=50+r*4.2;sc+=`<path d="M${(x-1.8).toFixed(1)} ${y.toFixed(1)}q1.8 2.2 3.6 0" stroke="#4a4a4a" stroke-width=".45" fill="none" opacity=".55"/>`}
  let wf='';for(let i=0;i<6;i++)wf+=`<path d="M${58+i*1.2} ${50+i*1.5}Q${66+i*.6} ${66+i} ${62+i*.8} ${84+i*.6}" stroke="${i%2?'#2c2c2c':'#3e3e3e'}" stroke-width=".7" fill="none" opacity=".8"/>`;
  return `<defs>
   <linearGradient id="${bk}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#d8401a"/><stop offset=".12" stop-color="#ef6a1c"/><stop offset=".45" stop-color="#f6951f"/><stop offset=".8" stop-color="#f8ae2c"/><stop offset="1" stop-color="#f2a42a"/></linearGradient>
   <radialGradient id="${bd}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#4a4a4e"/><stop offset=".45" stop-color="#1e1e22"/><stop offset="1" stop-color="#08080a"/></radialGradient>
   <radialGradient id="${th}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#fbf3dc"/><stop offset="1" stop-color="#f2d88a"/></radialGradient>
   <linearGradient id="${gl}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
   <linearGradient id="${tl}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1a1c"/><stop offset="1" stop-color="#050506"/></linearGradient></defs>
  <g filter="url(#mvwash)" opacity=".5"><circle cx="55" cy="45" r="34" fill="#f2c98a"/><circle cx="76" cy="26" r="14" fill="#f7deae"/></g>
  <ellipse cx="60" cy="86" rx="30" ry="3" fill="#3a2a14" opacity=".25" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)">
   <path d="M8 83Q50 71 97 78L97 82Q50 76 9 87Z" fill="#6b4a2e"/><path d="M10 84Q50 73 96 79" stroke="#9a7650" stroke-width=".7" fill="none"/><path d="M82 78l7-9M86 71q4-2 6 0M28 80l-5-8" stroke="#6b4a2e" stroke-width="1.4" fill="none" stroke-linecap="round"/>
   <ellipse cx="88" cy="68" rx="4" ry="2" fill="#5f9a3a" transform="rotate(-30 88 68)"/><ellipse cx="22" cy="72" rx="3.5" ry="1.8" fill="#4c8230" transform="rotate(40 22 72)"/>${blobs(R,40,79,16,1.2,18,['#5f9a3a','#79b24a','#4c8230'],.5,1.1,.9)}
   <path d="M58 66Q66 78 64 96L58 96Q57 80 52 70Z" fill="url(#${tl})"/><path d="M60 72Q63 82 62 94" stroke="#333" stroke-width=".5" fill="none"/>
   <ellipse cx="56" cy="56" rx="13.5" ry="21" fill="url(#${bd})" transform="rotate(-12 56 56)"/>${sc}${wf}
   <path d="M55 73Q61 76 65 71Q60 70 55 73Z" fill="#d1302a"/><path d="M57 73.5Q60 74 63 72" stroke="#f06048" stroke-width=".5" fill="none"/>
   <path d="M40 43Q42 33 50 33Q58 36 57 46Q54 56 46 55Q40 51 40 43Z" fill="url(#${th})"/><path d="M41 51Q46 57 54 54" stroke="#e7b62e" stroke-width="1.6" fill="none"/><path d="M42 53Q47 58 53 56" stroke="#d1302a" stroke-width=".9" fill="none" opacity=".8"/>
   <circle cx="54" cy="35" r="10.5" fill="url(#${bd})"/>
   <path d="M47 30.5Q26 20 9 34Q5 38.5 7.5 40.5Q26 42 47 41Z" fill="url(#${bk})"/>${tex}
   <path d="M46.5 30.2Q30 23 12 33.5" stroke="#d1302a" stroke-width="1.1" fill="none" opacity=".75"/>
   <path d="M44 32Q28 25 14 34Q28 28 44 34Z" fill="url(#${gl})" opacity=".8"/><path d="M40 39.5Q26 39.8 10 39" stroke="#9a3410" stroke-width=".6" fill="none" opacity=".7"/>
   <path d="M7.5 40.5Q4 38 9 33Q11 35 12.5 40.6Z" fill="#141414"/><path d="M8.6 34.6q1.4 1 1.6 3" stroke="#555" stroke-width=".5" fill="none"/>
   <path d="M47.2 30.3L48 41.2" stroke="#161616" stroke-width="1.6"/>
   <ellipse cx="51.5" cy="33.5" rx="4.6" ry="4" fill="#f28a26"/><circle cx="51.6" cy="33.4" r="2.7" fill="#3c8fd0"/><circle cx="51.6" cy="33.4" r="1.7" fill="#0b0b0b"/><circle cx="52.3" cy="32.6" r=".7" fill="#fff"/><circle cx="51" cy="34.1" r=".3" fill="#fff" opacity=".8"/>
   <path d="M51 29Q55 27.5 59 29.5" stroke="#5a5a5e" stroke-width=".6" fill="none" opacity=".6"/>
   <path d="M59 79l-2.5 5M62 79l1 5M59 79l2 4.6" stroke="#6d7d92" stroke-width="1.3" stroke-linecap="round"/></g>`}},
 cogumelo:{nome:'Bracket fungus',lat:'Pycnoporus sanguineus',tipo:'Fungus',c:'#b4471c',regra:'When you plant a tree here: draw 1 card',pts:'·',custo:1,bg:['#efe6cf','#e2d4b0'],
  svg(){const R=rnd(77),g=uid('lg');const bracket=(x,y,w,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0Q${w*.2} ${-w*.62} ${w} ${-w*.18}Q${w*.82} ${w*.12} 0 ${w*.1}Z" fill="#e06a2a" stroke="#9c3412" stroke-width=".6"/>${[.35,.6,.82].map(t=>`<path d="M${w*.06} ${w*.02}Q${w*.2*t} ${-w*.6*t} ${w*t} ${-w*.18*t}" stroke="${t>.7?'#f6b070':'#b8481a'}" stroke-width=".7" fill="none" opacity=".8"/>`).join('')}<path d="M0 ${w*.1}Q${w*.82} ${w*.12} ${w} ${-w*.18}" stroke="#f9d2a0" stroke-width="1.1" fill="none"/></g>`;
  return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6644"/><stop offset=".55" stop-color="#6a4a30"/><stop offset="1" stop-color="#3e2a1a"/></linearGradient></defs>
  <g filter="url(#mvwash)" opacity=".5"><ellipse cx="50" cy="78" rx="48" ry="18" fill="#a3b27a"/><circle cx="34" cy="30" r="28" fill="#f3e2b4"/></g>
  <ellipse cx="54" cy="88" rx="46" ry="5" fill="#2f2a14" opacity=".35" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)"><path d="M14 58Q50 52 98 60L98 86Q52 84 16 84Z" fill="url(#${g})"/>${[...Array(9)].map((_,i)=>`<path d="M${22+i*8.5} ${56.5+i*.2}q${(R()*4-2).toFixed(1)} 13 ${(R()*3-1.5).toFixed(1)} 27" stroke="#3e2a1a" stroke-width=".7" fill="none" opacity=".7"/>`).join('')}
  <ellipse cx="15" cy="71" rx="7.5" ry="13" fill="#c9a274"/><ellipse cx="15" cy="71" rx="5.5" ry="10" fill="none" stroke="#9a6e44" stroke-width=".7"/><ellipse cx="15" cy="71" rx="3.2" ry="6" fill="none" stroke="#9a6e44" stroke-width=".7"/><circle cx="15" cy="71" r="1" fill="#7a5030"/>
  ${crown(R,56,56,38,2.6,80,{d:'#2f5a1f',m:['#5f9a3a','#79b24a','#4c8230'],l:'#b6dc7a'},.8,1.8)}
  ${bracket(30,66,14,-6)}${bracket(42,72,11,-2)}${bracket(56,64,16,-8)}${bracket(70,74,10,0)}${bracket(80,63,13,-5)}${bracket(62,80,9,2)}</g>
  <g filter="url(#mvwc)">${fern(8,94,22,28,'#4f7a32')}${fern(92,94,20,-30,'#5a8a38')}${grass(R,0,100,94,90,['#6f8a3c','#8fa64e','#56702c','#a7b85a'],3,9)}<path d="M82 92q2-8 0-12q3 5 4 12z" fill="#efe2c2"/><ellipse cx="83.5" cy="80" rx="5" ry="2.4" fill="#c9a274"/></g>`}},
 morpho:{nome:'Blue morpho',lat:'Morpho helenor',tipo:'Insect',c:'#1f5fc4',regra:'End of game: 1 point per blue morpho',pts:'1',custo:1,bg:['#eef0ea','#dfe6e4'],
  svg(){const g=uid('m'),ir=uid('ir'),cu=uid('cu'),cl=uid('cl');
  const UP='M51 46C60 24 76 10 93 14C99 28 94 43 81 51C71 56 60 54 51 50Z',LO='M51 52C62 55 76 60 82 72C82 85 70 91 60 86C55 77 53 64 51 54Z';
  const ins=(d,k,cx,cy)=>`<path d="${d}" transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})"/>`;
  const veins=[[93,18],[90,30],[86,42],[78,50],[80,14],[68,16]].map(([x,y])=>`<path d="M52 48Q${(52+x)/2} ${(48+y)/2+3} ${x} ${y}" stroke="#0b2a6e" stroke-width=".6" fill="none" opacity=".55"/>`).join('')+[[80,76],[74,84],[64,86],[82,68]].map(([x,y])=>`<path d="M52 53Q${(52+x)/2} ${(53+y)/2-2} ${x} ${y}" stroke="#0b2a6e" stroke-width=".55" fill="none" opacity=".55"/>`).join('');
  const dots=[[92,22],[94,30],[91,38],[86,45],[83,13],[76,12],[71,15],[80,82],[73,87],[66,87],[82,75]].map(([x,y],i)=>[52+(x-52)*.93,48+(y-48)*.93]).map(([x,y],i)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i%3?0.75:1}" fill="#fbf6e6"/>`).join('');
  const half=`<path d="${UP}" fill="#121216"/><path d="${LO}" fill="#121216"/>
    <g clip-path="url(#${cl})"><path d="M40 0h60v100h-60z" fill="url(#${g})"/><path d="M40 0h60v100h-60z" fill="url(#${ir})" style="mix-blend-mode:screen"/>${veins}</g>${dots}
    <path d="M58 30Q70 18 84 17" stroke="#d8f6ff" stroke-width="1.2" fill="none" opacity=".55" stroke-linecap="round"/>`;
  return `<defs><radialGradient id="${g}" cx="52" cy="50" r="42" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0d2a78"/><stop offset=".12" stop-color="#1846b8"/><stop offset=".38" stop-color="#2a8af0"/><stop offset=".62" stop-color="#6fd4ff"/><stop offset=".8" stop-color="#2a7fe6"/><stop offset="1" stop-color="#123a9c"/></radialGradient>
   <linearGradient id="${ir}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9b6cff" stop-opacity=".0"/><stop offset=".45" stop-color="#b7f4ff" stop-opacity=".55"/><stop offset=".6" stop-color="#7a5cff" stop-opacity=".25"/><stop offset="1" stop-color="#2040c0" stop-opacity="0"/></linearGradient>
   <clipPath id="${cl}">${ins(UP,.84,52,48)}${ins(LO,.8,52,53)}</clipPath>
   <linearGradient id="${cu}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2e20"/><stop offset="1" stop-color="#14100a"/></linearGradient></defs>
  <g filter="url(#mvwash)" opacity=".45"><circle cx="50" cy="52" r="38" fill="#b9d7ee"/></g>
  <ellipse cx="50" cy="94" rx="26" ry="2.4" fill="#2a3a4a" opacity=".18" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)"><g>${half}</g><g transform="translate(101 0) scale(-1 1)">${half}</g>
   <ellipse cx="50.5" cy="44" rx="2.4" ry="5" fill="url(#${cu})"/><path d="M50.5 48C48.6 56 48.8 66 50.5 72C52.2 66 52.4 56 50.5 48Z" fill="url(#${cu})"/>${[52,56,60,64,68].map(y=>`<path d="M49.4 ${y}h2.2" stroke="#6a5a40" stroke-width=".35"/>`).join('')}
   <circle cx="50.5" cy="38.5" r="2.5" fill="#1e1810"/><circle cx="49.3" cy="38" r=".8" fill="#5a4a30"/><circle cx="51.7" cy="38" r=".8" fill="#5a4a30"/>
   <path d="M49.6 36.5Q45 25 39 19M51.4 36.5Q56 25 62 19" stroke="#1e1810" stroke-width=".7" fill="none"/><ellipse cx="38.8" cy="18.6" rx="1.1" ry="1.6" fill="#1e1810" transform="rotate(-35 38.8 18.6)"/><ellipse cx="62.2" cy="18.6" rx="1.1" ry="1.6" fill="#1e1810" transform="rotate(35 62.2 18.6)"/></g>`}},
 bromelia:{nome:'Bromeliad',lat:'Vriesea incurvata',tipo:'Plant',c:'#b02a3a',regra:'End of game: +1 per tree frog in the forest',pts:'1',custo:1,bg:['#eef0dd','#e2e3c3'],
  svg(){let lv='';const a=[-80,-62,-44,-28,-12,4,22,40,58,76,90,-96];a.forEach((d,i)=>{const r=d*Math.PI/180,L=34+(i%3)*5,x=50+Math.sin(r)*L,y=86-Math.cos(r)*L*.9;const lx=50+Math.sin(r-0.2)*L*.5,ly=86-Math.cos(r-0.2)*L*.5,rx=50+Math.sin(r+0.2)*L*.5,ry=86-Math.cos(r+0.2)*L*.5;lv+=`<path d="M48 86Q${lx.toFixed(1)} ${ly.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Q${rx.toFixed(1)} ${ry.toFixed(1)} 52 86Z" fill="${['#4f8a3c','#3e7432','#6d9a46','#7a2f3a'][i%4]}" stroke="#2b4a22" stroke-width=".5"/>`});return `<g filter="url(#mvwash)" opacity=".5"><ellipse cx="50" cy="60" rx="40" ry="34" fill="#cfd9a6"/></g>
  <g filter="url(#mvwc)">${lv}${[0,1,2,3,4,5].map(i=>`<path d="M${46+i%2*8} ${70-i*7}l${i%2?6:-6} -4l${i%2?-5:5} 7z" fill="#d7343c" stroke="#8a1a24" stroke-width=".5"/><circle cx="${i%2?58:42}" cy="${66-i*7}" r="1.4" fill="#f3d24a"/>`).join('')}<path d="M50 84L50 32" stroke="#c32a34" stroke-width="2.4"/><ellipse cx="50" cy="86" rx="10" ry="3" fill="#7fb6c9" opacity=".7"/></g>`}},
 mico:{nome:'Golden lion tamarin',lat:'Leontopithecus rosalia',tipo:'Mammal',c:'#d4801a',regra:'5 points with 3 tamarins in the forest',pts:'5',custo:2,bg:['#f6ead0','#f0d9ad'],
  svg(){const R=rnd(913),fu=uid('fu'),fc=uid('fc'),ey=uid('ey');
  const lock=(cx,cy,a,r0,len,w,col,curl)=>{const ca=Math.cos(a),sa=Math.sin(a),px=-sa,py=ca;const bx=cx+ca*r0,by=cy+sa*r0,dx0=Math.cos(a+curl)+.12,dy0=Math.sin(a+curl)+.6,dl=Math.hypot(dx0,dy0),tx=bx+dx0/dl*len,ty=by+dy0/dl*len,mx=(bx+tx)/2,my=(by+ty)/2;return `<path d="M${(bx+px*w/2).toFixed(1)} ${(by+py*w/2).toFixed(1)}Q${(mx+px*w*.7).toFixed(1)} ${(my+py*w*.7).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}Q${(mx-px*w*.3).toFixed(1)} ${(my-py*w*.3).toFixed(1)} ${(bx-px*w/2).toFixed(1)} ${(by-py*w/2).toFixed(1)}Z" fill="${col}"/>`};
  let back='',mid='',front='',hl='';
  for(let i=0;i<26;i++){const a=i/26*Math.PI*2;back+=lock(50,36,a,6,13+R()*5,8.5,['#c86a10','#b85e0c'][i%2],(R()-.5)*.5+.25)}
  for(let i=0;i<30;i++){const a=i/30*Math.PI*2+.1;mid+=lock(50,36,a,6,10+R()*4,7,['#e8921f','#f0a22c','#de8418'][i%3],(R()-.5)*.4+.2)}
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2+.2;front+=lock(50,36,a,6.5,5+R()*3,5.5,['#f7bd45','#fbcd5a'][i%2],(R()-.5)*.3+.15)}
  for(let i=0;i<40;i++){const a=R()*Math.PI*2,r=8+R()*8,x=50+Math.cos(a)*r,y=36+Math.sin(a)*r;hl+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a)*3).toFixed(1)} ${(Math.sin(a)*3).toFixed(1)}" stroke="#ffe08a" stroke-width=".4" opacity=".7"/>`}
  let fur='';for(let i=0;i<40;i++){const x=42+R()*24,y=48+R()*18;fur+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q1 2 ${(R()*2-1).toFixed(1)} ${(3+R()*2).toFixed(1)}" stroke="${R()<.5?'#c86a10':'#fbc85a'}" stroke-width=".45" fill="none" opacity=".75"/>`}
  let tail='';for(let t=0;t<1;t+=.04){const x=62+t*14+Math.sin(t*5)*3,y=64+t*30;tail+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(R()*3-1.5).toFixed(1)} 2.4" stroke="${R()<.5?'#c86a10':'#f7bd45'}" stroke-width=".5"/>`}
  return `<defs><radialGradient id="${fu}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fbc24a"/><stop offset=".6" stop-color="#e8921f"/><stop offset="1" stop-color="#b85e0c"/></radialGradient>
   <radialGradient id="${fc}" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#7a4a3a"/><stop offset=".7" stop-color="#4a2a22"/><stop offset="1" stop-color="#2e1a14"/></radialGradient>
   <radialGradient id="${ey}" cx=".4" cy=".35" r=".6"><stop offset="0" stop-color="#8a4a1a"/><stop offset=".7" stop-color="#3a1a08"/><stop offset="1" stop-color="#140804"/></radialGradient></defs>
  <g filter="url(#mvwash)" opacity=".5"><circle cx="50" cy="42" r="36" fill="#f6c77a"/></g>
  <ellipse cx="54" cy="70" rx="28" ry="3" fill="#3a2a14" opacity=".25" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)"><path d="M3 67Q50 58 98 64L98 68Q50 63 4 71Z" fill="#6b4a2e"/><path d="M4 68Q50 60 97 65" stroke="#9a7650" stroke-width=".6" fill="none"/>${blobs(R,30,64,14,1,14,['#5f9a3a','#79b24a'],.5,1.1,.9)}
   <path d="M62 64Q72 74 74 86Q76 96 84 97" stroke="url(#${fu})" stroke-width="4.6" fill="none" stroke-linecap="round"/>${tail}
   <ellipse cx="55" cy="56" rx="14" ry="11" fill="url(#${fu})"/>${fur}
   <path d="M43 56Q37 61 39 66" stroke="#e8921f" stroke-width="4.2" stroke-linecap="round" fill="none"/><path d="M66 56Q71 60 69 66" stroke="#de8418" stroke-width="4.2" stroke-linecap="round" fill="none"/>
   <path d="M36.6 65.5q1.5 2.6 4.4 1.2M67 65.5q1.6 2.4 4 .8" stroke="#3a2016" stroke-width="2" stroke-linecap="round" fill="none"/>
   ${back}${mid}${front}${hl}
   <path d="M43 34Q43 24 50 24Q57 24 57 34Q57 44 50 46Q43 44 43 34Z" fill="url(#${fc})"/>
   <path d="M44.6 31.6Q47 29.6 49.2 31.4M50.8 31.4Q53 29.6 55.4 31.6" stroke="#22120c" stroke-width=".9" fill="none" stroke-linecap="round"/>
   <ellipse cx="47.2" cy="33.6" rx="2.1" ry="2.3" fill="url(#${ey})"/><ellipse cx="52.8" cy="33.6" rx="2.1" ry="2.3" fill="url(#${ey})"/><circle cx="47.2" cy="33.8" r="1.1" fill="#0a0402"/><circle cx="52.8" cy="33.8" r="1.1" fill="#0a0402"/><circle cx="47.9" cy="32.8" r=".65" fill="#fff"/><circle cx="53.5" cy="32.8" r=".65" fill="#fff"/><circle cx="46.7" cy="34.5" r=".25" fill="#fff" opacity=".8"/><circle cx="52.3" cy="34.5" r=".25" fill="#fff" opacity=".8"/>
   <path d="M47 36.2Q50 35.6 53 36.2" stroke="#6a3e30" stroke-width=".5" fill="none" opacity=".7"/>
   <ellipse cx="50" cy="40.5" rx="4.6" ry="3.6" fill="#8a5a48"/><ellipse cx="48.9" cy="39.4" rx=".7" ry=".5" fill="#22120c"/><ellipse cx="51.1" cy="39.4" rx=".7" ry=".5" fill="#22120c"/><path d="M47.6 42.2Q50 43.8 52.4 42.2" stroke="#22120c" stroke-width=".6" fill="none" stroke-linecap="round"/><ellipse cx="49" cy="38.6" rx="1.6" ry=".6" fill="#b08070" opacity=".6"/></g>`}},
 onca:{nome:'Jaguar',lat:'Panthera onca',tipo:'Mammal',c:'#8a5a1c',regra:'End of game: +1 per mammal in the forest',pts:'+',custo:3,bg:['#f1e6cc','#e6d3a8'],
  svg(){const R=rnd(1717),bg=uid('ob'),hd=uid('oh'),cl=uid('oc'),sh=uid('os');
  const BODY='M30 58C36 49 54 47 70 49C84 50 92 57 91 68C90 77 80 80 66 80L40 80C31 79 27 69 30 58Z';
  const ros=(x,y,r)=>{let s=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r*.85).toFixed(2)}" ry="${(r*.7).toFixed(2)}" fill="#a8641c" opacity=".55"/>`;const n=4+Math.floor(R()*2),off=R()*6;for(let k=0;k<n;k++){const a=off+k/n*Math.PI*2,bx=x+Math.cos(a)*r,by=y+Math.sin(a)*r*.82;s+=`<ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="${(r*.42).toFixed(2)}" ry="${(r*.2).toFixed(2)}" transform="rotate(${(a*180/Math.PI+90).toFixed(0)} ${bx.toFixed(1)} ${by.toFixed(1)})" fill="#24150a"/>`}if(R()<.6)s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*.18).toFixed(2)}" fill="#24150a"/>`;return s};
  let rs='';for(let i=0;i<70;i++){const x=30+R()*62,y=47+R()*30;const r=y>72?1.2+R()*.6:1.9+R()*1.1;rs+=y>74?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*.5).toFixed(2)}" fill="#24150a"/>`:ros(x,y,r)}
  let hs='';[[16,52,.7],[19,49,.6],[22,47,.7],[29,48,.6],[32,51,.7],[27,45,.5],[33,58,.8],[31,62,.7],[14,56,.5]].forEach(([x,y,r])=>hs+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#24150a"/>`);
  let fur='';for(let i=0;i<50;i++){const x=32+R()*58,y=50+R()*26;fur+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(R()*1.6-.8).toFixed(1)} 1.6" stroke="#fff3d0" stroke-width=".3" opacity=".35"/>`}
  return `<defs><linearGradient id="${bg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98228"/><stop offset=".45" stop-color="#e0a548"/><stop offset=".8" stop-color="#ecc888"/><stop offset="1" stop-color="#f6e6c4"/></linearGradient>
   <radialGradient id="${hd}" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#eab35a"/><stop offset=".7" stop-color="#d0923a"/><stop offset="1" stop-color="#a8681e"/></radialGradient>
   <radialGradient id="${sh}" cx=".85" cy=".6" r=".5"><stop offset="0" stop-color="#5a3412" stop-opacity=".45"/><stop offset="1" stop-color="#5a3412" stop-opacity="0"/></radialGradient>
   <clipPath id="${cl}"><path d="${BODY}"/></clipPath></defs>
  <g filter="url(#mvwash)" opacity=".5"><ellipse cx="50" cy="70" rx="48" ry="24" fill="#d8c48e"/></g>
  <ellipse cx="54" cy="86" rx="42" ry="3.4" fill="#3a2a14" opacity=".3" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)"><path d="M2 85Q50 77 99 83L99 89Q50 83 2 91Z" fill="#6b4a2e"/><path d="M3 86Q50 79 98 84" stroke="#9a7650" stroke-width=".6" fill="none"/>${blobs(R,70,82,20,1.2,20,['#5f9a3a','#79b24a','#4c8230'],.5,1.2,.9)}
   <path d="M88 62Q99 66 97 80Q96 88 90 90" stroke="#d99a3c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M94.5 82Q94 87 90 90" stroke="#24150a" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M96.6 72.5l-3.5.6M97 77l-3.6.2" stroke="#24150a" stroke-width="1.6" stroke-linecap="round"/>
   <path d="${BODY}" fill="url(#${bg})"/><g clip-path="url(#${cl})">${rs}${fur}<ellipse cx="80" cy="66" rx="13" ry="12" fill="url(#${sh})"/><path d="M34 52Q60 44 88 54" stroke="#fff1c8" stroke-width="2" fill="none" opacity=".25"/></g>
   <path d="M78 58Q88 62 86 74" stroke="#a8681e" stroke-width=".8" fill="none" opacity=".6"/>
   <path d="M33 70Q25 78 10 80Q8 83 12 84L30 83Q37 80 39 73Z" fill="url(#${bg})"/><path d="M48 76Q46 81 36 84L50 85Q54 81 54 76Z" fill="url(#${bg})"/>
   ${[[12,82],[16,83]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".5" fill="#24150a"/>`).join('')}<path d="M9.5 83.6l1.2-1.2M12.5 84l.8-1.3M15.5 84l.5-1.3" stroke="#6a4a2a" stroke-width=".5"/>${[[22,79],[27,78],[31,76],[42,80],[46,79]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".8" fill="#24150a"/>`).join('')}
   <path d="M12 56C12 46 18 41 25 41C33 41 37 47 36 55C35 63 29 68 22 68C16 68 12 63 12 56Z" fill="url(#${hd})"/>
   <path d="M15 46Q13 39 18 39Q21 40 21 44Z" fill="#c98a34" stroke="#24150a" stroke-width="1"/><path d="M16.2 44.5Q15.6 41 18 41" stroke="#f6e6c4" stroke-width="1" fill="none"/>
   <path d="M29 42Q31 36 35 39Q36 43 33 46Z" fill="#c98a34" stroke="#24150a" stroke-width="1"/><path d="M31 43Q32 39.6 34 40.6" stroke="#f6e6c4" stroke-width="1" fill="none"/>
   ${hs}
   <path d="M13 60C13 56 17 55 21 57C25 59 26 63 23 66C19 68 14 66 13 60Z" fill="#f8ecd0"/>
   <path d="M16.5 58.2Q18.6 57 20.8 58.4L19.4 60.4Q18.4 60.8 17.6 60.4Z" fill="#b5605a"/><path d="M18.8 60.6L18.8 62.2M16 63.4Q18.8 62 21.6 63.6" stroke="#24150a" stroke-width=".7" fill="none" stroke-linecap="round"/>
   ${[[15.5,61.5],[15,63],[21.8,61.8],[22.6,63.2],[16.4,62.4],[21,62.6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".3" fill="#24150a"/>`).join('')}<path d="M14 62L6 61M14 63L6.5 64.5M23 62L30 60M23.4 63.4L30.4 64" stroke="#fff" stroke-width=".25" opacity=".8"/>
   <path d="M16 51.6Q18 50.4 20 51.8L19 53.6Q17.4 53.6 16 51.6Z" fill="#e8c23a"/><path d="M25.4 51.4Q27.6 50.2 29.4 51.6Q28.2 53.4 26.4 53.4Z" fill="#e8c23a"/>
   <ellipse cx="18.1" cy="52.2" rx=".55" ry="1" fill="#120a04"/><ellipse cx="27.4" cy="52" rx=".55" ry="1" fill="#120a04"/><circle cx="18.5" cy="51.6" r=".3" fill="#fff"/><circle cx="27.8" cy="51.4" r=".3" fill="#fff"/>
   <path d="M15.6 51.4Q18 49.6 20.6 51.4M25 51.2Q27.6 49.4 30 51.2" stroke="#24150a" stroke-width=".6" fill="none"/><path d="M20 53.6Q19.5 55.6 18.6 57M25.4 53.4Q24 55.6 21 57" stroke="#9a5c1c" stroke-width=".5" fill="none" opacity=".7"/></g>`}},
 beija:{nome:'Violet-capped woodnymph',nm2:'Hummingbird',lat:'Thalurania glaucopis',tipo:'Bird',c:'#2c8a6a',regra:'+1 per flowering plant in the forest',pts:'+',custo:1,bg:['#eaf1e6','#dce8d6'],
  svg(){return `<g filter="url(#mvwash)" opacity=".45"><circle cx="46" cy="50" r="34" fill="#bfe0c8"/></g>
  <g filter="url(#mvwc)"><path d="M90 98Q80 70 84 50" stroke="#3e7432" stroke-width="2" fill="none"/><path d="M84 52Q74 40 78 30Q90 36 84 52Z" fill="#d7343c"/><path d="M84 52Q90 40 96 40Q94 52 84 52Z" fill="#e8504a"/><path d="M80 64Q70 60 68 68Q76 72 80 64Z" fill="#4f8a3c"/>
  <path d="M30 40Q20 14 34 6Q38 22 40 40Z" fill="#9fc7d6" opacity=".55"/><path d="M36 40Q44 14 58 12Q52 30 42 42Z" fill="#9fc7d6" opacity=".6"/>
  <path d="M28 46Q40 36 52 44Q58 50 52 56Q42 62 30 58Q18 62 14 70Q18 58 28 46Z" fill="#2c8a6a"/><path d="M14 70Q8 78 16 78Q20 72 22 64Z" fill="#1d5a48"/><path d="M42 44Q52 40 56 46Q52 52 44 50Z" fill="#6b3a9a"/>
  <circle cx="54" cy="46" r="5.5" fill="#26745a"/><circle cx="56" cy="45" r="1.3" fill="#111"/><path d="M59 46L80 44.5" stroke="#1a1a1a" stroke-width="1.3" stroke-linecap="round"/><path d="M40 54Q48 56 52 52" stroke="#3fb08a" stroke-width="1.4" fill="none"/></g>`}},
 perereca:{nome:'Green tree frog',lat:'Boana albomarginata',tipo:'Amphibian',c:'#3d8a2a',regra:'End of game: 1 point per bromeliad',pts:'1',custo:1,bg:['#ecf0dc','#dbe4bf'],
  svg(){return `<g filter="url(#mvwash)" opacity=".45"><circle cx="50" cy="56" r="36" fill="#c6dc9a"/></g>
  <g filter="url(#mvwc)"><path d="M6 86Q40 56 94 72Q60 96 6 86Z" fill="#4f8a3c" stroke="#2b4a22" stroke-width=".8"/><path d="M8 85Q50 72 92 72" stroke="#7bb35a" stroke-width="1" fill="none"/>
  <path d="M36 70Q24 74 22 82L30 80Q34 76 40 74Z" fill="#5fb03c"/><path d="M66 70Q78 74 80 82L72 80Q68 76 62 74Z" fill="#5fb03c"/>
  <ellipse cx="50" cy="62" rx="18" ry="12" fill="#6cc04a"/><ellipse cx="50" cy="66" rx="12" ry="5" fill="#e6efb8"/>
  <path d="M38 64Q30 66 30 72M62 64Q70 66 70 72" stroke="#6cc04a" stroke-width="3.5" fill="none" stroke-linecap="round"/>${[[22,82],[30,80],[80,82],[72,80],[30,73],[70,73]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6" fill="#f08a2a"/>`).join('')}
  <circle cx="41" cy="52" r="6" fill="#6cc04a"/><circle cx="59" cy="52" r="6" fill="#6cc04a"/><circle cx="41" cy="51.5" r="4.2" fill="#c9a524"/><circle cx="59" cy="51.5" r="4.2" fill="#c9a524"/><ellipse cx="41" cy="51.5" rx="3.2" ry="1.4" fill="#111"/><ellipse cx="59" cy="51.5" rx="3.2" ry="1.4" fill="#111"/><circle cx="42.4" cy="50.3" r=".8" fill="#fff"/><circle cx="60.4" cy="50.3" r=".8" fill="#fff"/>
  <path d="M42 64Q50 67 58 64" stroke="#2f6a20" stroke-width=".8" fill="none"/><path d="M34 60Q50 50 66 60" stroke="#f3f0d0" stroke-width=".8" fill="none" opacity=".7"/></g>`}}
};
const TIPOSVG={Bird:'M2 8Q6 2 10 6Q12 3 14 4Q12 8 8 10Z',Fungus:'M2 8Q8 0 14 8Z M7 8h2v5h-2z',Insect:'M8 8L2 3Q1 9 8 9Q15 9 14 3Z',Plant:'M8 14Q8 6 3 3Q9 3 8 10Q7 3 13 3Q8 6 8 14Z',Mammal:'M3 13Q2 6 8 6Q14 6 13 13Z M4 6l1-3 2 3M9 6l2-3 1 3',Amphibian:'M3 10Q8 3 13 10Q8 14 3 10Z'};

// ---------------- construtores ----------------
function treeCard(k){const t=TREES[k];return `<div class="card paper tree" style="--c:${t.c}"><div class="frame"></div>
 <div class="ill"><svg viewBox="0 6 100 104" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">${t.svg()}</svg></div>
 <div class="custo">${leafIcon(t.c,t.custo)}</div><div class="selo"><svg width="9" height="11" viewBox="0 0 10 12"><path d="M5 0L10 8H6V12H4V8H0Z" fill="#fff"/></svg>Tree</div>
 <div class="nome"><div class="nm">${t.nome}</div><div class="lat">${t.lat}</div></div>
 <div class="regra"><span class="pts">${t.pts}</span><span>${t.regra}</span></div></div>`}
function tipoChip(s){return `<svg width="10" height="10" viewBox="0 0 16 16" style="vertical-align:-1px"><path d="${TIPOSVG[s.tipo]}" fill="${s.c}"/></svg>`}
// metade vertical (200 x 150) – espécie em pé
function halfVInner(k,flip){const s=SP[k];return `<div class="half paper" style="--c:${s.c};left:0;top:0;width:200px;height:150px;${flip?'transform:rotate(180deg)':''}">
 <div class="ill" style="left:12px;right:12px;top:${flip?12:12}px;height:92px;background:linear-gradient(${s.bg[0]},${s.bg[1]})"><svg viewBox="0 8 100 86" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">${s.svg()}</svg></div>
 <div class="cs" style="left:14px;top:14px">${leafIcon(s.c,s.custo,22)}</div>
 <div class="hd" style="left:12px;right:12px;top:106px"><div class="nm">${s.nm2||s.nome}</div><div style="display:flex;align-items:center;gap:6px;margin-top:2px"><span class="p">${s.pts}</span><span class="rg"><span class="tag">${tipoChip(s)} ${s.tipo}</span><br>${s.regra}</span></div></div></div>`}
function splitV(a,b){return `<div class="card" style="--c:${SP[a].c}"><div style="position:absolute;left:0;top:0;width:200px;height:150px">${halfVInner(a)}</div><div style="position:absolute;left:0;top:150px;width:200px;height:150px">${halfVInner(b,true)}</div><div class="corte" style="left:10px;right:10px;top:149.5px;height:1px"></div>
 <div style="position:absolute;inset:6px;border:1px solid rgba(90,70,40,.35);border-radius:7px"></div></div>`}
// metade horizontal (100 x 300)
function halfHInner(k){const s=SP[k];return `<div class="half paper" style="--c:${s.c};left:0;top:0;width:100px;height:300px">
 <div class="ill" style="left:9px;right:9px;top:30px;height:140px;background:linear-gradient(${s.bg[0]},${s.bg[1]})"><svg viewBox="18 0 64 100" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">${s.svg()}</svg></div>
 <div class="cs" style="left:9px;top:5px">${leafIcon(s.c,s.custo,22)}</div><div style="position:absolute;right:10px;top:9px" class="tag">${tipoChip(s)}</div>
 <div class="hd" style="left:6px;right:6px;top:176px"><div class="nm" style="font-size:12px;text-align:center;line-height:1.05">${(s.nm2||s.nome).replace(/-/g,'‑').replace('‑dourado','‑<br>dourado')}</div><div class="tag" style="margin:4px 0 5px">${s.tipo}</div><span class="p">${s.pts}</span><span class="rg" style="margin-top:5px">${s.regra}</span></div></div>`}
function splitH(a,b){return `<div class="card"><div style="position:absolute;left:0;top:0;width:100px;height:300px">${halfHInner(a)}</div><div style="position:absolute;left:100px;top:0;width:100px;height:300px">${halfHInner(b)}</div><div class="corte" style="top:10px;bottom:10px;left:99.5px;width:1px;background:repeating-linear-gradient(180deg,rgba(90,70,40,.45) 0 4px,transparent 4px 7px)"></div>
 <div style="position:absolute;inset:6px;border:1px solid rgba(90,70,40,.35);border-radius:7px"></div></div>`}
function emblem(sz=120){const R=rnd(5);return `<svg viewBox="0 0 120 120" width="${sz}" height="${sz}"><defs><radialGradient id="mvemb${sz}" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#2f6a47"/><stop offset="1" stop-color="#123323"/></radialGradient></defs>
 <circle cx="60" cy="60" r="56" fill="url(#mvemb${sz})" stroke="#d9bf7a" stroke-width="2.2"/><circle cx="60" cy="60" r="50" fill="none" stroke="#d9bf7a" stroke-width=".7" stroke-dasharray="1.5 3"/>
 ${[...Array(10)].map((_,i)=>{const a=-Math.PI/2+(i-4.5)*.28;const x=60+Math.cos(a)*42,y=72+Math.sin(a)*42;return `<path d="M60 90Q${(60+Math.cos(a)*22).toFixed(1)} ${(72+Math.sin(a)*22).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" stroke="#d9bf7a" stroke-width="1" fill="none" opacity=".55"/>`}).join('')}
 <g transform="translate(18 14) scale(.84)">${SP.tucano.svg().replace(/<g filter="url\(#wash\)"[\s\S]*?<\/g>/,'')}</g>
 <path d="M24 98Q60 110 96 98" stroke="#d9bf7a" stroke-width="1.2" fill="none"/></svg>`}
function backCard(){let pat='';for(let r=0;r<7;r++)for(let c=0;c<5;c++){const x=10+c*45+(r%2)*22,y=12+r*46;pat+=`<path transform="translate(${x} ${y}) rotate(${(r*37+c*53)%360})" d="M0 -10C7 -6 8 2 0 10C-8 2 -7 -6 0 -10Z" fill="none" stroke="#d9bf7a" stroke-width=".7" opacity=".28"/>`}
 return `<div class="card back"><svg style="position:absolute;inset:0" width="200" height="300">${pat}</svg><div style="position:absolute;inset:9px;border:1.4px solid #d9bf7a;border-radius:7px;opacity:.8"></div><div style="position:absolute;inset:13px;border:.6px solid #d9bf7a;border-radius:5px;opacity:.5"></div>
 <div style="position:absolute;left:0;right:0;top:66px;display:grid;place-items:center">${emblem(112)}</div>
 <div class="serif" style="position:absolute;left:0;right:0;top:196px;text-align:center;color:#ecd79c;font-size:26px;letter-spacing:.08em;font-variant:small-caps">Mata Viva</div>
 <div style="position:absolute;left:0;right:0;top:232px;text-align:center;color:#cbb77e;font-size:8.5px;letter-spacing:.32em;text-transform:uppercase">Atlantic Forest</div></div>`}
function sc(html,w,h,s,extra=''){return `<div style="position:relative;width:${w*s}px;height:${h*s}px;${extra}"><div style="position:absolute;left:0;top:0;width:${w}px;height:${h}px;transform:scale(${s});transform-origin:0 0">${html}</div></div>`}
// ---------------- Mata Viva: arte nova (embaúba, pau-brasil, sabiá, preguiça, samambaiaçu, tatu) + regras do jogo ----------------
Object.assign(TREES,{
 embauba:{nome:'Embaúba',lat:'Cecropia pachystachya',c:'#7a8c8a',regra:'Bears fruit. A sloth here is worth double.',pts:'2',custo:1,
  svg(){const R=rnd(61),g=uid('g'),h=uid('h'),lf=uid('lf');
  const palm=(x,y,s,rot)=>{let p='';for(let i=0;i<8;i++){const a=(rot+(i-3.5)*24)*Math.PI/180,L=s*(.8+(i%2)*.25),ex=x+Math.sin(a)*L,ey=y-Math.cos(a)*L*.62+L*.18;p+=`<path d="M${x} ${y}Q${(x+Math.sin(a-.35)*L*.55).toFixed(1)} ${(y-Math.cos(a-.35)*L*.4).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${(x+Math.sin(a+.35)*L*.55).toFixed(1)} ${(y-Math.cos(a+.35)*L*.4).toFixed(1)} ${x} ${y}Z" fill="url(#${lf})" stroke="#5d6e66" stroke-width=".35"/><path d="M${x} ${y}L${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#e8efe6" stroke-width=".35" opacity=".8"/>`}return p};
  let rings='';for(let y=40;y<106;y+=5)rings+=`<path d="M47.3 ${y}q2.7 1.4 5.4 0" stroke="#9c9a8c" stroke-width=".55" fill="none"/>`;
  return `<defs>${sky(g,'#eaefe8','#ece3c6')}<radialGradient id="${h}" cx=".3" cy=".15" r=".85"><stop offset="0" stop-color="#fbfaee" stop-opacity=".9"/><stop offset="1" stop-color="#fbfaee" stop-opacity="0"/></radialGradient>
   <linearGradient id="${lf}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3d3c6"/><stop offset=".55" stop-color="#86a08e"/><stop offset="1" stop-color="#58705f"/></linearGradient></defs><rect width="100" height="110" fill="url(#${g})"/><rect width="100" height="110" fill="url(#${h})"/>
  <g filter="url(#mvwash)" opacity=".5"><ellipse cx="50" cy="104" rx="46" ry="7" fill="#a7b384"/><ellipse cx="50" cy="34" rx="44" ry="24" fill="#d3ddd2"/></g>
  <g opacity=".3" filter="url(#mvwash)">${crown(R,14,64,10,22,30,{d:'#7d9a80',m:['#9fb89a'],l:'#c9d8c2'},1.5,3)}${crown(R,88,70,9,20,26,{d:'#7d9a80',m:['#9fb89a'],l:'#c9d8c2'},1.5,3)}</g>
  <ellipse cx="50" cy="105" rx="15" ry="2.3" fill="#3a3a22" opacity=".25" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)" stroke-linecap="round" fill="none"><path d="M47.2 108C47.6 86 48.4 64 49 44L51 44C51.6 64 52.4 86 52.8 108Z" fill="#ddd8c6" stroke="#a9a492" stroke-width=".5"/><path d="M50.6 108C51 86 51 64 51 44" stroke="#b8b3a0" stroke-width="1.4"/>${rings}
   <g stroke="#cfc9b4" stroke-width="2.2"><path d="M49.5 48C44 40 36 36 28 32"/><path d="M50.5 48C56 40 64 36 72 32"/><path d="M50 46L50 22"/></g><g stroke="#a9a492" stroke-width=".5"><path d="M49.5 49C44 41 36 37 28 33"/><path d="M50.5 49C56 41 64 37 72 33"/></g></g>
  <g filter="url(#mvwc)">${palm(28,32,15,-30)}${palm(72,32,15,30)}${palm(50,22,17,0)}${palm(39,40,10,-60)}${palm(61,40,10,60)}
   ${[[33,36],[67,36],[50,27]].map(([x,y])=>`<path d="M${x} ${y}q-1 5 -.5 9M${x+1.5} ${y}q.5 5 1.5 8.5M${x-1.5} ${y}q-2 4 -2.5 8" stroke="#8a7a3a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`).join('')}</g>
  <g filter="url(#mvwc)">${grass(R,4,96,106,70,['#6f8a3c','#8fa64e','#56702c'],2,6)}${fern(32,106,12,-35,'#4f7a32',.9)}${fern(70,106,12,35,'#5a8a38',.9)}</g>`}},
 paubrasil:{nome:'Pau-brasil',lat:'Paubrasilia echinata',c:'#9b2c2c',regra:'Noble tree: worth 8 points.',pts:'8',custo:3,
  svg(){const R=rnd(83),g=uid('g'),h=uid('h'),tr=uid('tr');const P={d:'#233a14',m:['#3f6524','#4b7a2b','#36581f','#5c8a34'],l:'#a9cc6a'};
  return `<defs>${sky(g,'#f3ecd6','#ecdcb6')}<radialGradient id="${h}" cx=".3" cy=".15" r=".85"><stop offset="0" stop-color="#fff8e0" stop-opacity=".9"/><stop offset="1" stop-color="#fff8e0" stop-opacity="0"/></radialGradient>
   <linearGradient id="${tr}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2a1c"/><stop offset=".5" stop-color="#7a3a26"/><stop offset="1" stop-color="#3a1e14"/></linearGradient></defs><rect width="100" height="110" fill="url(#${g})"/><rect width="100" height="110" fill="url(#${h})"/>
  <g filter="url(#mvwash)" opacity=".5"><ellipse cx="50" cy="104" rx="48" ry="8" fill="#aaa874"/><ellipse cx="50" cy="40" rx="44" ry="28" fill="#d9d09a"/></g>
  <ellipse cx="51" cy="104" rx="20" ry="3" fill="#3a2a14" opacity=".3" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)"><path d="M45.5 108C46.5 94 47 80 46.5 62L53.5 62C53 80 53.5 94 54.5 108Z" fill="url(#${tr})"/>
   ${[...Array(14)].map((_,i)=>{const y=66+i*3,s=i%2?1:-1;return `<path d="M${50+s*3.2} ${y}l${s*1.6} -.8" stroke="#2a140c" stroke-width=".7"/>`}).join('')}
   <path d="M48 98C48.5 86 49 76 48.5 64" stroke="#c0503a" stroke-width=".9" opacity=".75"/>
   <path d="M47 66C40 58 32 54 24 50M53 66C60 58 68 54 77 50M50 64L50 36M48 64C44 56 40 50 36 44M52 64C56 56 60 50 64 44" stroke="#5a2e1e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
   ${crown(R,26,44,16,11,90,P,1.4,3)}${crown(R,74,44,16,11,90,P,1.4,3)}${crown(R,50,30,24,15,140,P,1.4,3.2)}
   ${blobs(R,50,34,30,15,90,['#f2c62a','#f6d64a','#e8b21a','#d84a2a'],.8,1.5,.95)}${blobs(R,26,42,13,8,26,['#f2c62a','#f6d64a'],.7,1.3,.95)}${blobs(R,74,42,13,8,26,['#f2c62a','#f6d64a'],.7,1.3,.95)}</g>
  <g filter="url(#mvwc)">${grass(R,4,96,106,70,['#6f8a3c','#8fa64e','#56702c'],2,6)}${blobs(R,50,104,34,3,30,['#e9a91d','#f3c432','#c0503a'],.5,1.1,.9)}</g>`}}
});
Object.assign(SP,{
 sabia:{nome:'Rufous-bellied thrush',lat:'Turdus rufiventris',tipo:'Bird',c:'#c8641c',regra:'1 point per bird in the forest (up to 5)',pts:'+',custo:1,bg:['#f4ead2','#ecdcb4'],
  svg(){const R=rnd(4242),bd=uid('sb'),be=uid('sbe'),wg=uid('sw');
  let fe='';for(let i=0;i<18;i++){const x=40+R()*24,y=40+R()*20;fe+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q1.4 1.4 ${(R()*2-1).toFixed(1)} 3" stroke="${R()<.5?'#8a7a64':'#5e5242'}" stroke-width=".45" fill="none" opacity=".7"/>`}
  let bl='';for(let i=0;i<14;i++){const x=46+R()*16,y=54+R()*14;bl+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q.8 1.6 ${(R()*1.4-.7).toFixed(1)} 2.6" stroke="${R()<.5?'#b8501a':'#f0a050'}" stroke-width=".45" fill="none" opacity=".75"/>`}
  return `<defs><radialGradient id="${bd}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#a69a84"/><stop offset=".6" stop-color="#7c705c"/><stop offset="1" stop-color="#4e4434"/></radialGradient>
   <radialGradient id="${be}" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#f6a14a"/><stop offset=".6" stop-color="#df7a26"/><stop offset="1" stop-color="#b0521a"/></radialGradient>
   <linearGradient id="${wg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6e624e"/><stop offset="1" stop-color="#3e3428"/></linearGradient></defs>
  <g filter="url(#mvwash)" opacity=".5"><circle cx="52" cy="46" r="34" fill="#f1cf96"/><circle cx="24" cy="24" r="12" fill="#f7e2b8"/></g>
  <ellipse cx="56" cy="84" rx="28" ry="3" fill="#3a2a14" opacity=".25" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)"><path d="M6 80Q50 70 97 76L97 80Q50 75 7 84Z" fill="#6b4a2e"/><path d="M8 81Q50 72 96 77" stroke="#9a7650" stroke-width=".7" fill="none"/><path d="M24 78l-6-9M80 76l6-8" stroke="#6b4a2e" stroke-width="1.3" stroke-linecap="round"/>
   ${crown(R,18,66,9,4,30,{d:'#2f5a1f',m:['#5f9a3a','#79b24a','#4c8230'],l:'#b6dc7a'},1,2)}${crown(R,88,66,8,4,26,{d:'#2f5a1f',m:['#5f9a3a','#79b24a'],l:'#b6dc7a'},1,2)}
   <path d="M66 58Q80 62 88 74L84 76Q76 66 64 64Z" fill="url(#${wg})"/><path d="M70 62Q80 66 85 74" stroke="#2c2418" stroke-width=".5" fill="none"/>
   <ellipse cx="54" cy="56" rx="15" ry="12" fill="url(#${bd})" transform="rotate(-18 54 56)"/>${fe}
   <path d="M44 56Q50 72 64 66Q62 56 52 52Z" fill="url(#${be})"/>${bl}
   <path d="M52 48Q66 50 72 62Q62 60 54 58Z" fill="url(#${wg})"/>${[0,1,2,3].map(i=>`<path d="M${56+i*3} ${51+i*1.6}q4 3 6 8" stroke="#2c2418" stroke-width=".5" fill="none" opacity=".7"/>`).join('')}
   <circle cx="40" cy="44" r="9" fill="url(#${bd})"/><path d="M33 46Q38 52 46 50Q44 46 38 44Z" fill="#d9cbb0" opacity=".85"/>${[0,1,2].map(i=>`<path d="M${35+i*2.4} ${47+i*.6}l1 2" stroke="#4e4434" stroke-width=".5"/>`).join('')}
   <path d="M31.5 42.5L22 44.6L31.6 46Z" fill="#d6b040"/><path d="M31.5 44.2L22.5 44.6" stroke="#8a6a14" stroke-width=".4"/>
   <circle cx="37.5" cy="41.6" r="2.3" fill="#e9b03a"/><circle cx="37.5" cy="41.6" r="1.5" fill="#120c06"/><circle cx="38.1" cy="41" r=".55" fill="#fff"/>
   <path d="M20 40q-3-2-4 1M18.6 37.4q-3.4-1.4-4 1.8" stroke="#c8641c" stroke-width=".6" fill="none" opacity=".7"/>
   <path d="M52 66l-2 9M57 66l1 9M50 75l-2 1.6M50 75l1 2M58 75l-1.6 1.6M58 75l1.6 1.4" stroke="#8a7a64" stroke-width="1" stroke-linecap="round"/></g>`}},
 preguica:{nome:'Sloth',lat:'Bradypus variegatus',tipo:'Mammal',c:'#7a5a3a',regra:'3 points; 6 if on an Embaúba',pts:'3',custo:2,bg:['#eee8d4','#e0d4b2'],
  svg(){const R=rnd(5151),fu=uid('pf'),fa=uid('pa');
  let fur='';for(let i=0;i<120;i++){const a=R()*Math.PI*2,r=Math.sqrt(R()),x=52+Math.cos(a)*16*r,y=52+Math.sin(a)*14*r;fur+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(R()*2-1).toFixed(1)} 1.6 ${(R()*1.6-.8).toFixed(1)} ${(2.4+R()*1.6).toFixed(1)}" stroke="${['#8a6e4c','#b49a72','#6a5238','#c8b088'][i%4]}" stroke-width=".55" fill="none" opacity=".85"/>`}
  const arm=(x0,y0,x1,y1)=>`<path d="M${x0} ${y0}Q${(x0+x1)/2-4} ${(y0+y1)/2} ${x1} ${y1}" stroke="url(#${fu})" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M${x1-2} ${y1+1}q1-4 3-4M${x1} ${y1+1.5}q1.6-4 3.4-3.4M${x1+2} ${y1+1.6}q2-3.4 3.6-2.4" stroke="#2a1e12" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
  return `<defs><radialGradient id="${fu}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#bba480"/><stop offset=".6" stop-color="#8e7454"/><stop offset="1" stop-color="#5e4a32"/></radialGradient>
   <radialGradient id="${fa}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#f1e6cc"/><stop offset=".75" stop-color="#d9c8a2"/><stop offset="1" stop-color="#b8a27a"/></radialGradient></defs>
  <g filter="url(#mvwash)" opacity=".5"><circle cx="52" cy="50" r="34" fill="#d6cfa6"/></g>
  <g transform="translate(8 6) scale(.85)"><g filter="url(#mvwc)"><path d="M2 24Q50 14 99 22L99 27Q50 19 2 29Z" fill="#6b4a2e"/><path d="M3 25Q50 16 98 23" stroke="#9a7650" stroke-width=".7" fill="none"/>
   ${crown(R,20,20,14,4,46,{d:'#2f5a1f',m:['#5f9a3a','#79b24a','#4c8230'],l:'#b6dc7a'},1,2.2)}${crown(R,86,18,12,4,40,{d:'#2f5a1f',m:['#5f9a3a','#79b24a'],l:'#b6dc7a'},1,2.2)}
   ${arm(42,46,34,24)}${arm(62,46,68,22)}${arm(44,62,30,25)}${arm(60,62,74,23)}
   <ellipse cx="52" cy="52" rx="16" ry="14" fill="url(#${fu})"/>${fur}
   <ellipse cx="52" cy="70" rx="9" ry="10" fill="url(#${fa})"/>
   <path d="M44 72Q52 80 60 72Q57 68 52 69Q47 68 44 72Z" fill="#6a5238" opacity=".85"/><path d="M47 73Q49 71 51 73M53 73Q55 71 57 73" stroke="#1e140a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
   <circle cx="48.6" cy="72.4" r="1.2" fill="#0a0604"/><circle cx="55.4" cy="72.4" r="1.2" fill="#0a0604"/><circle cx="49" cy="72" r=".4" fill="#fff"/><circle cx="55.8" cy="72" r=".4" fill="#fff"/>
   <ellipse cx="52" cy="76.6" rx="2.2" ry="1.4" fill="#2a1a10"/><path d="M49.6 78.6Q52 80.6 54.4 78.6" stroke="#2a1a10" stroke-width=".7" fill="none" stroke-linecap="round"/>
   <path d="M44 66Q52 61 60 66" stroke="#f6ecd4" stroke-width="1.2" fill="none" opacity=".8"/></g></g>`}},
 samambaia:{nome:'Tree fern',lat:'Dicksonia sellowiana',tipo:'Plant',c:'#4a7a2a',regra:'Costs nothing: worth 1 point',pts:'1',custo:0,bg:['#ecf0da','#dfe5c0'],
  svg(){const R=rnd(717);let fr='';[-78,-56,-34,-14,8,30,52,74,-96,96].forEach((a,i)=>{fr+=fern(50,44,30+(i%3)*5,a,['#3e6e2a','#4f8a36','#2f5a1f','#6aa044'][i%4],1)});
  return `<g filter="url(#mvwash)" opacity=".5"><ellipse cx="50" cy="56" rx="42" ry="34" fill="#c7d79e"/></g>
  <ellipse cx="50" cy="92" rx="22" ry="2.6" fill="#2f2a14" opacity=".3" filter="url(#mvsoft)"/>
  <g transform="translate(15 12) scale(.7)"><g filter="url(#mvwc)"><path d="M45 94C46 78 46 60 46.5 44L53.5 44C54 60 54 78 55 94Z" fill="#4a3424"/>${[...Array(12)].map((_,i)=>`<path d="M45.5 ${48+i*3.8}q4.5 2 9 0" stroke="#2c1e12" stroke-width=".7" fill="none"/>`).join('')}
   ${[...Array(18)].map(()=>{const y=48+R()*44,x=45.5+R()*9;return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(R()*3-1.5).toFixed(1)} 2" stroke="#8a6a40" stroke-width=".5"/>`}).join('')}
   ${fr}<circle cx="50" cy="44" r="3" fill="#6a4a2a"/>${[0,1,2].map(i=>`<path d="M${47+i*3} 43q-1-4 1-6q2 1 1 4" stroke="#8aa84a" stroke-width=".9" fill="none"/>`).join('')}</g>
  </g><g filter="url(#mvwc)">${grass(R,0,100,80,80,['#6f8a3c','#8fa64e','#56702c'],3,8)}</g>`}},
 tatu:{nome:'Armadillo',lat:'Dasypus novemcinctus',tipo:'Mammal',c:'#8a6a4a',regra:'When played: take 1 card from the meadow',pts:'1',custo:1,bg:['#efe6cf','#e3d3ac'],
  svg(){const R=rnd(999),sh=uid('ts'),bd=uid('tb');
  let bands='';for(let i=0;i<9;i++){const x=38+i*3.4;bands+=`<path d="M${x} ${48+Math.abs(i-4)*.6}Q${x+1.2} ${60} ${x} ${70}" stroke="#5a4630" stroke-width=".8" fill="none"/>`;for(let k=0;k<5;k++)bands+=`<path d="M${x+.6} ${52+k*4}l1.6 0" stroke="#e8d8b4" stroke-width=".4" opacity=".6"/>`}
  let scl='';for(let r=0;r<4;r++)for(let c=0;c<4;c++)scl+=`<circle cx="${26+c*3+(r%2)*1.5}" cy="${52+r*3.4}" r="1.1" fill="none" stroke="#5a4630" stroke-width=".4" opacity=".7"/>`;
  return `<defs><radialGradient id="${sh}" cx=".45" cy=".25" r=".85"><stop offset="0" stop-color="#d8c4a0"/><stop offset=".55" stop-color="#a88a66"/><stop offset="1" stop-color="#6a5238"/></radialGradient>
   <linearGradient id="${bd}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8a888"/><stop offset="1" stop-color="#e8cfb0"/></linearGradient></defs>
  <g filter="url(#mvwash)" opacity=".5"><ellipse cx="50" cy="66" rx="40" ry="26" fill="#d8c48e"/></g>
  <ellipse cx="50" cy="82" rx="34" ry="3" fill="#3a2a14" opacity=".3" filter="url(#mvsoft)"/>
  <g filter="url(#mvwc)"><path d="M2 82Q50 75 99 80L99 86Q50 80 2 88Z" fill="#6b4a2e"/>${blobs(R,30,80,20,1.2,16,['#5f9a3a','#79b24a','#4c8230'],.5,1.2,.9)}
   <path d="M74 64Q84 66 90 76Q86 74 82 72Q78 70 74 70Z" fill="url(#${sh})"/>${[0,1,2,3].map(i=>`<path d="M${77+i*3} ${66+i*2}l-.8 3" stroke="#5a4630" stroke-width=".5"/>`).join('')}
   <path d="M24 66Q22 46 50 44Q76 44 76 66Q76 72 70 72L30 72Q24 72 24 66Z" fill="url(#${sh})"/>${scl}${bands}
   <path d="M66 50Q74 56 76 66" stroke="#e8d8b4" stroke-width="1.2" fill="none" opacity=".5"/>
   <path d="M30 70l-1 9M38 71l0 8M62 71l0 8M70 70l1 9" stroke="#8a6e50" stroke-width="3" stroke-linecap="round"/><path d="M27.4 79.4l-1.6.8M36.6 79.2l-1.4 1M60.6 79.2l-1.4 1M70.6 79.4l-1.4.9" stroke="#3a2a1a" stroke-width=".8" stroke-linecap="round"/>
   <path d="M26 56Q18 54 12 60Q8 64 9 66Q16 67 26 66Z" fill="url(#${bd})"/><path d="M24 54Q20 46 23 44Q26 48 26 54Z" fill="#b8987a" stroke="#6a5238" stroke-width=".5"/><path d="M20 55Q17 48 19 47Q22 50 22 55Z" fill="#c8a888" stroke="#6a5238" stroke-width=".5"/>
   <circle cx="18.6" cy="58.6" r="1" fill="#120a04"/><circle cx="18.9" cy="58.3" r=".3" fill="#fff"/><ellipse cx="9.6" cy="64.6" rx="1.3" ry="1" fill="#5a3a2a"/>
   <path d="M12 65Q16 66.4 22 65.6" stroke="#9a7a5a" stroke-width=".5" fill="none"/></g>`}}
});
// Regras e custos do jogo (servidor: nuvem/src/mata.js)
const REGRAS_MATA={ipe:['1 point per Ipê in your forest (up to 5).','1',1],arau:['1 point per card placed on this tree.','+',2],jeq:['3 points; 6 with all 4 spots filled.','3',2],jucara:['Bears fruit: birds on this tree are worth +1.','0',1],
 tucano:['+2 if the tree bears fruit','2',2],morpho:['1 point per blue morpho in the forest (up to 5)','+',1],beija:['1 point per flower in the forest (up to 5)','+',1],cogumelo:['When you plant a tree: draw 1 card','·',1],bromelia:['1 point, +1 per tree frog (up to +4)','1',1],
 mico:['5 points if you have 3 tamarins in the forest','5',2],onca:['1 point per mammal in the forest (up to 6)','+',3],perereca:['1 point, +1 per bromeliad (up to +4)','1',1]};
for(const[k,[r,p,c]]of Object.entries(REGRAS_MATA)){const o=TREES[k]||SP[k];o.regra=r;o.pts=p;o.custo=c}
SP.beija.lado=undefined;
    /*COPIA-TV-FIM*/
    return { treeCard, splitV, splitH, backCard, sc, TREES, SP };
  })();
  const FILTROS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="mvwc" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".22"/></filter><filter id="mvwash" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="4" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.6"/></filter><filter id="mvsoft"><feGaussianBlur stdDeviation="2.5"/></filter></defs></svg>`;

  // ---------- dados do jogo (iguais aos do servidor / celular) ----------
  const ARV = {
    ipe: { nome: 'Yellow Ipê', custo: 1, art: 'a', regra: '1 point per Ipê in the forest (up to 5)' },
    arau: { nome: 'Araucaria', custo: 2, art: 'an', regra: '1 point per creature placed on it' },
    jeq: { nome: 'Jequitibá', custo: 2, art: 'a', regra: '3 points; +3 with all 4 sides filled' },
    jucara: { nome: 'Juçara palm', custo: 1, art: 'a', regra: 'birds on this tree are worth +1' },
    embauba: { nome: 'Embaúba', custo: 1, art: 'an', regra: '2 points' },
    paubrasil: { nome: 'Pau-brasil', custo: 3, art: 'a', regra: '8 pontos' },
  };
  const ESP = {
    tucano: { nome: 'Toco toucan', lugar: 'copa', tipo: 'Bird', custo: 2, c: '#d9661b', regra: '2 points; +2 if the tree bears fruit' },
    morpho: { nome: 'Blue morpho', lugar: 'copa', tipo: 'Insect', custo: 1, c: '#1f5fc4', regra: '1 point per blue morpho in the forest (up to 5)' },
    beija: { nome: 'Hummingbird', lugar: 'copa', tipo: 'Bird', custo: 1, c: '#2c8a6a', regra: '1 point per flower in the forest (up to 5)' },
    sabia: { nome: 'Rufous-bellied thrush', lugar: 'copa', tipo: 'Bird', custo: 1, c: '#c8641c', regra: '1 point per bird in the forest (up to 5)' },
    preguica: { nome: 'Sloth', lugar: 'copa', tipo: 'Mammal', custo: 2, c: '#7a5a3a', regra: '3 points; 6 if on an Embaúba' },
    cogumelo: { nome: 'Bracket fungus', lugar: 'raiz', tipo: 'Fungus', custo: 1, c: '#b4471c', regra: 'when you plant a tree: draw 1 card' },
    bromelia: { nome: 'Bromeliad', lugar: 'raiz', tipo: 'Plant', custo: 1, c: '#b02a3a', regra: '1 point, +1 per tree frog (up to +4)' },
    samambaia: { nome: 'Tree fern', lugar: 'raiz', tipo: 'Plant', custo: 0, c: '#4a7a2a', regra: 'costs nothing: worth 1 point' },
    mico: { nome: 'Golden lion tamarin', lugar: 'lado', tipo: 'Mammal', custo: 2, c: '#d4801a', regra: '5 points if you have 3 tamarins' },
    onca: { nome: 'Jaguar', lugar: 'lado', tipo: 'Mammal', custo: 3, c: '#8a5a1c', regra: '1 point per mammal (up to 6)' },
    perereca: { nome: 'Green tree frog', lugar: 'lado', tipo: 'Amphibian', custo: 1, c: '#3d8a2a', regra: '1 point, +1 per bromeliad (up to +4)' },
    tatu: { nome: 'Armadillo', lugar: 'lado', tipo: 'Mammal', custo: 1, c: '#8a6a4a', regra: 'when played: take 1 card from the meadow' },
  };
  const ONDE = { copa: 'top', raiz: 'bottom', lado: 'side' };
  const LADO = { t: 'the top', b: 'the bottom', l: 'the left', r: 'the right' };

  const custoDe = (c, metade) => (c.k === 'arv' ? ARV[c.a]?.custo ?? 1 : ESP[metade === 'b' ? c.b : c.a]?.custo ?? 1);
  const tiposDe = (c) => (c.k === 'arv' ? ['Tree'] : [ESP[c.a]?.tipo, ESP[c.b]?.tipo].filter(Boolean));
  const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);

  // ---------- cartas no visual da TV (desenhadas uma vez e guardadas: o SVG é pesado) ----------
  const CACHE = {};
  const memo = (k, f) => CACHE[k] || (CACHE[k] = f());
  function faceDe(c) {
    try {
      if (c.k === 'arv' && TV.TREES[c.a]) return memo('t' + c.a, () => TV.treeCard(c.a));
      if (c.k === 'v' && TV.SP[c.a] && TV.SP[c.b]) return memo('v' + c.a + c.b, () => TV.splitV(c.a, c.b));
      if (c.k === 'h' && TV.SP[c.a] && TV.SP[c.b]) return memo('h' + c.a + c.b, () => TV.splitH(c.a, c.b));
    } catch {}
    return memo('back', TV.backCard);
  }
  /** Carta da TV (200×300) em escala s. */
  const cartaTV = (c, s) => TV.sc(faceDe(c), 200, 300, s);
  const textoCarta = (c) => (c.k === 'arv' ? `${ARV[c.a]?.nome} (tree, costs ${ARV[c.a]?.custo}): ${ARV[c.a]?.regra}` : [c.a, c.b].map((s) => `${ESP[s]?.nome} (${ONDE[ESP[s]?.lugar]}, costs ${ESP[s]?.custo}): ${ESP[s]?.regra}`).join(' | '));

  // ---------- ícones ----------
  const icoGota = (cheia) => `<svg width="13" height="17" viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1C15 9 18 13 18 17A8 8 0 0 1 2 17C2 13 5 9 10 1Z" fill="${cheia ? K.chuva : 'none'}" stroke="${K.chuva}" stroke-width="2"/></svg>`;
  const icoLugar = (lugar, cor = 'currentColor') => {
    const p = lugar === 'copa' ? 'M8 3l5 6H3z' : lugar === 'raiz' ? 'M8 13L3 7h10z' : 'M2 8l4-4v8zM14 8l-4-4v8z';
    return `<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="${p}" fill="${cor}"/></svg>`;
  };
  const icoCheck = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M3 8.5l3 3 7-7" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const icoMais = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  /** Árvore da sua mata em miniatura (carta da TV) com os encaixes em volta, pra escolher o lugar do bicho. */
  function arvoreMini(arv, i, pts, livres, escolhido) {
    const a = ARV[arv.a] || { nome: arv.a };
    const chip = (l) => {
      const s = arv[l], vert = l === 'l' || l === 'r';
      const pos = `grid-row:${{ t: 1, b: 3, l: 2, r: 2 }[l]};grid-column:${{ t: 2, b: 2, l: 1, r: 3 }[l]}`;
      if (s) {
        const e = ESP[s.sp] || { nome: s.sp, c: '#555' };
        return `<span class="mv-chip${vert ? ' v' : ''}" title="${esc(e.nome + ' · ' + e.regra)}" style="${pos};--c:${e.c}"><span>${esc(e.nome)}</span><b>${pts?.[l] ?? 0}</b></span>`;
      }
      if (livres.includes(l)) {
        const sel = escolhido === l;
        return `<button class="mv-vaga${sel ? ' sel' : ''}" data-arv="${i}" data-lado="${l}" aria-label="Place on ${LADO[l]} of ${esc(a.nome)}" style="${pos}">${sel ? icoCheck : icoMais}</button>`;
      }
      return `<span style="${pos}"></span>`;
    };
    return `<div class="mv-arv">${['t', 'l', 'r', 'b'].map(chip).join('')}
      <span class="mv-tronco" title="${esc(a.nome + ' · ' + (a.regra || ''))}">${cartaTV({ k: 'arv', a: arv.a }, 0.3)}<b class="mv-pt">${pts?.arv ?? 0}</b></span></div>`;
  }

  // ---------- estado local ----------
  let e = null, sel = null, metade = 'a', lugar = null, paga = [], compra = [], tatuPega = null, erro = null, erroT = null, chave = '', nonoFez = null, ultOlhando = '';
  let elAtual = null, mandarAtual = null, ctxAtual = null;
  const robo = () => e?.robo || 'tata';
  const nomeDe = (q) => (q === EU ? 'You' : 'Nono');
  const limparSel = () => { sel = null; metade = 'a'; lugar = null; paga = []; tatuPega = null; };
  const trocaNomes = (t) => String(t).replace(/\bTata\b/g, 'Nono').replace(/\bAngelo\b/g, 'You');
  const fecharPainel = () => { try { ctxAtual?.painel?.(false); } catch {} };

  function textoUltima(u) {
    if (!u || !e?.jog?.[u.quem]) return null;
    const quem = u.quem === EU ? 'You' : 'Nono';
    const mata = e.jog[u.quem].mata || [];
    if (u.tipo === 'comprar') {
      const n = (u.monte || 0) + (u.campina?.length || 0);
      return n === 0 ? `${quem} went to the draw pile and found only rain` : `${quem} drew ${plural(n, 'card')}${u.campina?.length ? ' (from the meadow)' : ''}`;
    }
    if (u.tipo === 'jogar') {
      const arv = mata[u.arvore], a = ARV[arv?.a];
      if (u.sp == null) return `${quem} planted ${a?.art || 'a'} ${a?.nome || 'tree'}${u.compras > 0 ? ` and drew ${u.compras}` : ''}`;
      return `${quem} placed ${/^[AEIOU]/.test(ESP[u.sp]?.nome || '') ? 'an' : 'a'} ${ESP[u.sp]?.nome}${a ? ' on ' + a.art + ' ' + a.nome : ''}${u.bonus ? ' · bonus +1 card' : ''}${u.daCampina ? ' and took 1 from the meadow' : ''}`;
    }
    if (u.tipo === 'descartar') return `${quem} dropped a card in the meadow`;
    return null;
  }

  // CSS das cartas da TV (mesmo desenho), só dentro de .mv
  const CSS_TV = `
    .mv .serif{font-family:"Palatino Linotype",Palatino,Georgia,serif}
    .mv .paper{background-color:#f3ead4;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .28  0 0 0 0 .18  0 0 0 .22 0'/></filter><rect width='220' height='220' filter='url(%23n)'/></svg>"),radial-gradient(ellipse at 30% 20%,#fbf5e6 0,transparent 60%),radial-gradient(ellipse at 80% 90%,#e8dcc0 0,transparent 55%)}
    .mv .card{position:relative;width:200px;height:300px;border-radius:12px;overflow:hidden;box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 0 0 1px rgba(80,60,30,.35),0 6px 14px rgba(0,0,0,.35),0 2px 3px rgba(0,0,0,.25);color:#2b2418;font-family:"Segoe UI",system-ui,sans-serif;text-align:left;line-height:normal}
    .mv .card *{box-sizing:border-box}
    .mv .card .frame{position:absolute;inset:7px;border:1.2px solid var(--c);border-radius:7px;pointer-events:none}
    .mv .card .frame:after{content:"";position:absolute;inset:3px;border:.6px solid var(--c);opacity:.45;border-radius:5px}
    .mv .tree .ill{position:absolute;left:12px;right:12px;top:12px;height:196px;border-radius:5px 5px 0 0;overflow:hidden}
    .mv .tree .nome{position:absolute;left:0;right:0;top:206px;text-align:center}
    .mv .nm{font-family:"Palatino Linotype",Georgia,serif;font-variant:small-caps;letter-spacing:.06em;font-size:17px;font-weight:700;color:#2b2418}
    .mv .lat{font-family:"Palatino Linotype",Georgia,serif;font-style:italic;font-size:10px;color:#6f6250;margin-top:-1px}
    .mv .regra{position:absolute;left:18px;right:18px;bottom:16px;height:44px;border-top:1px solid rgba(90,70,40,.3);padding-top:6px;font-size:9.6px;line-height:1.3;text-align:center;color:#4a3f2c;display:flex;align-items:center;justify-content:center;gap:7px}
    .mv .pts{flex:none;width:26px;height:28px;display:grid;place-items:center;font-family:"Palatino Linotype",Georgia,serif;font-weight:700;font-size:14px;color:#fff;background:var(--c);clip-path:polygon(50% 0,100% 18%,100% 70%,50% 100%,0 70%,0 18%)}
    .mv .custo{position:absolute;top:14px;left:14px;width:30px;height:30px;z-index:3}
    .mv .custo b{position:absolute;inset:0;display:grid;place-items:center;font-family:"Palatino Linotype",Georgia,serif;font-size:15px;color:#fff;padding-top:2px}
    .mv .selo{position:absolute;top:13px;right:13px;z-index:3;padding:3px 7px 3px 6px;border-radius:0 6px 0 9px;background:var(--c);color:#fff;font-size:8.5px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;display:flex;align-items:center;gap:4px}
    .mv .half{position:absolute;overflow:hidden}
    .mv .half .ill{position:absolute;overflow:hidden;border-radius:4px}
    .mv .half .hd{position:absolute;display:flex;flex-direction:column;align-items:center}
    .mv .half .nm{font-size:13.5px}
    .mv .half .tag{font-size:7.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--c);font-weight:700}
    .mv .half .rg{font-size:8.6px;line-height:1.25;color:#4a3f2c;text-align:center}
    .mv .half .p{display:inline-grid;place-items:center;width:20px;height:22px;font-family:"Palatino Linotype",Georgia,serif;font-weight:700;font-size:11.5px;color:#fff;background:var(--c);clip-path:polygon(50% 0,100% 18%,100% 70%,50% 100%,0 70%,0 18%)}
    .mv .half .cs{position:absolute;width:22px;height:22px}
    .mv .half .cs b{position:absolute;inset:0;display:grid;place-items:center;font-family:Georgia,serif;font-size:11.5px;color:#fff;padding-top:1px}
    .mv .corte{position:absolute;background:repeating-linear-gradient(90deg,rgba(90,70,40,.45) 0 4px,transparent 4px 7px)}
    .mv .back{background:radial-gradient(circle at 50% 45%,#2f6a47 0,#163a28 62%,#0d2519 100%)}`;

  const CSS = `<style>${CSS_TV}
    .mv{position:relative;min-height:100%;max-width:640px;margin:0 auto;box-sizing:border-box;padding:16px 16px 22px;display:flex;flex-direction:column;gap:12px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:${K.txt}}
    .mv *{box-sizing:border-box}
    .mv-painel{background:${K.card};border:1px solid ${K.borda};border-radius:18px;padding:12px 14px}
    .mv-rot{font-size:11.5px;font-weight:700;letter-spacing:.09em;color:${K.suave};text-transform:uppercase}
    .mv-b{all:unset;position:relative;cursor:pointer;display:block;border-radius:7px;transition:transform .18s ease,box-shadow .18s ease;flex:none}
    .mv-b:focus-visible,.mv-vaga:focus-visible,.mv-btn:focus-visible,.mv-metade:focus-visible{outline:2px solid ${K.roxoC};outline-offset:3px}
    .mv-b[disabled]{cursor:default}
    .mv-b.sel{transform:translateY(-8px);box-shadow:0 0 0 3px ${K.ouro},0 10px 26px rgba(243,210,122,.4)}
    .mv-b.paga{transform:translateY(-4px);box-shadow:0 0 0 3px ${K.verde}}
    .mv-b.pode{box-shadow:0 0 0 2px rgba(63,211,154,.45)}
    .mv-b:not([disabled]):not(.sel):hover{transform:translateY(-4px)}
    .mv-paga{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);padding:3px 10px;border-radius:10px;background:${K.verde};color:#06130d;font-size:11.5px;font-weight:800;z-index:4}
    .mv-mao{display:flex;flex-wrap:wrap;gap:12px 9px;padding:12px 2px 4px}
    .mv-matinha{display:flex;flex-wrap:wrap;gap:8px 10px;padding-top:8px}
    .mv-arv{display:grid;grid-template-columns:34px 60px 34px;grid-template-rows:30px 90px 30px;gap:4px;flex:none}
    .mv-tronco{position:relative;grid-row:2;grid-column:2;display:block;border-radius:5px}
    .mv-pt{position:absolute;right:-5px;top:-5px;min-width:19px;height:19px;padding:0 5px;border-radius:10px;background:${K.ouro};color:#2b1d08;font-size:10.5px;font-weight:800;display:flex;align-items:center;justify-content:center;z-index:3}
    .mv-chip{display:flex;align-items:center;justify-content:center;gap:3px;border-radius:6px;background:#f3ead4;border:1px solid var(--c);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 25%,transparent);color:#2b2418;font:700 9.5px "Palatino Linotype",Georgia,serif;padding:2px 3px;overflow:hidden;text-align:center;line-height:1.05}
    .mv-chip span{overflow:hidden;max-height:100%}
    .mv-chip b{flex:none;min-width:15px;height:15px;border-radius:8px;background:var(--c);color:#fff;font-size:9.5px;display:flex;align-items:center;justify-content:center}
    .mv-chip.v{flex-direction:column}.mv-chip.v span{writing-mode:vertical-rl;transform:rotate(180deg);max-height:62px}
    .mv-vaga{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:6px;border:2px dashed ${K.ouro};background:rgba(243,210,122,.12);color:${K.ouro};transition:background .15s}
    .mv-vaga:hover{background:rgba(243,210,122,.28)}
    .mv-vaga.sel{border-style:solid;background:${K.ouro};color:#2b1d08}
    .mv-vaga.sel svg path{stroke:#2b1d08}
    .mv-btn{all:unset;box-sizing:border-box;height:44px;padding:0 20px;border-radius:22px;display:inline-flex;align-items:center;justify-content:center;gap:8px;font-size:15px;font-weight:700;cursor:pointer;white-space:nowrap}
    .mv-btn.pri{background:${K.roxo};color:#fff}
    .mv-btn.sec{background:${K.card2};color:${K.txt};border:1px solid ${K.borda}}
    .mv-btn[disabled]{opacity:.4;cursor:default}
    .mv-metade{all:unset;box-sizing:border-box;cursor:pointer;border-radius:12px;padding:8px 11px;border:1px solid ${K.borda};background:${K.card2};display:flex;flex-direction:column;gap:2px;min-width:0}
    .mv-metade.on{border-color:${K.roxoC};background:${K.roxoF}}
    .mv-passo{display:flex;align-items:center;gap:9px;font-size:13.5px;line-height:1.35}
    .mv-passo i{flex:none;width:22px;height:22px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;font-weight:800;background:${K.card2};color:${K.suave};border:1px solid ${K.borda}}
    .mv-passo.ok i{background:${K.verde};border-color:${K.verde};color:#06130d}
    .mv-passo.at i{background:${K.roxo};border-color:${K.roxo};color:#fff}
    .mv-toast{position:sticky;top:0;z-index:6;padding:12px 18px;border-radius:14px;background:#3A1426;border:1px solid ${K.rosa};color:${K.txt};font-size:14px;font-weight:600;box-shadow:0 12px 30px rgba(0,0,0,.5)}
    @keyframes mvPisca{0%,100%{opacity:.35}50%{opacity:1}}
    .mv-pensa span{display:inline-block;width:5px;height:5px;border-radius:3px;background:currentColor;margin-left:3px;animation:mvPisca 1.2s infinite}
    .mv-pensa span:nth-child(2){animation-delay:.2s}.mv-pensa span:nth-child(3){animation-delay:.4s}
  </style>${FILTROS}`;

  // ---------- telas ----------
  function telaInicio() {
    const pt = e.partidas || { angelo: 0, tata: 0 };
    const leque = [{ k: 'v', a: 'tucano', b: 'cogumelo' }, { k: 'arv', a: 'ipe' }, { k: 'h', a: 'mico', b: 'onca' }, { k: 'arv', a: 'arau' }];
    const linha = (t, d) => `<div style="display:flex;flex-direction:column;gap:2px"><b style="font-size:15px">${t}</b><span style="color:${K.suave};font-size:13.5px;line-height:1.45">${d}</span></div>`;
    return `<div class="mv" style="justify-content:center;gap:16px">
      <div style="position:relative;height:230px;margin:0 auto;width:420px">${leque.map((c, i) => `<div style="position:absolute;left:${20 + i * 86}px;top:${16 + Math.abs(i - 1.5) * 10}px;transform:rotate(${(i - 1.5) * 12}deg)">${cartaTV(c, 0.6)}</div>`).join('')}</div>
      <div><h1 style="margin:0;font-size:32px;font-weight:800">Mata Viva</h1><span style="color:${K.suave};font-size:14px">a card game set in the Atlantic Forest · you vs. Nono</span></div>
      <div class="mv-painel" style="display:flex;flex-direction:column;gap:10px;padding:14px 16px">
        ${linha('Plant trees', 'Every tree joins your forest: ipês, araucarias, jequitibás…')}
        ${linha('Invite the animals', 'The other cards are split in half: pick one half and place it on the top, bottom or side of a tree.')}
        ${linha('Pay with cards', 'Each card costs other cards from your hand, which go to the meadow. Paying only with cards of the same type earns 1 bonus card.')}
        ${linha('Three rains', 'On your turn, draw 2 (by clicking on the table) or play 1 (from here). On the 3rd rain, the forest with the most points wins.')}
      </div>
      <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap">
        <button class="mv-btn pri" id="mv-comecar" style="height:50px;padding:0 30px">Start</button>
        <span style="color:${K.suave};font-size:14px">Games won · you <b style="color:${K.txt}">${pt[EU] ?? 0}</b> × <b style="color:${K.txt}">${pt[robo()] ?? 0}</b> Nono</span>
      </div></div>`;
  }

  function telaFim() {
    const r = e.resultado || {};
    const v = r.vencedor;
    const card = (q) => {
      const mata = e.jog?.[q]?.mata || [], det = r.detalhe?.[q] || [];
      const soma = new Map();
      mata.forEach((a, i) => {
        const d = det[i] || {};
        const na = ARV[a.a]?.nome || a.a;
        soma.set(na, (soma.get(na) || 0) + (d.arv || 0));
        for (const l of ['t', 'b', 'l', 'r']) if (a[l]) { const n = ESP[a[l].sp]?.nome || a[l].sp; soma.set(n, (soma.get(n) || 0) + (d[l] || 0)); }
      });
      const top = [...soma.entries()].sort((x, y) => y[1] - x[1]).slice(0, 6);
      const ganhou = q === v;
      return `<div class="mv-painel" style="flex:1 1 250px;min-width:0;padding:16px 18px;${ganhou ? `border-color:${K.verde};box-shadow:0 0 0 1px ${K.verde}` : ''}">
        <div style="display:flex;align-items:flex-end;justify-content:space-between"><b style="font-size:20px">${nomeDe(q)}</b><b style="font-size:34px;line-height:1">${r.pontos?.[q] ?? 0}</b></div>
        <div class="mv-rot" style="margin:4px 0 10px">${plural(mata.length, 'tree')} · ${soma.size} species</div>
        ${top.map(([n, p]) => `<div style="display:flex;justify-content:space-between;font-size:14px;padding:3px 0"><span style="color:${K.suave}">${n}</span><b>${p}</b></div>`).join('') || `<span style="color:${K.suave};font-size:13.5px">Mata vazia.</span>`}</div>`;
    };
    const pt = e.partidas || {};
    return `<div class="mv" style="align-items:center;justify-content:center;gap:14px;text-align:center">
      <span class="mv-rot">${r.motivo === 'chuva' ? 'the third rain fell' : 'the cards ran out'}</span>
      <h1 style="margin:0;font-size:34px;font-weight:800;color:${v === EU ? K.verde : v ? K.rosa : K.txt}">${v == null ? 'Tie!' : v === EU ? 'You won!' : 'Nono won!'}</h1>
      <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;text-align:left;width:100%">${card(EU)}${card(robo())}</div>
      <span style="color:${K.suave};font-size:14px">Games won · you <b style="color:${K.txt}">${pt[EU] ?? 0}</b> × <b style="color:${K.txt}">${pt[robo()] ?? 0}</b> Nono</span>
      <button class="mv-btn pri" id="mv-nova" style="height:50px;padding:0 30px">Play again</button></div>`;
  }

  function telaJogo() {
    const eu = e.jog[EU], ele = e.jog[robo()] || { mata: [], pontos: { total: 0 }, maoN: 0 };
    const mao = eu.mao || [], mata = eu.mata || [], campina = e.campina || [];
    const minhaVez = e.vez === EU;
    const c = mao.find((x) => x.id === sel) || null;
    const sp = c && c.k !== 'arv' ? (metade === 'b' ? c.b : c.a) : null;
    const custo = c ? custoDe(c, metade) : 0;
    const livresDe = (arv) => (!sp ? [] : ({ copa: ['t'], raiz: ['b'], lado: ['l', 'r'] }[ESP[sp]?.lugar] || []).filter((l) => !arv[l]));
    const tipoBonus = c ? (c.k === 'arv' ? 'Tree' : ESP[sp]?.tipo) : null;
    const bonus = custo > 0 && paga.length === custo && paga.every((id) => { const x = mao.find((y) => y.id === id); return x && tiposDe(x).includes(tipoBonus); });
    const pronto = minhaVez && c && paga.length === custo && (c.k === 'arv' || lugar);
    const cabe = 10 - mao.length;
    const lim = Math.min(2, cabe);
    const podeComprar = minhaVez && !c && compra.length > 0 && compra.length <= lim;
    const ptsEu = eu.pontos?.porArvore || [];
    const nomeCompra = (x) => (x === 'monte' ? 'draw pile' : (() => { const k = campina.find((y) => y.id === x); return k ? (k.k === 'arv' ? ARV[k.a]?.nome : `${ESP[k.a]?.nome} / ${ESP[k.b]?.nome}`) : 'meadow'; })());

    // topo
    const topo = `<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
      <span style="display:flex;align-items:baseline;gap:6px;font-size:13.5px;color:${K.suave}">You <b style="font-size:22px;color:${K.txt}">${eu.pontos?.total ?? 0}</b> × <b style="font-size:22px;color:${K.txt}">${ele.pontos?.total ?? 0}</b> Nono</span>
      <span style="display:flex;align-items:center;gap:3px;font-size:12.5px;color:${K.suave}" title="The 3rd rain ends the game">Rain ${[0, 1, 2].map((k) => icoGota(k < (e.chuvas || 0))).join('')}</span>
      <span style="flex:1"></span>
      ${minhaVez ? `<span style="padding:7px 15px;border-radius:18px;background:${K.roxo};color:#fff;font-weight:800;font-size:13.5px">Your turn</span>`
        : `<span class="mv-pensa" style="padding:7px 15px;border-radius:18px;border:1px solid ${K.borda};background:${K.card};color:${K.suave};font-weight:700;font-size:13.5px">Nono's turn<span></span><span></span><span></span></span>`}
    </div>`;

    // o que aconteceu
    const fez = textoUltima(e.ultima);
    const status = `<div class="mv-painel" style="display:flex;flex-direction:column;gap:6px;${minhaVez ? `background:${K.roxoF};border-color:${K.roxo}` : ''}">
      ${nonoFez ? `<span style="font-size:14px;line-height:1.4"><span style="color:${K.suave}">Nono:</span> ${esc(nonoFez.replace(/^Nono /, ''))}</span>` : `<span style="font-size:14px;color:${K.suave}">${minhaVez ? 'You go first.' : 'Nono goes first.'}</span>`}
      ${fez && e.ultima?.quem === EU ? `<span style="font-size:13px;color:${K.suave}">${esc(fez)}</span>` : ''}</div>`;

    // jogada
    let jogada;
    if (!minhaVez) {
      jogada = `<div class="mv-painel"><span class="mv-rot">Move</span><p style="margin:8px 0 0;color:${K.suave};font-size:14px">Wait for Nono to play. The move shows up on the table.</p></div>`;
    } else if (!c) {
      const marcadas = compra.length ? `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span style="font-size:13.5px;flex:1;min-width:0"><b>Selected on the table:</b> ${compra.map((x) => esc(nomeCompra(x))).join(', ')}</span>
          <button class="mv-btn pri" id="mv-comprar" ${podeComprar ? '' : 'disabled'}>Draw ${compra.length}</button></div>` : '';
      jogada = `<div class="mv-painel" style="display:flex;flex-direction:column;gap:10px"><span class="mv-rot">Sua jogada</span>
        <span style="font-size:14px;line-height:1.5">${cabe <= 0 ? 'Hand full (10). Play a card; if nothing fits, pick one and drop it in the meadow.' : `<b>Play:</b> click a card in your hand, below.<br><b>Draw:</b> on the table, click up to ${lim} on the draw pile or the meadow, then click Draw.`}</span>
        ${marcadas}</div>`;
    } else {
      const passos = [];
      if (c.k !== 'arv') passos.push({ ok: !!lugar, t: lugar ? `Spot: ${LADO[lugar.l]} of ${ARV[mata[lugar.i]?.a]?.nome || 'tree'}` : !mata.length ? 'Plant a tree before placing animals' : !mata.some((a) => livresDe(a).length) ? 'No free spot for this half' : 'Pick a spot (+) in your forest, below' });
      passos.push({ ok: paga.length === custo, t: custo === 0 ? 'Costs nothing' : paga.length === custo ? `Paid with ${plural(custo, 'card')}${bonus ? ' · bonus +1 card' : ''}` : `Pay: click ${plural(custo, 'card')} in your hand (${paga.length}/${custo})` });
      if (sp === 'tatu' && campina.length) passos.push({ ok: tatuPega != null, t: tatuPega != null ? 'The armadillo will take the marked card from the meadow' : 'The armadillo takes 1 from the meadow: click it on the table (or the top one is used)' });
      const at = passos.findIndex((p) => !p.ok);
      const escolha = c.k === 'arv'
        ? `<div style="display:flex;flex-direction:column;gap:4px"><span class="mv-rot" style="color:${K.roxoC}">Tree · costs ${custo}</span><b style="font-size:16px">${ARV[c.a]?.nome}</b><span style="font-size:12.5px;color:${K.suave};line-height:1.35">${ARV[c.a]?.regra}</span></div>`
        : `<div style="display:flex;flex-direction:column;gap:7px"><span class="mv-rot">Escolha a metade</span>${['a', 'b'].map((m) => { const s = ESP[m === 'b' ? c.b : c.a]; return `<button class="mv-metade${metade === m ? ' on' : ''}" data-metade="${m}">
            <span style="display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:800;letter-spacing:.06em;color:${metade === m ? K.roxoC : K.suave};text-transform:uppercase">${icoLugar(s.lugar)} ${ONDE[s.lugar]} · costs ${s.custo}</span>
            <b style="font-size:14.5px">${s.nome}</b>
            <span style="font-size:11.5px;color:${K.suave};line-height:1.3">${s.regra}</span></button>`; }).join('')}</div>`;
      const lugarHtml = c.k !== 'arv' && mata.length ? `<div style="border-top:1px solid ${K.borda};padding-top:10px"><span class="mv-rot">Your forest · where to place</span>
          <div class="mv-matinha">${mata.map((a, i) => arvoreMini(a, i, ptsEu[i], livresDe(a), lugar?.i === i ? lugar.l : null)).join('')}</div></div>` : '';
      jogada = `<div class="mv-painel" style="display:flex;flex-direction:column;gap:12px;border-color:${K.roxo}">
        <span class="mv-rot" style="color:${K.roxoC}">Play this card</span>
        <div style="display:grid;grid-template-columns:150px minmax(0,1fr);gap:14px;align-items:start">${cartaTV(c, 0.75)}${escolha}</div>
        <div style="display:flex;flex-direction:column;gap:7px">${passos.map((p, k) => `<div class="mv-passo${p.ok ? ' ok' : k === at ? ' at' : ''}"><i>${p.ok ? icoCheck.replace('#fff', '#06130d') : k + 1}</i><span>${p.t}</span></div>`).join('')}</div>
        ${lugarHtml}
        <div style="display:flex;gap:8px">
          <button class="mv-btn pri" id="mv-jogar" style="flex:1" ${pronto ? '' : 'disabled'}>${c.k === 'arv' ? 'Plant' : 'Place'}${custo === 0 ? ' · free' : bonus ? ' · +1 bonus' : ''}</button>
          <button class="mv-btn sec" id="mv-cancelar">Cancelar</button></div>
        ${mao.length >= 10 ? `<button class="mv-btn sec" id="mv-largar" style="height:40px;font-size:13.5px">Drop this card in the meadow</button>` : ''}</div>`;
    }

    // mão (privada) com as cartas da TV
    const pagando = c && paga.length < custo;
    const maoHtml = `<div class="mv-painel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="mv-rot">Your hand · ${mao.length}/10</span>
        ${c && custo > 0 ? `<span style="font-size:13px;font-weight:700;color:${bonus ? K.verde : K.suave}">payment: ${paga.length} of ${custo}${bonus ? ' · bonus +1' : ''}</span>` : ''}</div>
      <div class="mv-mao" id="mv-s-mao">
        ${mao.map((x) => {
          const ehSel = x.id === sel, ehPaga = paga.includes(x.id);
          return `<button class="mv-b${ehSel ? ' sel' : ehPaga ? ' paga' : pagando ? ' pode' : ''}" data-mao="${x.id}" ${minhaVez ? '' : 'disabled'} title="${esc(textoCarta(x))}" aria-label="${esc(textoCarta(x))}${ehSel ? ' (escolhida)' : ehPaga ? ' (pagamento)' : ''}">${cartaTV(x, 0.48)}${ehPaga ? '<span class="mv-paga">paga</span>' : ''}</button>`;
        }).join('') || `<span style="color:${K.suave};font-size:13.5px;padding:16px 0">Your hand is empty. Draw cards on the table.</span>`}
      </div></div>`;

    const log = (e.log || []).slice(-6).reverse();
    const logHtml = log.length ? `<div class="mv-painel" style="display:flex;flex-direction:column;gap:5px"><span class="mv-rot">Forest log</span>
      ${log.map((t, k) => `<span style="font-size:12.5px;line-height:1.4;color:${k ? K.suave : K.txt}">${esc(trocaNomes(t))}</span>`).join('')}</div>` : '';

    return `<div class="mv">${erro ? `<div class="mv-toast" role="alert">${esc(erro)}</div>` : ''}${topo}${status}${jogada}${maoHtml}${logHtml}</div>`;
  }

  // ---------- desenhar e cliques ----------
  function olhando(mandar) {
    if (!e || e.fase !== 'jogo' || e.vez !== EU) return;
    const m = { t: 'olhando' };
    if (sel != null) { m.carta = sel; m.metade = metade; }
    if (lugar) { m.arvore = lugar.i; m.lado = lugar.l; }
    const ids = compra.filter((x) => x !== 'monte');
    if (tatuPega != null) ids.push(tatuPega); // a mesa realça a carta que o tatu vai pegar
    if (ids.length) m.campina = ids;
    const k = JSON.stringify(m);
    if (k !== ultOlhando) { ultOlhando = k; mandar(m); }
  }

  // Lupa: passar o mouse (ou segurar o dedo) numa carta pequena do painel mostra ela grande, acima ou abaixo dela,
  // dentro do painel. Não pega clique (pointer-events:none) e some ao clicar, rolar ou redesenhar.
  function lupa(el) {
    if (el._mvLupa) return el._mvLupa;
    const caixa = el.parentElement || el;
    if (getComputedStyle(caixa).position === 'static') caixa.style.position = 'relative';
    const L = document.createElement('div');
    L.className = 'mv'; L.setAttribute('aria-hidden', 'true');
    L.style.cssText = 'position:absolute;left:0;top:0;z-index:50;pointer-events:none;display:none;padding:0;margin:0;min-height:0;max-width:none;gap:0;filter:drop-shadow(0 18px 40px rgba(0,0,0,.75)) drop-shadow(0 0 2px rgba(0,0,0,.6))';
    caixa.appendChild(L);
    let atual = null, toqueT = 0, toqueXY = null, segurou = false;
    const esconder = () => { atual = null; L.style.display = 'none'; L.innerHTML = ''; };
    const achar = (t) => {
      if (!t?.closest || !el.contains(t)) return null;
      const b = t.closest('.mv-b');
      const c = (b && b.querySelector('.card')) || t.closest('.card');
      return c && !c.classList.contains('back') ? c : null;
    };
    function mostrar(t) {
      const c = achar(t);
      if (!c) return esconder();
      if (c === atual) return;
      const cr = caixa.getBoundingClientRect(), r = c.getBoundingClientRect();
      if (!cr.width || !r.width) return esconder();
      const f = caixa.offsetWidth / cr.width; // px do painel por px da tela (a janela do app tem zoom)
      const W = caixa.offsetWidth, H = caixa.offsetHeight, m = 12;
      const top = (r.top - cr.top) * f, bot = (r.bottom - cr.top) * f, esq = (r.left - cr.left) * f, dir = (r.right - cr.left) * f;
      const cx = (esq + dir) / 2, cy = (top + bot) / 2;
      const kMax = Math.min(2.2, (W - 2 * m) / 200, (H - 2 * m) / 300);
      // onde cabe maior sem tapar a carta: acima, abaixo, à direita ou à esquerda dela
      const op = [
        ['cima', Math.min(kMax, (top - m - 8) / 300)], ['baixo', Math.min(kMax, (H - bot - m - 8) / 300)],
        ['dir', Math.min(kMax, (W - dir - m - 10) / 200)], ['esq', Math.min(kMax, (esq - m - 10) / 200)],
      ].sort((a, b) => b[1] - a[1])[0];
      const lado = op[1] >= 1.3 ? op[0] : null;
      const k = lado ? op[1] : kMax; // sem lugar livre: por cima mesmo (o clique passa)
      if (r.height * f >= 300 * k * 0.8) return esconder(); // já está grande
      const w = 200 * k, h = 300 * k;
      const x = lado === 'dir' ? dir + 10 : lado === 'esq' ? esq - 10 - w : cx - w / 2;
      const y = lado === 'cima' ? top - 8 - h : lado === 'baixo' ? bot + 8 : cy - h / 2;
      atual = c;
      L.innerHTML = `<div style="position:relative;width:${w}px;height:${h}px"><div style="position:absolute;left:0;top:0;width:200px;height:300px;transform:scale(${k});transform-origin:0 0">${c.outerHTML.replace(/transform:rotate\(180deg\)/g, '')}</div></div>`;
      L.style.left = Math.max(m, Math.min(W - w - m, x)) + 'px';
      L.style.top = Math.max(m, Math.min(H - h - m, y)) + 'px';
      L.style.display = 'block';
    }
    el.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'touch') return mostrar(ev.target);
      if (toqueXY && Math.hypot(ev.clientX - toqueXY[0], ev.clientY - toqueXY[1]) > 12) clearTimeout(toqueT);
    }, { passive: true });
    el.addEventListener('pointerleave', esconder);
    el.addEventListener('scroll', esconder, { passive: true });
    el.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType !== 'touch') return esconder();
      segurou = false; toqueXY = [ev.clientX, ev.clientY]; const t = ev.target; clearTimeout(toqueT);
      toqueT = setTimeout(() => { mostrar(t); segurou = !!atual; }, 380);
    }, true);
    const solta = (ev) => { if (ev.pointerType !== 'touch') return; clearTimeout(toqueT); toqueXY = null; if (segurou) { esconder(); setTimeout(() => { segurou = false; }, 400); } };
    el.addEventListener('pointerup', solta, true); el.addEventListener('pointercancel', solta, true);
    el.addEventListener('click', (ev) => { if (segurou) { segurou = false; ev.stopPropagation(); ev.preventDefault(); } }, true); // segurar pra ver não é clique
    el.addEventListener('contextmenu', (ev) => { if (segurou || toqueXY) ev.preventDefault(); }, true);
    return (el._mvLupa = esconder);
  }

  function desenhar(el, mandar) {
    lupa(el)(); // redesenhou: a carta ampliada pode não existir mais
    elAtual = el; mandarAtual = mandar;
    if (!e) { el.innerHTML = `${CSS}<div class="mv" style="align-items:center;justify-content:center;color:${K.suave}">Joining the game…</div>`; return; }
    const topo = el.scrollTop;
    const fase = e.fase;
    el.innerHTML = CSS + (fase === 'inicio' || !e.jog ? telaInicio() : fase === 'fim' ? telaFim() : telaJogo());
    el.scrollTop = topo;
    const q = (s) => el.querySelector(s);
    const redesenhar = () => { desenhar(el, mandar); olhando(mandar); };
    q('#mv-comecar')?.addEventListener('click', () => { mandar({ t: 'comecar' }); fecharPainel(); });
    q('#mv-nova')?.addEventListener('click', () => { mandar({ t: 'nova' }); fecharPainel(); });
    if (fase !== 'jogo' || !e.jog) return;

    const mao = e.jog[EU].mao || [];
    const c = mao.find((x) => x.id === sel);
    const custo = c ? custoDe(c, metade) : 0;

    el.querySelectorAll('[data-mao]').forEach((b) => b.addEventListener('click', () => {
      if (e.vez !== EU) return;
      const id = +b.dataset.mao;
      if (id === sel) limparSel();
      else if (sel == null) { limparSel(); sel = id; compra = []; }
      else if (paga.includes(id)) paga = paga.filter((x) => x !== id);
      else if (paga.length < custo) paga = [...paga, id];
      else { limparSel(); sel = id; }
      redesenhar();
    }));
    el.querySelectorAll('[data-metade]').forEach((b) => b.addEventListener('click', () => { metade = b.dataset.metade; lugar = null; paga = []; tatuPega = null; redesenhar(); }));
    el.querySelectorAll('[data-arv]').forEach((b) => b.addEventListener('click', () => { lugar = { i: +b.dataset.arv, l: b.dataset.lado }; redesenhar(); }));
    q('#mv-comprar')?.addEventListener('click', () => { if (compra.length) { mandar({ t: 'comprar', de: compra.slice() }); fecharPainel(); } });
    q('#mv-cancelar')?.addEventListener('click', () => { limparSel(); redesenhar(); });
    q('#mv-jogar')?.addEventListener('click', () => {
      if (!c) return;
      const m = { t: 'jogar', carta: c.id, metade, paga: paga.slice() };
      if (lugar) { m.arvore = lugar.i; m.lado = lugar.l; }
      if (tatuPega != null) m.pegar = tatuPega;
      mandar(m);
      fecharPainel();
    });
    q('#mv-largar')?.addEventListener('click', () => { if (c && confirm('Drop this card in the meadow? This uses your turn.')) { mandar({ t: 'descartar', carta: c.id }); fecharPainel(); } });
  }

  /** Compra marcada na mesa: só vale o que existe (ids da campina, monte até o que tem), até 2 e até caber na mão. */
  function compraValida(de) {
    if (!Array.isArray(de) || !e?.jog) return [];
    const lim = Math.min(2, 10 - (e.jog[EU].mao || []).length);
    const camp = new Set((e.campina || []).map((x) => x.id));
    const out = [];
    let nMonte = 0;
    for (const x of de) {
      if (out.length >= lim) break;
      if (x === 'monte') { if (nMonte < (e.monte || 0)) { nMonte++; out.push('monte'); } }
      else if (camp.has(+x) && !out.includes(+x)) out.push(+x);
    }
    return out;
  }

  window.nonoMaos = window.nonoMaos || {};
  window.nonoMaos.mata = {
    montar(el, mandar) {
      e = null; limparSel(); compra = []; erro = null; chave = ''; nonoFez = null; ultOlhando = '';
      if (erroT) clearTimeout(erroT);
      desenhar(el, mandar);
    },
    receber(el, m, mandar, ctx) {
      if (ctx) ctxAtual = ctx;
      if (m.t === 'erro') {
        erro = m.texto || 'That move is not allowed.';
        if (erroT) clearTimeout(erroT);
        erroT = setTimeout(() => { erro = null; if (elAtual) desenhar(elAtual, mandarAtual); }, 3500);
        if (e) desenhar(el, mandar);
        return;
      }
      if (m.t !== 'estado') return;
      e = m;
      // Mudou a mão, a campina, a vez ou a mata? A escolha em andamento não vale mais.
      const eu = m.jog?.[EU];
      const k = [(eu?.mao || []).map((x) => x.id).join(','), (m.campina || []).map((x) => x.id).join(','), m.vez, (eu?.mata || []).length, m.fase].join('|');
      if (k !== chave) { chave = k; limparSel(); compra = []; ultOlhando = ''; }
      if (m.fase !== 'jogo') nonoFez = null;
      else if (m.ultima && m.ultima.quem !== EU) nonoFez = textoUltima(m.ultima);
      else if (!nonoFez) { // reconectou depois da sua jogada: pega a última do Nono no registro
        const t = (m.log || []).slice().reverse().find((x) => /^(Nono|Tata) /.test(x));
        if (t) nonoFez = 'Nono ' + t.replace(/^(Nono|Tata) /, '').replace(/\.$/, '');
      }
      desenhar(el, mandar);
    },
    /** Clique na mesa (mata-tv.html?pc=1). */
    mesa(msg, ctx) {
      ctxAtual = ctx;
      const { mandar, el } = ctx;
      if (!e || !msg) return;
      if (msg.acao === 'comecar') { if (e.fase === 'inicio' || !e.jog) mandar({ t: 'comecar' }); return; }
      if (msg.acao === 'nova') { if (e.fase === 'fim') mandar({ t: 'nova' }); return; }
      if (e.fase !== 'jogo' || !e.jog || e.vez !== EU) return;
      if (msg.acao === 'marcar') {
        // marcou compra na mesa: a carta escolhida pra jogar (se tinha) sai
        limparSel(); compra = compraValida(msg.de);
        desenhar(el, mandar); olhando(mandar);
        return;
      }
      if (msg.acao === 'comprar') {
        const de = compraValida(msg.de ?? compra);
        if (!de.length) return;
        limparSel(); compra = de;
        mandar({ t: 'comprar', de: de.slice() });
        ctx.painel(false);
        desenhar(el, mandar);
        return;
      }
      if (msg.acao === 'tatu') {
        const mao = e.jog[EU].mao || [];
        const c = mao.find((x) => x.id === sel);
        const sp = c && c.k !== 'arv' ? (metade === 'b' ? c.b : c.a) : null;
        const id = +msg.id;
        if (sp !== 'tatu' || !(e.campina || []).some((x) => x.id === id)) return;
        tatuPega = tatuPega === id ? null : id;
        desenhar(el, mandar); olhando(mandar);
        ctx.painel(true); // a jogada termina no painel (lugar, pagamento, Encaixar)
      }
    },
  };
})();
