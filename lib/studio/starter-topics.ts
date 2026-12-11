import { isAppLocale, type AppLocale } from "@/lib/i18n/config";

type Copy = { label: string; topic: string };

export type StarterTopic = {
  id: string;
  en: Copy;
  ru: Copy;
  be: Copy;
};

/**
 * Ready carousel topics for Threads in 2026.
 * Home: short labels for instant-generate chips; full topic for sample-prompt cards.
 */
export const STARTER_TOPICS: readonly StarterTopic[] = [
  {
    id: "reply-first",
    en: { label: "Replies first", topic: "A Threads carousel on why replies beat another post into the void: what to reply to, how to add something, and the habit to keep in 2026." },
    ru: { label: "Сначала ответы", topic: "Карусель для Threads: почему ответы работают лучше очередного поста в пустоту — кому отвечать, что добавлять и какая привычка держит охват в 2026." },
    be: { label: "Спачатку адказы", topic: "Карусель для Threads: чаму адказы працуюць лепш за чарговы пост у пустату — каму адказваць, што дадаваць і якая звычка трымае ахоп у 2026." },
  },
  {
    id: "hook-lines",
    en: { label: "Hook lines", topic: "Seven opening lines that stop the scroll on Threads in 2026, with a note on when each one feels cheap." },
    ru: { label: "Первые строки", topic: "Семь первых строк, которые останавливают ленту Threads в 2026, и когда каждая из них звучит дёшево." },
    be: { label: "Першыя радкі", topic: "Сем першых радкоў, якія спыняюць стужку Threads у 2026, і калі кожны з іх гучыць танна." },
  },
  {
    id: "save-carousel",
    en: { label: "Posts people save", topic: "How to build a Threads carousel people save: one job, a clear order, and a last slide worth keeping." },
    ru: { label: "Что сохраняют", topic: "Как собрать карусель для Threads, которую сохраняют: одна задача, понятный порядок и последний слайд, который не стыдно оставить." },
    be: { label: "Што захоўваюць", topic: "Як сабраць карусель для Threads, якую захоўваюць: адна задача, зразумелы парадак і апошні слайд, які не сорамна пакінуць." },
  },
  {
    id: "ai-coworker",
    en: { label: "AI coworker", topic: "What to hand an AI coworker in 2026 and what you still have to write yourself if you post on Threads." },
    ru: { label: "ИИ-коллега", topic: "Что в 2026 отдать ИИ-коллеге, а что всё ещё писать самому, если ведёшь Threads." },
    be: { label: "ІІ-калега", topic: "Што ў 2026 аддаць ІІ-калегу, а што ўсё яшчэ пісаць самому, калі вядзеш Threads." },
  },
  {
    id: "build-public",
    en: { label: "Build in public", topic: "A week of building in public on Threads: what to share, what to skip, and one ask that isn't a pitch." },
    ru: { label: "Строю открыто", topic: "Неделя build in public в Threads: что показывать, что не выносить и одна просьба, которая не звучит как питч." },
    be: { label: "Будую адкрыта", topic: "Тыдзень build in public у Threads: што паказваць, чаго не выносіць і адна просьба, якая не гучыць як пітч." },
  },
  {
    id: "niche-down",
    en: { label: "Pick a niche", topic: "How to pick a Threads niche small enough to own in 2026, with three tests before you commit." },
    ru: { label: "Узкая ниша", topic: "Как выбрать нишу в Threads, достаточно узкую, чтобы её занять в 2026, и три проверки до того, как закрепиться." },
    be: { label: "Вузкая ніша", topic: "Як выбраць нішу ў Threads, дастаткова вузкую, каб яе заняць у 2026, і тры праверкі да таго, як замацавацца." },
  },
  {
    id: "algo-take",
    en: { label: "Algorithm take", topic: "An unpopular Threads take for 2026: the feed rewards conversation, not polish. What to change this week." },
    ru: { label: "Про алгоритм", topic: "Непопулярное мнение про Threads в 2026: лента награждает разговор, а не полировку. Что поменять на этой неделе." },
    be: { label: "Пра алгарытм", topic: "Непапулярнае меркаванне пра Threads у 2026: стужка ўзнагароджвае размову, а не паліроўку. Што змяніць на гэтым тыдні." },
  },
  {
    id: "first-hour",
    en: { label: "First hour", topic: "What to do in the first hour after a Threads post so the replies actually start." },
    ru: { label: "Первый час", topic: "Что делать в первый час после поста в Threads, чтобы ответы реально начались." },
    be: { label: "Першая гадзіна", topic: "Што рабіць у першую гадзіну пасля поста ў Threads, каб адказы сапраўды пачаліся." },
  },
  {
    id: "quote-post",
    en: { label: "Quote posts", topic: "How to quote-post on Threads without sounding like a reply guy: add a point, a proof, or a question." },
    ru: { label: "Цитаты постов", topic: "Как цитировать чужой пост в Threads и не звучать как человек, который только отвечает: добавь мысль, доказательство или вопрос." },
    be: { label: "Цытаты постаў", topic: "Як цытаваць чужы пост у Threads і не гучаць як чалавек, які толькі адказвае: дадай думку, доказ або пытанне." },
  },
  {
    id: "threads-or-x",
    en: { label: "Threads or X", topic: "Where Threads and X still win for text creators in 2026, and what to stop cross-posting word for word." },
    ru: { label: "Threads или X", topic: "Где в 2026 Threads и X всё ещё выигрывают для текстовых авторов и что перестать копировать слово в слово." },
    be: { label: "Threads ці X", topic: "Дзе ў 2026 Threads і X усё яшчэ выйграюць для тэкставых аўтараў і што перастаць капіяваць слова ў слова." },
  },
  {
    id: "soft-cta",
    en: { label: "Soft ask", topic: "Five soft asks for the last slide of a Threads carousel that don't kill the conversation." },
    ru: { label: "Мягкий призыв", topic: "Пять мягких просьб для последнего слайда карусели в Threads, которые не убивают разговор." },
    be: { label: "Мяккі заклік", topic: "Пяць мяккіх просьбаў для апошняга слайда каруселі ў Threads, якія не забіваюць размову." },
  },
  {
    id: "story-beats",
    en: { label: "Story beats", topic: "A personal story in six beats that fits a Threads carousel: spark, mess, turn, proof, lesson, question." },
    ru: { label: "История в 6 тактов", topic: "Личная история в шести тактах для карусели Threads: искра, бардак, поворот, доказательство, урок, вопрос." },
    be: { label: "Гісторыя ў 6 тактаў", topic: "Асабістая гісторыя ў шасці тактах для каруселі Threads: іскра, беспарадак, паварот, доказ, урок, пытанне." },
  },
  {
    id: "honest-price",
    en: { label: "Say the price", topic: "How to talk about your price on Threads in 2026 without a sales page: who it's for, what's in, what's out." },
    ru: { label: "Назови цену", topic: "Как говорить о цене в Threads в 2026 без продающей страницы: для кого, что входит, чего нет." },
    be: { label: "Назаві цану", topic: "Як гаварыць пра цану ў Threads у 2026 без прадажнай старонкі: для каго, што ўваходзіць, чаго няма." },
  },
  {
    id: "tiny-offer",
    en: { label: "Tiny offer", topic: "A one-product offer in five slides for Threads: the pain, the thing, the proof, the price, the next step." },
    ru: { label: "Маленький оффер", topic: "Один продукт в пяти слайдах для Threads: боль, штука, доказательство, цена, следующий шаг." },
    be: { label: "Маленькі офер", topic: "Адзін прадукт у пяці слайдах для Threads: боль, рэч, доказ, цана, наступны крок." },
  },
  {
    id: "quiet-proof",
    en: { label: "Quiet proof", topic: "Show a result on Threads without the humblebrag: context, number, what you actually did, what someone can copy." },
    ru: { label: "Тихое доказательство", topic: "Показать результат в Threads без скромного хвастовства: контекст, цифра, что ты реально сделал и что можно скопировать." },
    be: { label: "Ціхі доказ", topic: "Паказаць вынік у Threads без сціплага хвальбы: кантэкст, лічба, што ты сапраўды зрабіў і што можна скапіяваць." },
  },
  {
    id: "real-questions",
    en: { label: "Real questions", topic: "Questions that earn real Threads replies in 2026, and the ones that only get 'this'." },
    ru: { label: "Живые вопросы", topic: "Вопросы, на которые в Threads в 2026 отвечают по делу, и те, на которые пишут только «это»." },
    be: { label: "Жывыя пытанні", topic: "Пытанні, на якія ў Threads у 2026 адказваюць па справе, і тыя, на якія пішуць толькі «гэта»." },
  },
  {
    id: "bookmark-list",
    en: { label: "Save this list", topic: "A checklist carousel for Threads: one item per slide, specific enough that people bookmark it." },
    ru: { label: "Список в закладки", topic: "Чеклист-карусель для Threads: один пункт на слайд, достаточно конкретный, чтобы его сохранили." },
    be: { label: "Спіс у закладкі", topic: "Чэкліст-карусель для Threads: адзін пункт на слайд, дастаткова канкрэтны, каб яго захавалі." },
  },
  {
    id: "reach-myths",
    en: { label: "Reach myths", topic: "Three reach myths Threads creators still believe in 2026, and the habit that replaces each one." },
    ru: { label: "Мифы про охват", topic: "Три мифа про охват, в которые авторы Threads всё ещё верят в 2026, и привычка вместо каждого." },
    be: { label: "Міфы пра ахоп", topic: "Тры міфы пра ахоп, у якія аўтары Threads усё яшчэ вераць у 2026, і звычка замест кожнага." },
  },
  {
    id: "cadence",
    en: { label: "How often", topic: "A realistic posting cadence for Threads in 2026: how many posts, how many replies, and the day you rest." },
    ru: { label: "Как часто", topic: "Реальный ритм для Threads в 2026: сколько постов, сколько ответов и какой день ты молчишь." },
    be: { label: "Як часта", topic: "Рэальны рытм для Threads у 2026: колькі пастоў, колькі адказаў і які дзень ты маўчыш." },
  },
  {
    id: "voice-note",
    en: { label: "Voice to post", topic: "Turn a voice note into a tight Threads carousel: the cut, the order, and what to delete." },
    ru: { label: "Из голосового", topic: "Как превратить голосовое в плотную карусель для Threads: что вырезать, в каком порядке оставить и что удалить." },
    be: { label: "З галасавога", topic: "Як ператварыць галасавое ў шчыльную карусель для Threads: што выразаць, у якім парадку пакінуць і што выдаліць." },
  },
  {
    id: "founder-log",
    en: { label: "Founder log", topic: "A founder weekly log for Threads: one win, one miss, one number, one ask." },
    ru: { label: "Дневник основателя", topic: "Недельный лог основателя для Threads: одна победа, один промах, одна цифра, одна просьба." },
    be: { label: "Дзённік заснавальніка", topic: "Тыднёвы лог заснавальніка для Threads: адна перамога, адзін промах, адна лічба, адна просьба." },
  },
  {
    id: "client-flags",
    en: { label: "Client red flags", topic: "Red flags before you take a client, written as a Threads carousel people can send to a friend." },
    ru: { label: "Красные флаги", topic: "Красные флаги до того, как взять клиента: карусель для Threads, которую можно переслать другу." },
    be: { label: "Чырвоныя сцягі", topic: "Чырвоныя сцягі да таго, як узяць кліента: карусель для Threads, якую можна пераслаць сябру." },
  },
  {
    id: "rate-card",
    en: { label: "Rate card", topic: "How freelancers should show rates on Threads in 2026: ranges, what's included, and who should walk away." },
    ru: { label: "Ставки", topic: "Как фрилансеру показать ставки в Threads в 2026: вилки, что входит и кому лучше уйти." },
    be: { label: "Стаўкі", topic: "Як фрылансеру паказаць стаўкі ў Threads у 2026: віткі, што ўваходзіць і каму лепш сысці." },
  },
  {
    id: "quiet-inbound",
    en: { label: "Quiet inbound", topic: "What your Threads profile is missing if the right people see you and still don't write." },
    ru: { label: "Тихие заявки", topic: "Чего не хватает профилю в Threads, если нужные люди тебя видят и всё равно не пишут." },
    be: { label: "Ціхія заяўкі", topic: "Чаго не хапае профілю ў Threads, калі патрэбныя людзі цябе бачаць і ўсё адно не пішуць." },
  },
  {
    id: "warm-dm",
    en: { label: "Warm DMs", topic: "How to DM someone from Threads in 2026 without pitching in the first line." },
    ru: { label: "Тёплые сообщения", topic: "Как написать человеку из Threads в 2026 и не начинать первое сообщение с продажи." },
    be: { label: "Цёплыя лісты", topic: "Як напісаць чалавеку з Threads у 2026 і не пачынаць першае паведамленне з продажу." },
  },
  {
    id: "collab",
    en: { label: "Collab post", topic: "A collab carousel both Threads accounts can repost: shared point, two proofs, one question." },
    ru: { label: "Совместный пост", topic: "Совместная карусель, которую оба аккаунта Threads могут репостнуть: общая мысль, два доказательства, один вопрос." },
    be: { label: "Супольны пост", topic: "Супольная карусель, якую абодва акаўнты Threads могуць рэпастнуць: агульная думка, два доказы, адно пытанне." },
  },
  {
    id: "weekly-series",
    en: { label: "Weekly series", topic: "How to start a weekly Threads series people wait for: the name, the promise, and the first three editions." },
    ru: { label: "Еженедельная серия", topic: "Как начать еженедельную серию в Threads, которую ждут: имя, обещание и первые три выпуска." },
    be: { label: "Штотыднёвая серыя", topic: "Як пачаць штотыднёвую серыю ў Threads, якую чакаюць: імя, абяцанне і першыя тры выпускі." },
  },
  {
    id: "pinned",
    en: { label: "Pinned post", topic: "What belongs in a pinned Threads post in 2026, and what to take down." },
    ru: { label: "Закреп", topic: "Что должно быть в закреплённом посте Threads в 2026 и что оттуда убрать." },
    be: { label: "Замацаваны пост", topic: "Што мусіць быць у замацаваным посце Threads у 2026 і што адтуль прыбраць." },
  },
  {
    id: "bio",
    en: { label: "Rewrite the bio", topic: "Rewrite a Threads bio so a stranger knows who you help and what to do next." },
    ru: { label: "Перепиши био", topic: "Переписать био в Threads так, чтобы незнакомый человек понял, кому ты помогаешь и что делать дальше." },
    be: { label: "Перапішы бія", topic: "Перапісаць бія ў Threads так, каб незнаёмы чалавек зразумеў, каму ты дапамагаеш і што рабіць далей." },
  },
  {
    id: "one-link",
    en: { label: "One link", topic: "What the single link on a Threads profile should do in 2026, with three options and who each is for." },
    ru: { label: "Одна ссылка", topic: "Что должна делать единственная ссылка в профиле Threads в 2026: три варианта и для кого каждый." },
    be: { label: "Адна спасылка", topic: "Што мусіць рабіць адзіная спасылка ў профілі Threads у 2026: тры варыянты і для каго кожны." },
  },
  {
    id: "newsletter",
    en: { label: "To the newsletter", topic: "Move Threads readers to a newsletter without begging: the bridge post, the promise, the first email." },
    ru: { label: "В рассылку", topic: "Как перевести читателей Threads в рассылку без просьб подписаться: мост, обещание, первое письмо." },
    be: { label: "У рассылку", topic: "Як перавесці чытачоў Threads у рассылку без просьбаў падпісацца: мост, абяцанне, першы ліст." },
  },
  {
    id: "lead-magnet",
    en: { label: "Small freebie", topic: "A lead magnet that matches a Threads carousel in 2026: one template, not a 40-page PDF." },
    ru: { label: "Маленький бесплатный", topic: "Лид-магнит, который совпадает с каруселью Threads в 2026: один шаблон, а не PDF на 40 страниц." },
    be: { label: "Маленькі бясплатны", topic: "Лід-магніт, які супадае з каруселлю Threads у 2026: адзін шаблон, а не PDF на 40 старонак." },
  },
  {
    id: "waitlist",
    en: { label: "Waitlist", topic: "A waitlist teaser for Threads: a hook, three curiosity gaps, what's coming, and how to join." },
    ru: { label: "Лист ожидания", topic: "Тизер листа ожидания для Threads: крючок, три пробела любопытства, что будет и как попасть." },
    be: { label: "Ліст чакання", topic: "Цізер ліста чакання для Threads: кручок, тры прабелы цікаўнасці, што будзе і як трапіць." },
  },
  {
    id: "launch-week",
    en: { label: "Launch week", topic: "A five-day Threads launch: the problem, the thing, the proof, the objections, the open cart." },
    ru: { label: "Неделя запуска", topic: "Пять дней запуска в Threads: проблема, продукт, доказательство, возражения, открытие." },
    be: { label: "Тыдзень запуску", topic: "Пяць дзён запуску ў Threads: праблема, прадукт, доказ, пярэчанні, адкрыццё." },
  },
  {
    id: "launch-notes",
    en: { label: "After the launch", topic: "A post-launch carousel: what worked, what was quiet, the number, and what you'd repeat." },
    ru: { label: "После запуска", topic: "Карусель после запуска: что сработало, что промолчало, цифра и что ты повторишь." },
    be: { label: "Пасля запуску", topic: "Карусель пасля запуску: што спрацавала, што прамаўчала, лічба і што ты паўторыш." },
  },
  {
    id: "one-case",
    en: { label: "One case", topic: "One client result as a Threads carousel: context, goal, what changed, the number, what to copy." },
    ru: { label: "Один кейс", topic: "Один клиентский результат как карусель Threads: контекст, цель, что изменилось, цифра, что скопировать." },
    be: { label: "Адзін кейс", topic: "Адзін кліенцкі вынік як карусель Threads: кантэкст, мэта, што змянілася, лічба, што скапіяваць." },
  },
  {
    id: "old-vs-new",
    en: { label: "Old vs new", topic: "Before and after for Threads: the old way, the pain, the change, the new result, what to try Monday." },
    ru: { label: "Было и стало", topic: "Было и стало для Threads: старый способ, боль, изменение, новый результат и что попробовать в понедельник." },
    be: { label: "Было і стала", topic: "Было і стала для Threads: стары спосаб, боль, змена, новы вынік і што паспрабаваць у панядзелак." },
  },
  {
    id: "objections",
    en: { label: "Objections", topic: "Answer the four objections you keep seeing in Threads replies, one slide each, then a calm next step." },
    ru: { label: "Возражения", topic: "Четыре возражения, которые постоянно приходят в ответах Threads: по слайду на каждое и спокойный следующий шаг." },
    be: { label: "Пярэчанні", topic: "Чатыры пярэчанні, якія пастаянна прыходзяць у адказах Threads: па слайдзе на кожнае і спакойны наступны крок." },
  },
  {
    id: "niche-faq",
    en: { label: "Niche FAQ", topic: "Five questions your niche asks every week on Threads, with a short answer and where to go deeper." },
    ru: { label: "FAQ ниши", topic: "Пять вопросов, которые твоя ниша задаёт в Threads каждую неделю: короткий ответ и куда копнуть дальше." },
    be: { label: "FAQ нішы", topic: "Пяць пытанняў, якія твая ніша задае ў Threads кожны тыдзень: кароткі адказ і куды капнуць далей." },
  },
  {
    id: "tool-stack",
    en: { label: "2026 stack", topic: "Five tools for one job in 2026: who each is for, who should skip it, and a simple pick to start." },
    ru: { label: "Стек 2026", topic: "Пять инструментов на одну задачу в 2026: кому какой, кому не надо и простой выбор для старта." },
    be: { label: "Стэк 2026", topic: "Пяць інструментаў на адну задачу ў 2026: каму які, каму не трэба і просты выбар для старту." },
  },
  {
    id: "ai-voice",
    en: { label: "Doesn't sound like AI", topic: "How to use an AI draft for Threads in 2026 without sounding like a model: the tells and the edit." },
    ru: { label: "Не как ИИ", topic: "Как пользоваться черновиком ИИ для Threads в 2026 и не звучать как модель: приметы и правка." },
    be: { label: "Не як ІІ", topic: "Як карыстацца чарнавіком ІІ для Threads у 2026 і не гучаць як мадэль: прыкметы і праўка." },
  },
  {
    id: "prompt-habit",
    en: { label: "One prompt", topic: "One prompt you can reuse for every Threads carousel: audience, claim, proof, slide count, voice." },
    ru: { label: "Один промпт", topic: "Один промпт на каждую карусель Threads: аудитория, тезис, доказательство, число слайдов, голос." },
    be: { label: "Адзін прампт", topic: "Адзін прампт на кожную карусель Threads: аўдыторыя, тэзіс, доказ, лік слайдаў, голас." },
  },
  {
    id: "human-pass",
    en: { label: "Human edit", topic: "The edit pass that makes a carousel sound like you: cut the warmup, name the person, add one specific." },
    ru: { label: "Живая правка", topic: "Проход правки, после которого карусель звучит как ты: убрать разогрев, назвать человека, добавить одну конкретику." },
    be: { label: "Жывая праўка", topic: "Праход праўкі, пасля якога карусель гучыць як ты: прыбраць разагрэў, назваць чалавека, дадаць адну канкрэтыку." },
  },
  {
    id: "screenshot",
    en: { label: "Screenshot lesson", topic: "Turn one screenshot into a Threads lesson: what it shows, what people miss, what to do next." },
    ru: { label: "Урок со скрина", topic: "Один скриншот как урок для Threads: что на нём, что люди пропускают и что сделать дальше." },
    be: { label: "Урок са скрына", topic: "Адзін скрыншот як урок для Threads: што на ім, што людзі прапускаюць і што зрабіць далей." },
  },
  {
    id: "notes-app",
    en: { label: "Notes app", topic: "Mine a notes app for a week of Threads posts: five notes, the post each becomes, and the one to skip." },
    ru: { label: "Заметки", topic: "Как достать неделю постов Threads из заметок: пять записей, во что каждая превращается и какую пропустить." },
    be: { label: "Нататкі", topic: "Як дастаць тыдзень пастоў Threads з нататак: пяць запісаў, у што кожная ператвараецца і якую прапусціць." },
  },
  {
    id: "swipe",
    en: { label: "Swipe file", topic: "Five Threads posts worth stealing in 2026: why each works and how to adapt one today." },
    ru: { label: "Свайп-файл", topic: "Пять постов Threads, которые стоит разобрать в 2026: почему каждый работает и как адаптировать один сегодня." },
    be: { label: "Свайп-файл", topic: "Пяць пастоў Threads, якія варта разабраць у 2026: чаму кожны працуе і як адаптаваць адзін сёння." },
  },
  {
    id: "text-or-carousel",
    en: { label: "Text or carousel", topic: "When a plain Threads post beats a carousel in 2026, and when the slides are worth the extra work." },
    ru: { label: "Текст или слайды", topic: "Когда в 2026 обычный пост Threads сильнее карусели и когда слайды стоят лишней работы." },
    be: { label: "Тэкст ці слайды", topic: "Калі ў 2026 звычайны пост Threads мацней за карусель і калі слайды вартыя лішняй працы." },
  },
  {
    id: "slide-length",
    en: { label: "How many slides", topic: "Why 5–7 slides beats a long dump on Threads, and how to cut a draft down." },
    ru: { label: "Сколько слайдов", topic: "Почему 5–7 слайдов в Threads лучше длинной простыни и как урезать черновик." },
    be: { label: "Колькі слайдаў", topic: "Чаму 5–7 слайдаў у Threads лепш за доўгую прасціну і як урэзаць чарнавік." },
  },
  {
    id: "cover",
    en: { label: "Cover slide", topic: "What the first slide of a Threads carousel must do in under a second, with five covers that work." },
    ru: { label: "Обложка", topic: "Что первая обложка карусели Threads должна сделать меньше чем за секунду, и пять обложек, которые работают." },
    be: { label: "Вокладка", topic: "Што першая вокладка каруселі Threads мусіць зрабіць менш чым за секунду, і пяць вокладак, якія працуюць." },
  },
  {
    id: "last-slide",
    en: { label: "Last slide", topic: "Endings for a Threads carousel that ask for a reply, not a follow-for-follow." },
    ru: { label: "Последний слайд", topic: "Концовки карусели Threads, которые просят ответ, а не взаимную подписку." },
    be: { label: "Апошні слайд", topic: "Канцоўкі каруселі Threads, якія просяць адказ, а не ўзаемную падпіску." },
  },
  {
    id: "readable-type",
    en: { label: "Readable type", topic: "Type choices that stay readable in the Threads feed on a phone: size, line length, and what to stop doing." },
    ru: { label: "Читаемый текст", topic: "Как набирать текст, чтобы его читали в ленте Threads с телефона: размер, длина строки и что перестать делать." },
    be: { label: "Чытальны тэкст", topic: "Як набіраць тэкст, каб яго чыталі ў стужцы Threads з тэлефона: памер, даўжыня радка і што перастаць рабіць." },
  },
  {
    id: "contrast",
    en: { label: "Contrast", topic: "Contrast mistakes that kill saves on a Threads carousel, and a simple fix for each." },
    ru: { label: "Контраст", topic: "Ошибки контраста, из-за которых карусель Threads не сохраняют, и простое исправление для каждой." },
    be: { label: "Кантраст", topic: "Памылкі кантрасту, праз якія карусель Threads не захоўваюць, і простае выпраўленне для кожнай." },
  },
  {
    id: "face",
    en: { label: "Show your face", topic: "When a face helps a Threads carousel and when the idea should lead without you in the frame." },
    ru: { label: "Показывать лицо", topic: "Когда лицо помогает карусели Threads и когда лучше вести идеей, без тебя в кадре." },
    be: { label: "Паказваць твар", topic: "Калі твар дапамагае каруселі Threads і калі лепш весці ідэяй, без цябе ў кадры." },
  },
  {
    id: "trend",
    en: { label: "Use a trend", topic: "How to join a Threads trend in 2026 without dropping your niche: the angle, the line, the stop rule." },
    ru: { label: "Зайти в тренд", topic: "Как зайти в тренд Threads в 2026 и не выпасть из ниши: угол, строка и правило, когда остановиться." },
    be: { label: "Зайсці ў трэнд", topic: "Як зайсці ў трэнд Threads у 2026 і не выпасці з нішы: вугал, радок і правіла, калі спыніцца." },
  },
  {
    id: "news-take",
    en: { label: "News take", topic: "React to news on Threads with a point of view: what happened, why your niche should care, what to do." },
    ru: { label: "Взгляд на новость", topic: "Как реагировать на новость в Threads со своей позицией: что случилось, почему это важно нише и что делать." },
    be: { label: "Погляд на навіну", topic: "Як рэагаваць на навіну ў Threads са сваёй пазіцыяй: што здарылася, чаму гэта важна нішы і што рабіць." },
  },
  {
    id: "hot-take",
    en: { label: "Hot take", topic: "A sharp Threads take: the claim, the fair version of the other side, your rule, a question." },
    ru: { label: "Острое мнение", topic: "Острое мнение для Threads: тезис, честная версия другой стороны, твоё правило, вопрос." },
    be: { label: "Вострае меркаванне", topic: "Вострае меркаванне для Threads: тэзіс, сумленная версія іншага боку, тваё правіла, пытанне." },
  },
  {
    id: "disagree",
    en: { label: "Disagree well", topic: "How to disagree in public on Threads and keep the thread useful: quote the point, not the person." },
    ru: { label: "Спорить нормально", topic: "Как спорить публично в Threads и оставить тред полезным: цитируй мысль, не человека." },
    be: { label: "Спрачацца нармальна", topic: "Як спрачацца публічна ў Threads і пакінуць трэд карысным: цытуй думку, не чалавека." },
  },
  {
    id: "boundary",
    en: { label: "A boundary", topic: "A boundary post for Threads that states the line without turning into a rant." },
    ru: { label: "Граница", topic: "Пост про границу в Threads: обозначить линию и не скатиться в жалобу." },
    be: { label: "Мяжа", topic: "Пост пра мяжу ў Threads: пазначыць лінію і не скаціцца ў скаргу." },
  },
  {
    id: "empty-week",
    en: { label: "Nothing polished", topic: "What to post on Threads when you have nothing polished: four honest formats that still sound like you." },
    ru: { label: "Нечего полировать", topic: "Что постить в Threads, когда нет ничего отполированного: четыре честных формата, которые всё ещё звучат как ты." },
    be: { label: "Няма чаго паліраваць", topic: "Што пасціць у Threads, калі няма нічога адпаліраванага: чатыры сумленныя фарматы, якія ўсё яшчэ гучаць як ты." },
  },
  {
    id: "low-energy",
    en: { label: "Low energy", topic: "A low-energy Threads post for a tired week: one observation, one lesson, one small ask." },
    ru: { label: "Мало сил", topic: "Пост для Threads на уставшей неделе: одно наблюдение, один урок, одна маленькая просьба." },
    be: { label: "Мала сіл", topic: "Пост для Threads на стомленым тыдні: адно назіранне, адзін урок, адна маленькая просьба." },
  },
  {
    id: "who-for",
    en: { label: "Who it's for", topic: "Who you help on Threads: the person, the pain, the after, and how they usually find you." },
    ru: { label: "Для кого это", topic: "Кому ты помогаешь в Threads: человек, боль, «после» и как они обычно тебя находят." },
    be: { label: "Для каго гэта", topic: "Каму ты дапамагаеш у Threads: чалавек, боль, «пасля» і як яны звычайна цябе знаходзяць." },
  },
  {
    id: "not-for",
    en: { label: "Not for you", topic: "Who your work is not for — a Threads carousel that filters the wrong clients without sounding rude." },
    ru: { label: "Не для тебя", topic: "Кому твоя работа не подходит: карусель Threads, которая отсекает не тех клиентов и не звучит грубо." },
    be: { label: "Не для цябе", topic: "Каму твая праца не падыходзіць: карусель Threads, якая адсякае не тых кліентаў і не гучыць груба." },
  },
  {
    id: "the-shift",
    en: { label: "The shift", topic: "Name the transformation you sell in one sentence, then show it across a short Threads carousel." },
    ru: { label: "Сдвиг", topic: "Назови трансформацию, которую продаёшь, одним предложением и покажи её короткой каруселью Threads." },
    be: { label: "Зрух", topic: "Назаві трансфармацыю, якую прадаеш, адным сказам і пакажы яе кароткай каруселлю Threads." },
  },
  {
    id: "day-one",
    en: { label: "Day one", topic: "A day-one setup carousel: what a new client or student does in the first sitting, and the blocker to expect." },
    ru: { label: "День первый", topic: "Карусель про первый день: что новый клиент или ученик делает за первую сессию и какой затык его ждёт." },
    be: { label: "Дзень першы", topic: "Карусель пра першы дзень: што новы кліент або вучань робіць за першую сесію і які затык яго чакае." },
  },
  {
    id: "first-win",
    en: { label: "First win", topic: "Design the first win so people feel it fast, then post that path as a Threads carousel." },
    ru: { label: "Первая победа", topic: "Спроектируй первую победу так, чтобы её почувствовали быстро, и выложи этот путь каруселью Threads." },
    be: { label: "Першая перамога", topic: "Спраектуй першую перамогу так, каб яе адчулі хутка, і выкладзі гэты шлях каруселлю Threads." },
  },
  {
    id: "milestone",
    en: { label: "A milestone", topic: "Celebrate a number on Threads without making the number your whole brand: context, cost, what's next." },
    ru: { label: "Веха", topic: "Как отметить цифру в Threads и не сделать цифру всем брендом: контекст, цена, что дальше." },
    be: { label: "Веха", topic: "Як адзначыць лічбу ў Threads і не зрабіць лічбу ўсім брэндам: кантэкст, цана, што далей." },
  },
  {
    id: "useful-fail",
    en: { label: "Useful failure", topic: "A failure post for Threads with the fix, not just the scar: what you tried, what broke, the new default." },
    ru: { label: "Полезный провал", topic: "Пост про провал в Threads с исправлением, а не только со шрамом: что пробовал, что сломалось, новый дефолт." },
    be: { label: "Карысны правал", topic: "Пост пра правал у Threads з выпраўленнем, а не толькі са шнарам: што спрабаваў, што зламалася, новы дэфолт." },
  },
  {
    id: "thirty-days",
    en: { label: "30 days", topic: "What 30 days of one habit actually changed: the rule, the slip, the result, whether to keep it." },
    ru: { label: "30 дней", topic: "Что реально изменили 30 дней одной привычки: правило, срыв, результат и стоит ли продолжать." },
    be: { label: "30 дзён", topic: "Што рэальна змянілі 30 дзён адной звычкі: правіла, зрыў, вынік і ці варта працягваць." },
  },
  {
    id: "week-notes",
    en: { label: "Week notes", topic: "A weekly recap for Threads: five highlights, one lesson, and what you're focusing on next." },
    ru: { label: "Заметки недели", topic: "Итоги недели для Threads: пять моментов, один урок и на чём фокус дальше." },
    be: { label: "Нататкі тыдня", topic: "Вынікі тыдня для Threads: пяць момантаў, адзін урок і на чым фокус далей." },
  },
  {
    id: "reading",
    en: { label: "Worth reading", topic: "Four things worth reading right now for your Threads niche: why each matters and one line to steal." },
    ru: { label: "Стоит прочитать", topic: "Четыре вещи, которые стоит прочитать сейчас в твоей нише Threads: зачем каждая и одну строку можно забрать." },
    be: { label: "Варта прачытаць", topic: "Чатыры рэчы, якія варта прачытаць зараз у тваёй нішы Threads: навошта кожная і адзін радок можна забраць." },
  },
  {
    id: "one-book",
    en: { label: "One book", topic: "One book as a Threads carousel: three ideas, who it's for, and one thing to try this week." },
    ru: { label: "Одна книга", topic: "Одна книга как карусель Threads: три идеи, для кого она и что попробовать на этой неделе." },
    be: { label: "Адна кніга", topic: "Адна кніга як карусель Threads: тры ідэі, для каго яна і што паспрабаваць на гэтым тыдні." },
  },
  {
    id: "money-month",
    en: { label: "Money month", topic: "A transparent creator month on Threads: what came in, what left, what surprised you, what you'll change." },
    ru: { label: "Деньги за месяц", topic: "Прозрачный месяц креатора в Threads: что пришло, что ушло, что удивило и что изменишь." },
    be: { label: "Грошы за месяц", topic: "Празрысты месяц крэатара ў Threads: што прыйшло, што сышло, што здзівіла і што зменіш." },
  },
  {
    id: "cut-costs",
    en: { label: "Cut three costs", topic: "Three costs to cut before you raise prices, written so a Threads reader can do one today." },
    ru: { label: "Срежь три расхода", topic: "Три расхода, которые стоит срезать до повышения цены, так чтобы читатель Threads сделал один сегодня." },
    be: { label: "Зрэж тры выдаткі", topic: "Тры выдаткі, якія варта зрэзаць да павышэння цаны, так каб чытач Threads зрабіў адну сёння." },
  },
  {
    id: "raise-price",
    en: { label: "Raise the price", topic: "How to announce a price change on Threads: why, who it affects, what stays, when it starts." },
    ru: { label: "Поднять цену", topic: "Как объявить новую цену в Threads: почему, кого касается, что остаётся и когда начинается." },
    be: { label: "Падняць цану", topic: "Як абвясціць новую цану ў Threads: чаму, каго датычыцца, што застаецца і калі пачынаецца." },
  },
  {
    id: "get-paid",
    en: { label: "Get paid", topic: "Payment terms that save the friendship: deposit, milestones, what happens if the scope moves." },
    ru: { label: "Чтобы платили", topic: "Условия оплаты, которые сохраняют отношения: депозит, этапы и что будет, если объём поедет." },
    be: { label: "Каб плацілі", topic: "Умовы аплаты, якія захоўваюць адносіны: дэпазіт, этапы і што будзе, калі аб'ём паедзе." },
  },
  {
    id: "scope",
    en: { label: "Scope creep", topic: "A Threads carousel on scope before the project starts: what's in, what's a change, how you say no." },
    ru: { label: "Расползание задачи", topic: "Карусель про объём до старта проекта: что входит, что уже изменение и как сказать нет." },
    be: { label: "Распаўзанне задачы", topic: "Карусель пра аб'ём да старту праекта: што ўваходзіць, што ўжо змена і як сказаць не." },
  },
  {
    id: "proposal",
    en: { label: "Short proposal", topic: "What a short proposal should include so a Threads reader can send one this afternoon." },
    ru: { label: "Короткое предложение", topic: "Что должно быть в коротком предложении, чтобы читатель Threads отправил его сегодня." },
    be: { label: "Кароткая прапанова", topic: "Што мусіць быць у кароткай прапанове, каб чытач Threads адправіў яе сёння." },
  },
  {
    id: "first-call",
    en: { label: "First call", topic: "Five questions for a discovery call, one per slide, plus what a good answer sounds like." },
    ru: { label: "Первый созвон", topic: "Пять вопросов для первого созвона, по слайду, и как звучит хороший ответ." },
    be: { label: "Першы званок", topic: "Пяць пытанняў для першага званка, па слайдзе, і як гучыць добры адказ." },
  },
  {
    id: "ask-proof",
    en: { label: "Ask for proof", topic: "How to ask for a testimonial people can actually quote on Threads: the prompt you send them." },
    ru: { label: "Попроси отзыв", topic: "Как попросить отзыв, который реально можно процитировать в Threads: текст, который ты им отправляешь." },
    be: { label: "Папрасі водгук", topic: "Як папрасіць водгук, які рэальна можна працытаваць у Threads: тэкст, які ты ім адпраўляеш." },
  },
  {
    id: "ugc-brief",
    en: { label: "Creator brief", topic: "A brief other creators can follow: the point, the do, the don't, the line they must keep." },
    ru: { label: "Бриф автору", topic: "Бриф, по которому другой автор реально снимет: суть, что делать, чего не делать, строка, которую нельзя терять." },
    be: { label: "Брыф аўтару", topic: "Брыф, па якім іншы аўтар рэальна здыме: сутнасць, што рабіць, чаго не рабіць, радок, які нельга губляць." },
  },
  {
    id: "tiny-community",
    en: { label: "Tiny community", topic: "Start a tiny community from Threads replies: the room, the rule, the first prompt." },
    ru: { label: "Маленькое сообщество", topic: "Как собрать маленькое сообщество из ответов в Threads: комната, правило, первый вопрос." },
    be: { label: "Маленькая супольнасць", topic: "Як сабраць маленькую супольнасць з адказаў у Threads: пакой, правіла, першае пытанне." },
  },
  {
    id: "office-hours",
    en: { label: "Office hours", topic: "Run office hours in the Threads replies: how you announce it, how long you stay, how you close." },
    ru: { label: "Часы ответов", topic: "Как провести часы ответов прямо в треде Threads: как анонсировать, сколько сидеть и как закрыть." },
    be: { label: "Гадзіны адказаў", topic: "Як правесці гадзіны адказаў прама ў трэдзе Threads: як анансаваць, колькі сядзець і як закрыць." },
  },
  {
    id: "seven-days",
    en: { label: "7-day challenge", topic: "A seven-day challenge for Threads: one action per day, small enough to finish, with a check-in question." },
    ru: { label: "Челлендж на 7 дней", topic: "Семидневный челлендж для Threads: одно действие в день, достаточно маленькое, чтобы доделать, и вопрос для отчёта." },
    be: { label: "Чэлендж на 7 дзён", topic: "Сямідзённы чэлендж для Threads: адно дзеянне ў дзень, дастаткова малое, каб дарабіць, і пытанне для справаздачы." },
  },
  {
    id: "template",
    en: { label: "Give a template", topic: "Give away a template on Threads and show how to use it in the same carousel." },
    ru: { label: "Отдай шаблон", topic: "Отдай шаблон в Threads и в той же карусели покажи, как им пользоваться." },
    be: { label: "Аддай шаблон", topic: "Аддай шаблон у Threads і ў той жа каруселі пакажы, як ім карыстацца." },
  },
  {
    id: "ship-check",
    en: { label: "Before you post", topic: "A checklist before you publish a Threads carousel: hook, proof, ask, typos, contrast, link." },
    ru: { label: "Перед публикацией", topic: "Чеклист перед публикацией карусели Threads: крючок, доказательство, просьба, опечатки, контраст, ссылка." },
    be: { label: "Перад публікацыяй", topic: "Чэкліст перад публікацыяй каруселі Threads: кручок, доказ, просьба, памылкі, кантраст, спасылка." },
  },
  {
    id: "qa-pass",
    en: { label: "Quality pass", topic: "A quality pass for a carousel: read it out loud, cut one slide, check the last line asks for a reply." },
    ru: { label: "Проверка качества", topic: "Проверка карусели: прочитай вслух, выкинь один слайд, проверь, что последняя строка просит ответ." },
    be: { label: "Праверка якасці", topic: "Праверка каруселі: прачытай услых, выкінь адзін слайд, правер, што апошні радок просіць адказ." },
  },
  {
    id: "one-idea",
    en: { label: "One idea, three posts", topic: "Turn one idea into a carousel, a text post, and a reply you can leave on someone else's thread." },
    ru: { label: "Одна идея, три поста", topic: "Одна идея как карусель, текстовый пост и ответ, который можно оставить в чужом треде." },
    be: { label: "Адна ідэя, тры пасты", topic: "Адна ідэя як карусель, тэкставы пост і адказ, які можна пакінуць у чужым трэдзе." },
  },
  {
    id: "batch-day",
    en: { label: "Batch afternoon", topic: "One afternoon that fills a week of Threads: capture, pick five, draft, schedule the replies you'll owe." },
    ru: { label: "День пакетом", topic: "Один день, который закрывает неделю Threads: собрать, выбрать пять, набросать и заложить ответы, которые будешь должен." },
    be: { label: "Дзень пакетам", topic: "Адзін дзень, які закрывае тыдзень Threads: сабраць, выбраць пяць, накідаць і закласьці адказы, якія будзеш вінен." },
  },
  {
    id: "three-pillars",
    en: { label: "Three pillars", topic: "Pick three content pillars so you stop staring at the Threads box: name them and give an example of each." },
    ru: { label: "Три опоры", topic: "Выбери три опоры контента, чтобы не смотреть в пустое поле Threads: назови их и дай пример каждой." },
    be: { label: "Тры апоры", topic: "Выберы тры апоры кантэнту, каб не глядзець у пустое поле Threads: назаві іх і дай прыклад кожнай." },
  },
  {
    id: "evergreen",
    en: { label: "Post it again", topic: "Which Threads posts to recycle every quarter, how to refresh the hook, and what to leave alone." },
    ru: { label: "Опубликуй снова", topic: "Какие посты Threads стоит повторять каждый квартал, как обновить первую строку и что не трогать." },
    be: { label: "Апублікуй зноў", topic: "Якія пасты Threads варта паўтараць кожны квартал, як абнавіць першы радок і што не чапаць." },
  },
  {
    id: "this-season",
    en: { label: "This season", topic: "A seasonal angle for your niche that isn't a holiday cliché: what changes now and the post to make." },
    ru: { label: "Этот сезон", topic: "Сезонный угол для ниши без праздничного клише: что меняется сейчас и какой пост из этого сделать." },
    be: { label: "Гэты сезон", topic: "Сезонны вугал для нішы без святочнага клішэ: што мяняецца зараз і які пост з гэтага зрабіць." },
  },
  {
    id: "local-angle",
    en: { label: "Make it local", topic: "Make a global topic local for Threads without shrinking it: the example, the name, the number from your city." },
    ru: { label: "Сделай локальным", topic: "Как сделать глобальную тему локальной для Threads и не сузить её: пример, имя, цифра из твоего города." },
    be: { label: "Зрабі лакальным", topic: "Як зрабіць глабальную тэму лакальнай для Threads і не звузіць яе: прыклад, імя, лічба з твайго горада." },
  },
  {
    id: "from-zero",
    en: { label: "From zero", topic: "A path for someone starting your niche from zero: the first week, the first public post, the first reply." },
    ru: { label: "С нуля", topic: "Путь для человека, который начинает твою нишу с нуля: первая неделя, первый публичный пост, первый ответ." },
    be: { label: "З нуля", topic: "Шлях для чалавека, які пачынае тваю нішу з нуля: першы тыдзень, першы публічны пост, першы адказ." },
  },
  {
    id: "skip-basics",
    en: { label: "Skip the basics", topic: "What intermediate Threads creators are tired of hearing, and the next-level point to post instead." },
    ru: { label: "Без азов", topic: "Что средним авторам Threads уже надоело слышать и какую мысль уровнем выше поставить вместо этого." },
    be: { label: "Без азоваў", topic: "Што сярэднім аўтарам Threads ужо надакучыла чуць і якую думку ўзроўнем вышэй паставіць замест гэтага." },
  },
  {
    id: "a-or-b",
    en: { label: "A or B", topic: "Option A vs option B for a choice your niche keeps making: who each is for and one recommendation." },
    ru: { label: "А или Б", topic: "Вариант А против Б в выборе, который твоя ниша делает постоянно: кому какой и одна рекомендация." },
    be: { label: "А ці Б", topic: "Варыянт А супраць Б у выбары, які твая ніша робіць пастаянна: каму які і адна рэкамендацыя." },
  },
  {
    id: "decide",
    en: { label: "Decide faster", topic: "A simple decision rule for a stuck point in your niche, shown on one real example." },
    ru: { label: "Решай быстрее", topic: "Простое правило решения для места, где ниша застревает, на одном живом примере." },
    be: { label: "Вырашай хутчэй", topic: "Простае правіла рашэння для месца, дзе ніша захрасае, на адным жывым прыкладзе." },
  },
  {
    id: "three-steps",
    en: { label: "Three steps", topic: "Name a 3-step model, walk through it, then show it on a real Threads example." },
    ru: { label: "Три шага", topic: "Назови модель из трёх шагов, пройди её и покажи на живом примере из Threads." },
    be: { label: "Тры крокі", topic: "Назаві мадэль з трох крокаў, прайдзі яе і пакажы на жывым прыкладзе з Threads." },
  },
  {
    id: "myth-truth",
    en: { label: "Myth, then truth", topic: "One common myth in your niche, the truth, and the habit that replaces it. End with a question." },
    ru: { label: "Миф и правда", topic: "Один частый миф в нише, правда и привычка вместо него. В конце — вопрос." },
    be: { label: "Міф і праўда", topic: "Адзін часты міф у нішы, праўда і звычка замест яго. У канцы — пытанне." },
  },
  {
    id: "year-bet",
    en: { label: "A 2026 bet", topic: "One prediction for your niche for the rest of 2026 and the move to make before it is obvious." },
    ru: { label: "Ставка на 2026", topic: "Один прогноз для ниши на остаток 2026 и ход, который стоит сделать, пока это не стало очевидным." },
    be: { label: "Стаўка на 2026", topic: "Адзін прагноз для нішы на рэшту 2026 і ход, які варта зрабіць, пакуль гэта не стала відавочным." },
  },
  {
    id: "signature",
    en: { label: "Signature post", topic: "The Threads post you should be known for: the claim, the proof you repeat, and the question you always ask." },
    ru: { label: "Фирменный пост", topic: "Пост Threads, по которому тебя должны узнавать: тезис, доказательство, которое ты повторяешь, и вопрос, который ты всегда задаёшь." },
    be: { label: "Фірмовы пост", topic: "Пост Threads, па якім цябе мусяць пазнаваць: тэзіс, доказ, які ты паўтараеш, і пытанне, якое ты заўсёды задаеш." },
  },
];

export function starterText(topic: StarterTopic, locale: string) {
  const key: AppLocale = isAppLocale(locale) ? locale : "ru";
  return topic[key];
}

/** Random ready topics for home chips / sample prompt cards. */
export function pickStarterPrompts(count = 4): StarterTopic[] {
  const pool = [...STARTER_TOPICS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = swap;
  }
  const n = Math.min(pool.length, Math.max(0, count));
  return pool.slice(0, n);
}
