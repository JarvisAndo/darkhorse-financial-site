/* Dark Horse Financial: sends website form submissions to Jarvis
   (Google Apps Script web app: logs to the leads Sheet and emails an alert).
   Forms opt in with data-lead="contact" or data-lead="seller". */
(function(){
  var LEADS_URL = 'https://script.google.com/macros/s/AKfycbxpI3CtRCXBYzALF9FeLYabkXcQ0IJu0IjZGP6Q5_F0T1M_P6rKwGPRxKdNlp_yZX6s/exec';
  window.DHF_LEADS_URL = LEADS_URL;

  window.dhfSendLead = function(data){
    data.page = location.pathname;
    data.time = new Date().toISOString();
    return fetch(LEADS_URL, {method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(data), keepalive:true});
  };

  var thanks = {
    contact: '<h3>Got it. Thank you.</h3><p>Jarvis will reach out, usually within one business day. Need him sooner? Call or text <a href="tel:+16029629222">602-962-9222</a>.</p>',
    seller: '<h3>Received, and kept confidential.</h3><p>Jarvis will reach out personally, usually within one business day. Prefer to talk now? Call or text <a href="tel:+16029629222">602-962-9222</a>.</p>'
  };

  document.querySelectorAll('form[data-lead]').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var kind = f.getAttribute('data-lead');
      var data = {kind: kind};
      Array.prototype.forEach.call(f.elements, function(el){ if (el.name) data[el.name] = (el.value || '').trim(); });
      var btn = f.querySelector('button[type=submit]');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      window.dhfSendLead(data).then(function(){
        f.innerHTML = '<div class="full form-done" role="status">' + (thanks[kind] || thanks.contact) + '</div>';
      }).catch(function(){
        if (btn) { btn.disabled = false; btn.textContent = 'Try again'; }
        var n = f.querySelector('.form-note');
        if (n) n.innerHTML = 'Something went wrong sending the form. Please call or text <a href="tel:+16029629222">602-962-9222</a>.';
      });
    });
  });
})();
