document.querySelectorAll('[data-replay]').forEach(b=>b.addEventListener('click',()=>{const a=document.getElementById(b.dataset.replay);a.currentTime=0;a.play().catch(()=>{});}));
