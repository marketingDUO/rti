(()=>{
const block=document.getElementById('anfrage'),form=block.querySelector('form'),fields=form.elements,params=new URLSearchParams(location.search);
const product=window.auswahl.find(x=>x.id===params.get('artikel')?.replace(/^hypool-/,'highclean-')), brand=window.marken[params.get('marke')];
const type=params.get('anfrage')==='bestellung'?'Artikelanfrage':'Beratungsanfrage';
if(product||typeof brand==='string'){
 const item=product?product.name:brand;
 document.getElementById('formtitle').textContent=type;
 document.getElementById('context').textContent=item;
 fields.Artikel.disabled=false;fields.Artikel.value=item;fields.subject.value=type+' | '+item;
 if(product){
  document.getElementById('variant').hidden=false;document.getElementById('qty').hidden=false;
  fields.Variante.disabled=fields.Menge.disabled=false;
  if(product.variants.length>1)fields.Variante.add(new Option('Noch offen','Noch offen'));
  for(const v of product.variants)fields.Variante.add(new Option(v,v))
 }
}
const btn=form.querySelector('button'),status=form.querySelector('[role=status]');
form.addEventListener('submit',async e=>{
 e.preventDefault();if(btn.disabled)return;
 btn.disabled=true;status.textContent='Anfrage wird gesendet …';
 try{
  const result=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(form)});
  if(!result.ok)throw Error();
  status.textContent='Vielen Dank! Ihre Anfrage wurde übermittelt.';form.reset();btn.hidden=true
 }catch{
  status.textContent='Der Versand ist fehlgeschlagen. Bitte versuchen Sie es erneut oder schreiben Sie an info@rti-berlin.de.';btn.disabled=false
 }
})
})();
