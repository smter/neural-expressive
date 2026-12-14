/* Local example data belongs to the reader, separate from the film clock. */
const Trip = (() => {
  'use strict';
  const state = {
    items:Surfaces.supplies.map(name => ({name,packed:false})),
    departure:'', flight:false, stopped:false, days:3,
    stops:['Chena Hot Springs','Snowshoeing in Fairbanks','Dog sled ride'],
  };
  function summary() {
    const packed = state.items.filter(item => item.packed).length;
    return `${packed} of ${state.items.length} packed`;
  }
  function itinerary() {
    return [state.flight && 'DA-418 · March 15 · 11:30 AM',
      ...state.stops.slice(0,state.days).map((stop,i) => `Day ${i+1} · ${stop}`),
      state.departure && `Leave for the lights at ${state.departure}`,summary(),
      ...state.items.map(item => `${item.packed ? '✓' : '○'} ${item.name}`)].filter(Boolean);
  }
  function answer(text) {
    if (/pack|bag|行李|装备/i.test(text)) {
      const left = state.items.filter(item => !item.packed).map(item => item.name);
      return {tag:'Packing list',text:left.length ? `Still to pack — ${left.join(', ')}.` : 'Everything on your list is packed.'};
    }
    if (/departure|leave|出发/i.test(text) && state.departure) return {tag:'Departure',text:`Leave for the lights at ${state.departure}.`};
    if (/plan|itinerary|行程|计划/i.test(text) && state.edited) {
      return {tag:'Your Fairbanks trip',text:itinerary().slice(0,itinerary().indexOf(summary())+1).join(' · ')};
    }
  }
  function mount(lights,reply) {
    const sheet = document.getElementById('trip-sheet');
    const heading = sheet.querySelector('h2');
    const body = sheet.querySelector('.trip-body');
    const status = sheet.querySelector('[role=status]');
    function element(tag,text,parent=body) {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      parent.append(el);
      return el;
    }
    function button(text,action,parent=body) {
      const el = element('button',text,parent);
      el.type = 'button'; el.addEventListener('click',action);
      return el;
    }
    function field(parent,label,type,value) {
      const el = element('input','',parent);
      el.type = type; el.value = value; el.required = true; el.maxLength = 80;
      el.placeholder = label; el.setAttribute('aria-label',label);
      return el;
    }
    function edit(label,value,submit,save,type='text') {
      const form = element('form');
      const input = field(form,label,type,value);
      element('button',submit,form).type = 'submit';
      form.addEventListener('submit',e => {
        e.preventDefault();
        if (!input.value.trim()) { input.focus(); return; }
        save(input.value.trim(),input);
      });
      return input;
    }
    function update(note) {
      state.edited = true;
      status.textContent = note;
      lights.refresh();
    }
    function show(title) {
      heading.textContent = title;
      body.replaceChildren(); status.textContent = '';
      if (!sheet.open) sheet.showModal();
      sheet.scrollTop = 0;
      heading.focus({preventScroll:true});
    }
    function packing() {
      show('Packing list');
      const list = element('div'); list.className = 'trip-list';
      function row(item) {
        const label = element('label','',list);
        const check = element('input','',label);
        check.type = 'checkbox'; check.checked = item.packed;
        element('span',item.name,label);
        check.addEventListener('change',() => { item.packed = check.checked; update(summary()); });
        if (item.custom) {
          const remove = button('Remove',() => {
            state.items.splice(state.items.indexOf(item),1);
            label.remove(); input.focus(); update(summary());
          },label);
          remove.setAttribute('aria-label',`Remove ${item.name}`);
        }
      }
      state.items.forEach(row);
      const input = edit('Add an item','','Add',(name,el) => {
        const item = {name,packed:false,custom:true};
        state.items.push(item); row(item); el.value = ''; el.focus(); update(summary());
      });
      status.textContent = summary();
      button('View itinerary',plan);
    }
    function clock() {
      lights.replay('clock');
      show('Time to head out');
      element('p','Choose a time for the northern lights walk. It stays in this itinerary.');
      edit('Departure time',state.departure || '21:00','Set time',value => {
        state.departure = value; update(`Departure set for ${value}`);
      },'time');
      button('View itinerary',plan);
    }
    function create() {
      show('Create a day in Fairbanks');
      const stops = element('div');
      state.stops.forEach((stop,i) => {
        const label = element('label',`Day ${i+1}`,stops);
        const input = field(label,`Day ${i+1}`, 'text',stop);
        input.addEventListener('change', () => {
          const name = input.value.trim();
          if (name) { state.stops[i] = name; state.days = Math.max(i+1,state.days); update('Itinerary updated'); }
          else input.value = state.stops[i];
        });
      });
      button('View itinerary',plan);
    }
    function plan() {
      show('Your Fairbanks trip');
      const lines = itinerary();
      for (const line of lines.slice(0,lines.indexOf(summary())+1)) element('p',line);
      button('Edit days',create); button('Packing list',packing); button('Set time',clock);
      const file = element('a','Save trip as text');
      file.download = 'Fairbanks.txt';
      file.href = 'data:text/plain;charset=utf-8,'+encodeURIComponent(lines.join('\n'));
    }
    function generate() {
      show('Plan a trip to Fairbanks');
      element('p','How many days do you have?');
      for (const n of [1,2,3]) button(`${n} day${n===1?'':'s'}`, () => {
        state.days = n; update('Itinerary updated'); plan();
      });
    }
    function watch() {
      show('Flight to Fairbanks');
      element('p','Denali Airways · DA-418');
      element('p','March 15 at 11:30 AM · Return March 22');
      const change = button(state.flight ? 'Remove flight' : 'Add to trip', () => {
        state.flight = !state.flight;
        change.textContent = state.flight ? 'Remove flight' : 'Add to trip';
        update(state.flight ? 'Flight added to your itinerary' : 'Flight removed');
      });
      button('View itinerary',plan);
    }
    document.querySelector('.gl-sc-item').addEventListener('click',watch);
    const stop = document.getElementById('task-stop');
    stop.addEventListener('click', () => {
      state.stopped = !state.stopped;
      stop.setAttribute('aria-label',state.stopped ? 'Resume task' : 'Stop task');
      if (!state.stopped) lights.replay('task');
      lights.refresh();
    });
    document.getElementById('task-progress').addEventListener('click', () => {
      if (state.stopped) {
        show('Guide search stopped');
        element('p','Your current trip is still available. Resume the search to continue planning.');
        button('Resume task',() => { sheet.close(); stop.click(); }); button('View itinerary',plan);
        return;
      }
      lights.replay('plan');
      const planButton = document.querySelector('.light-plan');
      planButton.scrollIntoView({block:'center'});
      planButton.focus({preventScroll:true});
    });
    const actions = {packing,clock,create,plan,watch,generating:generate};
    for (const [key,open] of Object.entries(actions)) {
      const host = document.querySelector(`[data-light="${key}"]`);
      host.setAttribute('aria-haspopup','dialog');
      host.addEventListener('click',open);
    }
    const phone = document.querySelector('.light-phone');
    const question = phone.querySelector('input');
    const result = phone.querySelector('output');
    const form = phone.querySelector('form');
    function respond(text) {
      result.textContent = text;
      result.scrollTop = 0;
      state.hasReply = !!text;
      lights.refresh();
    }
    function ask(value) {
      question.value = value; respond(''); question.focus({preventScroll:true});
    }
    phone.querySelector('.phone-menu').addEventListener('click',plan);
    phone.querySelector('.phone-new').addEventListener('click',() => ask(''));
    form.querySelector('button').addEventListener('click',() => ask('What should I pack?'));
    function voice() { ask('When is my flight?'); }
    form.querySelector('input + button').addEventListener('click',voice);
    question.addEventListener('input',() => { if (state.hasReply) respond(''); });
    form.addEventListener('submit',e => {
      e.preventDefault();
      if (!question.value.trim()) return question.focus();
      respond(reply(question.value).text);
    });
    const keys = phone.querySelector('.phone-keys');
    let shift = false;
    // The painted keycaps are pointer shortcuts to the same native input.
    function key(x,y,width,press) {
      const hit = element('button','',keys); hit.type = 'button'; hit.tabIndex = -1;
      hit.style.cssText = `left:${(240+x-width/2)/4.8}%;top:${(y-30)/3.86}%;width:${width/4.8}%`;
      hit.addEventListener('pointerdown',e => e.preventDefault());
      hit.addEventListener('click',press);
    }
    function insert(text) {
      question.focus({preventScroll:true});
      const end = question.selectionEnd;
      let start = question.selectionStart;
      if (!text && start===end && start) start -= Array.from(question.value.slice(0,start)).at(-1).length;
      if (question.value.length + text.length - (end-start) > question.maxLength) return;
      question.setRangeText(shift ? text.toUpperCase() : text,start,end,'end');
      shift = false; keys.classList.remove('upper'); respond('');
    }
    ['qwertyuiop','asdfghjkl','zxcvbnm'].forEach((row,j) => {
      [...row].forEach((ch,i) => key((i-(row.length-1)/2)*46,52+j*64,46,() => insert(ch)));
    });
    key(-204,180,52,() => { shift = !shift; keys.classList.toggle('upper',shift); });
    key(204,180,52,() => insert(''));
    key(-176,244,109,() => question.focus()); key(0,244,226,() => insert(' '));
    key(176,244,109,() => form.requestSubmit());
    key(-177,315,60,() => insert('✨')); key(177,315,60,voice);
    return {plan,packing,generate,create,watch};
  }
  return {state,mount,answer,summary,itinerary};
})();
