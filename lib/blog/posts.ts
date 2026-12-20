import type { AppLocale } from "@/lib/i18n/config";

type Article = {
  title: string;
  intro: string;
  sections: [heading: string, text: string][];
};

type Post = {
  slug: string;
  cover: string;
  published: string;
  copy: Record<AppLocale, Article>;
};

export const posts: Post[] = [
  {
    slug: "first-carousel",
    cover: "/blog/blue-muse.webp",
    published: "2026-12-20",
    copy: {
      ru: {
        title: "Первая карусель в Deckva: от идеи до пяти слайдов",
        intro: "У вас есть мастерская керамики и десять фотографий чашек. Что показать человеку, который выбирает подарок?",
        sections: [
          ["Начните с вопроса покупателя", "«Новая коллекция» мало говорит о выборе. Попробуйте заголовок «Как выбрать чашку в подарок, если не знаешь любимый цвет?» Он сразу подсказывает, какие фотографии пригодятся."],
          ["Дайте чату короткий план", "В студии напишите: «Собери пять слайдов для мастерской керамики. Начни с вопроса о подарке. Дальше сравни размеры чашек, покажи ручку крупно и объясни разницу между матовой и глянцевой глазурью. Закончи памяткой для выбора». Добавьте реальные размеры вашей посуды."],
          ["Проверьте историю на холсте", "Уменьшите масштаб, чтобы увидеть все пять кадров. Если два соседних слайда выглядят одинаково, замените один общий план деталью. На последнем слайде дайте конкретную подсказку: «Для большого утреннего кофе ищите объём от 300 мл»."],
        ],
      },
      en: {
        title: "Your first Deckva carousel, from one idea to five slides",
        intro: "You run a pottery studio and have ten photos of mugs. What would help someone choose a gift?",
        sections: [
          ["Start with the buyer’s question", "“New collection” gives the reader little to work with. Try “How do you pick a mug as a gift if you don’t know their favorite color?” Now you have a reason to choose one photo over another."],
          ["Give chat a short outline", "In the studio, try: “Make five slides for a pottery workshop. Open with the gift question. Compare mug sizes, show a handle up close, then explain matte versus glossy glaze. End with a checklist.” Include the actual dimensions of your pieces."],
          ["Read the whole canvas", "Zoom out until all five frames fit. If two neighboring slides look alike, swap one wide shot for a detail. Give the reader a concrete tip to take away: “For a large morning coffee, look for a mug that holds at least 300 ml.”"],
        ],
      },
      be: {
        title: "Першая карусель у Deckva: ад ідэі да пяці слайдаў",
        intro: "У вас ёсць майстэрня керамікі і дзесяць фотаздымкаў кубкаў. Што паказаць чалавеку, які выбірае падарунак?",
        sections: [
          ["Пачніце з пытання пакупніка", "«Новая калекцыя» мала дапамагае з выбарам. Паспрабуйце загаловак «Як выбраць кубак у падарунак, калі не ведаеш любімага колеру?» Цяпер зразумела, якія здымкі спатрэбяцца."],
          ["Дайце чату кароткі план", "У студыі напішыце: «Збяры пяць слайдаў для майстэрні керамікі. Пачні з пытання пра падарунак. Параўнай памеры кубкаў, пакажы вушка буйным планам і растлумач розніцу паміж матавай і глянцавай палівай. У канцы дай памятку для выбару». Дадайце сапраўдныя памеры посуду."],
          ["Праверце гісторыю на палатне", "Паменшыце маштаб, каб убачыць усе пяць кадраў. Калі два суседнія слайды падобныя, замяніце адзін агульны план дэталлю. Напрыканцы дайце параду: «Для вялікай ранішняй кавы шукайце кубак аб’ёмам ад 300 мл»."],
        ],
      },
    },
  },
  {
    slug: "image-prompts",
    cover: "/blog/red-passage.webp",
    published: "2026-12-20",
    copy: {
      ru: {
        title: "Как написать промпт для обложки и оставить место под текст",
        intro: "Красивый пейзаж легко испортить заголовком, если солнце, деревья и буквы встречаются в одной точке. Спланируйте кадр до генерации.",
        sections: [
          ["Сначала разместите заголовок", "Наберите его в редакторе и посмотрите, где заканчивается самая длинная строка. Если текст занимает правую половину, сразу заложите туда спокойный фон без мелких деталей."],
          ["Опишите, где что находится", "Попробуйте такой запрос: «Красный закат над заливом. Тёмные скалы и два кипариса слева, маленькое жёлтое солнце у горизонта. Справа вверху ровное красное небо. Плотная гуашь, следы сухой кисти, без надписей». Теперь у каждого элемента есть своё место."],
          ["Исправляйте по одной детали", "Если пейзаж подошёл, но текст теряется, выделите изображение и попросите в чате: «Убери облака справа, сохрани цвет неба и скалы слева». Оставьте заголовок отдельным текстовым блоком, чтобы менять его без повторной генерации картинки."],
        ],
      },
      en: {
        title: "How to prompt for a cover with room for a headline",
        intro: "A landscape can fall apart as a cover when the sun, trees and type all compete for the same spot. Plan the composition before generating.",
        sections: [
          ["Place the title first", "Type it in the editor and see where the longest line ends. If the title takes up the right half, reserve that area for a quiet background with little detail."],
          ["Describe where things go", "Try this prompt: “Red sunset over a bay. Dark cliffs and two cypresses on the left, a small yellow sun near the horizon. Unbroken red sky in the upper right. Thick gouache, dry brush marks, no lettering.” Each element now has a place."],
          ["Change one detail at a time", "If the landscape works but the title gets lost, select the image and ask in chat: “Remove the clouds on the right. Keep the sky color and the cliffs on the left.” Keep the headline in a separate text block so you can edit it without regenerating the art."],
        ],
      },
      be: {
        title: "Як напісаць промпт для вокладкі і пакінуць месца для тэксту",
        intro: "Прыгожы краявід лёгка сапсаваць загалоўкам, калі сонца, дрэвы і літары збіраюцца ў адным месцы. Сплануйце кадр да генерацыі.",
        sections: [
          ["Спачатку размясціце загаловак", "Набярыце яго ў рэдактары і паглядзіце, дзе заканчваецца самы доўгі радок. Калі тэкст займае правую палову, пакіньце там спакойны фон без дробных дэталяў."],
          ["Апішыце размяшчэнне прадметаў", "Паспрабуйце такі запыт: «Чырвоны захад сонца над залівам. Цёмныя скалы і два кіпарысы злева, маленькае жоўтае сонца каля далягляду. Справа ўверсе чыстае чырвонае неба. Густая гуаш, сляды сухога пэндзля, без надпісаў». Цяпер кожны элемент мае сваё месца."],
          ["Змяняйце па адной дэталі", "Калі краявід падыходзіць, але тэкст губляецца, вылучыце выяву і папрасіце ў чаце: «Прыбяры воблакі справа, захавай колер неба і скалы злева». Пакіньце загаловак асобным тэкставым блокам, каб рэдагаваць яго без паўторнай генерацыі выявы."],
        ],
      },
    },
  },
  {
    slug: "brand-kit",
    cover: "/blog/glass-prism.webp",
    published: "2026-12-20",
    copy: {
      ru: {
        title: "Три цвета для бренд-кита: как распределить роли",
        intro: "Бирюзовый, тёмно-синий и лаймовый хорошо смотрятся рядом. Но какой из них взять для заголовка, а какой оставить для одной цифры?",
        sections: [
          ["Начните с самой длинной подписи", "Положите тёмно-синий текст на светлый бирюзовый фон. Проверьте на телефоне мелкую подпись под фотографией. Если приходится щуриться, осветлите фон или сделайте текст темнее."],
          ["Дайте акценту одну задачу", "На слайде о скидке выделите лаймовым только цену на тёмной плашке. Если тем же цветом отметить дату, стрелку и заголовок, цена перестанет выделяться. На следующем слайде акцент можно отдать другому важному числу."],
          ["Сохраните проверенную палитру", "Добавьте цвета и шрифты в бренд-кит студии. Соберите обложку, текстовый слайд и кадр с фотографией. Закройте логотип ладонью: по каким деталям видно, что все три кадра принадлежат одной серии?"],
        ],
      },
      en: {
        title: "Three colors, three jobs: building a brand kit",
        intro: "Turquoise, navy and lime look good together. Which one should carry the headline, and which should highlight a single number?",
        sections: [
          ["Start with the longest caption", "Put navy type on a light turquoise background. Check the small caption under a photo on your phone. If you have to squint, lighten the background or darken the type."],
          ["Give the accent one job", "On a sale slide, use lime only for the price on a dark panel. If the date, arrow and headline all get the same treatment, the price disappears. On the next slide the accent can move to another important figure."],
          ["Save the tested palette", "Add the colors and fonts to your studio brand kit. Make a cover, a text slide and a photo slide. Cover the logo with your hand. Which details still tell you these three frames belong to the same series?"],
        ],
      },
      be: {
        title: "Тры колеры для брэнд-кіта: як размеркаваць ролі",
        intro: "Бірузовы, цёмна-сіні і лаймавы добра глядзяцца разам. Які з іх узяць для загалоўка, а які пакінуць для адной лічбы?",
        sections: [
          ["Пачніце з самага доўгага подпісу", "Размясціце цёмна-сіні тэкст на светлым бірузовым фоне. Праверце на тэлефоне дробны подпіс пад здымкам. Калі даводзіцца прыплюшчваць вочы, зрабіце фон святлейшым або тэкст цямнейшым."],
          ["Дайце акцэнту адну задачу", "На слайдзе пра зніжку вылучыце лаймавым толькі цану на цёмным фоне. Калі тым жа колерам пазначыць дату, стрэлку і загаловак, цана згубіцца. На наступным слайдзе акцэнт можна перанесці на іншую важную лічбу."],
          ["Захавайце правераную палітру", "Дадайце колеры і шрыфты ў брэнд-кіт студыі. Збярыце вокладку, тэкставы слайд і кадр са здымкам. Прыкрыйце лагатып далонню: па якіх дэталях бачна, што ўсе тры кадры з адной серыі?"],
        ],
      },
    },
  },
  {
    slug: "canvas-rhythm",
    cover: "/blog/paper-rhythm.webp",
    published: "2026-12-20",
    copy: {
      ru: {
        title: "Ритм карусели: как увидеть всю историю на холсте",
        intro: "У каждого слайда по отдельности хороший макет, а к четвёртому уже хочется пролистать до конца. Часто дело в одинаковой плотности кадров.",
        sections: [
          ["Посмотрите на ряд издалека", "Уменьшите масштаб холста в Deckva до момента, когда слова уже не читаются. Где взгляд останавливается? Если перед вами пять похожих серых прямоугольников, отметьте самый важный из них."],
          ["Поставьте паузу перед главным", "Допустим, вы показываете ремонт комнаты. После двух кадров с планами и сметой поставьте фотографию окна во всю ширину с короткой подписью. Следом покажите результат с того же ракурса. Читателю будет легче заметить разницу."],
          ["Вернитесь к тексту", "Прочитайте только заголовки по порядку. Если переход непонятен без основного текста, уточните заголовок. Вместо «Свет» попробуйте «Как мы вернули в комнату дневной свет»."],
        ],
      },
      en: {
        title: "Carousel rhythm: read the whole story on the canvas",
        intro: "Each slide looks good on its own, yet by slide four you want to skip ahead. The frames might all be asking for the same amount of attention.",
        sections: [
          ["Step back from the sequence", "Zoom out on the Deckva canvas until you can no longer read the words. Where does your eye stop? If you see five similar gray rectangles, pick the one that matters most."],
          ["Pause before the reveal", "For a room renovation, follow two slides of plans and costs with a full-width photo of the window and a short caption. Then show the finished room from the same angle. The reader can spot the change immediately."],
          ["Come back to the words", "Read just the headlines in order. If the transition makes no sense without the body copy, make the headline more specific. Instead of “Light,” try “How we brought daylight back into the room.”"],
        ],
      },
      be: {
        title: "Рытм каруселі: як убачыць усю гісторыю на палатне",
        intro: "Кожны слайд паасобку выглядае добра, а на чацвёртым ужо хочацца прагартаць да канца. Часта справа ў аднолькавай насычанасці кадраў.",
        sections: [
          ["Паглядзіце на шэраг здалёк", "Паменшыце маштаб палатна ў Deckva настолькі, каб словы ўжо не чыталіся. Дзе спыняецца позірк? Калі перад вамі пяць падобных шэрых прамавугольнікаў, вызначце самы важны з іх."],
          ["Зрабіце паўзу перад галоўным", "Уявіце, што вы паказваеце рамонт пакоя. Пасля двух кадраў з планамі і каштарысам пастаўце здымак акна на ўсю шырыню з кароткім подпісам. Затым пакажыце вынік з таго ж ракурсу. Чытачу будзе лягчэй заўважыць розніцу."],
          ["Вярніцеся да тэксту", "Прачытайце толькі загалоўкі па парадку. Калі пераход незразумелы без асноўнага тэксту, удакладніце загаловак. Замест «Святло» паспрабуйце «Як мы вярнулі ў пакой дзённае святло»."],
        ],
      },
    },
  },
  {
    slug: "export-formats",
    cover: "/blog/ink-roller.webp",
    published: "2026-12-20",
    copy: {
      ru: {
        title: "PNG, архив или ссылка: как передать готовую работу",
        intro: "Редактору нужен файл для публикации, заказчику — превью, а коллеге — возможность сделать свою версию. В Deckva для этого есть разные способы.",
        sections: [
          ["Один слайд или вся серия", "Сохраните проект и выберите нужные фреймы для экспорта. Один кадр скачивается как PNG, несколько — в ZIP-архиве. Распакуйте его до загрузки в соцсеть и проверьте, что первой идёт обложка."],
          ["Согласование по ссылке", "Если текст ещё меняется, отправьте ссылку на проект и проверьте настройки доступа. Попросите указывать номер слайда и первые слова строки: так замечание «исправить дату» будет проще найти."],
          ["Публикация в сообществе", "Публикуйте работу в общей ленте только после согласования. Первый слайд станет обложкой. Уберите из видимых фреймов служебные заметки и проверьте описание. Другие пользователи смогут создать свою версию, сохранив ваш оригинал."],
        ],
      },
      en: {
        title: "PNG, ZIP or a link: how to hand off a finished project",
        intro: "An editor needs a file to post, a client needs a preview, and a teammate might want to make a version of their own. Deckva has a different option for each.",
        sections: [
          ["One slide or the whole set", "Save the project and select the frames to export. A single frame downloads as a PNG. Several come in a ZIP archive. Unpack it before uploading to a social platform and check that the cover comes first."],
          ["A link for review", "If the copy is still changing, send a project link and check the access settings. Ask reviewers to include the slide number and the first words of the line. That makes a comment like “fix the date” much easier to act on."],
          ["Publishing to the community", "Wait for approval before publishing to the public feed. The first slide becomes the cover. Remove internal notes from visible frames and check the description. Other people can make their own version while your original stays intact."],
        ],
      },
      be: {
        title: "PNG, архіў ці спасылка: як перадаць гатовую працу",
        intro: "Рэдактару патрэбны файл для публікацыі, замоўцу — папярэдні прагляд, а калегу — магчымасць зрабіць сваю версію. У Deckva для гэтага ёсць розныя спосабы.",
        sections: [
          ["Адзін слайд ці ўся серыя", "Захавайце праект і выберыце патрэбныя фрэймы для экспарту. Адзін кадр спампоўваецца як PNG, некалькі — у ZIP-архіве. Распакуйце яго перад загрузкай у сацсетку і праверце, што вокладка ідзе першай."],
          ["Узгадненне па спасылцы", "Калі тэкст яшчэ змяняецца, дашліце спасылку на праект і праверце налады доступу. Папрасіце пазначаць нумар слайда і першыя словы радка: так будзе лягчэй знайсці, дзе менавіта трэба «выправіць дату»."],
          ["Публікацыя ў супольнасці", "Публікуйце працу ў агульнай стужцы толькі пасля ўзгаднення. Першы слайд стане вокладкай. Прыбярыце з бачных фрэймаў службовыя нататкі і праверце апісанне. Іншыя людзі змогуць стварыць сваю версію, а ваш арыгінал застанецца без змен."],
        ],
      },
    },
  },
  {
    slug: "product-photos",
    cover: "/blog/pear-study.webp",
    published: "2026-12-20",
    copy: {
      ru: {
        title: "Как собрать серию из одной фотографии товара",
        intro: "Один снимок может показать форму, фактуру и масштаб. Для этого понадобятся три разных кадрирования и одна постоянная точка отсчёта.",
        sections: [
          ["Покажите предмет целиком", "Возьмём снимок двух груш на белой бумаге. На обложке оставьте обе груши, край листа и падающую тень. По ним читатель поймёт, как расположены предметы и откуда идёт свет."],
          ["Приблизьте важную деталь", "Добавьте ту же фотографию в следующий фрейм и укрупните участок, где зелёный цвет переходит в жёлтый. Подпись может объяснить, как меняется оттенок при созревании. Проверьте резкость на полном размере: сильное увеличение выдаёт нехватку деталей."],
          ["Сохраните ориентир для сравнения", "На третьем слайде покажите обе груши рядом, оставив узкую полоску белого листа. Сохраните направление света и положение подписи. Так читатель сможет сравнить плоды, не тратя время на то, чтобы заново разобраться в кадре."],
        ],
      },
      en: {
        title: "How to build a series from one product photo",
        intro: "One photograph can show shape, texture and scale. Give it three different crops and keep one visual reference point.",
        sections: [
          ["Show the whole subject", "Take a photo of two pears on white paper. On the cover, keep both pears, the edge of the sheet and the cast shadow. Together they tell the reader how the objects sit and where the light comes from."],
          ["Move in on a detail", "Add the same photo to the next frame and enlarge the area where green turns to yellow. A caption might explain how the color changes as the fruit ripens. Check sharpness at full size: a tight crop can reveal a lack of detail."],
          ["Keep a point of reference", "On the third slide, show both pears side by side with a narrow strip of white paper. Keep the light direction and caption position consistent. The reader can compare the fruit without having to work out the scene again."],
        ],
      },
      be: {
        title: "Як сабраць серыю з аднаго фотаздымка тавару",
        intro: "Адзін здымак можа паказаць форму, фактуру і маштаб. Для гэтага спатрэбяцца тры варыянты кадравання і адзін нязменны арыенцір.",
        sections: [
          ["Пакажыце прадмет цалкам", "Возьмем здымак дзвюх груш на белай паперы. На вокладцы пакіньце абедзве грушы, край аркуша і цень. Па іх чытач зразумее, як размешчаныя прадметы і адкуль падае святло."],
          ["Наблізьце важную дэталь", "Дадайце той жа здымак у наступны фрэйм і павялічце ўчастак, дзе зялёны колер пераходзіць у жоўты. Подпіс можа растлумачыць, як змяняецца адценне пры выспяванні. Праверце рэзкасць у поўным памеры: пры моцным павелічэнні бачны недахоп дэталяў."],
          ["Захавайце арыенцір для параўнання", "На трэцім слайдзе пакажыце абедзве грушы побач, пакінуўшы вузкую палоску белай паперы. Захавайце кірунак святла і месца подпісу. Так чытач зможа параўнаць плады, не вывучаючы кадр нанова."],
        ],
      },
    },
  },
];
