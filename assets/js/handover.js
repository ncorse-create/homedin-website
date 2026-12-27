
/* HomedIn house file handover (Bet 08). Everything stays in the browser; the share link carries the data in the URL hash. */
(function(){
  var form = document.getElementById('hf-form');
  if(!form) return;
  var VERSION = 1;
  var $ = function(id){ return document.getElementById(id); };
  var LISTS = {
    appliances: { box: 'hf-appliances', fields: [['name','Appliance or system','Furnace'],['make','Brand / model','Carrier 59SC5'],['year','Year or age','2016'],['notes','Notes','Filter 16x25x1, serviced Oct 2026']] },
    service: { box: 'hf-service', fields: [['date','Date','2026-10-12'],['what','What was done','Furnace tune-up'],['who','Who did it','Local HVAC company']] },
    shutoffs: { box: 'hf-shutoffs', fields: [['what','Shutoff','Main water shutoff'],['where','Where it is','Basement, front wall near the meter']] },
    paint: { box: 'hf-paint', fields: [['room','Room or area','Living room'],['color','Color name / code','Example White SW 0000'],['finish','Finish / brand','Eggshell']] },
    pros: { box: 'hf-pros', fields: [['trade','Trade','Plumber'],['name','Name or company','Example Plumbing'],['contact','Phone or email','(555) 010-0199']] }
  };
  function el(tag, attrs, text){ var e = document.createElement(tag); if(attrs) Object.keys(attrs).forEach(function(k){ e.setAttribute(k, attrs[k]); }); if(text != null) e.textContent = text; return e; }
  var uid = 0;
  function addRow(kind, data){
    var spec = LISTS[kind];
    var row = el('div', {'class':'repeat', 'data-kind': kind});
    spec.fields.forEach(function(f){
      var id = 'hf-' + kind + '-' + (uid++);
      var wrap = el('div', {'class':'field'});
      wrap.appendChild(el('label', {'for': id}, f[1]));
      var inp = el('input', {id: id, 'data-field': f[0], placeholder: f[2]});
      if(data && data[f[0]]) inp.value = data[f[0]];
      wrap.appendChild(inp); row.appendChild(wrap);
    });
    var rm = el('button', {type:'button', 'class':'rm'}, 'Remove');
    rm.addEventListener('click', function(){ row.remove(); render(); });
    row.appendChild(rm);
    $(spec.box).appendChild(row);
  }
  function readList(kind){
    var rows = $(LISTS[kind].box).querySelectorAll('.repeat');
    var out = [];
    rows.forEach(function(r){
      var o = {}, any = false;
      r.querySelectorAll('input').forEach(function(i){ var v = i.value.trim(); o[i.dataset.field] = v; if(v) any = true; });
      if(any) out.push(o);
    });
    return out;
  }
  function collect(){
    return { v: VERSION, t: $('hf-title').value.trim(), a: $('hf-address').value.trim(), d: $('hf-date').value,
      ap: readList('appliances'), sv: readList('service'), so: readList('shutoffs'), pt: readList('paint'), pr: readList('pros'), n: $('hf-notes').value.trim() };
  }
  function b64urlEncode(obj){
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    var bin = ''; bytes.forEach(function(b){ bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(s){
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while(s.length % 4) s += '=';
    var bin = atob(s); var bytes = new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function fmtDate(s){ if(!s) return ''; var p = s.split('-'); if(p.length !== 3) return s; return new Date(+p[0], +p[1]-1, +p[2]).toLocaleDateString('en-US', {year:'numeric', month:'long', day:'numeric'}); }

  function table(headers, rows, keys){
    var wrap = el('div', {'class':'table-scroll'});
    var t = el('table'), thead = el('thead'), tr = el('tr');
    headers.forEach(function(h){ tr.appendChild(el('th', null, h)); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el('tbody');
    rows.forEach(function(r){ var x = el('tr'); keys.forEach(function(k){ x.appendChild(el('td', null, k === 'date' ? fmtDate(r[k]) : (r[k] || ''))); }); tb.appendChild(x); });
    t.appendChild(tb); wrap.appendChild(t); return wrap;
  }
  function renderData(data){
    var out = $('hf-preview'); out.textContent = '';
    var card = el('div', {'class':'house-file'});
    var head = el('div', {'class':'hf-head'});
    var hl = el('div');
    hl.appendChild(el('span', {'class':'eyebrow'}, 'House file'));
    var h2 = el('h2', null, data.t || 'Our home'); h2.style.marginTop = '8px'; hl.appendChild(h2);
    if(data.a) hl.appendChild(el('p', {'class':'muted'}, data.a));
    head.appendChild(hl);
    var hr = el('div', {'class':'muted'}); hr.style.fontSize = '14px';
    hr.textContent = data.d ? 'Prepared ' + fmtDate(data.d) : '';
    head.appendChild(hr);
    card.appendChild(head);
    var n = 0;
    function section(title, node){ n++; var h = el('h3'); h.appendChild(el('span', {'class':'n'}, String(n))); h.appendChild(document.createTextNode(title)); card.appendChild(h); card.appendChild(node); }
    if(data.ap && data.ap.length) section('Appliances and systems', table(['Item','Brand / model','Year or age','Notes'], data.ap, ['name','make','year','notes']));
    if(data.sv && data.sv.length) section('Recent service history', table(['Date','What was done','Who did it'], data.sv, ['date','what','who']));
    if(data.so && data.so.length) section('Shutoffs: water, gas and electrical', table(['Shutoff','Where it is'], data.so, ['what','where']));
    if(data.pt && data.pt.length) section('Paint colors', table(['Room or area','Color','Finish / brand'], data.pt, ['room','color','finish']));
    if(data.pr && data.pr.length) section('Local pros', table(['Trade','Name or company','Contact'], data.pr, ['trade','name','contact']));
    if(data.n){ var p = el('p', null, data.n); p.style.whiteSpace = 'pre-wrap'; section('Notes for the new owner', p); }
    if(n === 0) card.appendChild(el('p', {'class':'muted'}, 'Fill in the form to build the house file. Use “Fill with sample data” to see an example.'));
    var foot = el('div', {'class':'hf-foot'});
    var qr = el('img', {src:'assets/img/app-store-qr.svg', alt:'QR code that opens HomedIn on the App Store', width:'72', height:'72'});
    foot.appendChild(qr);
    var ft = el('div'); ft.appendChild(el('b', null, 'Keep this home’s record going in HomedIn'));
    ft.appendChild(el('div', null, 'Scan to download HomedIn free on iPhone and iPad, then add these systems to your Homebook.'));
    foot.appendChild(ft);
    card.appendChild(foot);
    out.appendChild(card);
  }
  function render(){ renderData(collect()); }

  var viewer = false;
  function loadFromHash(){
    var h = location.hash || '';
    if(h.indexOf('#hf=') !== 0) return false;
    try {
      var data = b64urlDecode(h.slice(4));
      if(!data || data.v !== VERSION) throw new Error('version');
      viewer = true;
      document.body.classList.add('hf-viewer');
      $('hf-editor').hidden = true;
      $('hf-viewer-banner').hidden = false;
      $('hf-viewer-actions').hidden = false;
      renderData(data);
      return true;
    } catch(e) {
      $('hf-error').hidden = false;
      return false;
    }
  }
  document.querySelectorAll('[data-add]').forEach(function(b){ b.addEventListener('click', function(){ addRow(b.dataset.add); render(); }); });
  form.addEventListener('input', render);
  $('hf-sample').addEventListener('click', function(){
    $('hf-title').value = 'The Maple Street house'; $('hf-address').value = '128 Maple Street'; $('hf-date').value = '2027-01-15';
    Object.keys(LISTS).forEach(function(k){ $(LISTS[k].box).textContent = ''; });
    addRow('appliances', {name:'Furnace', make:'Carrier 59SC5', year:'2016', notes:'Filter 16x25x1'});
    addRow('appliances', {name:'Water heater', make:'Rheem XG50', year:'2019', notes:'50 gal gas, flushed yearly'});
    addRow('appliances', {name:'Refrigerator', make:'Whirlpool WRF535', year:'2021', notes:''});
    addRow('service', {date:'2026-10-12', what:'Furnace tune-up', who:'Local HVAC company'});
    addRow('service', {date:'2026-05-03', what:'Cleaned gutters', who:'Owner'});
    addRow('shutoffs', {what:'Main water shutoff', where:'Basement, front wall near the meter'});
    addRow('shutoffs', {what:'Gas shutoff', where:'Outside, left side of the house, at the meter'});
    addRow('shutoffs', {what:'Electrical panel', where:'Garage, north wall'});
    addRow('paint', {room:'Living room', color:'Sample White', finish:'Eggshell'});
    addRow('pros', {trade:'Plumber', name:'Example Plumbing', contact:'(555) 010-0199'});
    $('hf-notes').value = 'Crawlspace vents: close before the first hard freeze. Sample data only.';
    render();
  });
  $('hf-print').addEventListener('click', function(){ window.print(); });
  $('hf-link').addEventListener('click', function(){
    var url = location.origin + location.pathname + '#hf=' + b64urlEncode(collect());
    var box = $('hf-share'); box.hidden = false;
    $('hf-url').value = url;
    $('hf-url').select();
    var status = $('hf-copy-status');
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(url).then(function(){ status.textContent = 'Link copied. Anyone with this link can see what’s in the house file.'; }, function(){ status.textContent = 'Copy the link below. Anyone with this link can see what’s in the house file.'; }); }
    else status.textContent = 'Copy the link below. Anyone with this link can see what’s in the house file.';
    if(url.length > 6000) status.textContent += ' This link is long; some apps shorten long links, so printing or saving a PDF is safer for large house files.';
  });
  $('hf-print2').addEventListener('click', function(){ window.print(); });
  if(!loadFromHash()){
    if(!$('hf-appliances').children.length){ addRow('appliances'); addRow('shutoffs'); }
    render();
  }
  window.addEventListener('hashchange', function(){ location.reload(); });
})();
