// Artistic-twin copy is kept beside the main language catalog and exposed through useT.
export const twinAr = {
  title: "توأمك الفني",
  intro: "عشرة أسئلة عن علاقتك بالموسيقى، ثم نحسب لك أقرب ذوق إليك.",
  questionOf: (n: number, total: number) => `السؤال ${n} من ${total}`,
  next: "السؤال التالي",
  finish: "اكتشف توأمك الفني",
  changeArtist: "تغيير الفنانة",
  quizError: "تعذّر حفظ نتيجتك. حاول مرة أخرى.",
  loading: "نحلّل إجاباتك…",
  loadError: "تعذّر فتح نتيجتك. حاول مرة أخرى.",
  noResult: "لم تكمل الاختبار بعد.",
  start: "ابدأ الاختبار",
  resultTitle: "تحليلك وتوأمك الفني",
  analysisTitle: "تحليلك الموسيقي",
  compatibility: (score: number) => `نسبة التوافق ${score}%`,
  matchedFan: "معجبك",
  twinLine: (score: number, shared: string) =>
    `وجدنا فانًا يشبهك بنسبة ${score}%… يشارككما ${shared}. ربما لديكما الكثير لتقولاه 🩷`,
  twinLineNoShared: (score: number) =>
    `وجدنا فانًا يشبهك بنسبة ${score}%… ربما لديكما الكثير لتقولاه 🩷`,
  noTwinTitle: "حفظنا تحليلك",
  noTwinBody: "لا يوجد معجب آخر أكمل الاختبار لهذه الفنانة بعد. عد لاحقًا لترى توأمك الفني.",
  openChat: "افتح المحادثة",
  share: "مشاركة النتيجة كصورة",
  shareDone: "تمت مشاركة الصورة",
  downloadDone: "تم حفظ الصورة",
  shareError: "تعذّرت مشاركة الصورة. حاول مرة أخرى.",
  shareImage: "بطاقة نتيجة توأمك الفني",
  shareTop: (score: number) => `قابلت فان شبهي بنسبة ${score}% 🩷`,
  shareInvite: "قابلت معجب مثلك، جرّب تحليلك",
  shareTry: "جرّب تحليلك",
  shareSite: "Fanly",
  joinShared: (items: string[]) => items.join(" و"),
  traits: {
    heart: "القلب",
    energy: "الطاقة",
    word: "الكلمة",
    melody: "اللحن",
    nostalgia: "الحنين",
    new: "الجديد",
    alone: "لوحدي",
    together: "مع الناس",
  },
  shared: {
    heart: "حب الإحساس",
    energy: "حب الطاقة",
    word: "حب الكلمات",
    melody: "حب اللحن",
    nostalgia: "الحنين",
    new: "حب الجديد",
    alone: "حب الإصغاء وحدكما",
    together: "حب المشاركة",
  },
  analysis: {
    heart:
      "أنت لا تسمع الموسيقى، بل تشعر بها. الأغنية عندك ليست صوتًا جميلًا فقط، بل مكان تلجأ إليه حين لا تجد من يفهمك.",
    energy:
      "الموسيقى عندك وقود. تبحث فيها عن الحركة والحياة، وتستخدمها لتخرج من ثقل الأيام لا لتغرق فيه.",
    word: "أنت تقرأ الأغنية قبل أن تسمعها. جملة واحدة صادقة قد تبقى معك سنوات، وكثيرًا ما تجد في الكلمات ما لم تستطع قوله بنفسك.",
    melody:
      "أذنك تلتقط ما لا يلاحظه غيرك. النغمة والتوزيع والصوت هي ما يأسرك، وقد تحب أغنية دون أن تحفظ كلمة منها.",
    nostalgia:
      "لكل أغنية في قلبك ذكرى. الموسيقى عندك ألبوم صور خفي، تفتحه كلما اشتقت إلى شخص أو مكان أو نسخة قديمة منك.",
    new: "أنت لا تحب الوقوف في مكان واحد. تتغير قائمتك كما تتغير أنت، وترى في كل أغنية جديدة بداية صغيرة.",
    alone: "علاقتك بالموسيقى سرّ بينك وبينها. أجمل لحظاتك معها تكون وحدك، بعيدًا عن الضجيج.",
    together:
      "الموسيقى عندك تُعاش مع الآخرين. أجمل أغنية هي التي تغنيها مع من تحب، وتشعر أنها تقرّب المسافات.",
  },
  questions: [
    {
      question: "حين تسمع أغنية للمرة الأولى، ما الذي يبقى معك بعد انتهائها؟",
      answers: [
        "جملة من كلماتها",
        "نغمة تظل تتردد في رأسك",
        "شعور لا تعرف كيف تصفه",
        "رغبة في إعادتها بصوت أعلى",
      ],
    },
    {
      question: "ماذا تفعل بك الأغنية الحزينة؟",
      answers: [
        "تواسيني، كأن أحدًا يفهمني",
        "تثقل قلبي، فأهرب منها",
        "تجعلني أتأمل كلماتها طويلًا",
        "أستمتع بجمال لحنها وأنسى حزنها",
      ],
    },
    {
      question: "لو كانت حياتك أغنية، فأي جزء منها تعيشه الآن؟",
      answers: [
        "المقدمة: كل شيء يبدأ من جديد",
        "الذروة: كل شيء عالٍ وسريع",
        "المقطع الهادئ قبل النهاية",
        "اللازمة المتكررة: أعيش ما عشته من قبل",
      ],
    },
    {
      question: "أين تكون الموسيقى أصدق؟",
      answers: [
        "في غرفة مظلمة والسماعات في أذنيك",
        "في حفلة يغني فيها الجميع بصوت واحد",
        "في سيارة على طريق طويل مع من تحب",
        "في المشي وحدك بلا وجهة",
      ],
    },
    {
      question: "ظهرت أمامك فجأة أغنية قديمة...",
      answers: [
        "تعيدني إلى شخص أو مكان",
        "أبتسم، ثم أنتقل إلى غيرها",
        "أكتشف فيها معنى لم أفهمه من قبل",
        "أرفع الصوت وأغني معها",
      ],
    },
    {
      question: "لو استطعت أن تحتفظ بشيء واحد فقط من أغنيتك المفضلة، فماذا تختار؟",
      answers: ["كلماتها", "لحنها", "الذكرى المرتبطة بها", "الإحساس الذي تمنحك إياه"],
    },
    {
      question: "حين يحب شخص آخر أغنيتك المفضلة...",
      answers: [
        "أشعر أنه صار أقرب إليّ",
        "أفرح وأريد أن أسمعها معه",
        "أشعر أن شيئًا خاصًا بي لم يعد لي وحدي",
        "لا يهمني، فعلاقتي بها شخصية",
      ],
    },
    {
      question: "ما الموسيقى بالنسبة إليك؟",
      answers: ["مرآة", "هروب", "ذاكرة", "لغة"],
    },
    {
      question: "غيّر فنانك المفضل أسلوبه تمامًا...",
      answers: [
        "أتحمس، فالتغيير حياة",
        "أحزن، فقد أحببته كما كان",
        "أنتظر لأرى هل بقي الإحساس",
        "لا يهمني ما دام الصوت جميلًا",
      ],
    },
    {
      question: "لو أردت أن يعرفك شخص غريب من خلال أغنية، فماذا تفعل؟",
      answers: [
        "أرسل له سطرًا من كلماتها",
        "أرسل له اللحن دون شرح",
        "أقول له: اسمعها وحدك ليلًا",
        "أقول له: لنسمعها معًا",
      ],
    },
  ],
};

export const twinEn: typeof twinAr = {
  title: "Your artistic twin",
  intro:
    "Ten questions about your relationship with music, then we find the closest taste to yours.",
  questionOf: (n, total) => `Question ${n} of ${total}`,
  next: "Next question",
  finish: "Find my artistic twin",
  changeArtist: "Change artist",
  quizError: "We could not save your result. Try again.",
  loading: "Analysing your answers…",
  loadError: "We could not open your result. Try again.",
  noResult: "You have not completed the quiz yet.",
  start: "Start the quiz",
  resultTitle: "Your analysis and artistic twin",
  analysisTitle: "Your musical analysis",
  compatibility: (score) => `${score}% compatibility`,
  matchedFan: "Your fan",
  twinLine: (score, shared) =>
    `We found a fan who is ${score}% like you… you share ${shared}. Perhaps you have a lot to talk about 🩷`,
  twinLineNoShared: (score) =>
    `We found a fan who is ${score}% like you… perhaps you have a lot to talk about 🩷`,
  noTwinTitle: "Your analysis is saved",
  noTwinBody:
    "No other fan of this artist has completed the quiz yet. Come back later to meet your artistic twin.",
  openChat: "Open the chat",
  share: "Share result as an image",
  shareDone: "Image shared",
  downloadDone: "Image saved",
  shareError: "The image could not be shared. Try again.",
  shareImage: "Your artistic twin result card",
  shareTop: (score) => `I met a fan like me — ${score}% 🩷`,
  shareInvite: "Meet a fan like you, try your analysis",
  shareTry: "Try your analysis",
  shareSite: "Fanly",
  joinShared: (items) => items.join(" and "),
  traits: {
    heart: "Heart",
    energy: "Energy",
    word: "Words",
    melody: "Melody",
    nostalgia: "Nostalgia",
    new: "New",
    alone: "Alone",
    together: "Together",
  },
  shared: {
    heart: "a love of feeling",
    energy: "a love of energy",
    word: "a love of words",
    melody: "a love of melody",
    nostalgia: "nostalgia",
    new: "a love of new music",
    alone: "listening alone",
    together: "sharing music",
  },
  analysis: {
    heart:
      "You do not just hear music; you feel it. A song is not only a beautiful sound, but a place you turn to when no one seems to understand you.",
    energy:
      "Music is your fuel. You look to it for movement and life, using it to escape the weight of the days rather than sink into it.",
    word: "You read a song before you hear it. One honest sentence can stay with you for years, and words often say what you could not say yourself.",
    melody:
      "Your ear catches what others miss. The notes, arrangement and voice captivate you; you can love a song without knowing a single word.",
    nostalgia:
      "Every song holds a memory for you. Music is a hidden photo album you open whenever you miss a person, a place or an older version of yourself.",
    new: "You do not like standing still. Your playlist changes as you do, and every new song feels like a small beginning.",
    alone:
      "Your relationship with music is a secret between the two of you. Your best moments with it happen alone, away from the noise.",
    together:
      "Music is something you experience with others. The best song is one you sing with someone you love, feeling the distance disappear.",
  },
  questions: [
    {
      question: "When you hear a song for the first time, what stays with you after it ends?",
      answers: [
        "A line from its lyrics",
        "A melody that keeps playing in your head",
        "A feeling you cannot describe",
        "A wish to play it again, louder",
      ],
    },
    {
      question: "What does a sad song do to you?",
      answers: [
        "It comforts me, as if someone understands",
        "It weighs on my heart, so I escape it",
        "It makes me reflect on its lyrics",
        "I enjoy its melody and forget its sadness",
      ],
    },
    {
      question: "If your life were a song, which part are you living now?",
      answers: [
        "The intro: everything starts again",
        "The climax: everything is loud and fast",
        "The quiet verse before the end",
        "The repeated refrain: I am living what I lived before",
      ],
    },
    {
      question: "Where is music most honest?",
      answers: [
        "In a dark room with headphones on",
        "At a concert where everyone sings as one",
        "In a car on a long road with someone you love",
        "Walking alone with no destination",
      ],
    },
    {
      question: "An old song suddenly appears before you…",
      answers: [
        "It takes me back to a person or place",
        "I smile, then move on to another",
        "I discover a meaning I never understood",
        "I turn it up and sing along",
      ],
    },
    {
      question: "If you could keep only one thing from your favourite song, what would you choose?",
      answers: [
        "Its lyrics",
        "Its melody",
        "The memory attached to it",
        "The feeling it gives you",
      ],
    },
    {
      question: "When someone else loves your favourite song…",
      answers: [
        "I feel they have become closer to me",
        "I am happy and want to hear it with them",
        "I feel something private is no longer mine alone",
        "I do not mind; my relationship with it is personal",
      ],
    },
    {
      question: "What is music to you?",
      answers: ["A mirror", "An escape", "A memory", "A language"],
    },
    {
      question: "Your favourite artist completely changes their style…",
      answers: [
        "I am excited; change is life",
        "I am sad; I loved them as they were",
        "I wait to see whether the feeling remains",
        "I do not mind as long as the voice is beautiful",
      ],
    },
    {
      question: "If you wanted a stranger to know you through a song, what would you do?",
      answers: [
        "Send them a line of its lyrics",
        "Send the melody without explanation",
        "Say: listen to it alone at night",
        "Say: let us listen together",
      ],
    },
  ],
};
