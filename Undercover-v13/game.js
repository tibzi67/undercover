'use strict';
const app=document.querySelector('#app'), rules=document.querySelector('#rules');
const words={
"Nourriture":[["Pizza","Tarte"],["Croissant","Pain au chocolat"],["Citron","Orange"],["Café","Thé"],["Fromage","Beurre"],["Riz","Pâtes"],["Fraise","Framboise"],["Crêpe","Gaufre"],["Sushi","Maki"],["Chocolat","Caramel"],["Burger","Sandwich"],["Soupe","Bouillon"],["Pêche","Abricot"],["Glace","Sorbet"],["Sel","Poivre"],["Menthe","Basilic"],["Pastèque","Melon"],["Miel","Confiture"],["Tacos","Burrito"],["Muffin","Gâteau individuel décoré"]],
"Animaux":[["Chat","Chien"],["Renard","Loup"],["Dauphin","Baleine"],["Abeille","Guêpe"],["Lion","Tigre"],["Crocodile","Alligator"],["Poule","Canard"],["Panda","Koala"],["Cheval","Zèbre"],["Grenouille","Crapaud"],["Pieuvre","Calamar"],["Aigle","Faucon"],["Lapin","Lièvre"],["Souris","Rat"],["Pingouin","Manchot"],["Hibou","Chouette"],["Chèvre","Mouton"],["Éléphant","Rhinocéros"]],
"Objets":[["Crayon","Stylo"],["Fourchette","Cuillère"],["Canapé","Fauteuil"],["Valise","Sac à dos"],["Montre","Horloge"],["Miroir","Vitre"],["Parapluie","Parasol"],["Coussin","Oreiller"],["Livre","Cahier"],["Bouteille","Gourde"],["Casque","Écouteurs"],["Lampe","Bougie"],["Écharpe","Foulard"],["Voiture","Camion"],["Tasse","Verre"],["Brosse","Peigne"],["Clé","Cadenas"],["Tablette","Ordinateur"]],
"Lieux & voyages":[["Plage","Piscine"],["Montagne","Colline"],["Forêt","Jungle"],["Musée","Galerie"],["Cinéma","Théâtre"],["Gare","Aéroport"],["Paris","Londres"],["Hôtel","Auberge"],["Île","Péninsule"],["Restaurant","Café"],["École","Université"],["Marché","Supermarché"],["Lac","Étang"],["Désert","Savane"],["Port","Marina"],["Château","Palais"],["Stade","Gymnase"]],
"Loisirs & sports":[["Football","Rugby"],["Ski","Surf des neiges"],["Basket","Volley"],["Natation","Plongée"],["Piano","Guitare"],["Danse","Gymnastique"],["Photo","Vidéo"],["Nuit sous la tente","Randonnée"],["Dessin","Peinture"],["Tennis","Badminton"],["Boxe","Karaté"],["Échecs","Dames"],["Patinage","Patins à roulettes"],["Roman","BD"],["Série","Film"],["Puzzle","Lego"],["Concert","Festival"]]
};
Object.assign(words,decks);
const allPairs=Object.entries(words).filter(([k])=>k!==adult&&k!==junior).flatMap(([,pairs])=>pairs);
const icons=['🎲','⚽','🍔','🤙','📱','🎧','🎮','🎒','🐾','🔑','🌍','🏀','🧸','🔞'];
const categories=[mix,'Joueurs de foot','Nourriture','Entre potes','Sur les réseaux','Rap & musique','Jeux vidéo','Au collège','Animaux','Objets','Lieux & voyages','Loisirs & sports',junior,adult];
let hardBag=[];let consent=false,step=1;

let setup={names:['','','',''],under:1,white:0,category:mix,seconds:120},game=null,tick=null,lastPair=null;
try{const s=JSON.parse(localStorage.getItem('motmasque-setup'));if(s&&Array.isArray(s.names)&&s.names.length>=3&&s.names.length<=20)setup={...setup,...s}}catch{}
setup.names=setup.names.slice(0,10);
if(!categories.includes(setup.category)||setup.category===adult)setup.category=mix;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>{try{localStorage.setItem('motmasque-setup',JSON.stringify({...setup,category:setup.category===adult?mix:setup.category}))}catch{}};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const alive=()=>game.players.filter(p=>p.alive);
const maxIntruders=()=>Math.floor((setup.names.length-1)/2);
const roleLabel=p=>p.role==='civil'?'Civil':p.role==='under'?'Menteur':'Mr. White';
const cls=p=>p.role==='civil'?'good':'bad';
const initial=p=>esc(p.name.slice(0,2).toUpperCase());
const btn=(label,action,style='primary')=>'<button class="'+style+'" data-action="'+action+'">'+label+'</button>';
const person=(p,extra='',classes='')=>'<div class="person '+classes+'"><span class="avatar">'+initial(p)+'</span><span>'+esc(p.name)+'</span>'+extra+'</div>';
const title=(phase,headline,sub='')=>'<div class="phase">'+phase+'</div><h1>'+headline+'</h1>'+(sub?'<p>'+sub+'</p>':'');
const stage=(content,progress='')=>'<div class="stage">'+progress+'<section class="panel">'+content+'</section></div>';
const progress=(phase,i,n)=>'<div class="progress-label"><span>'+phase+'</span><span>'+i+' / '+n+'</span></div><div class="progress"><div class="fill" style="width:'+100*i/n+'%"></div></div>';
function stopTimer(){if(tick){clearInterval(tick);tick=null}}
const spareNames=[];
function nameRow(name,i,n){
 if(window.matchMedia?.('(pointer:coarse),(max-width:700px)').matches && typeof HTMLDialogElement!=='undefined' && HTMLDialogElement.prototype.showModal)
   return `<div class="name-row"><span class="avatar">${i+1}</span><button type="button" class="editName" data-player="${i}" aria-label="Modifier le prénom du joueur ${i+1}"><span>${esc(name)}</span></button></div>`;
 return `<label class="name-row"><span class="avatar">${i+1}</span><input aria-label="Prénom du joueur ${i+1}" maxlength="24" data-name="${i}" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="${i===n-1?'done':'next'}" placeholder="Joueur ${i+1}" value="${esc(name)}" autocomplete="off"></label>`}
function selectSize(n){
 if(game||step!==1||!Number.isInteger(n)||n<3||n>10||n===setup.names.length)return;
 const list=app.querySelector('.names');
 const previous=setup.names.length;
 for(let i=previous-1;i>=n;i--){
   spareNames[i]=setup.names.pop();
   list.lastElementChild.remove();
 }
 for(let i=previous;i<n;i++){
   const name=spareNames[i]||'';
   setup.names.push(name);
   list.insertAdjacentHTML('beforeend',nameRow(name,i,n));
 }
 list.querySelectorAll('input').forEach((input,i)=>input.setAttribute('enterkeyhint',i===n-1?'done':'next'));
 app.querySelectorAll('[data-action="size"]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.id)===n)));
 app.querySelector('#error').classList.add('hidden');
 setup.under=Math.max(1-setup.white,Math.min(setup.under,maxIntruders()-setup.white));
 save();
}
function renderSetup(){
  stopTimer();game=null;setup.white=setup.white?1:0;
  setup.under=Math.max(1-setup.white,Math.min(setup.under,maxIntruders()-setup.white));
  const options=Array.from({length:maxIntruders()+1-setup.white},(_,n)=>n).filter(n=>n||setup.white);
  const control=(arr,action,current)=>'<div class="choices">'+arr.map(n=>'<button data-action="'+action+'" data-id="'+n+'" aria-pressed="'+(current===n)+'">'+n+'</button>').join('')+'</div>';
  const n=setup.names.length,c=n-setup.under-setup.white;
  const roster=setup.names.map((name,i)=>nameRow(name,i,n)).join('');
  const summary=`${c} civils · ${setup.under} menteur${setup.under>1?'s':''}${setup.white?' · 1 Mr. White':''}`;
  const content=step===1?`<h1>Vous êtes combien ?</h1>${control([3,4,5,6,7,8,9,10],'size',n)}<h2>Prénoms <small>facultatif</small></h2><div class="names">${roster}</div>`:
  step===2?`<h1>Qui va bluffer ?</h1><p>À ${n}, vous pouvez avoir ${maxIntruders()} intrus maximum, Mr. White compris.</p>
  <div class="setting row"><div><strong>Mr. White</strong><p class="hint">Il joue sans mot.</p></div><button class="toggle" role="switch" aria-label="Mr. White" aria-checked="${!!setup.white}" data-action="white"><i></i></button></div>
  <div class="setting"><strong>Nombre de menteurs</strong><p class="hint">Ils reçoivent un mot différent de celui des civils.</p>${control(options,'liars',setup.under)}</div>
  <div class="setting"><strong>${c} civils</strong><p class="hint">Ils ont tous le même mot.</p></div>
  <label for="seconds">Chrono de discussion</label><select class="select" id="seconds">${[[0,'Sans limite'],[60,'1 minute'],[120,'2 minutes'],[180,'3 minutes'],[300,'5 minutes']].map(([v,l])=>`<option value="${v}" ${v===setup.seconds?'selected':''}>${l}</option>`).join('')}</select>`:
  `<h1>Choisis un thème</h1><p>${summary}</p><div class="packs">${categories.map((k,i)=>`<button data-action="theme" data-id="${i}" aria-pressed="${setup.category===k}"><span aria-hidden="true">${icons[i]}</span>${k===mix?'Tout public':k===adult?'Sans filtre 18+':k}</button>`).join('')}</div>`;
  app.innerHTML=`<section class="wizard"><nav>${['Joueurs','Rôles','Thème'].map((l,i)=>`<span class="${step===i+1?'here':''}">${i+1}. ${l}</span>`).join('')}</nav><div class="panel">${content}<div id="error" class="error hidden" role="alert"></div></div><div class="dock">${step===3?`<p>${setup.category} · ${n} joueurs</p>`:''}<div class="row">${step>1?btn('Retour','back','secondary'):''}${step===3?btn('Distribuer les mots','start'):btn(step===1?'Choisir les rôles':'Choisir le thème','forward')}</div></div></section>`;save();
}
function moveStep(delta){
 if(step===1&&delta>0){
 const names=setup.names.map((n,i)=>(n.trim()||'Joueur '+(i+1)).toLocaleLowerCase());
 if(new Set(names).size!==names.length){const e=document.querySelector('#error');e.textContent='Deux joueurs ont le même prénom. Ajoute une initiale.';e.classList.remove('hidden');return}
 }
 step+=delta;renderSetup();window.scrollTo(0,0)
}
function startGame(){
 if(setup.under+setup.white===0){const e=document.querySelector('#error');if(e){e.textContent='Choisis au moins un menteur ou un Mr. White.';e.classList.remove('hidden')}return;}
 const names=setup.names.map((n,i)=>n.trim()||'Joueur '+(i+1));
 if(new Set(names.map(n=>n.toLocaleLowerCase())).size!==names.length){const e=document.querySelector('#error');if(e){e.textContent='Chaque joueur doit avoir un nom différent.';e.classList.remove('hidden')}return;}
 if(setup.category===adult&&!consent)return;
 const pairs=words[setup.category]||allPairs;const options=pairs.filter(p=>p!==lastPair);if(setup.category===adult){
 if(!hardBag.length){hardBag=shuffle(pairs);if(hardBag.at(-1)===lastPair)hardBag.unshift(hardBag.pop())}
 lastPair=hardBag.pop();
 }else lastPair=options[Math.floor(Math.random()*options.length)]||pairs[0];const [civil,under]=shuffle(lastPair);
 const roles=shuffle([...Array(setup.under).fill('under'),...Array(setup.white).fill('white'),...Array(names.length-setup.under-setup.white).fill('civil')]);
 game={pair:lastPair,players:names.map((name,i)=>({name,id:i,role:roles[i],alive:true})),civil,under,index:0,phase:'handoff',round:1};render();
}
function beginRound(){stopTimer();game.phase='discussion';game.order=shuffle(alive());if(game.round===1&&game.order[0].role==='white')game.order.push(game.order.shift());game.remaining=Number(setup.seconds);game.startedAt=null;render()}
function timerText(){return Math.floor(game.remaining/60).toString().padStart(2,'0')+':'+(game.remaining%60).toString().padStart(2,'0')}
function beginVote(){
 stopTimer();game.phase='votehandoff';game.voters=shuffle(alive());
 game.tied=false;game.eliminated=null;
 game.voteIndex=0;game.votes={};game.selected=null;render()
}
function submitVote(){
 if(game.phase!=='vote'||game.selected===null)return;
 const target=alive().find(x=>x.id===game.selected);
 if(!target||target===game.voters[game.voteIndex])return;
 game.votes[target.id]=(game.votes[target.id]||0)+1;
 game.selected=null;game.voteIndex++;
 const votes=p=>game.votes[p.id]||0;
 const sorted=alive().sort((a,b)=>votes(b)-votes(a));
 if(game.voteIndex<game.voters.length){game.phase='votehandoff';render();return}
 game.tied=votes(sorted[0])===votes(sorted[1]);
 game.eliminated=game.tied?null:sorted[0];
 if(game.eliminated)game.eliminated.alive=false;
 game.phase='result';render();
}
function outcome(){
 const remaining=alive();
 const civilians=remaining.filter(p=>p.role==='civil').length;
 const intruders=remaining.length-civilians;
 return {intruders,winner:!intruders?'Les civils':civilians<=1?'Les intrus':null};
}
function resolveRound(){
 if(game.eliminated?.role==='white'&&!game.guessDone){game.phase='guess';render();return}
 const {winner}=outcome();
 if(winner){game.winner=winner;game.phase='end';render();return}
 game.round++;game.guessDone=false;game.eliminated=null;beginRound();
}
function normalize(x){return x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/[-’']/g,' ').replace(/\s+/g,' ')}
function render(){
 if(!game){renderSetup();return}
 const p=game.players[game.index];let html='';
 switch(game.phase){
 case 'handoff':html=stage(title('Distribution secrète','À toi, '+esc(p.name)+' !','Passez le téléphone à cette personne. Les autres, détournez le regard !')+'<div class="concealed">••••••</div>'+btn('Découvrir mon mot','reveal'),progress('Distribution',game.index+1,game.players.length));break;
 case 'reveal':{
 const secret=p.role==='civil'?game.civil:p.role==='under'?game.under:null;
 const explanation=secret?definitions[game.pair.join('|')][game.pair.indexOf(secret)]:'';
 const card=`<div class="secret-card reveal ${secret?'':'white'}"><small>${secret?'TON MOT SECRET':'MR. WHITE'}</small><strong>${esc(secret||'Aucun mot')}</strong>${secret?'<span class="meaning">'+esc(explanation)+'.</span>':''}</div>`;
 html=stage(title('Pour tes yeux uniquement',esc(p.name),secret?'Mémorise ce mot. Ne le montre à personne.':'Tu es Mr. White. Écoute les indices et improvise !')+card+btn(game.index===game.players.length-1?'Cacher et commencer les indices':'Cacher mon mot','nextword'),progress('Distribution',game.index+1,game.players.length));break}
 case 'discussion':html=stage(title('Tour '+game.round,game.round===1?'Place aux indices':'Un nouvel indice chacun',game.round===1?'À tour de rôle, décrivez votre mot en un seul indice. Ne prononcez pas le mot secret.':'Gardez les mêmes mots. Donnez un indice différent du tour précédent, puis votez à nouveau.')+(setup.seconds?'<div class="timer" id="timer">'+timerText()+'</div><div class="timer-actions">'+btn(game.startedAt?'Pause':'Démarrer le chrono','timer','secondary')+btn('Réinitialiser','resetTimer','secondary')+'</div>':'')+'<div class="status"><strong>Ordre de parole</strong> · '+game.order.length+' joueurs en jeu</div><div class="player-list">'+game.order.map((p,i)=>person(p,i===0?'<span class="pill">Commence</span>':'')).join('')+'</div>'+btn(game.round===1?'Passer au vote':'Revoter','startvote')+ '<p class="vote-note">La personne qui reçoit le plus de voix sort du jeu.</p>');break;
 case 'votehandoff':{const v=game.voters[game.voteIndex];html=stage(title('Vote secret','À toi, '+esc(v.name)+' !','Prends le téléphone. Les autres ne doivent pas voir ton vote.')+''+btn('Choisir mon suspect','showvote'),progress('Vote secret',game.voteIndex+1,game.voters.length));break}
 case 'vote':{const v=game.voters[game.voteIndex];html=stage(title('Vote secret','Qui est l’intrus ?','Choisis un suspect, '+esc(v.name)+'.')+'<div class="player-list">'+alive().filter(p=>p!==v).map(p=>'<button class="person '+(game.selected===p.id?'selected':'')+'" data-action="selectvote" data-id="'+p.id+'" aria-pressed="'+(game.selected===p.id)+'"><span class="avatar">'+initial(p)+'</span><span>'+esc(p.name)+'</span>'+(game.selected===p.id?'<span class="pill">Choisi</span>':'')+'</button>').join('')+'</div><button class="primary fixedvote" data-action="confirmvote" '+(game.selected===null?'disabled':'')+'>Confirmer mon vote</button>',progress('Vote secret',game.voteIndex+1,game.voters.length));break}
 case 'result':{
 const e=game.eliminated,white=e?.role==='white',players=[...alive(),...(e?[e]:[])].sort((a,b)=>(game.votes[b.id]||0)-(game.votes[a.id]||0));
 const count=x=>(game.votes[x.id]||0)+' vote'+((game.votes[x.id]||0)>1?'s':'');
 const {intruders:bad,winner:finished}=outcome();
 const next=!e?'Revoter':white?'Deviner le mot':finished?'Voir le gagnant':'Nouveaux indices · Tour '+(game.round+1);
 const info=white?`Passez le téléphone à <b>${esc(e.name)}</b>. Une seule chance de deviner le mot des civils pour gagner.`:!e?'<b>'+players.filter(x=>game.votes[x.id]===game.votes[players[0].id]).map(x=>esc(x.name)).join(' · ')+'</b><br>Chaque personne à égalité donne un indice de plus. Ensuite, tout le monde revote.':finished?(bad?'Il ne reste qu’un civil.':'Vous avez trouvé tous les intrus !'):`${e.role==='civil'?'Raté, c’était un civil !':'Un menteur démasqué !'} Il reste ${bad} intrus. Les ${alive().length} joueurs encore en jeu donnent un nouvel indice, puis revotent.`;
 html=stage(`<div class="phase">Vote · Tour ${game.round}</div><h1>${e?esc(e.name)+' sort du jeu':'Égalité !'}</h1>${e?`<div class="role ${cls(e)}">${roleLabel(e)} · ${count(e)}</div>`:''}<p>${info}</p>${btn(next,'resolve')}<details><summary>Détail des votes</summary><p class="vote-note">${game.voteIndex} joueurs ont voté.</p><div class="player-list">${players.map(x=>person(x,'<span class="score">'+count(x)+'</span>')).join('')}</div></details>`);break}
 case 'guess':html=stage(title('Mr. White · Dernière chance',esc(game.eliminated.name)+', quel est le mot des civils ?','Une seule réponse. Si tu trouves, tu gagnes la partie.')+'<form id="guessForm"><input class="guess-input" id="guess" maxlength="60" placeholder="Ton hypothèse" aria-label="Mot secret supposé" required autocomplete="off"><div style="height:16px"></div><button class="primary" type="submit">Valider mon mot</button></form>');break;
 case 'wrong':html=stage(title('Dernière chance','Raté !','Ce n’était pas le mot des civils.')+btn(outcome().winner?'Voir le gagnant':'Nouveaux indices · Tour '+(game.round+1),'resolve'));break;
 case 'end':html=stage(title('Partie terminée','✦ '+(game.winner==='Mr. White'?esc(game.eliminated.name)+' gagne en tant que Mr. White':esc(game.winner)+' gagnent')+' !','Les secrets sont révélés.')+'<div class="secret-card reveal"><small>MOT DES CIVILS</small><strong>'+esc(game.civil)+'</strong></div>'+(setup.under?'<div class="status"><strong>Mot des menteurs :</strong> '+esc(game.under)+'</div>':'')+'<div class="player-list results">'+game.players.map(p=>person(p,'<span class="role '+cls(p)+'">'+roleLabel(p)+'</span>',p.alive?'':'out')).join('')+'</div><div class="buttons">'+btn('Rejouer avec les mêmes joueurs','replay')+btn('Nouvelle configuration','setup','secondary')+'</div>');break;
 }
 app.innerHTML=html;window.scrollTo(0,0);
}
app.addEventListener('input',e=>{if(e.target.dataset.name!==undefined){setup.names[Number(e.target.dataset.name)]=e.target.value;save()}});
app.addEventListener('change',e=>{if(e.target.id==='category')setup.category=e.target.value;if(e.target.id==='seconds')setup.seconds=Number(e.target.value);save()});
app.addEventListener('submit',e=>{if(e.target.id==='guessForm'){e.preventDefault();const g=document.querySelector('#guess').value;if(normalize(g)===normalize(game.civil)){game.winner='Mr. White';game.phase='end'}else{game.guessDone=true;game.phase='wrong'}render()}});
app.addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;const d=b.dataset;switch(d.action){
 case 'forward':moveStep(1);break;
 case 'back':moveStep(-1);break;
 case 'size':selectSize(Number(d.id));break;
 case 'remove':if(setup.names.length>3){setup.names.splice(Number(d.id),1);renderSetup()}break;
 case 'white':setup.white=1-setup.white;renderSetup();break;
 case 'liars':setup.under=Number(d.id);renderSetup();break;
 case 'theme':{const k=categories[Number(d.id)];if(k===adult&&!consent){document.querySelector('#age').showModal();break}consent=k===adult;setup.category=k;renderSetup();break}
 case 'start':startGame();break;
 case 'reveal':game.phase='reveal';render();break;
 case 'nextword':game.index++;if(game.index>=game.players.length)beginRound();else{game.phase='handoff';render()}break;
 case 'timer':if(game.startedAt){game.startedAt=null;stopTimer();render()}else if(game.remaining>0){game.startedAt=Date.now();const initial=game.remaining;render();tick=setInterval(()=>{game.remaining=Math.max(0,initial-Math.floor((Date.now()-game.startedAt)/1000));const t=document.querySelector('#timer');if(t)t.textContent=timerText();if(game.remaining<=0){stopTimer();game.startedAt=null;render()}},200)}break;
 case 'resetTimer':stopTimer();game.startedAt=null;game.remaining=Number(setup.seconds);render();break;
 case 'startvote':beginVote();break;
 case 'showvote':game.phase='vote';render();break;
 case 'selectvote':game.selected=Number(d.id);app.querySelectorAll('[data-action="selectvote"]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});const submit=app.querySelector('[data-action="confirmvote"]');submit.disabled=false;submit.textContent='Voter contre '+game.players[game.selected].name;break;
 case 'confirmvote':submitVote();break;
 case 'resolve':if(game.phase==='result'&&game.tied)beginVote();else resolveRound();break;
 case 'replay':startGame();break;
 case 'setup':resetAge();renderSetup();break;
}});
function resetAge(){step=1;window.scrollTo(0,0);consent=false;if(setup.category===adult)setup.category=mix}
document.querySelector('#age').onclose=function(){if(this.returnValue==='yes'){this.returnValue='';setup.category=adult;consent=true;renderSetup()}};
document.querySelector('#rulesBtn').onclick=()=>rules.showModal();document.querySelector('#closeRules').onclick=()=>rules.close();document.querySelector('#home').onclick=()=>{if(!game||game.phase==='end'||confirm('Quitter la partie en cours ?')){resetAge();renderSetup()}};
renderSetup();
