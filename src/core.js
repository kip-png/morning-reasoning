(function(root) {
  'use strict';
  function freshState() { return {version:1, day:null, sessions:{}, reviews:{}, settings:{guided:false}}; }
  function selectDay(state, missions, date) {
    const active=missions.filter(m=>!m.archived);
    const currentAvailable=state.day && active.some(m=>m.id===state.day.missionId);
    const exhausted=state.day?.missionId===null && active.every(m=>state.sessions[m.id]?.finished);
    if (state.day && date <= state.day.date && (currentAvailable || exhausted)) return state.day.missionId;
    const previous = state.day && state.sessions[state.day.missionId];
    const ongoing = currentAvailable && (!previous || !previous.finished) && state.day.missionId;
    const next = ongoing || (active.find(m => !state.sessions[m.id]?.finished)?.id ?? null);
    state.day = {date, missionId:next};
    return next;
  }
  function checkAnswer(q, value) {
    if (q.type === 'reflect') return null;
    if (q.type === 'number') {
      const text = String(value ?? '').trim();
      if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return false;
      const number = Number(text);
      return Number.isFinite(number) && Math.abs(number - q.answer) <= (q.tolerance ?? 0.001);
    }
    return value === q.answer;
  }
  function parseProgress(text, missions) {
    const bad = () => { throw new Error('This is not a compatible Morning Reasoning progress file. Your current progress has not been replaced.'); };
    if (typeof text !== 'string' || text.length > 1000000) bad();
    const s = JSON.parse(text, (key,value) => { if (['__proto__','prototype','constructor'].includes(key)) bad(); return value; });
    const obj = v => v && typeof v === 'object' && !Array.isArray(v);
    const keys = (v, allowed) => { if (!obj(v) || Object.keys(v).some(k => !allowed.includes(k))) bad(); };
    keys(s,['version','day','sessions','reviews','settings','practice']);
    if(s.practice !== undefined) { if(!root.MRPractice) bad(); root.MRPractice.validate(s.practice); }
    if (s.version !== 1) bad();
    keys(s.settings,['guided']); if(typeof s.settings.guided !== 'boolean') bad();
    const ids = missions.map(m => m.id);
    if (s.day !== null) {
      keys(s.day,['date','missionId']);
      if (typeof s.day.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.day.date) || !(s.day.missionId === null || ids.includes(s.day.missionId))) bad();
    }
    for (const table of [s.sessions,s.reviews]) {
      keys(table,ids);
      for (const [id,session] of Object.entries(table)) {
        const m = missions.find(m => m.id === id);
        keys(session,['index','finished','responses','mood','again']);
        if (!Number.isInteger(session.index) || session.index < 0 || session.index >= m.questions.length || typeof session.finished !== 'boolean') bad();
        if (session.mood !== undefined && !['too-easy','just-right','too-hard'].includes(session.mood)) bad();
        if (session.again !== undefined && typeof session.again !== 'boolean') bad();
        keys(session.responses,m.questions.map(q => q.id));
        for (const r of Object.values(session.responses)) {
          keys(r,['value','hints','attempts','resolved','correct','revealed','rotated','hidden']);
          if (r.value !== undefined && (typeof r.value !== 'string' || r.value.length > 4000)) bad();
          for (const field of ['resolved','correct','revealed','rotated','hidden']) if (r[field] !== undefined && typeof r[field] !== 'boolean') bad();
          if (r.hints !== undefined && (!Number.isInteger(r.hints) || r.hints < 0 || r.hints > 3)) bad();
          if (r.attempts !== undefined && (!Number.isInteger(r.attempts) || r.attempts < 0 || r.attempts > 10000)) bad();
        }
      }
    }
    return s;
  }
  const api = {freshState, selectDay, checkAnswer, parseProgress};
  if (typeof module !== 'undefined') module.exports = api;
  root.MR = api;
})(typeof window !== 'undefined' ? window : globalThis);
