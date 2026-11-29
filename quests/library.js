(function(){
 'use strict';
 const form=document.getElementById('libraryFilters');
 if(!form)return;
 const course=document.getElementById('questCourse'),type=document.getElementById('questType'),search=document.getElementById('questSearch');
 const cards=[...document.querySelectorAll('#questCards [data-course]')].map(node=>({node,text:node.textContent.toLocaleLowerCase()}));
 const valid=(select,value)=>[...select.options].some(option=>option.value===value)?value:'';
 function apply(writeUrl){
  const words=search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);let shown=0;
  cards.forEach(({node,text})=>{node.hidden=!!((course.value&&node.dataset.course!==course.value)||(type.value&&node.dataset.type!==type.value)||!words.every(word=>text.includes(word)));if(!node.hidden)shown++;});
  document.getElementById('questCount').textContent=shown+' '+(shown===1?'activity':'activities')+' with web and PDF versions.';
  document.getElementById('noQuests').hidden=shown!==0;
  if(writeUrl){const url=new URL(location.href);for(const [key,value]of [['course',course.value],['type',type.value],['q',search.value.trim()]])value?url.searchParams.set(key,value):url.searchParams.delete(key);history.replaceState(null,'',url);}
 }
 function restore(){const params=new URLSearchParams(location.search);course.value=valid(course,params.get('course')||'');type.value=valid(type,params.get('type')||'');search.value=params.get('q')||'';apply(false);}
 form.hidden=false;restore();
 form.addEventListener('submit',event=>{event.preventDefault();apply(true);});
 course.addEventListener('change',()=>apply(true));type.addEventListener('change',()=>apply(true));search.addEventListener('input',()=>apply(true));
 document.getElementById('clearFilters').addEventListener('click',()=>{course.value='';type.value='';search.value='';apply(true);course.focus();});
 addEventListener('popstate',restore);
})();
