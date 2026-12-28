(() => {
 const root=document.getElementById('app');
 const editor=document.getElementById('editor');
 const field=document.getElementById('firstName');
 const next=document.getElementById('nextName');
 let current;
 function edit(i){
   current=i;
   document.getElementById('playerTitle').textContent='Prénom du joueur '+(i+1)+' sur '+setup.names.length;
   field.value=setup.names[i];
   field.placeholder='Joueur '+(i+1);
   next.hidden=i===setup.names.length-1;
   field.enterKeyHint=next.hidden?'done':'next';
   if(!editor.open)editor.showModal();
   field.focus({preventScroll:true});
   field.select();
 }
 function advance(){
   if(current+1<setup.names.length)edit(current+1);
   else editor.close();
 }
 root.addEventListener('click',e=>{
   const button=e.target.closest('button[data-player]');
   if(button)edit(Number(button.dataset.player));
 });
 field.addEventListener('input',()=>{
   setup.names[current]=field.value;
   root.querySelector('[data-player="'+current+'"] span').textContent=field.value;
   save();
 });
 field.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.isComposing){e.preventDefault();advance()}
 });
 next.addEventListener('mousedown',e=>e.preventDefault());
 next.addEventListener('click',advance);
 document.getElementById('finishName').addEventListener('click',()=>editor.close());
 editor.addEventListener('click',e=>{
   if(e.target!==editor)return;
   const r=editor.getBoundingClientRect();
   if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)editor.close();
 });
 root.addEventListener('keydown',e=>{
   if(e.key!=='Enter'||e.isComposing||!e.target.matches('input[data-name]'))return;
   e.preventDefault();
   const following=root.querySelector('input[data-name="'+(Number(e.target.dataset.name)+1)+'"]');
   if(following)following.focus();
   else e.target.blur();
 });
})();
