export type TokenCtx = {
  name?: string;
  topic?: string;
  tutor?: string;
  year?: string;
  subject?: string;
  lesson?: string;
  campus?: string;
  phone?: string;
  pronouns?: string; // e.g. "she/her", "he/him"
};

function pickPronoun(base:string, pronouns?:string){
  const map:any = {
    they: { 'she/her':'she', 'he/him':'he' },
    them: { 'she/her':'her', 'he/him':'him' },
    their:{ 'she/her':'her', 'he/him':'his' },
  };
  const p = (pronouns||'').toLowerCase();
  const low = base.toLowerCase();
  let out = (map[low] && map[low][p]) || low;
  if (base[0] === base[0].toUpperCase()) out = out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}

export function applyTokens(text:string, ctx:TokenCtx){
  const pairs: Record<string,string> = {
    '{name}': ctx.name || '',
    '{topic}': ctx.topic || '',
    '{tutor}': ctx.tutor || '',
    '{year}': ctx.year || '',
    '{subject}': ctx.subject || '',
    '{lesson}': ctx.lesson || '',
    '{campus}': ctx.campus || '',
    '{phone}': ctx.phone || '',
    '{is_are}': 'is',
    '{has_have}': 'has',
    '{does_do}': 'does',
    '{they}': pickPronoun('they', ctx.pronouns),
    '{them}': pickPronoun('them', ctx.pronouns),
    '{their}': pickPronoun('their', ctx.pronouns),
    '{They}': pickPronoun('They', ctx.pronouns),
    '{Them}': pickPronoun('Them', ctx.pronouns),
    '{Their}': pickPronoun('Their', ctx.pronouns),
  };
  return Object.entries(pairs).reduce((acc,[k,v]) => acc.split(k).join(v), text);
}
