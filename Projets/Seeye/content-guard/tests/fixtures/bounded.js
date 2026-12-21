document.querySelector('#replace').onclick = () => { const el=document.querySelector('#probe');el.dataset.asset=el.dataset.asset==='allow'?'restricted':'allow'; };
document.querySelector('#revision').onclick = () => { document.querySelector('#probe').dataset.revision=crypto.randomUUID(); };
document.querySelector('#swap').onclick = () => { const el=document.querySelector('#probe');const next=document.createElement('figure');next.id='probe';next.dataset.bound='';next.dataset.asset='allow';next.innerHTML='<output>starting</output>';el.replaceWith(next); };
