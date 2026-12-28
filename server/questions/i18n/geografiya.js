// davlat va poytaxt: o'zbekcha | ruscha | inglizcha
const PLACES = `
O'zbekiston|Узбекистан|Uzbekistan;Toshkent|Ташкент|Tashkent;Qozog'iston|Казахстан|Kazakhstan;Ostona|Астана|Astana;Qirg'iziston|Кыргызстан|Kyrgyzstan;Bishkek|Бишкек|Bishkek;Tojikiston|Таджикистан|Tajikistan;Dushanbe|Душанбе|Dushanbe
Turkmaniston|Туркменистан|Turkmenistan;Ashxobod|Ашхабад|Ashgabat;Afg'oniston|Афганистан|Afghanistan;Kobul|Кабул|Kabul;Turkiya|Турция|Turkey;Anqara|Анкара|Ankara;Xitoy|Китай|China;Pekin|Пекин|Beijing
Yaponiya|Япония|Japan;Tokio|Токио|Tokyo;Janubiy Koreya|Южная Корея|South Korea;Seul|Сеул|Seoul;Hindiston|Индия|India;Nyu-Dehli|Нью-Дели|New Delhi;Eron|Иран|Iran;Tehron|Тегеран|Tehran
Rossiya|Россия|Russia;Moskva|Москва|Moscow;Germaniya|Германия|Germany;Berlin|Берлин|Berlin;Fransiya|Франция|France;Parij|Париж|Paris;Italiya|Италия|Italy;Rim|Рим|Rome
Ispaniya|Испания|Spain;Madrid|Мадрид|Madrid;Buyuk Britaniya|Великобритания|United Kingdom;London|Лондон|London;Ukraina|Украина|Ukraine;Kiyev|Киев|Kyiv;Polsha|Польша|Poland;Varshava|Варшава|Warsaw
Misr|Египет|Egypt;Qohira|Каир|Cairo;AQSH|США|USA;Vashington|Вашингтон|Washington;Saudiya Arabistoni|Саудовская Аравия|Saudi Arabia;Ar-Riyod|Эр-Рияд|Riyadh;Gretsiya|Греция|Greece;Afina|Афины|Athens
Pokiston|Пакистан|Pakistan;Islomobod|Исламабад|Islamabad;Indoneziya|Индонезия|Indonesia;Jakarta|Джакарта|Jakarta;Tailand|Таиланд|Thailand;Bangkok|Бангкок|Bangkok;Vyetnam|Вьетнам|Vietnam;Hanoy|Ханой|Hanoi;Iroq|Ирак|Iraq;Bag'dod|Багдад|Baghdad
Suriya|Сирия|Syria;Damashq|Дамаск|Damascus;Mo'g'uliston|Монголия|Mongolia;Ulan-Bator|Улан-Батор|Ulaanbaatar;Malayziya|Малайзия|Malaysia;Kuala-Lumpur|Куала-Лумпур|Kuala Lumpur;Filippin|Филиппины|Philippines;Manila|Манила|Manila
Ozarbayjon|Азербайджан|Azerbaijan;Boku|Баку|Baku;Gruziya|Грузия|Georgia;Tbilisi|Тбилиси|Tbilisi;Armaniston|Армения|Armenia;Yerevan|Ереван|Yerevan;Livan|Ливан|Lebanon;Bayrut|Бейрут|Beirut;Qatar|Катар|Qatar;Doha|Доха|Doha
Portugaliya|Португалия|Portugal;Lissabon|Лиссабон|Lisbon;Niderlandiya|Нидерланды|Netherlands;Amsterdam|Амстердам|Amsterdam;Belgiya|Бельгия|Belgium;Bryussel|Брюссель|Brussels;Avstriya|Австрия|Austria;Vena|Вена|Vienna
Shveytsariya|Швейцария|Switzerland;Bern|Берн|Bern;Shvetsiya|Швеция|Sweden;Stokgolm|Стокгольм|Stockholm;Norvegiya|Норвегия|Norway;Oslo|Осло|Oslo;Finlandiya|Финляндия|Finland;Xelsinki|Хельсинки|Helsinki
Daniya|Дания|Denmark;Kopengagen|Копенгаген|Copenhagen;Chexiya|Чехия|Czechia;Praga|Прага|Prague;Vengriya|Венгрия|Hungary;Budapesht|Будапешт|Budapest;Ruminiya|Румыния|Romania;Buxarest|Бухарест|Bucharest
Bolgariya|Болгария|Bulgaria;Sofiya|София|Sofia;Serbiya|Сербия|Serbia;Belgrad|Белград|Belgrade;Irlandiya|Ирландия|Ireland;Dublin|Дублин|Dublin;Belarus|Беларусь|Belarus;Minsk|Минск|Minsk
Marokash|Марокко|Morocco;Rabot|Рабат|Rabat;Jazoir|Алжир|Algeria;Tunis|Тунис|Tunisia;Keniya|Кения|Kenya;Nayrobi|Найроби|Nairobi;Kanada|Канада|Canada;Ottava|Оттава|Ottawa;Meksika|Мексика|Mexico;Mexiko|Мехико|Mexico City;Kuba|Куба|Cuba;Gavana|Гавана|Havana
Braziliya|Бразилия|Brazil;Brazilia|Бразилиа|Brasília;Argentina|Аргентина|Argentina;Buenos-Ayres|Буэнос-Айрес|Buenos Aires;Chili|Чили|Chile;Santyago|Сантьяго|Santiago
Nepal|Непал|Nepal;Katmandu|Катманду|Kathmandu;Bangladesh|Бангладеш|Bangladesh;Dakka|Дакка|Dhaka;Myanma|Мьянма|Myanmar;Naypyido|Нейпьидо|Naypyidaw;Laos|Лаос|Laos;Vyentyan|Вьентьян|Vientiane;Kambodja|Камбоджа|Cambodia;Pnompen|Пномпень|Phnom Penh
Butan|Бутан|Bhutan;Tximpxu|Тхимпху|Thimphu;Ummon|Оман|Oman;Maskat|Маскат|Muscat;Iordaniya|Иордания|Jordan;Ammon|Амман|Amman;Bahrayn|Бахрейн|Bahrain;Manama|Манама|Manama
Estoniya|Эстония|Estonia;Tallin|Таллин|Tallinn;Latviya|Латвия|Latvia;Riga|Рига|Riga;Litva|Литва|Lithuania;Vilnyus|Вильнюс|Vilnius;Slovakiya|Словакия|Slovakia;Bratislava|Братислава|Bratislava
Sloveniya|Словения|Slovenia;Lyublyana|Любляна|Ljubljana;Xorvatiya|Хорватия|Croatia;Zagreb|Загреб|Zagreb;Albaniya|Албания|Albania;Tirana|Тирана|Tirana;Islandiya|Исландия|Iceland;Reykyavik|Рейкьявик|Reykjavik;Moldova|Молдова|Moldova;Kishinyov|Кишинёв|Chisinau
Nigeriya|Нигерия|Nigeria;Abuja|Абуджа|Abuja;Efiopiya|Эфиопия|Ethiopia;Addis-Abeba|Аддис-Абеба|Addis Ababa;Gana|Гана|Ghana;Akkra|Аккра|Accra;Senegal|Сенегал|Senegal;Dakar|Дакар|Dakar;Sudan|Судан|Sudan;Xartum|Хартум|Khartoum
Liviya|Ливия|Libya;Tripoli|Триполи|Tripoli;Angola|Ангола|Angola;Luanda|Луанда|Luanda;Zambiya|Замбия|Zambia;Lusaka|Лусака|Lusaka;Zimbabve|Зимбабве|Zimbabwe;Xarare|Хараре|Harare;Madagaskar|Мадагаскар|Madagascar;Antananarivu|Антананариву|Antananarivo;Somali|Сомали|Somalia;Mogadisho|Могадишо|Mogadishu
Peru|Перу|Peru;Lima|Лима|Lima;Kolumbiya|Колумбия|Colombia;Bogota|Богота|Bogotá;Venesuela|Венесуэла|Venezuela;Karakas|Каракас|Caracas;Ekvador|Эквадор|Ecuador;Kito|Кито|Quito
Urugvay|Уругвай|Uruguay;Montevideo|Монтевидео|Montevideo;Paragvay|Парагвай|Paraguay;Asunson|Асунсьон|Asunción;Yamayka|Ямайка|Jamaica;Kingston|Кингстон|Kingston;Panama|Панама|Panama
Avstraliya|Австралия|Australia;Kanberra|Канберра|Canberra;Yangi Zelandiya|Новая Зеландия|New Zealand;Vellington|Веллингтон|Wellington;Fiji|Фиджи|Fiji;Suva|Сува|Suva
Osiyo|Азия|Asia;Yevropa|Европа|Europe;Afrika|Африка|Africa;Shimoliy Amerika|Северная Америка|North America;Janubiy Amerika|Южная Америка|South America`;
export default [
  ...PLACES.trim().split(/[;\n]/).map((s) => s.split('|')),
  ['{0} davlatining poytaxti qaysi shahar?', 'Какой город — столица этой страны: {0}?', 'What is the capital of {0}?'],
  ['{0} qaysi davlatning poytaxti?', 'Столицей какой страны является {0}?', '{0} is the capital of which country?'],
  ["Quyidagi davlatlardan qaysi biri {0} qit'asida joylashgan?", 'Какая из этих стран расположена в части света «{0}»?', 'Which of these countries is in {0}?'],
  ['Quyidagi davlatlardan qaysi biri Okeaniyada joylashgan?', 'Какая из этих стран расположена в Океании?', 'Which of these countries is in Oceania?'],
  ['Quyidagi davlatlardan qaysi birining maydoni eng katta?', 'У какой из этих стран самая большая площадь?', 'Which of these countries has the largest area?'],
  ['Quyidagi davlatlardan qaysi birining maydoni eng kichik?', 'У какой из этих стран самая маленькая площадь?', 'Which of these countries has the smallest area?'],
  ["Tog' etagida harorat {0#} °C. {1#} m balandlikda harorat qancha bo'ladi? (har 1000 m da 6 °C pasayadi)", 'У подножия горы {0} °C. Какая температура на высоте {1} м? (на каждые 1000 м она падает на 6 °C)', 'It is {0} °C at the foot of a mountain. What is the temperature at {1} m? (it drops 6 °C every 1000 m)'],
  ['Masshtabi {0} xaritada masofa {1#} sm. Haqiqiy masofa qancha?', 'На карте масштаба {0} расстояние равно {1} см. Каково реальное расстояние?', 'On a {0} map the distance is {1} cm. What is the real distance?'],
  ['Hududning maydoni {0#} ming km², aholisi {1#} mln kishi. Aholi zichligi taxminan qancha?', 'Площадь территории {0} тыс. км², население {1} млн человек. Какова примерная плотность населения?', 'An area of {0} thousand km² has {1} million people. What is the approximate population density?'],
  ['Ikki joyning uzunligi (meridiani) bir-biridan {0#}° ga farq qiladi. Ularning mahalliy vaqti necha soatga farq qiladi?', 'Долгота двух мест отличается на {0}°. На сколько часов отличается их местное время?', 'The longitudes of two places differ by {0}°. By how many hours does their local time differ?'],
];
