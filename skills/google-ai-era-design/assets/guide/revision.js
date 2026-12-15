// A page-local editor. UI language may change without translating anyone's work.
const CaptionStudy = (() => {
  const cues = [
    {id:'trail', start:'00:00', en:'We followed the last trail.', zh:'我们走到了小径的尽头。'},
    {id:'lake', start:'00:04', en:'The lake went quiet.', zh:'湖面静了下来。'},
    {id:'sky', start:'00:08', en:'Then the sky turned green.', zh:'这时，天空泛起了绿光。'},
  ];

  function create(language) {
    const initial=Object.fromEntries(cues.map(c=>[c.id,c[language]]));
    const history=[{version:1, lines:initial}];
    let target='lake', edit=null, nextVersion=2;
    const current=()=>history.at(-1).lines;
    const selected=()=>cues.find(c=>c.id===target);
    const valid=()=>!!edit?.preview && !!edit.text.trim() && edit.text.trim()!==current()[target];
    return {
      get cue(){return selected()},
      get version(){return history.at(-1).version},
      get editing(){return !!edit},
      get preview(){return !!edit?.preview},
      get canApply(){return valid()},
      text(id){return current()[id]},
      get caption(){return edit?.preview ? edit.text.trim() : current()[target]},
      select(id){if(!edit && cues.some(c=>c.id===id)) target=id},
      begin(){edit ??= {text:current()[target],preview:true}},
      type(text){if(edit) edit={text:text.replace(/[\r\n]+/g,' '),preview:true}},
      compare(preview){if(edit) edit.preview=preview},
      cancel(){edit=null},
      apply(){
        if(!valid()) return;
        const lines={...current(),[target]:edit.text.trim()};
        history.push({version:nextVersion++, lines, target});
        edit=null;
      },
      undo(){
        if(edit || history.length===1) return;
        target=history.pop().target;
      },
      exportSrt(){
        const stamp=time=>`00:${time},000`;
        return cues.map(({id,start},i)=>[
          i+1,`${stamp(start)} --> ${stamp(cues[i+1]?.start ?? '00:12')}`,current()[id],''
        ].join('\r\n')).join('\r\n');
      },
    };
  }

  let cut;
  function show(el,tr) {
    cut ??= create(tr('en','zh'));
    const field=el('cueText'), action=el('cutAction'), back=el('cutBack');
    const list=el('cueList'), file=el('cutExport');
    const version=()=>`V${cut.version}`;
    const line=()=>tr(`Line ${cues.indexOf(cut.cue)+1}`,`第 ${cues.indexOf(cut.cue)+1} 句`);
    const original=el('cutOriginal'), draft=el('cutDraft');
    const applied=()=>tr(`Current ${version()}`,`当前 ${version()}`);
    const proposal=tr('Draft','候选稿');
    const paint=()=>{
      el('cutCaption').textContent=cut.caption;
      el('cutView').textContent=cut.preview ? proposal : applied();
      el('cutTime').textContent=cut.cue.start;
      original.setAttribute('aria-pressed',String(!cut.preview));
      draft.setAttribute('aria-pressed',String(cut.preview));
      action.disabled=cut.editing && !cut.canApply;
      for(const b of list.children) b.setAttribute('aria-pressed',String(b.dataset.id===cut.cue.id));
    };
    function showDraftStatus(){
      el('cutStatus').textContent=cut.preview
        ? tr('Export includes only the current version.','导出只包含当前版本，候选稿需先应用。')
        : tr('Preview the draft to apply it.','切回候选稿，确认后再应用。');
    }
    function draw(message) {
      el('cutTitle').textContent=tr('Northern lights','极光之夜');
      el('cutVersion').textContent=version();
      file.textContent=tr(`Export ${version()} · SRT`,`导出 ${version()} · SRT`);
      file.href='data:text/plain;charset=utf-8,'+encodeURIComponent(cut.exportSrt());
      file.download=`Aurora-${version()}.srt`;
      list.hidden=cut.editing;
      el('cueEdit').hidden=!cut.editing;
      if(cut.editing){
        el('cueTarget').textContent=[version(),cut.cue.start,line()].join('  ·  ');
        original.textContent=applied();draft.textContent=proposal;
      }else{
        list.replaceChildren(...cues.map(c=>{
          const b=document.createElement('button'), time=document.createElement('span');
          b.type='button';b.dataset.id=c.id;time.textContent=c.start;
          b.append(time,cut.text(c.id));b.onclick=()=>{cut.select(c.id);paint()};
          return b;
        }));
      }
      action.textContent=cut.editing ? tr('Apply draft','应用候选稿') : tr('Edit this line','改这里');
      back.textContent=cut.editing ? tr('Cancel','取消') : tr('Undo','撤销');
      back.disabled=!cut.editing && cut.version===1;
      if(cut.editing) showDraftStatus();
      else el('cutStatus').textContent=message || tr('Edits last until reload. Export to keep a copy.','修改保留到刷新前，导出可留存副本。');
      paint();
    }
    function end(message){
      draw(message);list.querySelector('[aria-pressed=true]').focus();
    }
    action.onclick=()=>{
      if(cut.editing){
        if(!cut.canApply)return;
        cut.apply();end(tr(`${line()} updated in ${version()}. Export to keep it.`,`${line()}已更新至 ${version()}，可导出留存。`));
      }else{
        cut.begin();field.value=cut.caption;draw();field.focus();
        el('cueEdit').classList.add('arriving');
      }
    };
    back.onclick=()=>{
      if(cut.editing){cut.cancel();end(tr('Edit discarded.','已取消，原字幕保留。'))}
      else{cut.undo();end(tr(`Restored ${version()} · ${line()}`,`已恢复 ${version()} 的${line()}。`))}
    };
    original.onclick=()=>{cut.compare(false);paint();showDraftStatus()};
    draft.onclick=()=>{cut.compare(true);paint();showDraftStatus()};
    field.oninput=()=>{
      const wasPreview=cut.preview;
      cut.type(field.value);paint();
      if(!wasPreview)showDraftStatus();
    };
    field.onkeydown=e=>{
      if(e.key==='Escape' && !e.isComposing && e.keyCode!==229) back.click();
    };
    draw();
  }
  return {create,show};
})();
