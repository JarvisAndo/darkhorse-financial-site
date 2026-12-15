/* Dark Horse Financial: "Apply Online" gate.
   1) Captures the borrower's name/contact and notifies Jarvis (Google Apps Script web app).
   2) Tells the borrower to pick Chad Russell as loan officer.
   3) Opens the partner application. The borrower is never blocked if the alert fails. */
(function(){
  // Alert endpoint comes from /assets/lead-submit.js (window.DHF_LEADS_URL).
  var APPLY_URL = 'https://borrower.crebrid.com/application/';
  var REP = 'Chad Russell';

  var css = '.ag-back{position:fixed;inset:0;background:rgba(14,16,20,.72);display:none;align-items:center;justify-content:center;z-index:100;padding:16px}'+
  '.ag-back.on{display:flex}.ag{background:#fff;border-radius:12px;max-width:520px;width:100%;max-height:92vh;overflow:auto;padding:28px;font-family:Inter,system-ui,sans-serif;color:#0E1014;position:relative}'+
  '.ag h2{font-family:Montserrat,sans-serif;font-weight:800;font-size:24px;margin:0 0 8px}.ag p{color:#5C5850;margin:0 0 18px;font-size:16px}'+
  '.ag form{display:grid;grid-template-columns:1fr 1fr;gap:14px;border:0;padding:0;background:none}.ag .full{grid-column:1/-1}'+
  '.ag label{display:block;font-size:14px;font-weight:600;margin-bottom:6px}.ag input,.ag select{width:100%;font:inherit;font-size:16px;padding:11px 13px;border:1px solid #CFC9BC;border-radius:6px}'+
  '.ag-x{position:absolute;top:10px;right:12px;background:none;border:0;font-size:28px;line-height:1;cursor:pointer;color:#5C5850;padding:6px}'+
  '.ag-rep{background:#0E1014;color:#fff;border-radius:10px;padding:20px;margin:4px 0 18px;text-align:center}'+
  '.ag-rep small{display:block;color:#C9A24B;font-family:Montserrat,sans-serif;font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:12px}'+
  '.ag-rep b{display:block;font-family:Montserrat,sans-serif;font-size:30px;margin:6px 0 4px}.ag-rep span{color:#CFCAC0;font-size:14px}'+
  '.ag .btn{width:100%;border:0;cursor:pointer}.ag .fine{font-size:13px;color:#5C5850;margin:12px 0 0}'+
  '@media(max-width:520px){.ag form{grid-template-columns:1fr}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  var wrap=document.createElement('div');wrap.className='ag-back';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-labelledby','ag-title');
  wrap.innerHTML='<div class="ag"><button class="ag-x" type="button" aria-label="Close">&times;</button>'+
    '<div id="ag-1"><h2 id="ag-title">Start your application</h2><p>A few details so we can follow your file from day one. Next, you will go to our capital partner\'s secure application.</p>'+
    '<form id="ag-form"><div><label for="ag-first">First name</label><input id="ag-first" autocomplete="given-name" required></div>'+
    '<div><label for="ag-last">Last name</label><input id="ag-last" autocomplete="family-name" required></div>'+
    '<div><label for="ag-email">Email</label><input id="ag-email" type="email" autocomplete="email" required></div>'+
    '<div><label for="ag-phone">Phone</label><input id="ag-phone" type="tel" autocomplete="tel" required></div>'+
    '<div class="full"><label for="ag-prop">Property address or city and state</label><input id="ag-prop"></div>'+
    '<div class="full"><label for="ag-prog">Program</label><select id="ag-prog"><option>Fix and flip</option><option>Refinance or bridge</option><option>New construction</option><option>DSCR rental</option><option>Not sure yet</option></select></div>'+
    '<div class="full"><button class="btn btn-gold" type="submit">Continue</button></div></form>'+
    '<p class="fine">Business-purpose loans only. Do not enter Social Security or bank account numbers here.</p></div>'+
    '<div id="ag-2" hidden><h2>One important step</h2><p>On the application, when it asks for your loan officer, choose:</p>'+
    '<div class="ag-rep"><small>Loan officer dropdown</small><b>'+REP+'</b><span>This links your file to Dark Horse Financial so Jarvis can support you through closing.</span></div>'+
    '<a class="btn btn-gold" id="ag-go" href="'+APPLY_URL+'" target="_blank" rel="noopener">I will select '+REP+'. Open the application</a>'+
    '<p class="fine">Questions? Call or text 602-962-9222.</p></div></div>';
  document.body.appendChild(wrap);

  var $=function(id){return document.getElementById(id)};
  var last=null;
  function open(prog){
    $('ag-1').hidden=false;$('ag-2').hidden=true;
    if(prog){var s=$('ag-prog');for(var i=0;i<s.options.length;i++){if(s.options[i].text.toLowerCase()===prog.toLowerCase())s.selectedIndex=i}}
    wrap.classList.add('on');last=document.activeElement;setTimeout(function(){$('ag-first').focus()},30);
  }
  function close(){wrap.classList.remove('on');if(last)last.focus()}
  wrap.querySelector('.ag-x').addEventListener('click',close);
  wrap.addEventListener('click',function(e){if(e.target===wrap)close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&wrap.classList.contains('on'))close()});

  $('ag-form').addEventListener('submit',function(e){
    e.preventDefault();
    var d={first:$('ag-first').value.trim(),last:$('ag-last').value.trim(),email:$('ag-email').value.trim(),phone:$('ag-phone').value.trim(),
      property:$('ag-prop').value.trim(),program:$('ag-prog').value,page:location.pathname,time:new Date().toISOString()};
    d.kind='apply';d.name=(d.first+' '+d.last).trim();d.type=d.program;
    var NOTIFY_URL=window.DHF_LEADS_URL;
    if(NOTIFY_URL&&NOTIFY_URL.indexOf('__')!==0){
      try{fetch(NOTIFY_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d),keepalive:true}).catch(function(){})}catch(err){}
    }
    $('ag-1').hidden=true;$('ag-2').hidden=false;$('ag-go').focus();
  });
  $('ag-go').addEventListener('click',function(){setTimeout(close,300)});

  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a.apply-link');
    if(!a)return;
    e.preventDefault();
    var card=a.closest('[data-program]');
    open(card?card.getAttribute('data-program'):'');
  });
})();
