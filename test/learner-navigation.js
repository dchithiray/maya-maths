(function(){
 'use strict';
 function element(tag,text,className){const node=document.createElement(tag);if(text!==null)node.textContent=text;if(className)node.className=className;return node;}
 function addStyles(){
  if(document.getElementById('mayaCompletionStyles'))return;
  const style=element('style',null);style.id='mayaCompletionStyles';style.textContent='.maya-completion{text-align:left;margin-top:22px;padding-top:18px;border-top:1px solid #d8e4ed;font:16px/1.5 "Trebuchet MS",Arial,sans-serif;color:#17324d}.maya-completion h3{font-size:1.25rem;margin:0 0 12px}.maya-completion-next-name{margin:10px 0 18px;font-weight:800}.maya-completion-actions{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap}.maya-completion button{font:inherit;font-weight:800;min-height:46px;padding:12px 18px;border-radius:11px;cursor:pointer;border:1px solid #91aaa8;background:#fff;color:#17324d}.maya-completion .maya-completion-next,.maya-completion .maya-completion-primary,.maya-completion .maya-completion-retry{background:#347fb8;border-color:#347fb8;color:#fff}.maya-completion [hidden]{display:none!important}.maya-completion button:disabled{opacity:.5;cursor:default}.maya-completion-status{margin:12px 0;color:#9b3340}@media(max-width:600px){.maya-completion-actions button{flex:1;min-width:145px}}';document.head.append(style);
 }
 function renderCompletion({container,subject,lessonId=null,save=async()=>{}}){
  addStyles();container.querySelector('.maya-completion')?.remove();
  const panel=element('section',null,'maya-completion');panel.setAttribute('aria-label','Continue your assigned exercises');
  const prompt=element('h3','Saving your completed exercise…'),nextName=element('p','', 'maya-completion-next-name'),status=element('p','', 'maya-completion-status');status.setAttribute('role','status');
  prompt.setAttribute('tabindex','-1');
  const actions=element('div',null,'maya-completion-actions'),home=element('button','Back to my lessons','maya-completion-home'),yes=element('button','Yes, continue','maya-completion-next'),retry=element('button','Try saving again','maya-completion-retry');
  for(const button of [home,yes,retry])button.type='button';home.disabled=true;yes.disabled=true;retry.hidden=true;
  actions.append(home,yes,retry);panel.append(prompt,nextName,status,actions);container.append(panel);
  let busy=false,next=null,ready=false;
  async function prepare(){
   if(busy)return;busy=true;retry.hidden=true;home.disabled=true;yes.disabled=true;status.textContent='';
   try{
    await save();ready=true;
    try{next=await window.MayaCloud.nextAssignedActivity({subject,lessonId});}
    catch(error){next=null;prompt.textContent='Your exercise is complete.';nextName.textContent='';status.textContent='The next exercise could not be loaded. You can go back to your lessons.';yes.hidden=true;home.disabled=false;home.classList.add('maya-completion-primary');busy=false;return;}
    prompt.textContent=next?'Would you like to continue to your next assigned exercise?':'All your assigned exercises are complete!';
    nextName.textContent=next?'Next: '+next.subjectTitle+' · '+next.title:'';yes.hidden=!next;yes.disabled=!next;home.disabled=false;home.classList.toggle('maya-completion-primary',!next);prompt.focus?.({preventScroll:true});
   }catch(error){ready=false;prompt.textContent='Your exercise is complete.';status.textContent='Your work could not be saved yet. Check your connection and try again.';yes.hidden=true;retry.hidden=false;}
   busy=false;
  }
  async function navigate(continueProgramme){
   if(busy||!ready)return;busy=true;home.disabled=true;yes.disabled=true;status.textContent='';
   try{await save();if(continueProgramme){const latest=await window.MayaCloud.nextAssignedActivity({subject,lessonId});location.href=latest?.url||'learner.html';}else location.href='learner.html';}
   catch(error){status.textContent='Your work could not be saved or the next exercise could not be opened. Please try again.';home.disabled=false;yes.disabled=!next;}
   busy=false;
  }
  yes.onclick=()=>navigate(true);home.onclick=()=>navigate(false);retry.onclick=prepare;
  const completion=prepare();return {panel,ready:completion};
 }
 window.MayaLearnerNavigation={renderCompletion};
})();
