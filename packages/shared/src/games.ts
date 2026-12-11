/** قائمة الألعاب الـ 20 لمنصة جولة — أسماء وأوصاف أصلية من كتابتنا.
 *  الأفكار والقواعد العامة مشتركة بين منصات ألعاب البث، أما النصوص
 *  والصور والأسئلة فكلها من عندنا. الجاهزة 5، والباقية 15 «قريباً». */
import type { GameInfo } from './types';

export const GAMES: GameInfo[] = [
  {
    slug: 'battle-pictures',
    name: 'معركة الصور',
    tagline: 'فريقان يخمّنان صوراً مخفية تُكشف مربعاً مربعاً',
    description:
      'فريق النار ضد فريق البحر: صورة مخفية وراء 12 مربعاً، كل كشف ينقّص النقاط، والتلميح ينقّص أكثر. غارة تسرق 40 نقطة ودرع يحمي منها — 10 جولات حماسية.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'ready',
    minPlayers: 2,
    maxPlayers: 40,
    accent: '#FF5A5F',
  },
  {
    slug: 'lucky-number',
    name: 'رقم الحظ',
    tagline: 'دولاب حظ بين فريقين — 7 تُقصي، ورقمان متشابهان يجيبان الاحتياط',
    description:
      'الدخول من شات TikTok: المشاهد يكتب كلمة «حظ» (أو كلمة يحددها الستريمر) في الشات، وبينضم تلقائياً للفريق. فريقان من 4 لاعبين أساسيين + احتياط بصورهم وأسمائهم، ودولاب حظ في المنتصف. اللاعب يكتب 1 أو 2 أو 3 في الشات، والدولاب يدور تلقائياً: 7 تُقصي لاعباً، 77 لاعبين، 777 ثلاثة، ورقمان متشابهان يجيبان لاعباً من الاحتياط — ومن لا يختار في الوقت يُقصى هو نفسه.',
    kind: 'broadcast',
    entryMode: 'tiktok-keyword',
    status: 'ready',
    minPlayers: 2,
    maxPlayers: 100,
    accent: '#FFB020',
  },
  {
    slug: 'roulette-elimination',
    name: 'روليت وإقصاء',
    tagline: 'العجلة تدور… ومن تقع عليه يختار من يُقصي',
    description:
      'أسماء اللاعبين على عجلة دوّارة. من تقع عليه العجلة لا يُقصى — بل يختار لاعباً آخر ليُقصيه. آخر واحد باقٍ يفوز. حتى 40 لاعباً، مع تراجع وإعادة.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'ready',
    minPlayers: 3,
    maxPlayers: 40,
    accent: '#7C5CFF',
  },
  {
    slug: 'mafia',
    name: 'المافيا — ليلة القرية',
    tagline: 'قرية هادئة بالنهار… ومافيا بالليل',
    description:
      'لعبة أدوار اجتماعية في قرية ثلاثية الأبعاد: مواطنون ومافيا وطبيب ومحقق وحارس ومنتقم. نقاش وتصويت وليالٍ متوالية، حتى 20 لاعباً، والانضمام من الهاتف برمز من 4 أحرف.',
    kind: 'gathering',
    entryMode: 'room-code',
    status: 'ready',
    minPlayers: 7,
    maxPlayers: 20,
    accent: '#FF4FA3',
  },
  {
    slug: 'categories',
    name: 'فئات',
    tagline: 'صورة مخفية من فئة… وخمّنها قبل خصمك',
    description:
      'تُختار 6 فئات لفريقين، وكل صورة مخفية وراء 20 مربعاً. النقاط تنقص مع كل كشف أو تلميح، والدور يتناوب بين الفريقين، والفائز يُعلن بشاشة احتفال.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'ready',
    minPlayers: 2,
    maxPlayers: 40,
    accent: '#00D9A6',
  },
  {
    slug: 'chameleon',
    name: 'الحرباء',
    tagline: 'واحد منكم حرباء… اكشفوه قبل أن يهرب',
    description:
      'لاعب واحد هو الحرباء ولا يعرف الكلمة السرية. الباقون يلمّحون دون أن يفضحوها، والفريق يكشف الحرباء قبل أن يهرّب — اختباء وتنكّر في 6 خرائط.',
    kind: 'gathering',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 4,
    maxPlayers: 40,
    accent: '#00D9A6',
  },
  {
    slug: 'codenames',
    name: 'الأسماء السرية',
    tagline: 'تلميح من كلمة واحدة… وكل الكلمات على المحك',
    description:
      'فريقان، وقائد كل فريق يعطي تلميحاً من كلمة واحدة لربط عدة كلمات على اللوحة. من يكشف كل كلماته أولاً يفوز — والبطاقة السوداء تُخسر الفريق فوراً.',
    kind: 'gathering',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 4,
    maxPlayers: 40,
    accent: '#FF5A5F',
  },
  {
    slug: 'cowboy-duel',
    name: 'مبارزة الكاوبوي',
    tagline: 'الجرس يدق… ومن يكتب الرقم أولاً يُسقط خصمه',
    description:
      'مواجهة سرعة ثنائية في بلدة الغرب وقت الغروب: إشارة تظهر فجأة ومن يضغط أولاً يطلق النار. الأسرع يكسب الجولة، والأفضل من 5 جولات يفوز.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 2,
    maxPlayers: 64,
    accent: '#FFB020',
  },
  {
    slug: 'dragon-treasure',
    name: 'كنز التنين',
    tagline: 'اجمع الذهب… ولا توقظ التنين',
    description:
      'تنين نائم فوق جبل ذهب. كل تكبيسة عملة ذهب، لكن التنين يستيقظ في أوقات عشوائية — ومن يكبّس وعينه مفتوحة يحترق ويخرج. صاحب أكثر ذهب يفوز.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 2,
    maxPlayers: 100,
    accent: '#FF5A5F',
  },
  {
    slug: 'formula-one',
    name: 'فورمولا',
    tagline: 'سباق بالأسئلة: إجابة صحيحة تسرّع سيارتك',
    description:
      'سباق سيارات بالأسئلة: إجابة صحيحة تسرّع سيارتك، وإجابة خاطئة تبطئها. تكبيس يزيد السرعة، وكل 50 تكبيسة نيترو — أول من يكمل اللفات يفوز.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 2,
    maxPlayers: 64,
    accent: '#00B7FF',
  },
  {
    slug: 'outsider',
    name: 'الدخيل',
    tagline: 'الجميع يعرف الكلمة… إلا واحداً',
    description:
      'الجميع يتلقى نفس الكلمة ما عدا دخيل واحد يتلقى كلمة مختلفة. بالنقاش والتصويت يكشف الفريق الدخيل قبل أن يكمل مهمته — غرفة تحقيق وخيط أحمر.',
    kind: 'gathering',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 5,
    maxPlayers: 40,
    accent: '#7C5CFF',
  },
  {
    slug: 'pearl-dive',
    name: 'صيد اللؤلؤ',
    tagline: 'أعمق غوصة… أغلى لؤلؤة',
    description:
      'الغوص لالتقاط اللآلئ: كل غوصة مخاطرة — لؤلؤة قيّمة أو سمكة قرش. أعمق يعني أغلى، لكن الأكسجين يقل والصعود أطول. من يجمع أكبر قيمة قبل انتهاء الوقت يفوز.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 2,
    maxPlayers: 40,
    accent: '#00B7FF',
  },
  {
    slug: 'wall',
    name: 'الحائط',
    tagline: '20 بطاقة… و5 روابط مخفية',
    description:
      'جدار من 20 بطاقة، وبينها 5 مجموعات مخفية في كل منها 4 كلمات يجمعها رابط واحد. أول من يكتب المجموعة الصحيحة يأخذها — الأولى 5 نقاط ثم 4 ثم 3 ثم 2 ثم 1.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 1,
    maxPlayers: 40,
    accent: '#FFB020',
  },
  {
    slug: 'xo',
    name: 'إكس أو',
    tagline: 'X أو O… صف واحد يكفي',
    description:
      'لعبة X/O الكلاسيكية بفرق: كل فريق يضع علامته بالتناوب. أول من يكمل صفاً أو عموداً أو قطراً يفوز بالجولة، والأفضل من 3 جولات يفوز.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 2,
    maxPlayers: 40,
    accent: '#00D9A6',
  },
  {
    slug: 'greed',
    name: 'الطمع',
    tagline: 'لف… أو توقف قبل أن يضيع كل شيء',
    description:
      'كل لاعب يلعب دوره وحده أمام ماكينة: يكتب «لف» فيأخذ رقماً من 1 إلى 6 يُضاف لنقاط دوره، و«توقف» ليحفظها في رصيده. رقم 1 يضيّع نقاط الدور فقط.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 2,
    maxPlayers: 50,
    accent: '#FFB020',
  },
  {
    slug: 'luck-island',
    name: 'جزيرة الحظ',
    tagline: 'لوح ومهام… وكل جولة لعبة قصيرة',
    description:
      'لعبة لوح بين فريقين حتى 4 فرق مع قائد لكل فريق. التحرك برقم حظ، ومهام صغيرة على اللوح، وكل جولة تنتهي بلعبة قصيرة بين الفرق تتبادل فيها النقاط.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 4,
    maxPlayers: 40,
    accent: '#00D9A6',
  },
  {
    slug: 'abyss',
    name: 'الهاوية',
    tagline: 'خطوة ورا خطوة عبر الجسر',
    description:
      'تقدّم عبر الجسر باختيارات متتالية: نمط الحظ أو نمط الأسئلة العامة. من يصل إلى آخر الجسر يفوز — كل اختيار قد يكون الأخير.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 2,
    maxPlayers: 50,
    accent: '#7C5CFF',
  },
  {
    slug: 'tug-of-war',
    name: 'شد الحبل',
    tagline: 'فريقان… وحبل واحد',
    description:
      'فريقان بأسماء وكلمات انضمام: نمط التكبيس والدعم أو نمط السرعة والتحدي. الفريق الذي يسحب الحبل لعنده يفوز.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 4,
    maxPlayers: 100,
    accent: '#FF5A5F',
  },
  {
    slug: 'match',
    name: 'تطابق',
    tagline: 'ذاكرة قوية… وعين أسرع',
    description:
      'ذاكرة وصور: اللاعبون يبحثون عن الصور المتطابقة. نمط الأدوار أو أسرع لاعب — من يجد أكثر أزواج متطابقة يفوز.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 2,
    maxPlayers: 40,
    accent: '#FF4FA3',
  },
  {
    slug: 'cup-path',
    name: 'مسار الكأس',
    tagline: 'متاهة وأوامر شات… والكأس بالنهاية',
    description:
      'حركة بأوامر الشات داخل متاهة للوصول إلى الكأس. اختر حجم الخريطة وسرعة الحركة وعدد الفائزين — أول من يصل يفوز.',
    kind: 'broadcast',
    entryMode: 'room-code',
    status: 'soon',
    minPlayers: 2,
    maxPlayers: 50,
    accent: '#FFB020',
  },
];

export const READY_GAMES = GAMES.filter((g) => g.status === 'ready');
export const COMING_GAMES = GAMES.filter((g) => g.status === 'soon');

export function getGame(slug: string): GameInfo | undefined {
  return GAMES.find((g) => g.slug === slug);
}
