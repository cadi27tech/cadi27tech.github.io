'use strict';
const $ = selector => document.querySelector(selector);
const encoder = new TextEncoder();
const gate = $('#gate'), room = $('#room'), code = $('#code');
const cinema = $('#cinema'), video = $('video');
let session, player, mediaURL, lastAction, timer;
const idle = 20 * 60 * 1000;

async function decrypt(name, key, signal) {
  const response = await fetch('/opera-management/'+name, {signal, cache:'no-store', credentials:'omit'});
  if (!response.ok) throw Error('Download failed');
  const bytes = new Uint8Array(await response.arrayBuffer());
  return crypto.subtle.decrypt({
    name:'AES-GCM', iv:bytes.subarray(0,12), additionalData:encoder.encode(name)
  }, key, bytes.subarray(12));
}

function stopFilm() {
  player?.abort();
  player = null;
  video.pause();
  video.removeAttribute('src');
  video.load();
  if (mediaURL) URL.revokeObjectURL(mediaURL);
  mediaURL = null;
  $('#film-title').textContent = $('#loading').textContent = '';
}
function closeFilm() {
  if (cinema.open) cinema.close();
  stopFilm();
}
$('#close').onclick = closeFilm;
cinema.addEventListener('cancel', closeFilm);

async function playFilm(button, key) {
  stopFilm();
  const controller = player = new AbortController();
  $('#film-title').textContent = button.querySelector('strong').textContent;
  $('#loading').textContent = 'Opening encrypted film...';
  cinema.showModal();
  try {
    const data = await decrypt('film'+button.dataset.film+'.bin', key, controller.signal);
    if (controller.signal.aborted) return;
    video.src = mediaURL = URL.createObjectURL(new Blob([data], {type:'video/mp4'}));
    $('#loading').textContent = '';
    await video.play();
  } catch (error) {
    if (!controller.signal.aborted) $('#loading').textContent = error.name === 'NotAllowedError'
      ? 'Press play to watch.' : 'The film could not load. Close and try again.';
  }
}

function hideCode() {
  code.type = 'password';
  $('#show').textContent = 'Show';
}
$('#show').onclick = () => {
  if (code.type === 'text') return hideCode();
  code.type = 'text';
  $('#show').textContent = 'Hide';
};
function lock() {
  session?.abort();
  session = null;
  closeFilm();
  clearTimeout(timer);
  room.hidden = true;
  room.replaceChildren();
  gate.hidden = false;
  code.value = '';
  hideCode();
  $('#submit').disabled = false;
  $('#error').textContent = '';
  if (location.hash) history.replaceState(null, '', location.pathname);
  window.scrollTo(0,0);
  code.focus({preventScroll:true});
}
function checkTime(activity = false) {
  if (room.hidden) return;
  const now = Date.now();
  if (now - lastAction >= idle) return lock();
  if (activity) lastAction = now;
  clearTimeout(timer);
  timer = setTimeout(() => checkTime(), idle - (now - lastAction));
}
for (const event of ['pointerdown','keydown','input','wheel','touchmove','scroll']) {
  window.addEventListener(event, () => checkTime(true), {passive:true});
}
document.addEventListener('visibilitychange', () => checkTime());
window.addEventListener('pagehide', lock);

$('#unlock').onsubmit = async event => {
  event.preventDefault();
  if ($('#submit').disabled) return;
  $('#submit').disabled = true;
  $('#error').textContent = 'Opening securely...';
  const attempt = session = new AbortController();
  const normalized = code.value.toUpperCase().replace(/[\s-]/g,'');
  hideCode();
  code.value = '';
  try {
    if (!crypto.subtle) throw Error('HTTPS required');
    const digest = await crypto.subtle.digest('SHA-256',encoder.encode(normalized));
    const key = await crypto.subtle.importKey('raw',digest,'AES-GCM',false,['decrypt']);
    const data = await decrypt('brief.bin',key,attempt.signal);
    if (attempt.signal.aborted) return;
    room.innerHTML = new TextDecoder().decode(data);
    init(key);
    $('#error').textContent = '';
    gate.hidden = true;
    room.hidden = false;
    lastAction = Date.now();
    checkTime();
    window.scrollTo(0,0);
    $('#start').tabIndex = -1;
    $('#start').focus({preventScroll:true});
  } catch (error) {
    if (attempt.signal.aborted) return;
    lock();
    $('#error').textContent = error.name === 'OperationError'
      ? 'Check the access code and try again.' : 'Could not open the file. Check your connection and use HTTPS.';
  } finally {
    if (session === attempt) $('#submit').disabled = false;
  }
};

const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:0});
const money = n => usd.format(n);
const put = (id, value) => { $('#'+id).textContent = value; };
function init(key) {
  $('#lock').onclick = lock;
  $('a[href="#breakModel"]').onclick = () => { $('#breakModel').open = true; };
  $('#print').onclick = () => window.print();
  $('#notice').append($('.login details').cloneNode(true));
  for (const el of room.querySelectorAll('[data-film]')) el.onclick = () => playFilm(el,key);
  const months = $('#months'), ads = $('#ads');
  const creative = $('#creative'), workflow = $('#workflow');
  const pilots = room.querySelectorAll('[data-pilot]');
  for (const pilot of pilots) {
    const option = new Option(pilot.querySelector('strong').textContent+' · '+money(Number(pilot.dataset.cost)),pilot.dataset.cost);
    option.dataset.target = pilot.dataset.pilot;
    workflow.add(option);
  }
  $('#reviewPilot').onclick = () => {
    const target = workflow.selectedOptions[0].dataset.target;
    if (target) {
      const selected = $('[data-pilot="'+target+'"]');
      if (selected.getAttribute('aria-pressed') !== 'true') selected.click();
    }
  };
  for (const link of room.querySelectorAll('a[href="#originals"], a[href="#extras"]')) {
    link.onclick = () => { $(link.hash).open = true; };
  }
  const address = $('#discuss').getAttribute('href');
  const note = $('#adNote').textContent;
  const setup = Number($('.amount b').textContent.replace(/\D/g,''));
  let investment, annualFees;
  const valid = selector => $(selector).value !== '' && $(selector).validity.valid;
  function acquisition() {
    if (!annualFees || !valid('#margin') || !valid('#closeRate')) {
      return put('breakeven','Check the portfolio, margin and close rate.');
    }
    const contribution = annualFees * $('#margin').valueAsNumber / 100;
    const perLead = contribution * $('#closeRate').valueAsNumber / 100;
    const accounts = Math.ceil(investment/contribution);
    const result = 'At '+money(investment)+' marketing cost and '+money(contribution)+' contribution per account in its first 12 months, ';
    put('breakeven', !contribution ? 'Zero contribution cannot cover acquisition costs.' :
      result + accounts + (accounts === 1 ? ' similar account covers' : ' similar accounts cover')+
      ' the plan. '+money(perLead)+' is the expected break-even cost per qualified conversation at this close rate. Aim below it to leave room for profit.');
  }
  $('#margin').oninput = $('#closeRate').oninput = acquisition;
  function updatePlan() {
    const choice = $('input[name="plan"]:checked');
    const name = choice.closest('label').querySelector('strong').textContent;
    const monthly = Number(choice.value);
    const count = monthly ? Number(months.value) : 0;
    if (!monthly) ads.value = 0;
    months.disabled = ads.disabled = !monthly;
    const option = creative.selectedOptions[0];
    const production = Number(option.value);
    const pilot = workflow.selectedOptions[0], pilotFee = Number(pilot.value);
    const service = monthly * count, fees = setup + service + production + pilotFee, media = Number(ads.value);
    $('#workflowRow').hidden = !pilotFee;
    put('workflowName',pilot.textContent.split(' · ')[0]+' setup');
    put('workflowFee',money(pilotFee));
    put('creativeHint',option.dataset.note);
    $('#productionRow').hidden = !production;
    put('productionName',option.textContent.split(' · ')[0]+' (once)');
    put('productionFee',money(production));
    put('planName',name);
    put('adValue', money(media));
    put('adNote', monthly ? note : 'Media excluded for the standalone build.');
    put('period', count ? 'Services × '+count+' mo' : 'Services');
    put('services',money(service));
    put('fees',money(fees));
    put('media',money(media));
    put('total',money(fees+media));
    // The acquisition model covers marketing. Each pilot has a separate time-saved model.
    investment = fees+media-pilotFee;
    acquisition();
    const body = ['Hi Adrian,','','I would like to discuss '+name+'.','Website: '+money(setup),
      monthly ? 'Ongoing service: '+money(monthly)+' per month for '+count+' months.' : 'No ongoing service.',
      'Creative selection (one time): '+option.textContent,
      'Automation (setup only): '+pilot.textContent,
      ...(pilotFee ? ['Please confirm running costs and any optional support separately.'] : []),
      'Initial media cap: '+money(media),'Estimated total: '+money(fees+media)+' USD.',
      '', 'Please send the proposed scope for review.'].join('\n');
    $('#discuss').href = address+'?subject=Proposal%20discussion&body='+encodeURIComponent(body);
  }
  $('.costgrid').oninput = updatePlan;
  updatePlan();
  const preview = $('#preview');
  const translations = [...preview.querySelectorAll('[data-fr]')].map(el=>[el,el.textContent]);
  const labels = [...preview.querySelectorAll('[data-aria-fr]')].map(el=>[el,el.getAttribute('aria-label')]);
  const languages = [...preview.querySelectorAll('.languages button')];
  for (const button of languages) button.onclick = () => {
    const lang = button.id;
    preview.lang = lang;
    for (const [el,en] of translations) el.textContent = el.dataset[lang] ?? en;
    for (const [el,en] of labels) el.setAttribute('aria-label',el.getAttribute('data-aria-'+lang) ?? en);
    for (const other of languages) other.setAttribute('aria-pressed',String(other===button));
    $('#language').value = lang;
    route();
  };
  function localTimes() {
    for(const [id,timeZone] of [['miatime','America/New_York'],['partime','Europe/Paris']]) {
      put(id,new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',minute:'2-digit'}).format(new Date()));
    }
  }
  localTimes();
  const clock = setInterval(localTimes,30000);
  session.signal.addEventListener('abort',()=>clearInterval(clock),{once:true});
  const expand = $('#expandOwner');
  function focusSite(on) {
    $('#site').classList.toggle('expanded',on);
    expand.setAttribute('aria-pressed',String(on));
    expand.textContent = on ? 'Return to proposal ×' : 'Open full view ↗';
    $('#site').scrollIntoView();
  }
  expand.onclick = () => focusSite(!$('#site').classList.contains('expanded'));
  $('#site').onkeydown = event => {
    if (event.key === 'Escape' && $('#site').classList.contains('expanded')) focusSite(false);
  };
  for (const quote of preview.querySelectorAll('[data-quote]')) quote.onclick = () => {
    for (const other of preview.querySelectorAll('[data-quote]')) other.setAttribute('aria-pressed',String(quote===other));
    const cost=Number(quote.dataset.quote);
    put('repairSum','-'+money(cost));
    put('netSum',money(18000-1440-cost));
  };
  $('#tryRoute').onclick = () => {
    $('#language').value=preview.lang;
    $('#units').value=$('#opsize').value;
    $('#visitor').value=$('#opsize').value==='1'?'owner':'company';
    if ($('#site').classList.contains('expanded')) focusSite(false);
    route(true);
    $('.demo').scrollIntoView();
    $('#visitor').focus({preventScroll:true});
  };
  const websites=room.querySelectorAll('[data-design]');
  for(const item of websites) item.onclick = () => {
    for(const other of websites) {
      other.setAttribute('aria-pressed',String(item===other));
      $('#'+other.dataset.design).hidden = other!==item;
    }
  };
  function route(fromPreview=false) {
    const visitor = $('#visitor'), units = $('#units'), language = $('#language').value;
    const resident = visitor.value === 'resident';
    const priority = visitor.value === 'company' || Number(units.value) > 1;
    const source = fromPreview===true ? $('#opneed').selectedOptions[0].textContent+' · Website' : 'Partner link';
    units.disabled = resident;
    put('capture',visitor.selectedOptions[0].textContent + (resident ? ' · Service request' :
      ' · '+units.selectedOptions[0].textContent+' · '+source)+' · '+language.toUpperCase());
    $('#reply').lang = language;
    const replies = {
      es: ['Gracias por escribirnos. Enviaremos su solicitud al equipo de atención a residentes.',
         'Gracias por contactarnos. ¿Cuándo le gustaría hablar con nuestro equipo en Miami sobre sus propiedades?',
         'Gracias por escribirnos. ¿Cuándo le vendría bien hablar sobre su propiedad en Miami?'],
      fr: ['Merci de nous avoir écrit. Votre demande sera transmise au service des résidents.',
         'Merci pour votre demande. Quel créneau vous conviendrait pour faire le point sur votre portefeuille avec notre équipe à Miami ?',
         'Merci de nous avoir contactés. Quand seriez-vous disponible pour parler de votre bien à Miami ?'],
      en: ['Thank you for reaching out. We will forward your message to resident services.',
         'Thanks for getting in touch. When would you like to review your portfolio with our Miami team?',
         'Thanks for reaching out. When would be a good time to discuss your Miami home?']
    };
    put('reply', replies[language][resident ? 0 : priority ? 1 : 2]);
    put('route',resident ? 'Route to resident support. Exclude from sales follow-up.' :
      priority ? 'Flag for a priority portfolio review. Alert the property manager and check for a booked meeting the next business day.' :
      'Assign to the owner enquiries desk. Offer an introductory call and flag any unanswered request.');
  }
  $('.controls').onchange = route;
  route();
  function economics() {
    const inputs = [...room.querySelectorAll('.inputs input')];
    const valid = inputs.every(el => el.value && el.validity.valid);
    const [units,rent,rate] = inputs.map(el => el.valueAsNumber);
    const revenue = units * rent * rate / 100;
    annualFees = valid ? revenue*12 : 0;
    acquisition();
    put('gross', valid ? money(revenue*12) : 'Check inputs');
    put('monthFee', valid ? money(revenue)+' per month across '+units+' '+(units === 1 ? 'unit' : 'units')+'.' : 'Use positive figures and a fee of up to 100%.');
  }
  $('.inputs').oninput = economics;
  economics();
  for (const button of room.querySelectorAll('[data-report]')) button.onclick = () => {
    for (const view of room.querySelectorAll('[data-report]')) {
      view.setAttribute('aria-pressed',String(button===view));
      $('#'+view.dataset.report).hidden = button!==view;
    }
  };
  function valueOfTime() {
    const pilot = $('[data-pilot][aria-pressed=true]');
    const setupCost = Number(pilot.dataset.cost);
    put('pilotTitle',pilot.querySelector('strong').textContent);
    const fields = ['#volume','#minutes','#wage','#tools'];
    if (!fields.every(valid)) {
      put('hours','Check inputs');
      for (const id of ['saved','net','setup','payback','annual','roi','capacity']) put(id,'');
      return;
    }
    const [volume,minutes,wage,base] = fields.map(id => $(id).valueAsNumber);
    const tools = base + ($('#care').checked ? Number($('#care').value) : 0);
    const hours = volume*minutes/60, value = hours*wage, net = value-tools;
    const yearlyCost = setupCost+12*tools, gain = 12*value-yearlyCost;
    put('hours',Number(hours.toFixed(2))+' hours back / month');
    put('saved',money(value));
    put('net',money(net));
    put('setup',money(setupCost));
    put('payback',net>0 ? (Math.ceil(setupCost/net*10)/10)+' months' : 'No payback');
    put('annual',money(gain));
    put('roi',(100*gain/yearlyCost).toFixed(1)+'%');
    put('capacity',gain>0 ? 'That time could cover up to '+Math.floor(hours*60/20)+' additional 20-minute reviews per month before preparation and follow-up.' :
      'Time alone does not justify this in year one. Wait for higher volume or measure the extra signed business first.');
  }
  for (const pilot of pilots) pilot.onclick = () => {
    for (const option of pilots) {
      option.setAttribute('aria-pressed',String(option===pilot));
      $('#'+option.dataset.pilot).hidden = option!==pilot;
    }
    $('#volume').value = pilot.dataset.volume;
    $('#minutes').value = pilot.dataset.min;
    $('#tools').value = pilot.dataset.tools;
    valueOfTime();
  };
  $('.roi .roiInputs').oninput = valueOfTime;
  $('#care').onchange = valueOfTime;
  valueOfTime();
}
