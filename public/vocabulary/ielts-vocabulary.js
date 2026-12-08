(() => {
  'use strict';

  const editions = [17, 18, 19];
  const paperRoot = new URL('../ielts/IELTS18%20Practice/', document.baseURI);

  function term(text) {
    return text.replace(/\u200b/g, '').replace(/[‘’]/g, "'")
      .replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ')
      .replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '').toLowerCase();
  }

  const verbForms = new Map();
  const regularVerbs = `
    accept achieve act adapt add adjust adopt affect agree aim allow analyse analyze appear apply arrange
    arrive ask assess attach attract avoid balance base behave belong benefit block boil boost borrow bother
    break build call cancel carry cause challenge change check claim classify clean clear close collect
    combine compare compete complete conclude confirm connect consider consist construct contain contribute
    control convert cooperate copy correct cover create cross damage debate decide decrease define deliver
    demand depend describe design destroy detect determine develop differ disappear discover discuss display
    divide dress drop earn educate encourage end enhance enjoy enter establish estimate examine exchange
    exercise exist expand expect explain explore extend face fail fall feed fill finish fit fix float focus
    follow form found gain gather generate govern grab grow guess handle hang happen help hide highlight hope
    identify ignore illustrate imagine improve include increase indicate influence inform insist install
    introduce investigate involve join judge jump keep label lack land last launch lead leave limit link
    listen live load locate look lose maintain manage mark measure mention mind miss mix move name need
    notice observe obtain occur offer open operate order organise organize overcome own pack park participate
    pass perform pick plan plant play point prefer prepare present prevent produce promote protect prove
    provide publish pull push raise reach react realize realise recall recognise recognize record reduce
    refer reflect refuse regard register relate release remain remember remove repeat replace report
    represent require resemble resolve respond result return review rise risk roll rule run save search seek
    seem select separate serve settle share shift show signal sign solve sound start state stay step
    strengthen stop study submit succeed suggest support supply survive talk target teach test thank threaten
    throw touch track train transfer transform transport travel treat try turn understand update use vary
    visit wait walk want warn watch weigh wish wonder work worry wrap yield
  `.trim().split(/\s+/);
  const doubled = new Set('cancel control drop fit grab label occur plan prefer refer run step stop submit transfer travel wrap'.split(' '));
  for (const verb of regularVerbs) {
    const consonantY = /[^aeiou]y$/.test(verb);
    verbForms.set(consonantY ? verb.slice(0,-1)+'ied' : verb+(verb.endsWith('e')?'d':'ed'),verb);
    verbForms.set(consonantY ? verb.slice(0,-1)+'ies' : verb+(/(?:s|x|z|ch|sh|o)$/.test(verb)?'es':'s'),verb);
    verbForms.set((verb.endsWith('e') && !/(?:ee|ye|oe)$/.test(verb)?verb.slice(0,-1):verb)+'ing',verb);
    if(doubled.has(verb)){
      verbForms.set(verb+verb.at(-1)+'ed',verb);
      verbForms.set(verb+verb.at(-1)+'ing',verb);
    }
  }
  for(const [verb,...forms] of [
    ['be','am','is','are','was','were','been','being'],['have','had','has','having'],['do','did','done','does','doing'],
    ['go','went','gone','goes','going'],['take','took','taken','takes','taking'],['make','made','makes','making'],
    ['get','got','gotten','gets','getting'],['give','gave','given','gives','giving'],['come','came','comes','coming'],
    ['see','saw','seen','sees','seeing'],['find','found','finds','finding'],['bring','brought','brings','bringing'],
    ['think','thought','thinks','thinking'],['know','knew','known','knows','knowing'],['write','wrote','written','writes','writing'],
    ['hold','held','holds','holding'],['tell','told','tells','telling'],['say','said','says','saying'],['mean','meant','means','meaning'],
    ['meet','met','meets','meeting'],['set','sets','setting'],['put','puts','putting'],['pay','paid','pays','paying'],
    ['read','reads','reading'],['send','sent','sends','sending'],['buy','bought','buys','buying'],['catch','caught','catches','catching'],
    ['draw','drew','drawn','draws','drawing'],['drive','drove','driven','drives','driving'],['eat','ate','eaten','eats','eating'],
    ['wear','wore','worn','wears','wearing'],['tear','tore','torn','tears','tearing'],['stand','stood','stands','standing'],
    ['fight','fought','fights','fighting'],['speak','spoke','spoken','speaks','speaking'],['sit','sat','sits','sitting'],
    ['feed','fed'],['seek','sought'],['fall','fell','fallen'],['keep','kept'],['leave','left'],['build','built'],['lead','led'],
    ['lose','lost','losing'],['grow','grew','grown'],['show','showed','shown'],['break','broke','broken'],['rise','rose','risen'],
    ['run','ran','running'],['throw','threw','thrown'],['teach','taught'],['understand','understood'],['hear','heard','hears','hearing'],
    ['win','won','wins','winning'],['lie','lay','lain','lies','lying'],['lay','laid','lays','laying'],['tie','ties','tying','tied'],
    ['study','studied','studies','studying'],['carry','carried','carries','carrying'],['cut','cuts','cutting'],['learn','learnt','learned','learns','learning'],
    ['arise','arose','arisen','arises','arising'],['begin','began','begun','begins','beginning'],['bend','bent','bends','bending'],
    ['bind','bound','binds','binding'],['bleed','bled','bleeds','bleeding'],['blow','blew','blown','blows','blowing'],
    ['breed','bred','breeds','breeding'],['burn','burnt','burned','burns','burning'],['choose','chose','chosen','chooses','choosing'],
    ['cling','clung','clings','clinging'],['creep','crept','creeps','creeping'],['deal','dealt','deals','dealing'],
    ['dig','dug','digs','digging'],['drink','drank','drunk','drinks','drinking'],['dwell','dwelt','dwelled','dwells','dwelling'],
    ['flee','fled','flees','fleeing'],['fling','flung','flings','flinging'],['fly','flew','flown','flies','flying'],
    ['forbid','forbade','forbidden','forbids','forbidding'],['forget','forgot','forgotten','forgets','forgetting'],
    ['forgive','forgave','forgiven','forgives','forgiving'],['freeze','froze','frozen','freezes','freezing'],
    ['grind','ground','grinds','grinding'],['hang','hung','hangs','hanging'],['hide','hid','hidden','hides','hiding'],
    ['kneel','knelt','kneels','kneeling'],['lean','leant','leaned','leans','leaning'],['leap','leapt','leaped','leaps','leaping'],
    ['lend','lent','lends','lending'],['light','lit','lighted','lights','lighting'],['prove','proved','proven','proves','proving'],
    ['ride','rode','ridden','rides','riding'],['ring','rang','rung','rings','ringing'],['shake','shook','shaken','shakes','shaking'],
    ['shine','shone','shines','shining'],['shoot','shot','shoots','shooting'],['shrink','shrank','shrunk','shrinks','shrinking'],
    ['sing','sang','sung','sings','singing'],['sink','sank','sunk','sinks','sinking'],['sleep','slept','sleeps','sleeping'],
    ['slide','slid','slides','sliding'],['sow','sowed','sown','sows','sowing'],['speed','sped','speeds','speeding'],
    ['spend','spent','spends','spending'],['spin','spun','spins','spinning'],['spoil','spoilt','spoiled','spoils','spoiling'],
    ['spring','sprang','sprung','springs','springing'],['steal','stole','stolen','steals','stealing'],['stick','stuck','sticks','sticking'],
    ['sting','stung','stings','stinging'],['strike','struck','strikes','striking'],['strive','strove','striven','strives','striving'],
    ['swear','swore','sworn','swears','swearing'],['sweep','swept','sweeps','sweeping'],['swell','swelled','swollen','swells','swelling'],
    ['swim','swam','swum','swims','swimming'],['swing','swung','swings','swinging'],['tread','trod','trodden','treads','treading'],
    ['undergo','underwent','undergone','undergoes','undergoing'],['undertake','undertook','undertaken','undertakes','undertaking'],
    ['uphold','upheld','upholds','upholding'],['wake','woke','woken','wakes','waking'],['weave','wove','woven','weaves','weaving'],
    ['weep','wept','weeps','weeping'],['withdraw','withdrew','withdrawn','withdraws','withdrawing'],['withstand','withstood','withstands','withstanding'],
    ['wind','wound','winds','winding'],['wring','wrung','wrings','wringing'],['die','died','dies','dying'],
  ]) for(const form of forms)verbForms.set(form,verb);

  const nounForms = new Map();
  const regularNouns = `
    ability accident account activity animal answer approach area argument article aspect author baby barrier
    benefit bird book branch building business case category cause cell centre center change challenge chapter
    characteristic child city class community company comparison concept condition consequence consumer context
    contract cost country course crop culture customer day decision definition degree demand department detail
    device difference disaster discovery disease document driver effect element employee energy environment error
    event example experiment explanation factory family farmer feature field figure fish floor flower food form
    function garden generation goal group habitat hand head house idea impact industry insect instance institution
    instruction invention item job journey key language layer leader leaf lesson level library limit line link list
    location lorry machine material member message method model month museum name nation need neighbour neighbor note number
    object observation office option outcome owner paper paragraph parent participant part passage pattern person phrase
    pathogen pest place plan plant poacher policy population position practice predator principle problem process product project property question
    ranger reason region relationship report requirement researcher resource result risk road role rule sample scientist
    section sentence service shape situation skill solution sound source stage step story strategy student study subject
    survey system table task teacher technology technique term test theory tool topic town tradition type university
    use value variable version view visitor vote way week word worker world year
  `.trim().split(/\s+/);
  for(const noun of regularNouns){
    const plural=/[^aeiou]y$/.test(noun)?noun.slice(0,-1)+'ies':noun+(/(?:s|x|z|ch|sh)$/.test(noun)?'es':'s');
    nounForms.set(plural,noun);
  }
  for(const [plural,singular] of Object.entries({children:'child',people:'person',men:'man',women:'woman',
    mice:'mouse',teeth:'tooth',feet:'foot',geese:'goose',leaves:'leaf',lives:'life',wives:'wife',wolves:'wolf',
    knives:'knife',shelves:'shelf',halves:'half',loaves:'loaf',analyses:'analysis',diagnoses:'diagnosis',
    crises:'crisis',theses:'thesis',hypotheses:'hypothesis',criteria:'criterion',phenomena:'phenomenon',
    indices:'index',vertices:'vertex',matrices:'matrix',bacteria:'bacterium',fungi:'fungus'})) nounForms.set(plural,singular);
  const fixedPlurals=/\b(?:in terms of|in other words|human resources|natural resources|take turns|make amends|make ends meet|with regards to|come to terms with)\b/;
  const protectedWords = new Set(`
    species series means news lens chaos focus status campus virus plus thus basis crisis analysis thesis bias
    atlas canvas gas grass glass class mass pass stress process access excess success progress address press
    express witness business harness wilderness hundreds hundred sacred wicked naked beloved alleged designated
    sophisticated complicated isolated dedicated advanced balanced limited detailed skilled crowded concerned
    interested involved related united married retired experienced educated talented gifted renowned abandoned
    unexpected unprecedented widespread inbred red bed shed sled speed need seed feed weed breed bleed creed
    greed exceed proceed succeed indeed heed steed tweed string spring bring ring sing wing king thing swing
    sting cling fling sling wring ceiling sibling seedling sapling darling sterling shilling dwelling offspring
    morning evening nothing something anything everything building clothing drawing during finding following
    hearing leading living meaning meeting missing moving past reading recording remaining setting standing
    training understanding writing flooding heating lightning cooling lighting funding housing parking shopping
    marketing banking shipping manufacturing engineering computing accounting advertising packaging recycling
    warming melting freezing drilling farming mining fishing logging interesting surrounding amazing boring
    exciting fascinating frightening shocking surprising confusing challenging demanding promising outstanding
    underlying ongoing upcoming existing towards afterwards backwards forwards upwards downwards always perhaps
    besides across whereas unless until clothes trousers scissors glasses premises outskirts headquarters
    surroundings belongings savings earnings findings proceedings workings ratings tropics genetics physics
    economics mathematics statistics politics ethics linguistics athletics electronics dynamics mechanics
  `.trim().split(/\s+/));
  const singleLDouble = new Set('compel propel expel repel dispel rebel excel control patrol enrol extol cancel travel label level model panel channel tunnel funnel marvel rival signal spiral total equal pedal metal medal fulfil instil distil annul'.split(' '));
  const silentEStem = /(?:at|iz|is|yz|ys|iv|av|ov|ev|uc|ac|nc|rc|rg|lv|rv|ns|rs|ps|bl|cl|dl|fl|gl|kl|pl|tl|zl|tur|sur|cur|dur|jur|gur|pir|quir|plet|cret|pos|clos|caus|paus|fus|cus|eas|chas|phras|eras|rod|vad|grad|clin|fin|min|bin|lin|vok|strok|smok|escap|shap|scop|slop|manag|damag|engag|courag|packag|salvag|leverag|averag|forag|ravag|judg|bridg|pledg|lodg|dredg|seiz|squeez|amaz|gaz|graz|blaz|compil|reconcil|profil|smil|exil|til|pil|fil)$/;
  function singularNoun(word){
    if(protectedWords.has(word)) return word;
    if(nounForms.has(word)) return nounForms.get(word);
    if(/ities$/.test(word) && word.length>=6) return word.slice(0,-3)+'y';
    if(/nesses$/.test(word)) return word.slice(0,-2);
    if(/(?:ations|ments|ships|isms|ists)$/.test(word)) return word.slice(0,-1);
    return word;
  }
  function lemmatizeWord(word){
    if(!word || protectedWords.has(word)) return word;
    if(verbForms.has(word)) return verbForms.get(word);
    if(nounForms.has(word)) return nounForms.get(word);
    if(word.length<4) return word;
    // -ies -> -y (e.g. applies -> apply, categories -> category)
    if(/ies$/.test(word) && word.length>=5) return word.slice(0,-3)+'y';
    // -ied -> -y (e.g. applied -> apply, verified -> verify)
    if(/ied$/.test(word) && word.length>=5) return word.slice(0,-3)+'y';
    // -es after ch/sh/x/z/ss (e.g. reaches -> reach, establishes -> establish)
    if(/(?:ch|sh|x|z|ss)es$/.test(word) && word.length>=5) return word.slice(0,-2);
    // -s (3rd person singular or regular plural)
    if(word.endsWith('s') && !/(?:ss|us|is|os|as|ics|ous|ness|less|sis|tis|xis)$/.test(word)){
      return word.slice(0,-1);
    }
    // -ed (regular past tense / past participle)
    if(word.endsWith('ed') && word.length>=5 && !/eed$/.test(word)){
      const dbl = /^(.+?)([bcdfghjklmnpqrstvwxyz])\2ed$/.exec(word);
      if(dbl){
        const ch = dbl[2];
        const singleStem = dbl[1] + ch;
        if(ch==='s' || ch==='f' || ch==='z' || ch==='c') return word.slice(0,-2);
        if(ch==='l') return singleLDouble.has(singleStem) ? singleStem : word.slice(0,-2);
        return singleStem;
      }
      const stem = word.slice(0,-2);
      if(silentEStem.test(stem)) return stem + 'e';
      return stem;
    }
    // -ing (present participle)
    if(word.endsWith('ing') && word.length>=6){
      const dbl = /^(.+?)([bcdfghjklmnpqrstvwxyz])\2ing$/.exec(word);
      if(dbl){
        const ch = dbl[2];
        const singleStem = dbl[1] + ch;
        if(ch==='s' || ch==='f' || ch==='z' || ch==='c') return word.slice(0,-3);
        if(ch==='l') return singleLDouble.has(singleStem) ? singleStem : word.slice(0,-3);
        return singleStem;
      }
      const stem = word.slice(0,-3);
      if(silentEStem.test(stem)) return stem + 'e';
      return stem;
    }
    return word;
  }
  const ambiguous = new Set('building clothing drawing during evening finding following hearing involved leading left living meaning meeting missing moving past related reading recording remaining setting standing training understanding writing'.split(' '));
  const usToUkWord = {
    vapor:'vapour', plow:'plough', mold:'mould', favorable:'favourable', hybridization:'hybridisation',
    fertilize:'fertilise', jeopardize:'jeopardise', immobilize:'immobilise', tranquilizer:'tranquiliser',
    analyze:'analyse', organize:'organise', realize:'realise', recognize:'recognise', summarize:'summarise',
    emphasize:'emphasise', prioritize:'prioritise', specialize:'specialise', categorize:'categorise',
    color:'colour', behavior:'behaviour', neighbor:'neighbour', harbor:'harbour',
    labor:'labour', favor:'favour', flavor:'flavour', humor:'humour', honor:'honour',
    center:'centre', meter:'metre', liter:'litre', theater:'theatre', fiber:'fibre',
    defense:'defence', offense:'offence', license:'licence', catalog:'catalogue', gray:'grey',
    aging:'ageing', traveling:'travelling', modeling:'modelling', canceled:'cancelled', labeled:'labelled',
  };
  const fixedArticlePhrases = /^(?:a lack of|a wide range of|a number of|a variety of|a lot of|a great deal of|a bit of|a matter of|a range of|a series of|the same as|the rest of|the majority of|the number of)$/;
  function normalizeSpelling(word){
    return Object.hasOwn(usToUkWord, word) ? usToUkWord[word] : word;
  }
  function baseTerm(value) {
    let cleaned = term(value);
    if(!cleaned) return '';
    let parts = cleaned.split(' ').filter(Boolean);
    if(!parts.length) return '';
    // Strip leading article on simple 2-word noun phrases like "the ecosystem" -> "ecosystem"
    if(parts.length === 2 && /^(?:the|a|an)$/.test(parts[0]) && !fixedArticlePhrases.test(cleaned)){
      parts.shift();
    }
    const particles=/^(?:about|across|ahead|along|apart|around|away|back|behind|by|down|for|from|in|into|of|off|on|out|over|through|to|together|up|with)$/;
    if(parts.length>2 && /^(?:has|have|had)$/.test(parts[0]) && (verbForms.has(parts[1]) || /(?:ed|en)$/.test(parts[1]))) parts.shift();
    if(parts.length>=3 && /^(?:is|are|was|were|am|been|being)$/.test(parts[0]) && /^(?:likely|able|unable|due|bound|prone|subject|used|supposed|willing|ready)$/.test(parts[1])){
      parts[0] = 'be';
    }
    const first=parts[0];
    if(!ambiguous.has(first) || (parts.length>1 && particles.test(parts[1]) && !/^(?:involved|related)$/.test(first))){
      const noun=singularNoun(first);
      parts[0]=parts.length===1 && noun!==first ? noun : lemmatizeWord(first);
    }
    const normalized = (fixedPlurals.test(parts.join(' '))?parts:parts.map(singularNoun)).map(normalizeSpelling);
    return normalized.join(' ');
  }

  const validTerm = /^[a-z]+(?:[-'][a-z]+)*(?: [a-z]+(?:[-'][a-z]+)*){0,11}$/;
  const testOneGlosses = {
    Reading: {
      timber:'n. 木材，木料；林木',norm:'n. 标准，规范；常态，惯例',combustion:'n. 燃烧；氧化',boiler:'n. 锅炉；热水器',
      incorporate:'v. 包含，合并；将……并入；体现',lorry:'n. 卡车，货车',invasive:'adj. 入侵的，侵入的；扩散的',
      foliage:'n. 叶子，枝叶',salvage:'v. 抢救，打捞；挽救｜n. 抢救；打捞物',pest:'n. 害虫；有害生物；讨厌的人',
      pathogen:'n. 病原体，病菌',outbreak:'n. 爆发，突然发生',retention:'n. 保留，保持；记忆力',
      predator:'n. 捕食者，食肉动物；天敌',resilience:'n. 恢复力，复原力；弹性',
    },
    'Listening Part 4': {
      designated:'adj. 指定的，选定的；特指的',vet:'n. 兽医｜v. 审查，仔细检查',ranger:'n. 护林员；公园巡护员',
      immobilise:'v. 使无法移动；使固定，使瘫痪',tranquiliser:'n. 镇静剂，安神药',flop:'v. 扑通倒下；彻底失败｜n. 失败',
      suffocation:'n. 窒息；闷死',matriarch:'n. 女族长；雌性首领',poacher:'n. 偷猎者，非法捕猎者',
    },
  };

  function contextualEntryGloss(word,source){
    const match=/^Cambridge IELTS 18 · Test 1 · (Reading|Listening Part 4)$/.exec(source||'');
    const glossary=match?testOneGlosses[match[1]]:null;
    return glossary && Object.hasOwn(glossary,word)?glossary[word]:'';
  }

  function asEntry({text,example,source,def,bilingual}) {
    const selected=term(text);
    if(!/[a-z]/i.test(selected) || /[\u3400-\u9fff]/.test(selected) || selected.length>1600)return null;
    const word=bilingual && example || !validTerm.test(selected) ? selected : baseTerm(selected);
    const gloss=contextualEntryGloss(word,source);
    return {word,form:selected,example,source,def:gloss||def,definitionSource:gloss?'ielts-context':def?'ielts-bilingual':''};
  }

  function parseData(source,variable) {
    const data = source.trim().match(new RegExp(`^const ${variable}\\s*=\\s*([\\s\\S]+?);(?=[ \\t]*(?:\\r?\\n|$))`,'m'));
    if (!data) throw new Error(`Invalid Cambridge IELTS data: ${variable}`);
    return JSON.parse(data[1]);
  }

  async function readData(edition,file) {
    const path=(edition===18?'':`${edition}/`)+file+(edition===19 && file==='paper-data.js'?'?v=2':'');
    const response=await fetch(new URL(path,paperRoot));
    if(!response.ok)throw new Error(`Could not load Cambridge IELTS ${edition}`);
    return response.text();
  }

  const abbrevEnd = /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|Fig|No|Vol|vs|etc|e\.g|i\.e|al|Jan|Feb|Mar|Apr|Aug|Sept|Oct|Nov|Dec)\.$/i;
  function endsSentence(text){
    const t = String(text||'').trim();
    return /[.!?]["”’')\]]*$/.test(t) && !abbrevEnd.test(t.replace(/["”’')\]]+$/,''));
  }
  function sameColumnFlow(prevLine, nextLine){
    if(!prevLine || !nextLine) return false;
    const [pL,pT,pW,pH] = prevLine;
    const [nL,nT,nW,nH] = nextLine;
    if(nT < pT - 4) return false;
    const vGap = nT - pT;
    const maxGap = Math.max(pH||12, nH||12, 12) * 2.5;
    if(vGap > maxGap) return false;
    const leftClose = Math.abs(nL - pL) < 90;
    const rightClose = Math.abs((nL + nW) - (pL + pW)) < 90;
    const overlap = Math.min(pL + pW, nL + nW) - Math.max(pL, nL);
    return leftClose || rightClose || overlap > 40;
  }
  function joinPdfLines(texts){
    let out = '';
    for(const raw of texts){
      const t = String(raw||'').trim();
      if(!t) continue;
      if(!out){ out = t; continue; }
      if(/[a-zA-Z]-$/.test(out) && /^[a-z]/.test(t)){
        out = out.slice(0,-1) + t;
      } else {
        out += ' ' + t;
      }
    }
    return out.replace(/\s+/g, ' ').trim();
  }
  function cleanExtractedSentence(sentence, selection){
    let s = String(sentence || '').replace(/\s+/g, ' ').trim();
    if(!s) return '';
    // Strip leading speaker tags or bullet/question markers (avoid stripping years like "1990 ...")
    s = s.replace(/^[A-Z][A-Z ()/]{1,23}:\s+/, '').replace(/^(?:[•·▪–—-]\s+|\d{1,2}[.)]\s+)/, '').trim();
    if(s.length < 18 || s.length > 450) return '';
    if(!/^[A-Z"“'‘(]/.test(s)) return '';
    if(!/[.!?]["”'’)\]]*$/.test(s)) return '';
    if((s.match(/[A-Za-z]+/g) || []).length < 4) return '';
    if(selection){
      const norm = v => String(v).toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9'\s-]+/g, ' ').replace(/\s+/g, ' ').trim();
      const sNorm = ' ' + norm(s) + ' ';
      const selNorm = norm(selection);
      if(selNorm && !sNorm.includes(' ' + selNorm + ' ') && !sNorm.includes(selNorm)){
        return '';
      }
    }
    return s;
  }
  function extractFullSentence(page, startIndex, endIndex, selection){
    const pageLines = page?.lines;
    if(!Array.isArray(pageLines) || !pageLines.length) return '';
    let lo = Math.max(0, startIndex);
    let hi = Math.min(pageLines.length - 1, endIndex);
    for(let steps = 0; steps < 8 && lo > 0; steps++){
      if(!sameColumnFlow(pageLines[lo - 1], pageLines[lo])) break;
      const prevText = String(pageLines[lo - 1][4] || '').trim();
      if(!prevText || endsSentence(prevText)) break;
      lo--;
    }
    for(let steps = 0; steps < 8 && hi < pageLines.length - 1; steps++){
      const curText = String(pageLines[hi][4] || '').trim();
      if(endsSentence(curText)) break;
      if(!sameColumnFlow(pageLines[hi], pageLines[hi + 1])) break;
      hi++;
    }
    const prefix = joinPdfLines(pageLines.slice(lo, startIndex).map(l => l[4]));
    const middle = joinPdfLines(pageLines.slice(startIndex, endIndex + 1).map(l => l[4]));
    const suffix = joinPdfLines(pageLines.slice(endIndex + 1, hi + 1).map(l => l[4]));
    const full = joinPdfLines([prefix, middle, suffix]);
    if(!full) return '';
    // Locate the marked span inside `full`
    let targetAt = prefix ? prefix.length + 1 : 0;
    let targetEnd = Math.min(full.length, targetAt + middle.length);
    if(selection){
      const selLower = selection.toLowerCase();
      const near = full.toLowerCase().indexOf(selLower, Math.max(0, targetAt - 10));
      if(near >= 0 && near <= targetEnd + 20){
        targetAt = near;
        targetEnd = near + selLower.length;
      }
    }
    // Find sentence start before targetAt
    let sentStart = 0;
    const boundaryRe = /([.!?]["”’')\]]*)\s+(?=[A-Z0-9"“‘'(])/g;
    let m;
    while((m = boundaryRe.exec(full)) !== null){
      const beforeEnd = full.slice(Math.max(0, m.index - 10), m.index + 1);
      if(abbrevEnd.test(beforeEnd)) continue;
      const nextStart = m.index + m[0].length;
      if(nextStart <= targetAt) sentStart = nextStart;
      else break;
    }
    // Find sentence end after targetEnd
    let sentEnd = full.length;
    const endRe = /[.!?]["”’')\]]*(?=\s|$)/g;
    endRe.lastIndex = targetEnd;
    while((m = endRe.exec(full)) !== null){
      const beforeEnd = full.slice(Math.max(0, m.index - 10), m.index + 1);
      if(abbrevEnd.test(beforeEnd)) continue;
      sentEnd = m.index + m[0].length;
      break;
    }
    return cleanExtractedSentence(full.slice(sentStart, sentEnd), selection);
  }

  function legacySelections(page,rectangles){
    return (Array.isArray(rectangles)?rectangles:[]).flatMap(({x,y,w,h})=>{
      if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)return [];
      const lines=(page?.lines||[]).flatMap(([left,top,width,height,text], idx)=>{
        if(!width||!height||top+height/2<y||top+height/2>y+h)return [];
        const from=Math.max(0,(x-left)/width),to=Math.min(1,(x+w-left)/width);
        if(to<=from)return [];
        const words=[...text.matchAll(/[A-Za-z][A-Za-z'’-]*/g)].filter(match=>{
          const center=(match.index+match[0].length/2)/text.length;
          return center>=from && center<=to;
        });
        return words.length?[{index:idx,text:words.map(match=>match[0]).join(' '),example:text.trim()}]:[];
      });
      if(!lines.length) return [];
      const text = lines.map(line=>line.text).join(' ');
      const fullExample = extractFullSentence(page, lines[0].index, lines[lines.length - 1].index, text) ||
        cleanExtractedSentence(lines.map(line=>line.example).join(' '), text);
      return [{text, example: fullExample}];
    });
  }

  function collectMarks(archive, paper, edition) {
    const items = [];
    let skipped = 0;
    for (const [key, attempt] of Object.entries(archive)) {
      const match = /^(\d+)-(reading|listening)(?:-mock)?$/.exec(key);
      if (!match) continue;
      const source='Cambridge IELTS '+edition+' · Test '+match[1]+' · '+(match[2]==='reading'?'Reading':'Listening · Questions');
      const batches = new Map();
      for (const [page, marks] of Object.entries(attempt?.textMarks || {})) {
        if (!Array.isArray(marks)) continue;
        for (const mark of marks) {
          const line = paper[page]?.lines?.[mark?.line]?.[4];
          if (typeof line !== 'string' || !Number.isInteger(mark.from) || !Number.isInteger(mark.to) ||
              mark.from < 0 || mark.to <= mark.from || mark.to > line.length) {
            skipped++;
            continue;
          }
          const batch = mark.batch ?? Symbol();
          if (!batches.has(batch)) batches.set(batch, []);
          batches.get(batch).push({page: Number(page), index: mark.line, line, text: line.slice(mark.from, mark.to)});
        }
      }
      for (const marks of batches.values()) {
        marks.sort((a, b) => a.page - b.page || a.index - b.index);
        const selection = marks.map(({text}) => text.trim()).join(' ').replace(/-\s+(?=[a-z])/gi, '-');
        const firstPage = marks[0].page;
        const samePageMarks = marks.filter(m => m.page === firstPage);
        const fullExample = extractFullSentence(paper[firstPage], samePageMarks[0].index, samePageMarks[samePageMarks.length - 1].index, selection);
        const example = fullExample || cleanExtractedSentence(marks.map(({line}) => line.trim()).join(' ').replace(/\s+/g, ' '), selection);
        const item=asEntry({text:selection,example,source});
        if(item)items.push(item);
        else skipped++;
      }
      for(const [page,rectangles] of Object.entries(attempt?.marks||{})){
        const selections=legacySelections(paper[page],rectangles);
        if(Array.isArray(rectangles))skipped+=rectangles.length-selections.length;
        for(const selection of selections){
          const item=asEntry({...selection,source});
          if(item)items.push(item);
          else skipped++;
        }
      }
    }
    return {items, skipped};
  }

  function collectTranscriptMarks(attempts, transcripts, translations, edition) {
    const items = [];
    let skipped = 0;
    for (const [key, attempt] of attempts) {
      for (const [part, lines] of Object.entries(attempt.transcriptMarks || {})) {
        const partIndex = Number(part);
        const test = Number(key.split('-')[0]);
        if (!Number.isInteger(partIndex) || Math.floor(partIndex / 4) + 1 !== test) continue;
        for (const [line, marks] of Object.entries(lines || {})) {
          const example = transcripts[partIndex]?.[line]?.trim();
          if (!Array.isArray(marks)) continue;
          for (const mark of marks) {
            const {from, to} = mark || {};
            const selectedText = example && Number.isInteger(from) && Number.isInteger(to) && from>=0 && to>from && to<=example.length
              ? example.slice(from,to) : '';
            const cleanEx = selectedText ? cleanExtractedSentence(example, selectedText) : '';
            const entry = selectedText
              ? asEntry({text:selectedText,example:cleanEx,source:`Cambridge IELTS ${edition} · Test ${test} · Listening Part ${partIndex % 4 + 1}`}) : null;
            if(entry)items.push(entry);
            else skipped++;
          }
        }
      }
      for(const [part,lines] of Object.entries(attempt.transcriptChineseMarks||{})){
        const partIndex=Number(part), test=Number(key.split('-')[0]);
        if(!Number.isInteger(partIndex) || Math.floor(partIndex/4)+1!==test)continue;
        const source=`Cambridge IELTS ${edition} · Test ${test} · Listening Part ${partIndex%4+1} · Translation`;
        for(const [line,marks] of Object.entries(lines||{})){
          const original=transcripts[partIndex]?.[line]?.trim();
          let from=0;
          for(const [to,def] of translations?.[partIndex]?.[line]||[]){
            if(original && marks[from]?.some(mark=>mark.to>mark.from)){
              const text=original.slice(from,to).replace(/^[A-Z][A-Z ()/]{1,23}:\s*/, '');
              const item=asEntry({text,example:text,def,source,bilingual:true});
              if(item)items.push(item);
              else skipped++;
            }
            from=to;
          }
        }
      }
    }
    return {items, skipped};
  }

  function readingTranslations(editionNumber,archive){
    return new Promise((resolve,reject)=>{
      const worker=new Worker(new URL('reading-highlight-import-worker.js?v=2',paperRoot));
      worker.onmessage=event=>{worker.terminate();resolve(event.data);};
      worker.onerror=event=>{worker.terminate();reject(new Error(event.message));};
      worker.postMessage({editionNumber,archive});
    });
  }

  const translatedSelections = new Map();
  async function translatedSelection(chinese){
    if(!/[\u3400-\u9fff]/.test(chinese))return '';
    if(translatedSelections.has(chinese))return translatedSelections.get(chinese);
    const url='https://api.mymemory.translated.net/get?q='+encodeURIComponent(chinese.slice(0,180))+'&langpair=zh-CN%7Cen';
    try{
      const response=await fetch(url,{signal:AbortSignal.timeout(4500)});
      if(!response.ok)return '';
      const data=await response.json();
      const translation=Number(data.responseStatus)===200 ? data.responseData?.translatedText||'' : '';
      if(translation)translatedSelections.set(chinese,translation);
      return translation;
    }catch{return '';}
  }

  async function importTranslationSelections(selections,allowLookup){
    const items=[];
    let skipped=0;
    for(const selection of selections){
      const entry=asEntry(selection.text?selection:{
        ...selection,text:allowLookup?await translatedSelection(selection.chinese):'',
        def:selection.chinese,bilingual:true,
      });
      if(entry)items.push(entry);
      else skipped++;
    }
    return {items,skipped};
  }

  async function savedHighlights(storage,allowLookup=false) {
    const results = await Promise.allSettled(editions.map(async (edition) => {
      const archive = JSON.parse(storage.getItem(`cambridge-ielts${edition}-attempts-v1`) || '{}') || {};
      const hasMarks = Object.entries(archive).some(([key, attempt]) =>
        /^\d+-(?:reading|listening)(?:-mock)?$/.test(key) &&
        [attempt?.textMarks,attempt?.marks].some(group=>Object.values(group||{}).some(marks=>Array.isArray(marks)&&marks.length)));
      const hasTranslationMarks=Object.entries(archive).some(([key,attempt])=>
        /^\d+-reading(?:-mock)?$/.test(key) && Object.keys(attempt?.readingTranslationMarks||{}).length);
      const reading=hasTranslationMarks ? readingTranslations(edition,archive) : Promise.resolve(null);
      const listening = Object.entries(archive).filter(([key, attempt]) =>
        /^\d+-listening(?:-mock)?$/.test(key) && (Object.keys(attempt?.transcriptMarks||{}).length ||
          Object.keys(attempt?.transcriptChineseMarks||{}).length));
      return Promise.allSettled([
        hasMarks||hasTranslationMarks ? Promise.all([readData(edition,'paper-data.js'),reading.catch(()=>null)])
          .then(([paper,converted])=>collectMarks(converted?.archive||archive,parseData(paper,'paperPages'),edition)) : null,
        hasTranslationMarks ? reading.then(async converted=>{
          const result=await importTranslationSelections(converted.selections,allowLookup);
          return {items:result.items,skipped:result.skipped+converted.skipped};
        }) : null,
        listening.length ? readData(edition,'listening-content.js').then(content=>collectTranscriptMarks(listening,
          parseData(content,'listeningTranscripts'),parseData(content,'listeningSentenceTranslations'),edition)) : null,
      ]);
    }));
    const parts = results.flatMap(result => result.value || []);
    return {
      items: parts.flatMap(result => result.value?.items || []),
      skipped: parts.reduce((total, result) => total + (result.value?.skipped || 0), 0),
      failed: editions.filter((_, index) => results[index].status === 'rejected' ||
        results[index].value.some(part => part.status === 'rejected')),
    };
  }

  const phrases = [
    ['make use of', '利用；运用', 17, 1, 2, 'Researchers make use of satellite data to track changes in land use.'],
    ['in terms of', '就……而言；从……方面来看', 17, 1, 2, 'The two methods differ in terms of cost and accuracy.'],
    ['pave the way for', '为……铺平道路；为……创造条件', 17, 2, 3, 'The discovery could pave the way for more effective treatments.'],
    ['build up', '逐渐积累；增强', 18, 3, 2, 'Sediment can build up at the mouth of a river.'],
    ['at the expense of', '以牺牲……为代价', 18, 3, 3, 'Higher yields can come at the expense of soil quality.'],
    ['a lack of', '缺乏；不足', 18, 4, 1, 'A lack of reliable evidence makes the claim difficult to assess.'],
    ['account for', '解释……的原因；占（一定比例）', 19, 1, 1, 'Transport accounts for a significant share of urban emissions.'],
    ['as a result', '因此；结果', 19, 1, 3, 'Rainfall declined, and as a result the reservoir level dropped.'],
    ['lead to', '导致；引起', 19, 2, 2, 'Small changes in temperature can lead to large shifts in habitat.'],
    ['in response to', '作为对……的回应；为应对……', 19, 3, 1, 'The city expanded its bus network in response to rising demand.'],
    ['be likely to', '很可能；有较大可能', 19, 3, 3, 'Species with smaller ranges are likely to be more sensitive to habitat loss.'],
    ['a wide range of', '种类繁多的；广泛的', 19, 4, 1, 'The survey covers a wide range of habitats.'],
  ].map(([word, def, edition, test, passage, example]) => ({
    word, def, example, source: `Cambridge IELTS ${edition} · Test ${test} · Reading Passage ${passage}`,
  }));

  window.IeltsVocabulary = {savedHighlights, phrases, baseTerm};
})();
