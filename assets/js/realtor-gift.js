
/* HomedIn realtor closing gift generator (Bet 06). Runs entirely in the browser. */
(function(){
  var form = document.getElementById('gift-form');
  if(!form) return;
  var APP = 'https://apps.apple.com/us/app/homedin/id6762814321';
  var $ = function(id){ return document.getElementById(id); };
  function val(id, fallback){ var v = ($(id).value || '').trim(); return v || fallback || ''; }
  function fmtDate(s){
    if(!s) return '';
    var p = s.split('-'); if(p.length !== 3) return s;
    var d = new Date(+p[0], +p[1]-1, +p[2]);
    return d.toLocaleDateString('en-US', {year:'numeric', month:'long', day:'numeric'});
  }
  function setText(id, text, hideIfEmpty){
    var el = $(id); el.textContent = text;
    if(hideIfEmpty) el.hidden = !text;
  }
  function render(){
    var agent = val('g-agent', 'Your name');
    var brokerage = val('g-brokerage');
    var phone = val('g-phone');
    var email = val('g-email');
    var buyer = val('g-buyer', 'new homeowner');
    var address = val('g-address', 'your new home');
    var date = fmtDate($('g-date').value);
    var note = val('g-note');
    var withCode = $('g-code').checked;

    setText('c-agent', agent);
    setText('c-brokerage', brokerage, true);
    setText('c-buyer', 'Congratulations, ' + buyer + '!');
    setText('c-address', address === 'your new home' ? 'A gift for your new home' : 'A gift for ' + address);
    setText('c-note', note || 'Welcome home. I put together HomedIn for you: a calm, personal plan that helps you care for your new home through every season.');
    $('c-code-wrap').hidden = !withCode;

    setText('s-title', address === 'your new home' ? 'Your first-year home welcome sheet' : 'Your first-year welcome sheet for ' + address);
    var sub = [];
    if(buyer !== 'new homeowner') sub.push('Prepared for ' + buyer);
    if(date) sub.push('Closing date: ' + date);
    setText('s-sub', sub.join(' · ') || 'Prepared for you at closing');
    $('s-code').hidden = !withCode;

    setText('s-agent', agent);
    var lines = [brokerage, phone, email].filter(Boolean);
    var box = $('s-contact-lines'); box.textContent = '';
    lines.forEach(function(l){ var d = document.createElement('div'); d.textContent = l; box.appendChild(d); });
    try { localStorage.setItem('homedin-gift', JSON.stringify({a:agent,b:brokerage,p:phone,e:email})); } catch(e){}
  }
  // Remember only the agent's own details on this device, never client details.
  try {
    var saved = JSON.parse(localStorage.getItem('homedin-gift') || 'null');
    if(saved){ if(saved.a && saved.a !== 'Your name') $('g-agent').value = saved.a; $('g-brokerage').value = saved.b || ''; $('g-phone').value = saved.p || ''; $('g-email').value = saved.e || ''; }
  } catch(e){}
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  form.addEventListener('submit', function(e){ e.preventDefault(); render(); });
  $('g-print').addEventListener('click', function(){ render(); window.print(); });
  $('g-sample').addEventListener('click', function(){
    $('g-agent').value = 'Jordan Lee'; $('g-brokerage').value = 'Sample Realty Group';
    $('g-phone').value = '(555) 010-0142'; $('g-email').value = 'jordan@example.com';
    $('g-buyer').value = 'Sam and Riley'; $('g-address').value = '128 Maple Street';
    $('g-date').value = '2027-01-15'; $('g-code').checked = true; $('g-note').value = '';
    render();
  });
  render();
})();
