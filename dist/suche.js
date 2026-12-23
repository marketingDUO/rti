const q=document.querySelector('#query'),out=document.querySelector('#results')
q.oninput=()=>{
 let term=q.value.trim().toLowerCase()
 out.replaceChildren()
 if(!term)return
 seiten.forEach((s,i)=>{
 let j=s.toLowerCase().indexOf(term)
 if(j<0)return
 let a=document.createElement('a');a.href='dokumente/katalog.pdf?v=hcg26#page='+(i+1)
 a.textContent='Seite '+(i+1)+' · … '+s.slice(Math.max(0,j-34),j+75)+' …';out.append(a)
 })
 if(!out.children.length)out.textContent='Keine Treffer. Versuchen Sie eine andere Schreibweise.'
}
