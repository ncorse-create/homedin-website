/* HomedIn free tools: water heater serial decoder + HVAC/appliance lifespan calculator.
   Pure client-side. Nothing typed here is sent anywhere. */
(function () {
  var NOW = new Date();
  var NOW_Y = NOW.getFullYear();
  var NOW_M = NOW.getMonth() + 1;
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function clean(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function yy(n) { n = parseInt(n, 10); return n <= (NOW_Y % 100) ? 2000 + n : 1900 + n; }
  function weekMonth(w) { return Math.min(12, Math.max(1, Math.ceil(w / 4.345))); }
  function future(y, m) { return y > NOW_Y || (y === NOW_Y && m > NOW_M); }

  // ---------- Water heater decoder ----------
  var MONTH_LETTER = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 9, K: 10, L: 11, M: 12 };
  var BW_YEAR = { A: 4, B: 5, C: 6, D: 7, E: 8, F: 9, G: 10, H: 11, J: 12, K: 13, L: 14, M: 15, N: 16, P: 17, S: 18, T: 19, W: 20, X: 21, Y: 22, Z: 23 };

  function cand(year, month, label, note, precision) {
    return { year: year, month: month, label: label, note: note || '', precision: precision || 'month' };
  }
  function validMonth(m) { return m >= 1 && m <= 12; }

  function decodeAOSmithLike(s, brandName) {
    var out = [];
    var m;
    // Optional leading letter (e.g. S) then YYWW...
    m = s.match(/^([A-Z]?)(\d{2})(\d{2})/);
    if (m && /^\d/.test(s.slice(m[1].length))) {
      var a = parseInt(m[2], 10), b = parseInt(m[3], 10);
      var yearWeek = null, monthYear = null;
      if (b >= 1 && b <= 53) yearWeek = cand(yy(m[2]), weekMonth(b), 'week ' + b + ' of ' + yy(m[2]), 'Current format: the first two digits are the year and the next two are the production week.', 'week');
      if (validMonth(a)) monthYear = cand(yy(m[3]), a, MONTHS[a - 1] + ' ' + yy(m[3]), 'Older format (mostly before 2008): the first two digits are the month and the next two are the year.', 'month');
      if (a > 12 && yearWeek) out.push(yearWeek);
      else if (b > 12 && monthYear) out.push(monthYear);
      else {
        // Both readings possible. Prefer the one that isn't in the future; list both if both plausible.
        [yearWeek, monthYear].forEach(function (c) { if (c && !future(c.year, c.month)) out.push(c); });
      }
      if (out.length) return out;
      // Fall through to older letter formats.
    }
    // Older: month letter + YY
    m = s.match(/^([A-HJ-M])(\d{2})/);
    if (m) { out.push(cand(yy(m[2]), MONTH_LETTER[m[1]], MONTHS[MONTH_LETTER[m[1]] - 1] + ' ' + yy(m[2]), 'Older format: the first letter is the month (A–M, skipping I) and the next two digits are the year.')); return out; }
    // Oldest: factory letter + month letter + YY
    m = s.match(/^[A-Z]([A-HJ-M])(\d{2})/);
    if (m) { out.push(cand(yy(m[2]), MONTH_LETTER[m[1]], MONTHS[MONTH_LETTER[m[1]] - 1] + ' ' + yy(m[2]), 'Oldest format: a factory letter, then the month letter and the two-digit year.')); return out; }
    return out;
  }

  function decodeRheem(s) {
    var out = [];
    var lead = (s.match(/^[A-Z]+/) || [''])[0];
    var rest = s.slice(lead.length);
    var m = rest.match(/^(\d{2})(\d{2})/);
    if (!m) return out;
    var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
    var monthYear = validMonth(a) ? cand(yy(m[2]), a, MONTHS[a - 1] + ' ' + yy(m[2]), 'Older layout (before about April 2012): month, then year.') : null;
    var weekYear = (a >= 1 && a <= 53) ? cand(yy(m[2]), weekMonth(a), 'week ' + a + ' of ' + yy(m[2]), 'Newer layout (from about April 2012): a letter, then the week and the year.', 'week') : null;
    if (a > 12) { if (weekYear) out.push(weekYear); return out; }
    if (!lead.length) { if (monthYear) out.push(monthYear); return out; }
    // Leading letter and first pair <= 12: decide by year.
    var y = yy(m[2]);
    if (y >= 2013 && y <= NOW_Y) { if (weekYear) out.push(weekYear); }
    else if (y < 2012) { if (monthYear) out.push(monthYear); }
    else { if (monthYear) out.push(monthYear); if (weekYear) out.push(weekYear); }
    return out;
  }

  function decodeBradford(s) {
    var out = [];
    if (/^OA/.test(s)) { out.push(cand(1997, 1, 'January 1997', 'Bradford White says some heaters carry an OA prefix from a computer error and were built in January 1997.')); return out; }
    var m = s.match(/^([A-Z])([A-Z])(\d+)$/);
    if (!m) return out;
    var yOff = BW_YEAR[m[1]], mo = MONTH_LETTER[m[2]];
    if (yOff === undefined || !mo) return out;
    var digits = m[3].length;
    var years = [1980 + yOff, 2000 + yOff, 2020 + yOff].filter(function (y) { return y <= NOW_Y; });
    var pick;
    if (digits >= 8) pick = years.filter(function (y) { return y >= 2007; });
    else if (digits === 7) pick = years.filter(function (y) { return y <= 2007; });
    else pick = years;
    if (!pick.length) pick = years;
    // Prefer the most recent plausible cycle; older cycles would be well past any tank's life.
    if (pick.length > 1) pick = [pick[pick.length - 1]];
    pick.forEach(function (y) {
      out.push(cand(y, mo, MONTHS[mo - 1] + ' ' + y, 'The first letter is the year and the second is the month. Year letters repeat every 20 years; ' + (digits >= 8 ? 'eight digits after the letters means December 2007 or later.' : digits === 7 ? 'seven digits after the letters means before December 2007.' : 'the digits after the letters did not settle the decade.')));
    });
    return out;
  }

  function navienMonth(c) {
    if (/^[1-9]$/.test(c)) return parseInt(c, 10);
    return { X: 10, Y: 11, Z: 12 }[c] || 0;
  }
  function decodeNavien(raw, s) {
    var out = [];
    var r = String(raw || '').toUpperCase().replace(/\s+/g, '');
    var m = r.match(/^\d{4}-(\d{4})(\d{2})(\d{2})-/);
    if (m && validMonth(+m[2])) { out.push(cand(+m[1], +m[2], MONTHS[+m[2] - 1] + ' ' + m[1], 'Older Navien layout: the eight digits between the hyphens are year, month and day.')); return out; }
    m = s.match(/^\d{4}[A-Z](\d{2})([1-9XYZ])(\d{2})/);
    if (m) {
      var mo = navienMonth(m[2]);
      if (mo) { out.push(cand(yy(m[1]), mo, MONTHS[mo - 1] + ' ' + yy(m[1]), 'Navien layout: after the first five characters, two digits are the year, the next character is the month (1–9, X = October, Y = November, Z = December) and the next two are the day.')); return out; }
    }
    m = s.match(/(\d{4})(\d{2})(\d{2})/);
    if (/^\d{4}2008\d{8}$/.test(s)) { out.push(cand(2008, 1, '2008', 'Early Navien CR/CC layout with the year 2008 in the serial.', 'year')); }
    return out;
  }

  var WH = {
    tank: { life: [8, 12], cost: { low: [1200, 2500], mid: [1800, 3500], high: [2500, 4500] }, name: 'tank water heater' },
    tankless: { life: [15, 20], cost: { low: [2500, 4500], mid: [3000, 6000], high: [4500, 8000] }, name: 'tankless water heater' },
    hybrid: { life: [10, 15], cost: { low: [2500, 4500], mid: [3000, 5500], high: [4000, 7000] }, name: 'hybrid heat pump water heater' }
  };
  var REGION = { low: 0.85, mid: 1, high: 1.25 };

  function ageYears(y, m) { return Math.max(0, (NOW_Y - y) + (NOW_M - m) / 12); }
  function ageText(a) {
    var y = Math.floor(a), mo = Math.round((a - y) * 12);
    if (mo === 12) { y += 1; mo = 0; }
    return y + (y === 1 ? ' year' : ' years') + (mo ? ', ' + mo + (mo === 1 ? ' month' : ' months') : '');
  }

  function lifeVerdict(age, life) {
    if (age < life[0] * 0.6) return ['sage', 'Early in its typical life', 'Keep up routine care, such as a yearly flush for a tank, and note the age in your home records.'];
    if (age < life[0]) return ['sky', 'Middle of its typical life', 'Nothing urgent from age alone. Watch for rust, leaks, rumbling or changes in hot water, and keep receipts for any repairs.'];
    if (age <= life[1]) return ['butter', 'In the replacement window', 'Many units of this type are replaced somewhere in this range. Plan and compare quotes before it fails, especially if you see warning signs.'];
    return ['peach', 'Past its typical lifespan', 'It may keep working, but a planned replacement lets you choose the unit and the timing instead of dealing with a leak or no hot water.'];
  }

  function initWaterHeater() {
    var form = $('wh-form');
    if (!form) return;
    var examples = {
      rheem: 'Example: 1209D01234 (December 2009) or A1415 11869 (week 14 of 2015)',
      aosmith: 'Example: 1719 106145074 (week 19 of 2017)',
      state: 'Example: 1210A002243 (week 10 of 2012)',
      kenmore: 'Example: S1318F000046 (week 18 of 2013)',
      whirlpool: 'Example: 1412… (week 12 of 2014)',
      bradford: 'Example: DH9477405 (August 2007) or JC16433183 (March 2012)',
      navien: 'Example: 7414C14X1771143 (October 17, 2014) or 9262-20081208-1027'
    };
    var brandSel = $('wh-brand');
    brandSel.addEventListener('change', function () { $('wh-example').textContent = examples[brandSel.value] || 'Copy the serial number exactly as printed on the rating label.'; });
    brandSel.addEventListener('change', function () { if (brandSel.value === 'navien') $('wh-type').value = 'tankless'; });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var brand = brandSel.value;
      var raw = $('wh-serial').value;
      var s = clean(raw);
      var type = $('wh-type').value;
      var region = $('wh-region').value;
      var err = $('wh-error');
      err.hidden = true;
      if (!brand || !s) { err.textContent = 'Choose the brand and enter the serial number from the rating label.'; err.hidden = false; return; }
      var res;
      if (brand === 'rheem') res = decodeRheem(s);
      else if (brand === 'bradford') res = decodeBradford(s);
      else if (brand === 'navien') res = decodeNavien(raw, s);
      else res = decodeAOSmithLike(s, brand);
      res = res.filter(function (c) { return c.year >= 1970 && !future(c.year, c.month); });
      renderWH(brand, raw, res, type, region);
    });
  }

  var BRAND_NAMES = { rheem: 'Rheem, Ruud or Richmond', aosmith: 'A.O. Smith', state: 'State', kenmore: 'Kenmore', whirlpool: 'Whirlpool', bradford: 'Bradford White', navien: 'Navien' };

  function renderWH(brand, raw, res, type, region) {
    $('wh-empty').hidden = true;
    var box = $('wh-result');
    box.hidden = false;
    var spec = WH[type] || WH.tank;
    var html = '<span class="eyebrow">Decoded serial</span><h2>' + esc(BRAND_NAMES[brand]) + '</h2><p class="muted">Serial entered: ' + esc(raw.trim()) + '</p>';
    if (!res.length) {
      html += '<div class="verdict" style="background:var(--butter);color:var(--butterI)">Couldn’t read a date</div>' +
        '<p>This serial doesn’t match the common formats for this brand. Check that you copied the <b>serial</b> number (often labeled “Serial No.” or “S/N”), not the model number, and that the brand is right.</p>' +
        '<ul><li>Look for a printed manufacture date on the label, often marked “MFG DATE”. That beats any code.</li><li>The manufacturer can date a unit from the full serial number.</li><li>An installation invoice, permit record or home inspection report may list the date.</li></ul>';
    } else {
      if (res.length > 1) html += '<div class="callout butter"><b class="t">This serial fits more than one date</b><p>Serial formats changed over the years, and this number can be read more than one way. Compare the possibilities with the unit’s condition, paperwork or the manufacturer’s lookup.</p></div>';
      res.forEach(function (c) {
        var age = ageYears(c.year, c.month);
        var v = lifeVerdict(age, spec.life);
        var remLow = Math.max(0, spec.life[0] - age), remHigh = Math.max(0, spec.life[1] - age);
        var cost = spec.cost[region] || spec.cost.mid;
        var f = REGION[region] || 1;
        html += '<div class="wh-cand">' +
          '<div class="facts tool-facts"><div class="fact"><small>Made</small><b>' + esc(c.label) + '</b></div>' +
          '<div class="fact"><small>Approximate age</small><b>' + esc(ageText(age)) + '</b></div>' +
          '<div class="fact"><small>Typical lifespan</small><b>' + spec.life[0] + '–' + spec.life[1] + ' years</b></div></div>' +
          '<div class="verdict" style="background:var(--' + v[0] + ');color:var(--' + v[0] + 'I)">' + v[1] + '</div>' +
          '<p>' + v[2] + '</p>' +
          '<p><b>Estimated remaining life:</b> ' + (remHigh <= 0 ? 'past the typical range' : (remLow < 0.5 ? '0' : Math.round(remLow)) + '–' + Math.max(1, Math.round(remHigh)) + ' years') + ', based on a typical ' + spec.life[0] + '–' + spec.life[1] + '-year life for a ' + spec.name + '.</p>' +
          '<p><b>Replacement budget range:</b> ' + money(cost[0] * (region === 'low' ? f : 1)) + '–' + money(cost[1] * (region === 'high' ? f : 1)) + ' installed, a general US planning range for a ' + spec.name + '. Local labor, venting, fuel type, permits and code upgrades can move the price.</p>' +
          '<p class="fine">' + esc(c.note) + ' The serial shows when the unit was built, which can be months before it was installed.</p>' +
          '</div>';
      });
    }
    html += ctaBlock('Scan any appliance label in HomedIn', 'Point your camera at a water heater, furnace or appliance label and HomedIn reads the brand, model and age, then keeps it in your Homebook with reminders for care like flushing the tank.');
    html += '<p class="fine">General information, not an inspection. Lifespans and costs vary with water quality, maintenance, installation and location. Use a licensed plumber for gas and water heater replacement.</p>';
    box.innerHTML = html;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function ctaBlock(title, text) {
    return '<div class="callout iris" style="margin-top:24px"><span class="eyebrow iris">In the HomedIn app</span><b class="t" style="display:block;margin:6px 0">' + title + '</b><p>' + text + ' HomedIn is free to start on iPhone and iPad, and on Android through Google Play.</p>' +
      '<div class="store-row" style="margin-top:14px"><a class="badge-link" href="https://apps.apple.com/us/app/homedin/id6762814321" data-appstore aria-label="Download HomedIn on the App Store"><img src="assets/img/app-store-badge.svg" alt="Download on the App Store" width="168" height="56" loading="lazy"></a>' +
      '<a class="btn sec" href="https://play.google.com/store/apps/details?id=com.persueapps.homedin" rel="noopener">Get it on Google Play</a></div></div>';
  }

  // ---------- Lifespan calculator ----------
  var SYSTEMS = {
    'ac': { name: 'Central air conditioner', life: [12, 15], cost: [5000, 12000], tasks: [['Replace or clean the air filter', 'Every 1–3 months'], ['Clear leaves and debris 2 feet around the outdoor unit', 'Each spring'], ['Hose off the outdoor coil gently', 'Once a year'], ['Professional cooling tune-up', 'Once a year, before summer'], ['Check the condensate drain line is clear', 'Each cooling season']] },
    'heatpump': { name: 'Air-source heat pump', life: [10, 15], cost: [6000, 14000], tasks: [['Replace or clean the air filter', 'Every 1–3 months'], ['Keep the outdoor unit clear of leaves, grass and snow', 'Seasonally'], ['Professional tune-up', 'Twice a year (spring and fall)'], ['Check defrost operation in winter', 'Each winter'], ['Clear the condensate drain', 'Each cooling season']] },
    'furnace-gas': { name: 'Gas furnace', life: [15, 20], cost: [3500, 8000], tasks: [['Replace the air filter', 'Every 1–3 months'], ['Professional inspection and cleaning', 'Once a year, before heating season'], ['Test carbon monoxide alarms', 'Monthly'], ['Check the flue and intake vents are clear', 'Each fall'], ['Look for yellow burner flame, soot or unusual smells', 'During heating season']] },
    'furnace-electric': { name: 'Electric furnace', life: [15, 20], cost: [2500, 6000], tasks: [['Replace the air filter', 'Every 1–3 months'], ['Check breakers and look for scorch marks at the disconnect', 'Once a year'], ['Professional inspection', 'Every 1–2 years'], ['Keep supply and return vents unblocked', 'Ongoing']] },
    'boiler': { name: 'Boiler', life: [15, 30], cost: [6000, 15000], tasks: [['Professional service', 'Once a year'], ['Check system pressure on the gauge', 'Monthly in heating season'], ['Bleed radiators if they heat unevenly', 'Each fall'], ['Test carbon monoxide alarms (fuel-burning boilers)', 'Monthly'], ['Look for leaks, corrosion or pooling water', 'Monthly in heating season']] },
    'minisplit': { name: 'Ductless mini-split', life: [15, 20], cost: [3000, 8000], tasks: [['Clean the indoor unit filters', 'Every 2–4 weeks in heavy use'], ['Keep the outdoor unit clear', 'Seasonally'], ['Check the condensate drain', 'Twice a year'], ['Professional coil cleaning and check', 'Every 1–2 years']] },
    'wh-tank': { name: 'Tank water heater', life: [8, 12], cost: [1200, 3500], tasks: [['Look for rust, moisture or pooling at the base', 'Monthly'], ['Flush a few gallons to clear sediment', 'Once a year'], ['Test the temperature and pressure relief valve', 'Once a year, if safe to do so'], ['Check the anode rod', 'Every 2–3 years']] },
    'wh-tankless': { name: 'Tankless water heater', life: [15, 20], cost: [3000, 6500], tasks: [['Clean the inlet water filter screen', 'Once or twice a year'], ['Descale the heat exchanger', 'Once a year, more often with hard water'], ['Check venting for blockage', 'Once a year'], ['Professional inspection', 'Once a year']] },
    'wh-hybrid': { name: 'Hybrid heat pump water heater', life: [10, 15], cost: [2500, 5500], tasks: [['Clean or replace the air filter', 'Every few months'], ['Clear the condensate drain', 'Twice a year'], ['Flush sediment', 'Once a year'], ['Look for leaks at the base', 'Monthly']] },
    'roof-asphalt': { name: 'Asphalt shingle roof', life: [20, 30], cost: [8000, 22000], tasks: [['Look for missing, curled or cracked shingles from the ground', 'Twice a year'], ['Clean gutters and downspouts', 'Twice a year'], ['Check flashing around vents and chimneys', 'Once a year'], ['Look in the attic for daylight, stains or damp insulation', 'Once a year']] },
    'roof-metal': { name: 'Metal roof', life: [40, 70], cost: [15000, 40000], tasks: [['Check fasteners, seams and flashing', 'Once a year'], ['Clean gutters', 'Twice a year'], ['Look for scratches, rust or loose panels', 'Once a year'], ['Trim branches away from the roof', 'As needed']] },
    'fridge': { name: 'Refrigerator', life: [10, 15], cost: [900, 3500], tasks: [['Clean the condenser coils', 'Once or twice a year'], ['Replace the water filter', 'Every 6 months'], ['Check door gaskets seal well', 'Twice a year'], ['Keep temperature at about 37°F (3°C)', 'Ongoing']] },
    'dishwasher': { name: 'Dishwasher', life: [9, 12], cost: [600, 1800], tasks: [['Clean the filter', 'Monthly'], ['Run a cleaning cycle', 'Monthly'], ['Check the door gasket and spray arms', 'Every few months'], ['Look under the sink for leaks at the supply and drain', 'Twice a year']] },
    'washer': { name: 'Clothes washer', life: [10, 14], cost: [700, 2000], tasks: [['Inspect supply hoses for bulges or cracks', 'Twice a year'], ['Clean the detergent drawer and door gasket', 'Monthly'], ['Run a cleaning cycle', 'Monthly'], ['Replace rubber hoses with braided hoses', 'Every 5 years']] },
    'dryer': { name: 'Clothes dryer', life: [10, 13], cost: [600, 1800], tasks: [['Clean the lint screen', 'Every load'], ['Clean the dryer vent duct and outside hood', 'Once a year'], ['Check the vent hose behind the dryer', 'Twice a year'], ['Make sure the outside flap opens freely', 'Twice a year']] },
    'sump': { name: 'Sump pump', life: [7, 10], cost: [600, 2500], tasks: [['Pour water into the pit to test the float and pump', 'Every 3–4 months'], ['Clean debris from the pit', 'Once or twice a year'], ['Test the battery backup', 'Per the manual'], ['Check the discharge line outside', 'Each test, and after a hard freeze']] },
    'garage-opener': { name: 'Garage door opener', life: [10, 15], cost: [300, 800], tasks: [['Test auto-reverse with a 2x4 on the floor', 'Monthly'], ['Test the photo-eye sensors', 'Monthly'], ['Lubricate rollers, hinges and the chain or screw', 'Twice a year'], ['Check the door balance with the opener disconnected', 'Once a year']] },
    'well-pump': { name: 'Well pump', life: [8, 15], cost: [1500, 4000], tasks: [['Test well water', 'Once a year'], ['Watch for pressure changes or sputtering faucets', 'Ongoing'], ['Check the pressure tank', 'Once a year'], ['Professional inspection', 'Every 1–2 years']] },
    'septic': { name: 'Septic system', life: [20, 40], cost: [5000, 15000], tasks: [['Have the tank inspected', 'Every 1–3 years'], ['Pump the tank', 'Every 3–5 years, per inspection'], ['Keep vehicles and structures off the drain field', 'Always'], ['Watch for slow drains, odors or soggy spots', 'Ongoing']] }
  };

  function initLifespan() {
    var form = $('ls-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var key = $('ls-system').value;
      var ageRaw = $('ls-age').value.trim();
      var region = $('ls-region').value;
      var err = $('ls-error');
      err.hidden = true;
      var age = parseFloat(ageRaw);
      if (!key || ageRaw === '' || isNaN(age) || age < 0 || age > 100) { err.textContent = 'Choose a system and enter its age in years (0–100).'; err.hidden = false; return; }
      renderLS(SYSTEMS[key], age, region);
    });
  }

  function renderLS(sys, age, region) {
    $('ls-empty').hidden = true;
    var box = $('ls-result');
    box.hidden = false;
    var v = lifeVerdict(age, sys.life);
    var remLow = Math.max(0, sys.life[0] - age), remHigh = Math.max(0, sys.life[1] - age);
    var f = REGION[region] || 1;
    var pct = Math.min(100, Math.round(age / sys.life[1] * 100));
    var html = '<span class="eyebrow">Lifespan check</span><h2>' + esc(sys.name) + '</h2>' +
      '<div class="facts tool-facts"><div class="fact"><small>Current age</small><b>' + age + (age === 1 ? ' year' : ' years') + '</b></div>' +
      '<div class="fact"><small>Typical lifespan</small><b>' + sys.life[0] + '–' + sys.life[1] + ' years</b></div>' +
      '<div class="fact"><small>Estimated remaining life</small><b>' + (remHigh <= 0 ? 'Past typical range' : (remLow < 0.5 ? '0' : Math.round(remLow)) + '–' + Math.max(1, Math.round(remHigh)) + ' years') + '</b></div></div>' +
      '<div class="life-meter" aria-hidden="true"><div class="life-fill" style="width:' + pct + '%"></div><div class="life-band" style="left:' + Math.round(sys.life[0] / sys.life[1] * 100) + '%"></div></div>' +
      '<p class="fine" style="margin-top:6px">Age compared with the top of the typical range. The marker shows the start of the typical replacement window.</p>' +
      '<div class="verdict" style="background:var(--' + v[0] + ');color:var(--' + v[0] + 'I)">' + v[1] + '</div><p>' + v[2] + '</p>' +
      '<h3>Replacement budget range</h3><p>' + money(sys.cost[0] * f) + '–' + money(sys.cost[1] * f) + ' installed. This is a general US planning range' + (region === 'mid' ? '' : region === 'low' ? ', adjusted down for a lower-cost area' : ', adjusted up for a higher-cost area') + ', not a quote. Size, efficiency, access, permits and code upgrades change the price.</p>' +
      '<h3>Annual maintenance checklist</h3><div class="table-scroll"><table><thead><tr><th>Task</th><th>How often</th></tr></thead><tbody>' +
      sys.tasks.map(function (t) { return '<tr><td>' + esc(t[0]) + '</td><td>' + esc(t[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    html += ctaBlock('Track every system in HomedIn', 'Log the age, model and service history of your HVAC, water heater, roof and appliances in one Homebook, and get a maintenance plan timed to your home and season.');
    html += '<p class="fine">General information, not an inspection or appraisal. Actual lifespan depends on installation, maintenance, usage and climate. Use a licensed professional for gas, electrical panel, structural and roof work.</p>';
    box.innerHTML = html;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.addEventListener('DOMContentLoaded', function () { initWaterHeater(); initLifespan(); });
  // Expose decoders for testing
  window.HomedInTools = { decodeRheem: decodeRheem, decodeAOSmithLike: decodeAOSmithLike, decodeBradford: decodeBradford, decodeNavien: decodeNavien, clean: clean };
})();
