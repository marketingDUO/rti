const field=document.querySelector('#q'),sel=document.querySelector('#typ')
function filter(){
 let n=0
 document.querySelectorAll('.card').forEach(el=>{
 el.hidden=(sel.value&&el.dataset.type!==sel.value)||!field.value.toLowerCase().trim().split(/\s+/).every(w=>el.textContent.toLowerCase().includes(w))
 if(!el.hidden){n++;const d=el.querySelector('.vari');if(d)d.open=/[0-9]/.test(field.value)}
 })
 document.querySelector('#count').textContent=n+(n===1?' Produkt':' Produkte')
 document.querySelector('#empty').hidden=!!n
}
field.oninput=sel.onchange=filter;filter()
