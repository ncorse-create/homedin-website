
/* HomedIn web quote check (Bet 07). Client-side only: nothing is uploaded. */
(function(){
  var form = document.getElementById('qc-form');
  if(!form) return;
  var ANGI = 'https://www.angi.com/articles/';
  var JOBS = {
    'hvac-replacement': { name: 'HVAC replacement (new heating and cooling system)', low: 5000, high: 12500, avg: 7500, src: ANGI + 'insider-s-price-guide-new-heating-and-cooling-system.htm', srcName: 'Angi, HVAC replacement cost (2026)', pro: 'a licensed HVAC contractor',
      expect: ['Equipment brand, model numbers and efficiency ratings (SEER2 / AFUE)', 'Whether ductwork is included, repaired or replaced', 'Permit and inspection', 'Removal and disposal of old equipment', 'Thermostat, and any electrical work', 'Labor and equipment warranty terms'],
      ask: ['Did you do a load calculation (Manual J) to size the system?', 'What is included if ductwork turns out to need changes?', 'Who pulls the permit, and is the install inspected?', 'What does the labor warranty cover, and for how long?'] },
    'hvac-repair': { name: 'HVAC repair', low: null, expect: ['Diagnosis or service-call fee, and whether it is credited toward the repair', 'The specific part being replaced, with part name', 'Parts and labor listed separately', 'Warranty on the part and on labor', 'Any refrigerant type and amount, if refrigerant is added'],
      ask: ['What exactly failed, and how did you confirm it?', 'Is the part under the manufacturer’s warranty?', 'Would repairing cost more than half of replacing, given the system’s age?', 'Is the service-call fee included in this total?'], pro: 'a licensed HVAC technician' },
    'water-heater': { name: 'Water heater replacement (tank)', low: 881, high: 1827, avg: 1349, src: ANGI + 'how-much-does-water-heater-installation-cost.htm', srcName: 'Angi, water heater replacement cost (2026)', pro: 'a licensed plumber',
      expect: ['Tank size, fuel type (gas, electric, heat pump) and brand', 'Permit', 'Haul-away of the old unit', 'Code items such as expansion tank, drain pan or seismic strapping where required', 'Venting changes for gas units', 'Warranty on tank and labor'],
      ask: ['Is the permit included, and will the work be inspected?', 'Are code-required parts included in this price?', 'What size and efficiency is the new unit, and why?', 'How long is the labor warranty?'] },
    'roof-repair': { name: 'Roof repair', low: 395, high: 1970, avg: 1176, src: ANGI + 'how-much-do-roof-repairs-cost.htm', srcName: 'Angi, roof repair cost (2026)', pro: 'a licensed roofing contractor',
      expect: ['The specific area and problem being repaired', 'Roofing material and whether it matches the existing roof', 'Flashing, underlayment and decking repairs if needed', 'Permit if required', 'Clean-up and disposal', 'Workmanship warranty'],
      ask: ['Can I see photos of the damage?', 'Is damaged decking included, or billed extra if found?', 'Will the repair match my existing shingles?', 'What warranty do you give on the repair?'] },
    'plumbing': { name: 'Plumbing repair', low: null, expect: ['The problem and the proposed fix', 'Parts and materials listed separately from labor', 'Whether the price is flat-rate or hourly, and any minimum', 'Permit if required', 'Warranty on parts and labor'],
      ask: ['Is this a flat price or hourly?', 'What parts are included, and what brand?', 'Will walls, floors or ceilings need to be opened, and is patching included?', 'What warranty covers the repair?'], pro: 'a licensed plumber' },
    'electrical-panel': { name: 'Electrical panel replacement', low: 518, high: 2194, avg: null, src: ANGI + 'cost-replace-circuit-breaker-box.htm', srcName: 'Angi, electrical panel replacement cost (2026)', pro: 'a licensed electrician',
      expect: ['Panel amperage and brand', 'Permit and inspection', 'Whether the meter or service line must be upgraded or relocated', 'Number of circuits and breakers, including AFCI/GFCI where required', 'Utility coordination if the power must be disconnected', 'Warranty'],
      ask: ['Is the permit and inspection included?', 'Does the utility need to be involved, and is that in the price?', 'What amperage are you recommending, and why?', 'Are AFCI/GFCI breakers included where code requires them?'] },
    'tree-removal': { name: 'Tree removal', low: 200, high: 2000, avg: 750, src: ANGI + 'how-much-does-tree-removal-cost.htm', srcName: 'Angi, tree removal cost (2026)', pro: 'an insured tree service, or a certified arborist for large or hazardous trees',
      expect: ['Which trees, and their approximate size', 'Stump grinding, listed separately if included', 'Haul-away and clean-up', 'Permit if required locally', 'Protection for lawn, fences and structures', 'Proof of liability insurance'],
      ask: ['Is stump grinding included?', 'Is haul-away included?', 'Can I see your liability insurance certificate?', 'Are any permits needed, and who gets them?'] },
    'other': { name: 'Other home project', low: null, expect: ['A clear written scope of work', 'Materials and labor listed separately', 'Payment schedule tied to completed work', 'Start and completion timing', 'Permit responsibility', 'Warranty terms'],
      ask: ['Can you itemize materials and labor?', 'What is not included in this price?', 'What is the payment schedule?', 'What warranty do you provide?'], pro: 'a licensed, insured contractor' }
  };
  var $ = function(id){ return document.getElementById(id); };
  function money(n){ return '$' + Math.round(n).toLocaleString('en-US'); }
  function parseMoney(s){ var n = parseFloat(String(s).replace(/[^0-9.]/g, '')); return isFinite(n) ? n : NaN; }
  function li(text, cls){ var e = document.createElement('li'); e.textContent = text; if(cls) e.className = cls; return e; }
  function fill(ul, arr, cls){ ul.textContent = ''; arr.forEach(function(t){ ul.appendChild(li(t, cls)); }); }

  function scopeFlags(job, scope, total){
    var s = ' ' + scope.toLowerCase() + ' ';
    var flags = [], good = [];
    if(!scope.trim()) flags.push('No scope details entered. Ask for a written, itemized scope before comparing prices.');
    if(/deposit|upfront|up front|down payment/.test(s)){
      var m = s.match(/(\d{1,3})\s*%/);
      if(/full payment|100\s*%|pay in full/.test(s)) flags.push('Full payment up front. Be cautious and ask for a payment schedule tied to completed work.');
      else if(m && +m[1] >= 50) flags.push('A deposit of ' + m[1] + '% is mentioned. Ask why it is that large and what it pays for.');
      else good.push('A deposit is mentioned. Ask for the amount in writing and a schedule for the rest.');
    }
    if(/cash only|cash discount only/.test(s)) flags.push('Cash only. Ask for a written receipt and contract anyway.');
    if(/today only|today's price|expires today|sign today|limited time|act now/.test(s)) flags.push('Pressure to sign quickly. Take time to compare with other written quotes.');
    if(/permit/.test(s)){
      if(/permit[^.]{0,40}(not included|excluded|extra|by owner|owner responsible)|no permit/.test(s)) flags.push('The permit may not be included. Ask who is responsible for permits and inspections.');
      else good.push('Permits are mentioned. Confirm they are included in the total.');
    } else if(['hvac-replacement','water-heater','electrical-panel','roof-repair'].indexOf(job) >= 0){
      flags.push('No mention of a permit. Ask whether one is required and who pulls it.');
    }
    if(/warrant/.test(s)) good.push('A warranty is mentioned. Ask what it covers and for how long.');
    else flags.push('No warranty mentioned. Ask for parts, labor and workmanship warranty terms in writing.');
    if(/haul|disposal|dispose|dump|clean-?up|debris/.test(s)) good.push('Clean-up or haul-away is mentioned.');
    else if(['roof-repair','tree-removal','water-heater','hvac-replacement'].indexOf(job) >= 0) flags.push('No mention of haul-away or clean-up. Ask whether removal of old materials is included.');
    if(/material|parts|labor/.test(s)) good.push('Materials, parts or labor are mentioned. Check they are itemized with prices.');
    else if(scope.trim()) flags.push('Materials and labor aren’t itemized. Ask for a breakdown.');
    if(/allowance/.test(s)) flags.push('An allowance is mentioned. Ask what happens if the real cost is higher.');
    if(/tbd|to be determined|as needed|if necessary|extra if/.test(s)) flags.push('Some items are left open (“TBD”, “as needed” or “extra if”). Ask for the price if those items are needed.');
    if(job === 'electrical-panel' || job === 'hvac-replacement' || job === 'hvac-repair' || job === 'water-heater'){
      if(!/licen/.test(s)) flags.push('No license number mentioned. Ask for the contractor’s license number and verify it with your state or local licensing board.');
    }
    if(/insur/.test(s)) good.push('Insurance is mentioned. Ask for a current certificate.');
    return { flags: flags, good: good };
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var jobKey = $('qc-job').value;
    var job = JOBS[jobKey];
    var total = parseMoney($('qc-total').value);
    var scope = $('qc-scope').value || '';
    var out = $('qc-result');
    if(!job){ $('qc-job').focus(); return; }
    if(isNaN(total) || total <= 0){ $('qc-total').setCustomValidity('Enter the quote total, for example 1450'); $('qc-total').reportValidity(); return; }
    $('qc-total').setCustomValidity('');

    out.hidden = false;
    out.className = 'result';
    $('qc-empty').hidden = true;
    $('qc-job-name').textContent = job.name;
    $('qc-your').textContent = 'Your quote: ' + money(total);
    var v = $('qc-verdict'), bar = $('qc-bar');
    if(job.low != null){
      $('qc-range-wrap').hidden = false;
      var note = 'General US estimate: most homeowners pay ' + money(job.low) + '–' + money(job.high) + (job.avg ? ', with a national average of ' + money(job.avg) : '') + '.';
      $('qc-range-text').textContent = note;
      var src = $('qc-source'); src.textContent = '';
      var a = document.createElement('a'); a.href = job.src; a.rel = 'noopener'; a.target = '_blank'; a.textContent = job.srcName; src.appendChild(document.createTextNode('Source: ')); src.appendChild(a); src.appendChild(document.createTextNode('. Ranges are national figures and vary by region, home and scope.'));
      var max = Math.max(job.high * 1.6, total * 1.1);
      var bandL = job.low / max * 100, bandR = job.high / max * 100, mk = Math.min(total / max * 100, 100);
      $('qc-band').style.left = bandL + '%'; $('qc-band').style.width = (bandR - bandL) + '%';
      $('qc-mark').style.left = mk + '%';
      $('qc-max').textContent = money(max);
      if(total < job.low * 0.75){ v.className = 'verdict low'; v.textContent = 'Below the typical range'; $('qc-verdict-text').textContent = 'This quote is well below the general US range. A low price can be a good deal, but check that the scope, permits, materials and warranty are all included before you compare.'; }
      else if(total <= job.high * 1.25){ v.className = 'verdict ok'; v.textContent = 'Within or near the typical range'; $('qc-verdict-text').textContent = 'This quote falls within or close to the general US range for this kind of job. Compare the scope line by line with other written quotes.'; }
      else { v.className = 'verdict high'; v.textContent = 'Above the typical range'; $('qc-verdict-text').textContent = 'This quote is above the general US range. That can be reasonable for a larger or more complex job, premium equipment or your region. Ask what drives the price, and compare with other written quotes.'; }
    } else {
      $('qc-range-wrap').hidden = true;
      v.className = 'verdict none'; v.textContent = 'Scope check only';
      $('qc-verdict-text').textContent = 'We don’t show a price range for this job because repair prices depend heavily on the specific problem and parts, and we don’t have a published national range we can cite for it. Use the scope checks and questions below, then scan the written quote in HomedIn.';
    }
    var f = scopeFlags(jobKey, scope, total);
    fill($('qc-flags'), f.flags.length ? f.flags : ['No obvious red flags in the details you entered. Still get the scope, payment schedule and warranty in writing.'], 'flag');
    var goodWrap = $('qc-good-wrap'); goodWrap.hidden = !f.good.length; fill($('qc-good'), f.good);
    fill($('qc-expect'), job.expect);
    fill($('qc-ask'), job.ask.concat(['Can I have this quote in writing with an itemized breakdown?', 'Can you share proof of license and insurance?']));
    $('qc-pro').textContent = 'For this kind of work, hire ' + job.pro + '.';
    out.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
  });
  $('qc-total').addEventListener('input', function(){ $('qc-total').setCustomValidity(''); });
})();
