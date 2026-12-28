const words = (text) => text.trim().split(/[;\n]/).map((s) => s.split('|'));
export default [
  ...words(`dushanba|понедельник|Monday;seshanba|вторник|Tuesday;chorshanba|среда|Wednesday;payshanba|четверг|Thursday;juma|пятница|Friday;shanba|суббота|Saturday;yakshanba|воскресенье|Sunday
Ali|Али|Ali;Vali|Вали|Vali;Nodira|Нодира|Nodira;Jasur|Жасур|Jasur;Laylo|Лайло|Laylo;Bekzod|Бекзод|Bekzod;Malika|Малика|Malika;Sardor|Сардор|Sardor;Zuhra|Зухра|Zuhra;Temur|Темур|Temur;Dilnoza|Дилноза|Dilnoza;Otabek|Отабек|Otabek
olma|яблоко|apple;nok|груша|pear;uzum|виноград|grapes;anor|гранат|pomegranate;gilos|черешня|cherry;shaftoli|персик|peach;anjir|инжир|fig
bo'ri|волк|wolf;tulki|лиса|fox;sher|лев|lion;ayiq|медведь|bear;quyon|кролик|rabbit;fil|слон|elephant;ot|лошадь|horse
avtobus|автобус|bus;poyezd|поезд|train;samolyot|самолёт|plane;kema|корабль|ship;velosiped|велосипед|bicycle;tramvay|трамвай|tram
ko'ylak|рубашка|shirt;shim|брюки|trousers;palto|пальто|coat;kurtka|куртка|jacket;yubka|юбка|skirt;kostyum|костюм|suit
dutor|дутар|dutar;rubob|рубаб|rubab;doira|дойра|doira drum;skripka|скрипка|violin;gitara|гитара|guitar;pianino|пианино|piano
qozon|казан|cauldron;tova|сковорода|frying pan;kosa|миска|bowl;qoshiq|ложка|spoon;cho'mich|половник|ladle;choynak|чайник|teapot
tovuq|куры|chickens;mushuk|кошки|cats;o'rgimchak|пауки|spiders;chumoli|муравьи|ants;baland|высокий|tallest;past|низкий|shortest
zumlar|зумы|zums;tiklar|тики|tiks;borlar|боры|bors;nuklar|нуки|nuks;mirtlar|мирты|mirts;pavlar|павы|pavs;dallar|даллы|dals;shoklar|шоки|shoks;velmalar|вельмы|velmas;gurdlar|гурды|gurds
zum|зумы|zums;tik|тики|tiks;bor|боры|bors;nuk|нуки|nuks;mirt|мирты|mirts;pav|павы|pavs;dal|даллы|dals;shok|шоки|shoks;velma|вельмы|velmas;gurd|гурды|gurds`),
  ["Aniqlab bo'lmaydi", 'Нельзя определить', 'It cannot be determined'],
  ['Qatorni davom ettiring: {0}, ?', 'Продолжите ряд: {0}, ?', 'Continue the sequence: {0}, ?'],
  ["Qaysi so'z ortiqcha?", 'Какое слово лишнее?', 'Which word is the odd one out?'],
  ["Bugun {0w}. {1#} kundan keyin qaysi kun bo'ladi?", 'Сегодня {0}. Какой день будет через {1:день|дня|дней}?', 'Today is {0}. What day will it be in {1:day|days}?'],
  ['{0w} {1w}dan baland, {1w} {2w}dan baland. Eng {3w} kim?', '{0} выше, чем {1}, а {1} выше, чем {2}. Кто самый {3}?', '{0} is taller than {1}, and {1} is taller than {2}. Who is the {3}?'],
  ["{0#} ta {1w} va {2#} ta kaptarning jami nechta oyog'i bor?", 'Сколько всего ног, если есть {1} ({0}) и голуби ({2})?', 'How many legs do {0} {1} and {2} pigeons have in total?'],
  ["{0w} {1#} yoshda, {2w} undan {3#} marta katta. {4#} yildan keyin {2w} necha yoshda bo'ladi?", 'Возраст: {0} — {1:год|года|лет}, {2} старше в {3} раза. Сколько лет будет {2} через {4:год|года|лет}?', '{0} is {1} years old and {2} is {3} times older. How old will {2} be in {4} years?'],
  ["Lotin alifbosida {0w} → {1w} bo'lsa, {2w} → ?", 'Если в латинском алфавите {0} → {1}, то {2} → ?', 'If {0} → {1} in the Latin alphabet, then {2} → ?'],
  ['{0#} ta mushuk {0#} ta sichqonni {1#} daqiqada tutadi. {2#} ta mushuk {2#} ta sichqonni necha daqiqada tutadi?', 'Кошки ({0}) ловят {0:мышь|мыши|мышей} за {1:минуту|минуты|минут}. За сколько минут {2} кошек поймают {2} мышей?', '{0} cats catch {0} mice in {1} minutes. In how many minutes do {2} cats catch {2} mice?'],
  ["{0#} kishi uchrashib, har biri boshqalar bilan bir martadan qo'l berib ko'rishdi. Jami nechta qo'l berish bo'ldi?", 'Встретились {0} человек, и каждый пожал руку каждому один раз. Сколько было рукопожатий?', '{0} people met and each shook hands once with everyone else. How many handshakes were there?'],
  ['Soat {0w} da soat va minut millari orasidagi kichik burchak necha gradus?', 'Сколько градусов в меньшем угле между часовой и минутной стрелками в {0}?', 'What is the smaller angle in degrees between the clock hands at {0}?'],
  ['{0w} ishni {1#} soatda, {2w} esa {3#} soatda bajaradi. Birga necha soatda bajarishadi?', '{0} выполняет работу за {1} ч, а {2} — за {3} ч. За сколько часов они сделают её вместе?', '{0} does a job in {1} hours and {2} does it in {3} hours. How many hours do they need together?'],
  ["{0} Qaysi xulosa aniq to'g'ri?", '{0} Какой вывод точно верен?', '{0} Which conclusion is certainly true?'],
  ['Barcha {0w} {1w}dir. Barcha {1w} {2w}dir.', 'Все {0} — {1}. Все {1} — {2}.', 'All {0} are {1}. All {1} are {2}.'],
  ['Barcha {0w} {1w}dir. Hech bir {2w} {3w} qatoriga kirmaydi.', 'Все {0} — {1}. Никакие {2} не {3}.', 'All {0} are {1}. No {2} are {3}.'],
  ['Barcha {0w} {1w}dir', 'Все {0} — {1}', 'All {0} are {1}'],
  ['Hech bir {0w} {1w} qatoriga kirmaydi', 'Никакие {0} не {1}', 'No {0} are {1}'],
  ["Ba'zi {0w} {1w}dir", 'Некоторые {0} — {1}', 'Some {0} are {1}'],
  ["Ota o'g'lidan {0#} marta katta. {1#} yildan keyin u o'g'lidan 2 marta katta bo'ladi. O'g'il hozir necha yoshda?", 'Отец старше сына в {0} раза. Через {1:год|года|лет} он будет старше сына в 2 раза. Сколько лет сыну сейчас?', 'A father is {0} times as old as his son. In {1} years he will be twice as old as his son. How old is the son now?'],
  ["Qutida {0#} xil rangda, har biridan {1#} tadan shar bor. Kamida {2#} tasi bir xil rangda bo'lishi uchun, qaramasdan eng kami nechta shar olish kerak?", 'В ящике шары {0} цветов, каждого цвета по {1} шт. Сколько шаров нужно вынуть не глядя, чтобы хотя бы {2} были одного цвета?', 'A box has balls of {0} colours, {1} of each. How many must you take without looking to be sure at least {2} have the same colour?'],
  ["Shilliqqurt {0#} m ustunga chiqmoqda: kunduzi {1#} m ko'tariladi, kechasi {2#} m sirg'alib tushadi. Nechanchi kuni tepaga yetadi?", 'Улитка ползёт на столб высотой {0} м: днём поднимается на {1} м, ночью сползает на {2} м. На какой день она доберётся до верха?', 'A snail climbs a {0} m pole: up {1} m by day, down {2} m by night. On which day does it reach the top?'],
];
