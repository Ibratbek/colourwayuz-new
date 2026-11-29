/* Общие данные для всех языков: фото, контакты, структура работ и направлений.
   Тексты — в lang.ru.js / lang.uz.js / lang.en.js.
   Источники фактов: colourway.uz, презентация и брендбук Colour Way, фото компании. */
window.CW_BASE = {
  IMG: {"hero":[3024,1854,[800,1280,1920,2400]],"hero-m":[3024,3064,[600,900,1200]],"bovard":[2250,2550,[600,1000]],"bovard-in":[2250,3000,[600,1000]],"aker":[3000,2250,[600,1000,1600]],"aker-print":[3000,2250,[600,1000]],"durable":[3000,2250,[600,1000,1600]],"milliy":[3000,2250,[600,1000,1600]],"premier":[3000,2250,[600,1000,1600]],"baraka":[2250,2250,[600,1000]],"baraka2":[2250,3000,[600,1000]],"docmed":[3000,2250,[600,1000]],"medantal":[3000,2250,[600,1000]],"vitros-car":[3000,2250,[600,1000,1600]],"vitros-car2":[3000,2250,[600,1000]],"munisa":[3000,2250,[600,1000,1600]],"coca-rack":[2280,2138,[600,1000]],"coca-stand":[2280,2205,[600,1000]],"doshirak":[2280,2205,[600,1000]],"mdew":[2250,3000,[600,1000]],"lounge":[3000,2250,[600,1000,1600]],"reception":[3000,2250,[600,1000,1600]],"credit-rec":[3000,2250,[600,1000]],"credit":[3000,2250,[600,1000]],"plate":[2100,2250,[600]],"award":[3000,2250,[600,1000]],"pens":[3000,2250,[600,1000]],"adrenaline":[3000,2000,[600,1000]],"asu":[3200,2174,[600,1000,1600]],"dstone":[3000,2250,[600,1000]],"mirposudy":[3200,2133,[600,1000]],"perfetto":[3000,2000,[600,1000]],"lola":[3000,2115,[600,1000]],"samar":[3000,2000,[600,1000]],"mq":[2300,1840,[600,1000]],"silkway":[2000,1333,[600,1000,1600]],"moderncity":[2400,1874,[600,1000]],"kindschool":[1600,900,[600,1000]],"chery":[1920,1536,[600,1000]],"dahua":[3000,2340,[600,1000,1600]],"royalagro2":[1280,960,[600,1000]],"globalschool":[3024,3709,[600,1000]],"mtdew-col":[2362,2953,[600,1000,1600]],"nutrilak":[2990,3543,[600,1000]],"pepsi-rack":[2953,3543,[600,1000]],"tsu":[3200,2078,[600,1000]],"bezone":[3200,2346,[600,1000]],"gg17":[3200,2133,[600,1000,1600]],"pepsi-kiosk":[3200,2133,[600,1000,1600]],"pepsi-cup":[3200,2133,[600,1000]],"chery-show":[1920,1792,[600,1000,1600]],"pepsi-house":[1920,2253,[600,1000]],"pepsi-win":[3000,2000,[600,1000,1600]],"makro":[3000,2870,[600,1000]],"snickers-wall":[3200,2133,[600,1000]],"lipton":[2500,2300,[600,1000]],"hobbyklass":[3200,2133,[600,1000]],"amirsoy":[1920,2560,[600,1000]],"pepsi-pucks":[3200,2346,[600,1000,1600]],"globalgw":[3200,2400,[600,1000]],"fotoplyus":[3200,2346,[600,1000]],"clixfloor":[3200,2240,[600,1000]],"marss":[2953,3071,[600,1000,1600]],"weber":[3200,2400,[600,1000]],"academy":[3200,2400,[600,1000]],"thermos":[3200,2462,[600,1000]],"ozagro":[3200,2133,[600,1000]],"kadastr":[3200,2133,[600,1000,1600]],"pictos":[2500,2000,[600,1000]],"housenum":[2448,3300,[600,1000]],"navwomen":[2500,3000,[600,1000]],"parksign":[2657,3543,[600,1000]],"hang-hobby":[3200,2400,[600,1000]],"hang-mir":[3200,2400,[600,1000]],"badges":[3000,2000,[600,1000]],"iwash":[960,1160,[600,960]],"petal":[600,800,[600]],"europol":[600,771,[600]]},
  langs: [['ru','RU'],['uz','UZ'],['en','EN']],
  // первый экран: [десктоп, мобильный, проект для подписи, кадрирование]
  heroSlides: [['hero','hero-m','bovard','50% 30%'],['h-aker','h-aker-m','aker','50% 40%'],['h-showroom','h-showroom-m','','50% 50%','heroShow'],['h-reception','h-reception-m','reception','50% 50%'],['h-lounge','h-lounge-m','lounge','50% 60%'],['h-premier','h-premier-m','premier','60% 50%'],['h-milliy','h-milliy-m','milliy','40% 50%']],
  heroSizes: { d:[800,1280,1920,2400], m:[600,900,1200] },
  phone: '+998 78 555 02 03', phoneHref: 'tel:+998785550203',
  telegram: 'colourway_CRM', telegramHref: 'https://t.me/colourway_CRM', email: 'info@colourway.uz',
  mapHref: 'https://yandex.uz/maps/10335/tashkent/?ll=69.381510%2C41.351522&mode=routes&rtext=~41.351214%2C69.381357&rtt=auto&ruri=~ymapsbm1%3A%2F%2Forg%3Foid%3D112859057297&z=18.24',
  hours: [{days:[1,2,3,4,5], from:9, to:18}, {days:[6], from:9, to:16}],
  logos: [['coke','Coca-Cola',48],['pepsi','Pepsi',70],['mars','Mars',44],['ichnya','Ichnya',65],['kfc','KFC',48],['danone','Danone',48],['chernogolovka','Chernogolovka',52],['lipton','Lipton',54],['snickers','Snickers',42],['nutrilak','Nutrilak',43],['dilmah','Dilmah',70],['mobiuz','Mobiuz',39],['doshirak','Doshirak',62],['adler','Adler',50],['uzum','Uzum',46],['sting','Sting',39],['imzo','Imzo',54],['infaprim','Infaprim',42],['rayxon','Rayhon',43],['rush','Adrenaline Rush',70],['magic-city','Magic City',70]],
  // направления = посадочные под Google Ads; size: big — крупная карточка на главной
  // art — фирменная иллюстрация, пока нет фото направления
  // онлайн-заказ (конструктор). Ставки — из репозитория stayler1231/work, подтвердить перед запуском
  order: {
    rates: { banner:40000, banner_frame:80000, sign:50000, badge:40000 }, // сум: баннеры — за м², табличка и бейдж — за штуку
    signSizes: ['30x12', '30x15'],
    badgeSize: [7, 3],          // см, только для пропорций эскиза
    maxItems: 5, maxQty: 100, photoMaxMB: 5,
    img: { banner:'lipton', banner_frame:'hobbyklass', sign:'kadastr', badge:'badges', custom:'dahua' },
    presets: { banner:[[3,1],[6,3],[2,1],[1,2]], banner_frame:[[2,1],[3,1],[1,0.6],[0.6,1.6]] }
  },
  services: [
    { id:'vyveski', route:'vyveski', path:'/vyveski-i-obemnye-bukvy/', img:'aker', size:'big' },
    { id:'mebel', route:'mebel', path:'/mebel-i-torgovoe-oborudovanie/', img:'reception' },
    { id:'kryshnye', route:'kryshnye-konstrukcii', path:'/kryshnye-konstrukcii/', img:'dahua' },
    { id:'stely', route:'stely', path:'/stely-i-pilony/', img:'iwash' },
    { id:'stendy', route:'vystavochnye-stendy', path:'/vystavochnye-stendy/', img:'royalagro2' },
    { id:'posm', route:'posm', path:'/posm-i-reklamnye-stojki/', img:'mtdew-col' },
    { id:'oform', route:'oformlenie-obektov', path:'/oformlenie-obektov/', img:'chery-show' },
    { id:'pechat', route:'shirokoformatnaya-pechat', path:'/shirokoformatnaya-pechat/', img:'pepsi-win' },
    { id:'uf', route:'uf-pechat', path:'/uf-pechat/', img:'pepsi-pucks' },
    { id:'poligrafiya', route:'poligrafiya', path:'/poligrafiya/', img:'marss' },
    { id:'tablichki', route:'tablichki-i-navigaciya', path:'/tablichki-i-navigaciya/', img:'kadastr' }
  ],
  projects: [
    ['bovard','vyveski','tall'], ['aker','vyveski','wide'], ['dahua','kryshnye','s'], ['iwash','stely','tall'], ['petal','stely','tall'], ['europol','stely','tall'], ['samar','vyveski','s'], ['lounge','mebel','wide'],
    ['mtdew-col','posm','tall'], ['pepsi-win','pechat','wide'], ['marss','poligrafiya','s'], ['gg17','oform','s'], ['chery-show','oform','wide'],
    ['pepsi-pucks','uf','s'], ['kadastr','tablichki','s'], ['royalagro2','stendy','wide'], ['silkway','vyveski','wide'], ['nutrilak','posm','tall'],
    ['reception','mebel','wide'], ['asu','vyveski','s'], ['premier','vyveski','wide'], ['pepsi-kiosk','oform','wide'], ['mq','vyveski','s'],
    ['coca-stand','posm','s'], ['weber','poligrafiya','s'], ['globalgw','uf','s'], ['navwomen','tablichki','tall'], ['snickers-wall','pechat','s'],
    ['milliy','vyveski','s'], ['globalschool','stendy','tall'], ['hobbyklass','pechat','wide'], ['durable','vyveski','s'], ['academy','poligrafiya','s'],
    ['pepsi-rack','posm','s'], ['dstone','vyveski','s'], ['makro','pechat','s'], ['housenum','tablichki','tall'], ['mirposudy','vyveski','s'],
    ['vitros-car','pechat','s'], ['fotoplyus','uf','s'], ['parksign','tablichki','tall'], ['lola','vyveski','s'], ['pepsi-cup','oform','s'],
    ['adrenaline','vyveski','s'], ['amirsoy','pechat','tall'], ['bovard-in','oform','tall'], ['perfetto','vyveski','s'], ['credit-rec','mebel','s'],
    ['pictos','tablichki','s'], ['docmed','vyveski','s'], ['lipton','pechat','s'], ['chery','vyveski','s'], ['moderncity','vyveski','s'],
    ['bezone','posm','s'], ['tsu','posm','s'], ['thermos','uf','s'], ['munisa','pechat','s'], ['baraka','vyveski','s'],
    ['hang-mir','tablichki','s'], ['doshirak','posm','s'], ['aker-print','pechat','s'], ['medantal','vyveski','s'], ['coca-rack','posm','s'],
    ['pepsi-house','oform','s'], ['hang-hobby','tablichki','s'], ['kindschool','vyveski','s'], ['clixfloor','uf','s'], ['credit','vyveski','s'],
    ['award','uf','s'], ['pens','uf','s'], ['ozagro','uf','s'], ['badges','tablichki','s'], ['baraka2','vyveski','s'],
    ['vitros-car2','pechat','s'], ['mdew','posm','s']
  ].map(([id, cat, size]) => ({ id, img:id, cat, size })),
  landings: {
    vyveski:{ hero:'bovard', variants:{ svetovye:{hero:'aker'} }, gallery:['bovard','aker','silkway','asu','premier','samar','mq','durable','dstone','adrenaline','mirposudy','lola','moderncity','milliy','docmed','chery'] },
    posm:{ hero:'mtdew-col', gallery:['mtdew-col','nutrilak','pepsi-rack','coca-stand','bezone','coca-rack','doshirak','tsu','mdew'] },
    mebel:{ hero:'lounge', gallery:['lounge','reception','credit-rec','coca-rack'] },
    pechat:{ hero:'pepsi-win', gallery:['pepsi-win','snickers-wall','hobbyklass','makro','amirsoy','lipton','vitros-car','munisa','aker-print','vitros-car2'] },
    uf:{ hero:'pepsi-pucks', gallery:['pepsi-pucks','globalgw','fotoplyus','thermos','clixfloor','award','pens','ozagro'] },
    kryshnye:{ hero:'dahua', gallery:['dahua'] },
    stely:{ hero:'iwash', pos:'50% 32%', gallery:['iwash','petal','europol'] },
    stendy:{ art:'stand', gallery:['royalagro2','globalschool'] },
    poligrafiya:{ hero:'marss', gallery:['marss','weber','academy'] },
    oform:{ hero:'chery-show', gallery:['chery-show','gg17','pepsi-kiosk','pepsi-cup','pepsi-house','bovard-in','reception','credit-rec'] },
    tablichki:{ hero:'kadastr', gallery:['kadastr','navwomen','pictos','housenum','parksign','hang-mir','hang-hobby','badges','plate'] }
  }
};
