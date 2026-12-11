/* ============================================================
   Dejo: كل منطق الصفحة هنا. (All page logic lives here.)
   ============================================================ */

/* ===== 1) المكان الوحيد اللي هتغيّري فيه =====
   سيبيه زي ما هو دلوقتي، والموقع بيشتغل تجريبي:
   الشات بيرد من ردود جاهزة، والحجز بيتحفظ في المتصفح.

   لما n8n يبقى جاهز، امسحي السطر ده وحطي مكانه:
   const N8N_BASE = "https://YOUR-NAME.app.n8n.cloud/webhook";

   من غير أي تغيير تاني، الشات بيبعت لـ /restaurant-chat
   والحجز بيبعت لـ /new-booking. */
const N8N_BASE = "PUT_YOUR_N8N_WEBHOOK_BASE_HERE";

const DEMO_MODE = N8N_BASE.indexOf("PUT_YOUR") === 0;
const CHAT_URL = N8N_BASE + "/restaurant-chat";

/* الحجز المباشر في Supabase من غير أي وسيط: لو الإعدادات موجودة في
   window.DEJO_CONFIG، الصفحة بتحجز لوحدها. لو مش موجودة، بيحجز محليًا. */
const DEJO_CFG = (typeof window !== "undefined" && window.DEJO_CONFIG) || {};
const SB_URL = (DEJO_CFG.SUPABASE_URL || "").replace(/\/$/, "");
const SB_KEY = DEJO_CFG.SUPABASE_ANON_KEY || "";

async function sbBook(data) {
  if (!SB_URL || !SB_KEY) return null;
  const h = { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, "Content-Type": "application/json" };
  const r1 = await fetch(SB_URL + "/rest/v1/restaurants?slug=eq." + encodeURIComponent(RESTAURANT) + "&select=id", { headers: h });
  if (!r1.ok) throw new Error("restaurant lookup " + r1.status);
  const rows = await r1.json();
  if (!rows.length) throw new Error("restaurant not found");
  const body = {
    restaurant_id: rows[0].id,
    customer_name: data.customer_name,
    phone: data.phone,
    party_size: data.party_size,
    booking_date: data.slot_date,
    booking_time: data.slot_time,
    items: data.items,
    total: data.total,
    session_id: data.session_id,
    remind_me: !!data.remind_me,
    status: "confirmed"
  };
  const r2 = await fetch(SB_URL + "/rest/v1/bookings", {
    method: "POST",
    headers: Object.assign({ Prefer: "return=representation" }, h),
    body: JSON.stringify(body)
  });
  if (!r2.ok) throw new Error("booking insert " + r2.status);
  const out = await r2.json();
  return (out && out[0] && out[0].id) || "—";
}
const BOOK_URL = N8N_BASE + "/new-booking";
/* المستأجر: اسم المطعم من الرابط /r/<slug>. نفس الملف بيخدم كل المطاعم،
   والـ tenant بيتبعت مع كل طلب، والافتراضي ديجو لو الرابط مفيهوش /r/. */
const TENANTS = { dejo: { ar: "ديجو", en: "Dejo" } };
const RESTAURANT = (function () {
  const m = location.pathname.match(/\/r\/([a-z0-9_-]+)/i);
  return (m ? m[1] : "dejo").toLowerCase();
})();
const TENANT_KNOWN = Object.prototype.hasOwnProperty.call(TENANTS, RESTAURANT);

/* ===== 2) الكلام: إنجليزي وعربي =====
   أي نص في الصفحة موجود هنا في النسختين. */
const I18N = {
  en: {
    brand: "Dejo",
    heroKicker: "Restaurant",
    heroLine: "Home cooking, done right, from our kitchen to your table.",
    halalIntro: "Halal",
    heroCta: "Order",
    heroMeta1: "From Egypt: a journey around the world's kitchens",
    heroMeta2: "Open daily, noon to midnight",
    orderTitle: "Your order",
    orderHint: "Check your dishes and quantities, then add your details so we can book you a table.",
    browseAgain: "Browse the menu",
    halal: "Halal",
    halalLine: "Halal - no alcohol",
    ingredients: "Ingredients",
    totalLabel: "Total",
    fName: "Name",
    fPhone: "Mobile",
    fEmail: "Email",
    fParty: "Guests",
    fDate: "Date",
    fTime: "Time",
    fTimePick: "Choose a time",
    fRemind: "Remind me before my table",
    fSubmit: "Confirm booking",
    bookedTitle: "Booked",
    barCta: "View order",
    chatOpen: "Chat with Dejo",
    chatTitle: "Dejo assistant",
    chatSend: "Send",
    currency: "EGP",
    items: "dishes",
    cartEmpty: "Your basket is empty",
    oneItem: "1 dish in your basket",
    dishesInBasket: " dishes in your basket",
    emptyCart: "Nothing picked yet. Choose a few dishes from the menu above.",
    kcal: "calories",
    protein: "protein",
    carbs: "carbs",
    fat: "fat",
    sodiumMg: "sodium",
    satfatG: "saturated fat",
    macrosEst: "estimates",
    est: "estimate",
    menuOf: "Menu · ",
    dishesCount: " dishes",
    errFields: "Please fill in your name, mobile, email, date and time.",
    errEmail: "That email doesn't look right. Try again.",
    errCart: "Pick at least one dish from the menu.",
    sending: "Booking…",
    errBooking: "The booking didn't go through. Please try again in a moment.",
    bookedWhen: " for ",
    guests: " guests",
    noteDemo: "Demo booking: saved in this browser only. Nobody at the restaurant sees it until the booking backend is connected.",
    noteLive: "We'll email you a confirmation.",
    chatHello: "Welcome to Dejo. I'm the demo assistant: I can tell you prices, timings and what's good, and your booking is saved on this device.",
    chatHelloLive: "Welcome to Dejo. Ask me about any dish, or book a table right here.",
    chatFallback: "I'm Dejo's assistant. Until n8n is connected I answer from a small demo set: menu and prices, allergies, nutrition, and opening times.",
    chatThinking: "typing…",
    chatError: "I can't reach the server right now. Try again in a moment.",
    orderStart: "Happy to take it. What name should I put on the booking?",
    askPhone: "Thanks. And the mobile number?",
    orderDone: "Booked. Your number is ",
    orderEmpty: "Your basket is empty, so let's pick something first. What are you in the mood for?",
    nameNeeded: "I didn't catch a name. Type it again?",
    phoneNeeded: "That doesn't look like a mobile number. Try again?",
    time: "Time",
    date: "Date",
    themeLight: "Light mode",
    themeDark: "Dark mode",
    langLabel: "العربية"
  },
  ar: {
    brand: "ديجو",
    heroKicker: "مطعم",
    heroLine: "أكل بيتي على أصوله، من مطبخنا لترابيزتك.",
    halalIntro: "حلال",
    heroCta: "اطلب",
    heroMeta1: "من مصر... رحلة حول مطابخ العالم",
    heroMeta2: "كل يوم 12 الظهر — 12 بالليل",
    orderTitle: "طلبك",
    orderHint: "راجعي الأطباق والكميات، وبعدها اكتبي بياناتك عشان نحجزلك.",
    browseAgain: "شوفي المنيو تاني",
    halal: "حلال",
    halalLine: "حلال — من غير كحول",
    ingredients: "المكوّنات",
    totalLabel: "الإجمالي",
    fName: "الاسم",
    fPhone: "الموبايل",
    fEmail: "الإيميل",
    fParty: "عدد الأفراد",
    fDate: "التاريخ",
    fTime: "الساعة",
    fTimePick: "اختاري الساعة",
    fRemind: "فكرني قبل الميعاد",
    fSubmit: "أكد الحجز",
    bookedTitle: "تم الحجز",
    barCta: "اعرض الطلب",
    chatOpen: "اتكلم مع ديجو",
    chatTitle: "مساعد ديجو",
    chatSend: "إرسال",
    currency: "ج.م",
    items: "صنف",
    cartEmpty: "السلة فاضية",
    oneItem: "1 صنف في السلة",
    dishesInBasket: " أصناف في السلة",
    emptyCart: "لسه مفيش أطباق. اختاري من المنيو فوق.",
    kcal: "كالوري",
    protein: "بروتين",
    carbs: "كارب",
    fat: "دهون",
    sodiumMg: "صوديوم",
    satfatG: "دهون مشبعة",
    macrosEst: "تقديري",
    est: "تقديري",
    menuOf: "منيو ",
    dishesCount: " طبق",
    errFields: "كملي الاسم والموبايل والإيميل والتاريخ والساعة.",
    errEmail: "الإيميل شكله مش صح، اكتبيه تاني.",
    errCart: "اختاري طبق واحد على الأقل من المنيو.",
    sending: "بنسجل…",
    errBooking: "الحجز ما تمّش. جرّبي تاني بعد شوية.",
    bookedWhen: " · ",
    guests: " أفراد",
    noteDemo: "حجز تجريبي: متحفظ في المتصفح ده بس، ومحدش في المطعم شايفه لحد ما الـ backend بتاع الحجز يتربط.",
    noteLive: "هيوصلك تأكيد على الإيميل.",
    chatHello: "أهلاً بك في ديجو. أنا المساعد التجريبي: أقدر أقولك الأسعار والمواعيد وأرشحلك أطباق، والحجز بيتحفظ على جهازك.",
    chatHelloLive: "أهلاً بك في ديجو. اسأليني عن أي طبق أو احجزي من هنا.",
    chatFallback: "أنا مساعد ديجو. لسه شغال بالردود التجريبية قبل ما n8n يتربط، وأقدر أساعدك في: المنيو والأسعار، الحساسية، الأرقام الغذائية، والمواعيد والحجز.",
    chatThinking: "بتكتب…",
    chatError: "مش قادر أوصل للسيرفر. جرّبي تاني بعد شوية.",
    orderStart: "تمام، هحجلك. الاسم إيه؟",
    askPhone: "شكرًا. والموبايل؟",
    orderDone: "تم الحجز. رقمك ",
    orderEmpty: "السلة فاضية، فخلينا نختار الأول. نفسك في إيه؟",
    nameNeeded: "مخدتش اسم. اكتبيه تاني؟",
    phoneNeeded: "الرقم شكله مش مظبوط. جرّبي تاني؟",
    time: "الساعة",
    date: "التاريخ",
    themeLight: "الوضع النهاري",
    themeDark: "الوضع الليلي",
    langLabel: "English"
  }
};

/* ===== 3) المنيو =====
   30 طبق على 5 أقسام، بالعربي والإنجليزي.
   الصور في فولدر images، وكل طبق ليه اسم ملف ثابت في حقل img
   من غير امتداد: الكود بيجرّب jpg وبعدها png وبعدها webp.
   لو مفيش صورة، بتظهر خانة بلون القسم وحرف اسم الطبق. */
const DISHES = [
  { id: "D001", group: "starters", country: "levant", price: 40, calories: 166, protein: 5.7, carbs: 17, fat: 8.6, sugar: 1.1, est: false, halal: true, sodium: 218, satfat: 1.1, al: ["sesame"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d01-hummus", ar: { name: "حمص بالطحينة", desc: "حمص مهروس بالطحينة والليمون والثوم مع زيت زيتون", why: "حمص بالطحينة، أساس كل مازة شامية", origin: "حلب، القرن التلاتاشر", story: "أقدم إشارة مكتوبة في كتاب طبخ من القرن التلاتاشر لابن العديم الحلبي. حمص وطحينة وليمون وثوم، ومش محتاج حاجة تانية.", ing: ["حمص","طحينة","ليمون","ثوم","زيت زيتون"] }, en: { name: "Hummus with Tahini", desc: "Chickpeas blended with tahini, lemon and garlic, olive oil on top", why: "Chickpea and tahini, the base of every Levantine mezze", origin: "Aleppo, 13th century", story: "The earliest written mention is a 13th-century cookbook attributed to Ibn al-Adim of Aleppo. Chickpeas, tahini, lemon and garlic, and nothing else is needed.", ing: ["chickpeas","tahini","lemon","garlic","olive oil"] } },
  { id: "D002", group: "starters", country: "levant", price: 50, calories: 335, protein: 11, carbs: 29, fat: 18, sugar: 1.8, est: false, halal: true, sodium: 370, satfat: 2.7, al: ["sesame"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d02-falafel", ar: { name: "فلافل", desc: "أقراص حمص وبقدونس مقلية مع طحينة", why: "أقراص حمص مقلية، فطار الشام", origin: "مصر، وبعدها الشام", story: "الاسم عربي قديم ومعناه فلفل، والمصريين لسه بيقولوا طعمية. أقراص البقول المقلية بتأكل المنطقة من قرون: المصرية خضرا بالأعشاب والشامية حمص.", ing: ["حمص","بقدونس","بصل","كمون","طحينة"] }, en: { name: "Falafel", desc: "Fried chickpea and parsley patties with tahini", why: "Fried chickpea patties, Levantine breakfast", origin: "Egypt, then the Levant", story: "The name is old Arabic for pepper, and Egyptians still call it ta'miyya. Fried patties of pulses have fed the region for centuries: Egypt's are green with herbs, the Levant's are chickpea.", ing: ["chickpeas","parsley","onion","cumin","tahini"] } },
  { id: "D003", group: "starters", country: "levant", price: 65, calories: 310, protein: 6, carbs: 42, fat: 13, sugar: 2, est: true, halal: true, sodium: 460, satfat: 2, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d03-vine-leaves", ar: { name: "ورق عنب", desc: "ورق عنب محشي أرز وخضار بزيت الزيتون والليمون", why: "ورق عنب بزيت الزيتون والليمون، مازة باردة", origin: "المطابخ العثمانية", story: "ورق العنب هو فرع السارما من عيلة المحشي، وانتشر مع العثمانيين. في الشام بيتاكل بارد بزيت الزيتون والليمون كأول المازة.", ing: ["ورق عنب","أرز","بقدونس","طماطم","زيت زيتون","ليمون"] }, en: { name: "Vine Leaves", desc: "Vine leaves stuffed with rice and vegetables, olive oil and lemon", why: "Vine leaves with olive oil and lemon, served cold", origin: "Ottoman kitchens", story: "Wrapped leaves are the sarma branch of the dolma family, spread across the Ottoman world. In the Levant they are eaten cold, with olive oil and lemon, as the start of a mezze.", ing: ["vine leaves","rice","parsley","tomato","olive oil","lemon"] } },
  { id: "D004", group: "starters", country: "morocco", price: 55, calories: 420, protein: 8, carbs: 58, fat: 17, sugar: 14, est: true, halal: true, sodium: 320, satfat: 4, al: ["gluten"], may: [], diet: ["vegetarian", "pescatarian", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d10-msemen", ar: { name: "مسمن", desc: "رقاق سمولينا مطوي ومقلي مع العسل", why: "رقاق مغربي مطوي بالسمن والعسل للفطار", origin: "المغرب الكبير، المطابخ الأمازيغية", story: "رقاق أمازيغي من المغرب الكبير، بيتطوى مربعات وطبقاته جوه وبيتسوى على الصاج. أكل فطار، بيتاكل بالعسل وكوباية شاي بالنعناع.", ing: ["سيمولينا","زيت","عسل","خميرة"] }, en: { name: "Msemen", desc: "Folded semolina flatbread, pan-fried, served with honey", why: "Layered Moroccan flatbread with butter and honey", origin: "The Maghreb, Berber kitchens", story: "A Berber flatbread of the Maghreb, folded into squares with layers inside and cooked on a griddle. It is breakfast food, eaten with honey and a glass of mint tea.", ing: ["semolina","oil","honey","yeast"] } },
  { id: "D005", group: "starters", country: "morocco", price: 70, calories: 260, protein: 14, carbs: 32, fat: 8, sugar: 4, est: true, halal: true, sodium: 620, satfat: 2, al: ["celery"], may: [], diet: ["contains meat", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "heart"], taste: "not spicy", img: "images/d11-harira", ar: { name: "حريرة", desc: "شوربة عدس وحمص وطماطم وكرفس بلحمة خفيفة", why: "شوربة العدس والحمص والطماطم، فطار رمضان", origin: "المغرب", story: "شوربة شمال أفريقية بالطماطم والعدس والحمص، أشهرها المغربية وبتفطر في رمضان. أصلها خلاف بين المطبخ المغربي والأندلسي.", ing: ["عدس","حمص","طماطم","كرفس","بصل","لحمة","كزبرة"] }, en: { name: "Harira", desc: "Lentil, chickpea and tomato soup with celery and a little beef", why: "Lentil, chickpea and tomato soup, the Ramadan opener", origin: "Morocco", story: "A North African soup of tomato, lentils and chickpeas, best known in its Moroccan form and eaten to break the Ramadan fast. Its origin is disputed between Moroccan and Andalusi kitchens.", ing: ["lentils","chickpeas","tomato","celery","onion","beef","coriander"] } },
  { id: "D006", group: "starters", country: "algeria", price: 60, calories: 380, protein: 9, carbs: 52, fat: 15, sugar: 5, est: true, halal: true, sodium: 520, satfat: 2, al: ["gluten"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "lactose-free", "low sugar"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d006-mhadjeb", ar: { name: "محاجب", desc: "رقاق سمولينا محشي طماطم وبصل وفلفل", why: "رقاق سمولينا محشي طماطم وبصل", origin: "الجزائر", story: "الاسم معناه «مستورة» بالدارجة الجزائرية، لأن حشوة الطماطم والبصل مستخبية جوه الرقاق المطوي. بيتقدم سخن على طول من على الصاج كأكل شارع.", ing: ["سيمولينا","طماطم","بصل","فلفل","زيت"] }, en: { name: "Mhadjeb", desc: "Semolina flatbread stuffed with tomato, onion and pepper", why: "Semolina flatbread stuffed with tomato and onion", origin: "Algeria", story: "The name means veiled in Algerian Arabic, for the tomato and onion filling hidden inside the folded semolina flatbread. It is sold hot off the griddle as street food.", ing: ["semolina","tomato","onion","pepper","oil"] } },
  { id: "D007", group: "starters", country: "algeria", price: 65, calories: 410, protein: 14, carbs: 44, fat: 20, sugar: 3, est: true, halal: true, sodium: 560, satfat: 3, al: ["gluten"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "lactose-free", "low sugar"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d05-karantika", ar: { name: "كارانتيكا", desc: "كيكة حمص بالكمون تتقدم في خبز", why: "كيكة حمص بالكمون في خبز، من وهران", origin: "وهران، الجزائر", story: "طبق أوراني إسباني: دقيق حمص ومية بيتحول لكيكة، بيتقدم في خبز بالكمون. بيقولوا بدأ في وهران لما دقيق الحمص كان اللي فاضل للحامية الإسبانية تاكله.", ing: ["دقيق حمص","زيت","كمون","خبز","ملح"] }, en: { name: "Karantika", desc: "Chickpea flour cake with cumin, served in a bread roll", why: "Chickpea cake with cumin in a roll, from Oran", origin: "Oran, Algeria", story: "A Spanish-Oran dish: chickpea flour and water set into a cake, served in a bread roll with cumin. It is said to have begun in Oran when chickpea flour was what the Spanish garrison had left to eat.", ing: ["chickpea flour","oil","cumin","bread","salt"] } },
  { id: "D008", group: "starters", country: "algeria", price: 75, calories: 300, protein: 16, carbs: 38, fat: 9, sugar: 4, est: true, halal: true, sodium: 640, satfat: 2, al: ["gluten"], may: [], diet: ["contains meat", "lactose-free", "low sugar"], cond: ["diabetes", "heart"], taste: "not spicy", img: "images/d12-chorba-frik", ar: { name: "شوربة فريك", desc: "شوربة قمح مدخن أخضر بلحمة وطماطم ونعناع", why: "شوربة الفريك واللحم، فطار جزائري", origin: "الجزائر", story: "الاسم چوربا تركي عثماني، وماخوذه من الفارسي شوربا يعني يخنة مالحة. النسخة الجزائرية أساسها الفريك، قمح أخضر بيتحمص وهو لسه طري، وبيتطهى مع اللحمة والطماطم.", ing: ["فريك","لحم","طماطم","بصل","نعناع","كزبرة"] }, en: { name: "Chorba Frik", desc: "Green smoked wheat soup with beef, tomato and mint", why: "Green-wheat and lamb soup, the Algerian opener", origin: "Algeria", story: "The name chorba is Ottoman Turkish, borrowed from the Persian shorba, salty stew. Algeria's version is built on frik, green durum wheat roasted while still soft, cooked with lamb and tomato.", ing: ["green wheat (frik)","beef","tomato","onion","mint","coriander"] } },
  { id: "D009", group: "starters", country: "turkey", price: 150, calories: 460, protein: 20, carbs: 48, fat: 20, sugar: 3, est: true, halal: true, sodium: 780, satfat: 6, al: ["gluten"], may: [], diet: ["contains meat", "lactose-free", "low sugar"], cond: [], taste: "not spicy", img: "images/d009-lahmacun", ar: { name: "لحم بعجين", desc: "عجين رقيق باللحم المفروم والطماطم والفلفل", why: "لحم بعجين رقيق بالطماطم والفلفل", origin: "الشام والأناضول", story: "رقاق رقيق مضغوط عليه لحمة مفرومة وبصل وطماطم وفلفل وبقدونس وبيتسوى على حرارة عالية. الشام والأناضول الاتنين بينسبوه لنفسهم، وبيتاكل ملفوف على مخلل وخضرة.", ing: ["دقيق","لحم مفروم","طماطم","فلفل","بصل","بقدونس","بهارات"] }, en: { name: "Lahmacun", desc: "Thin flatbread with minced beef, tomato and pepper", why: "Thin flatbread with minced meat and pepper", origin: "Levant and Anatolia", story: "A thin flatbread pressed with minced meat, onion, tomato, pepper and parsley, then baked fast. The Levant and Anatolia both claim it, and it is eaten rolled around pickles and greens.", ing: ["flour","minced beef","tomato","pepper","onion","parsley","spices"] } },
  { id: "D010", group: "starters", country: "greece", price: 55, calories: 140, protein: 6, carbs: 9, fat: 8, sugar: 6, est: true, halal: true, sodium: 380, satfat: 5, al: ["milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d010-tzatziki", ar: { name: "تزاتزيكي", desc: "زبادي بالخيار والثوم والنعناع وزيت الزيتون", why: "زبادي بالخيار والثوم والنعناع", origin: "بغداد، القرن العاشر", story: "أقدم وصفة معروفة من القرن العاشر العباسي: زبادي مملح في قربة جلد متطيبة، مع خيار وأعشاب. وصل لليونان عن طريق المطبخ العثماني وفضل.", ing: ["زبادي","خيار","ثوم","نعناع","زيت زيتون"] }, en: { name: "Tzatziki", desc: "Yoghurt with cucumber, garlic, mint and olive oil", why: "Yoghurt with cucumber, garlic and mint", origin: "Baghdad, 10th century", story: "The earliest known recipe is 10th-century Abbasid: yoghurt salted in a scented leather bag, with cucumber and herbs. It reached Greece through the Ottoman kitchen and stayed.", ing: ["yoghurt","cucumber","garlic","mint","olive oil"] } },
  { id: "D011", group: "starters", country: "greece", price: 70, calories: 380, protein: 11, carbs: 32, fat: 24, sugar: 3, est: true, halal: true, sodium: 560, satfat: 11, al: ["gluten", "eggs", "milk"], may: [], diet: ["vegetarian", "pescatarian", "low sugar"], cond: ["diabetes", "bp"], taste: "not spicy", img: "images/d011-spanakopita", ar: { name: "سباناكوبيتا", desc: "فطيرة سبانخ وجبنة في عجين فيلو", why: "فطيرة سبانخ بالجبنة في عجين فيلو", origin: "اليونان", story: "الاسم سباناكي + بيتا، يعني فطيرة سبانخ. سبانخ أو سلق مقطع مع فيتا وبيض في عجين فيلو، بيتاكل في اليونان والبلقان.", ing: ["فيلو","سبانخ","فيتا","بصل","زيت زيتون","بيض"] }, en: { name: "Spanakopita", desc: "Spinach and feta pie in filo", why: "Spinach and cheese pie in filo", origin: "Greece", story: "The name is spanaki plus pita, spinach pie. Chopped spinach or chard with feta and egg, layered in filo, is eaten across Greece and the Balkans.", ing: ["filo","spinach","feta","onion","olive oil","egg"] } },
  { id: "D012", group: "starters", country: "france", price: 100, calories: 420, protein: 16, carbs: 34, fat: 24, sugar: 10, est: true, halal: true, sodium: 880, satfat: 13, al: ["gluten", "milk"], may: ["celery"], diet: ["contains meat"], cond: [], taste: "not spicy", img: "images/d14-french-onion-soup", ar: { name: "شوربة البصل الفرنسية", desc: "بصل مكرمل بمرقة لحم وخبز محمص وجبنة سايحة", why: "شوربة بصل بالخبز والجبنة فوقها", origin: "فرنسا", story: "شوربة البصل بتتطهى من العصر الروماني على الأقل، والبصل كان أكل فلاحين معظم الوقت، رخيص وموجود. النسخة الفرنسية بتكرمل البصل ببطء وبتغطيه بخبز وجبنة تحت الشواية.", ing: ["بصل","مرقة لحم","خبز","جبنة","زبدة"] }, en: { name: "French Onion Soup", desc: "Caramelised onions in beef stock with toasted bread and melted cheese", why: "Onion soup under bread and melted cheese", origin: "France", story: "Onion soups have been cooked at least since Roman times, and the onion was peasant food for most of that history, cheap and everywhere. The French version caramelises the onions slowly and gratinates bread and cheese on top.", ing: ["onion","beef stock","bread","cheese","butter"] } },
  { id: "D013", group: "starters", country: "spain", price: 80, calories: 120, protein: 3, carbs: 14, fat: 6, sugar: 8, est: true, halal: true, sodium: 420, satfat: 1, al: [], may: ["sulphites"], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d13-gazpacho", ar: { name: "جازباتشو", desc: "شوربة طماطم باردة بالخيار والفلفل والخل", why: "شوربة طماطم باردة، صيف الأندلس", origin: "الأندلس، إسبانيا", story: "فيه نظرية إنه وصل مع الرومان كشوربة خبز وزيت ومية وخل وبازلاء وثوم، والاسم يمكن جاي من اللاتيني كاكابوس يعني حلة. الطماطم وصلت بعد كده بكتير من الأمريكتين.", ing: ["طماطم","خيار","فلفل","ثوم","خل","زيت زيتون"] }, en: { name: "Gazpacho", desc: "Cold blended tomato soup with cucumber, pepper and vinegar", why: "Cold tomato soup from Andalusia", origin: "Andalusia, Spain", story: "One theory has it arriving with the Romans as a soup of bread, oil, water, vinegar, peas and garlic, and the name may come from the Latin caccabus, a cauldron. Tomatoes came much later, from the Americas.", ing: ["tomato","cucumber","pepper","garlic","vinegar","olive oil"] } },
  { id: "D014", group: "starters", country: "spain", price: 60, calories: 420, protein: 6, carbs: 48, fat: 22, sugar: 5, est: true, halal: true, sodium: 620, satfat: 3, al: [], may: ["sulphites"], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["heart"], taste: "medium", img: "images/d014-patatas-bravas", ar: { name: "باتاتاس برافاس", desc: "بطاطس مقلية بصوص طماطم حار", why: "بطاطس مقلية بصوص حار", origin: "إسبانيا", story: "بطاطس مكعبات مقلية وبتتقدم سخنة تحت صوص برافا أساسه بابريكا حلوة أو مدخنة. الاسم معناه حرفيًا «بطاطس حارة»، وهو أساسي في بارات التاباس.", ing: ["بطاطس","زيت","طماطم","بابريكا","ثوم","خل"] }, en: { name: "Patatas Bravas", desc: "Fried potatoes with spicy tomato sauce", why: "Fried potatoes with spicy sauce", origin: "Spain", story: "Potatoes cut into cubes, fried and served hot under a brava sauce built on sweet or smoked paprika. The name just means spicy potatoes, and it is a tapas-bar staple.", ing: ["potato","oil","tomato","paprika","garlic","vinegar"] } },
  { id: "D015", group: "starters", country: "spain", price: 65, calories: 340, protein: 14, carbs: 26, fat: 20, sugar: 3, est: true, halal: true, sodium: 520, satfat: 4, al: ["eggs"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d015-tortilla-espanola", ar: { name: "تورتيا إسبانيولا", desc: "تورتة بطاطس وبيض بالبصل", why: "تورتة بطاطس وبيض بالبصل", origin: "نافارا، إسبانيا", story: "أول إشارة في وثيقة من نافارا سنة ١٨١٧ بتوصف أكل فلاحين الجبال: بيض وبطاطس وخبز. الأومليت بالبطاطس والبصل بقى التورتيا الإسبانية.", ing: ["بطاطس","بيض","بصل","زيت زيتون","ملح"] }, en: { name: "Tortilla Espanola", desc: "Potato and onion omelette", why: "Potato and onion omelette", origin: "Navarre, Spain", story: "The first reference is a Navarrese document from 1817 describing what highland farmers ate: eggs, potatoes and bread. The potato-and-onion omelette became the Spanish tortilla.", ing: ["potato","egg","onion","olive oil","salt"] } },
  { id: "D016", group: "starters", country: "india", price: 60, calories: 340, protein: 7, carbs: 42, fat: 16, sugar: 3, est: true, halal: true, sodium: 480, satfat: 2, al: ["gluten"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "lactose-free", "low sugar"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d06-samosa", ar: { name: "ساموسا", desc: "عجينة مثلثة محشية بطاطس وبازلاء مقلية", why: "عجينة مثلثة بالبطاطس والبازلاء", origin: "آسيا الوسطى للهند", story: "الساموسا الهندية جاية من فطيرة شرق أوسطية في العصور الوسطى كانت بتتسوى في الفرن مش مقلية. شاعر عباسي مدح السنبوسج، وكتب طبخ عربية من القرن العاشر للتلاتاشر فيها وصفات باسم سنبوسك، من الفارسي سنبوساك.", ing: ["دقيق","بطاطس","بازلاء","كمون","كزبرة"] }, en: { name: "Samosa", desc: "Fried triangular pastry filled with potato and peas", why: "Triangular pastry with potato and peas", origin: "Central Asia to India", story: "The South Asian samosa comes from a medieval Middle Eastern pastry that was baked, not fried. An Abbasid poet praised the sanbusaj, and 10th to 13th-century Arab cookbooks give recipes under sanbusak, from the Persian sanbosag.", ing: ["flour","potato","peas","cumin","coriander"] } },
  { id: "D017", group: "starters", country: "china", price: 110, calories: 420, protein: 18, carbs: 48, fat: 16, sugar: 2, est: true, halal: true, sodium: 680, satfat: 5, al: ["gluten", "soy"], may: [], diet: ["contains meat", "lactose-free", "low sugar"], cond: ["heart"], taste: "not spicy", img: "images/d07-dumplings", ar: { name: "دمبلينج", desc: "عجينة محشية لحم أو خضار مطهوة على البخار", why: "عجينة رقيقة محشية دجاج على البخار", origin: "الصين", story: "الجياوزي دمبلينج صيني: عجينة رقيقة مفرودة وحشوة لحمة أو خضار وحواف مضغوطة. بتتسلق أو تتسوى على البخار أو تتقلى، وشكلها زي السبيكة الذهب الصينية القديمة.", ing: ["دقيق","لحم مفروم","كرنب","زنجبيل","صويا"] }, en: { name: "Dumplings", desc: "Steamed dumplings filled with meat or vegetables", why: "Thin wrappers with chicken, steamed", origin: "China", story: "Jiaozi are Chinese dumplings: a thin rolled wrapper, a meat or vegetable filling, edges pressed shut. They are boiled, steamed, pan-fried or deep-fried, and shaped like the old Chinese gold ingot.", ing: ["flour","minced beef","cabbage","ginger","soy"] } },
  { id: "D018", group: "starters", country: "china", price: 70, calories: 360, protein: 8, carbs: 46, fat: 16, sugar: 4, est: true, halal: true, sodium: 540, satfat: 3, al: ["gluten"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "lactose-free", "low sugar"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d08-spring-rolls", ar: { name: "سبرينج رولز", desc: "رولز مقرمشة محشية خضار مع صوص حلو حار", why: "رقائق مقلية محشية كرنب وجزر", origin: "الصين", story: "السيبرينج رولز بدأت في الصين كأكل موسمي بيتاكل في أول الربيع، ملفوف ومقلي. سافرت مع الجاليات الصينية في جنوب شرق آسيا، وهناك الحشوات اتغيرت.", ing: ["عجين","كرنب","جزر","بصل أخضر","زيت"] }, en: { name: "Spring Rolls", desc: "Crisp vegetable rolls with a sweet chilli dip", why: "Crisp rolls of cabbage and carrot", origin: "China", story: "Spring rolls began in China as a seasonal food eaten at the start of spring, wrapped and fried. They travelled with Chinese communities across Southeast Asia, where the fillings changed.", ing: ["dough","cabbage","carrot","spring onion","oil"] } },
  { id: "D019", group: "starters", country: "korea", price: 95, calories: 480, protein: 9, carbs: 88, fat: 10, sugar: 14, est: true, halal: true, sodium: 980, satfat: 2, al: ["fish"], may: ["gluten", "soy"], diet: ["pescatarian", "contains fish", "contains seafood", "lactose-free"], cond: ["heart"], taste: "spicy", img: "images/d09-tteokbokki", ar: { name: "توكبوكي", desc: "كيك أرز في صوص حار حلو مع كيك سمك", why: "كيك أرز في صوص فلفل حار", origin: "كوريا، القرن التسعتاشر", story: "أول ذكر في كتاب طبخ كوري من القرن التسعتاشر، وفيه كان بيظهر كمان ككيك أرز على البخار وحلة كيك أرز. النسخة الحمرا الحارة اللي بتتباع على العربيات تطور القرن العشرين.", ing: ["كيك أرز","معجون فلفل","كيك سمك","بصل أخضر","سكر"] }, en: { name: "Tteokbokki", desc: "Rice cakes in a sweet and spicy sauce with fish cake", why: "Rice cakes in spicy chilli sauce", origin: "Korea, 19th century", story: "The first record is a 19th-century Korean cookbook, where it also appears as steamed rice cakes and rice-cake hot pot. The red, spicy street version sold from stalls is a 20th-century development.", ing: ["rice cakes","chilli paste","fish cake","spring onion","sugar"] } },
  { id: "D020", group: "starters", country: "korea", price: 90, calories: 380, protein: 10, carbs: 58, fat: 12, sugar: 9, est: true, halal: true, sodium: 720, satfat: 2, al: ["soy", "sesame"], may: ["gluten"], diet: ["contains meat", "lactose-free"], cond: ["heart"], taste: "not spicy", img: "images/d020-japchae", ar: { name: "جابتشاي", desc: "نودلز البطاطا الحلوة بالخضار واللحم", why: "نودلز البطاطا الحلوة بالخضار واللحم", origin: "كوريا", story: "طبق مالح وحلو شوية من نودلز شفافة معمولة من نشا البطاطا الحلوة، بتتقلب مع خضار ولحمة ومشروم وبتتبل بالصويا. الطبق اللي موجود على كل ترابيزة كورية في المناسبات.", ing: ["نودلز بطاطا حلوة","لحم بقري","جزر","سبانخ","بصل","صويا","سمسم"] }, en: { name: "Japchae", desc: "Sweet-potato noodles with vegetables and beef", why: "Sweet-potato noodles with vegetables and beef", origin: "Korea", story: "A savoury, slightly sweet dish of glass noodles made from sweet potato starch, stir-fried with vegetables, meat and mushrooms and seasoned with soy. It is the dish every Korean table has at a celebration.", ing: ["sweet-potato noodles","beef","carrot","spinach","onion","soy","sesame"] } },
  { id: "D021", group: "starters", country: "thailand", price: 90, calories: 220, protein: 18, carbs: 14, fat: 9, sugar: 4, est: true, halal: true, sodium: 980, satfat: 3, al: ["crustaceans"], may: [], diet: ["pescatarian", "contains seafood", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "heart"], taste: "not spicy", img: "images/d021-tom-yum-goong", ar: { name: "توم يوم جونج", desc: "شوربة حارة بالجمبري والليمونجراس والمشروم", why: "شوربة حارة بالجمبري والليمونجراس", origin: "تايلاند", story: "توم معناها يغلي ويام معناها مخلوط، وده كل الطريقة. مؤرخ الأكل جايلز ميلتون بيرجّع الشوربة الحارة الحامضة لشوربة جمبري هندية بنفس الطبع.", ing: ["جمبري","ليمونجراس","أوراق ليمون","مشروم","فلفل","ليمون"] }, en: { name: "Tom Yum Goong", desc: "Hot and sour prawn soup with lemongrass and mushroom", why: "Hot and sour prawn soup with lemongrass", origin: "Thailand", story: "Tom means to boil and yam means mixed, which is the whole method. Food historian Giles Milton traces the hot-and-sour soup back to an Indian shrimp soup of the same character.", ing: ["prawns","lemongrass","kaffir lime leaves","mushroom","pepper","lemon"] } },
  { id: "D022", group: "starters", country: "mexico", price: 85, calories: 380, protein: 5, carbs: 32, fat: 26, sugar: 3, est: true, halal: true, sodium: 520, satfat: 4, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d022-guacamole", ar: { name: "جواكامولي", desc: "أفوكادو مهروس بالليمون والكزبرة مع رقائق تورتيا", why: "أفوكادو مهروس بالليمون والكزبرة، مع تورتيا", origin: "وادي تيهواكان، المكسيك", story: "بذور أفوكادو لقوها في وادي تيهواكان عمرها من ٩ لـ ١٠ آلاف سنة، وشعوب أمريكا الوسطى استأنست الفاكهة بحلول ٥٠٠٠ قبل الميلاد. الجواكامولي أفوكادو وليمون وفلفل وكزبرة مهروسين.", ing: ["أفوكادو","ليمون","بصل أحمر","كزبرة","فلفل","تورتيا ذرة"] }, en: { name: "Guacamole & Totopos", desc: "Mashed avocado with lime and coriander, tortilla chips", why: "Avocado with lime and coriander, with chips", origin: "Tehuacán Valley, Mexico", story: "Avocado seeds found in the Tehuacán Valley date back 9,000 to 10,000 years, and Mesoamerican groups had domesticated the fruit by 5000 BCE. Guacamole is avocado, lime, chilli and coriander, mashed.", ing: ["avocado","lemon","red onion","coriander","pepper","corn tortilla"] } },
  { id: "D023", group: "starters", country: "mexico", price: 75, calories: 260, protein: 12, carbs: 26, fat: 12, sugar: 6, est: true, halal: true, sodium: 890, satfat: 3, al: ["milk"], may: ["gluten", "celery"], diet: ["contains meat", "contains chicken"], cond: ["heart"], taste: "not spicy", img: "images/d023-sopa-de-tortilla", ar: { name: "شوربة تورتيا", desc: "شوربة طماطم حارة بشرائط تورتيا مقرمشة", why: "شوربة طماطم حارة بشرائط التورتيا", origin: "ميكسيكو سيتي، الميكسيك", story: "الأصل بالظبط مش معروف، بس أشهر مكان ليها حوالين ميكسيكو سيتي. مرقة دجاج بطماطم مشوية وبصل وثوم وفلفل، وشرائط تورتيا ذرة مقلية فوقها.", ing: ["طماطم","بصل","ثوم","مرقة دجاج","فلفل","تورتيا ذرة","كريمة"] }, en: { name: "Sopa de Tortilla", desc: "Spicy tomato soup with crisp tortilla strips", why: "Spicy tomato soup with crisp tortilla", origin: "Mexico City, Mexico", story: "The exact origin is unknown, but it is most common around Mexico City. Chicken broth with roasted tomato, onion, garlic and chile, and fried strips of corn tortilla on top.", ing: ["tomato","onion","garlic","chicken stock","pepper","corn tortilla","cream"] } },
  { id: "D024", group: "starters", country: "mexico", price: 70, calories: 300, protein: 8, carbs: 34, fat: 15, sugar: 8, est: true, halal: true, sodium: 420, satfat: 6, al: ["eggs", "milk"], may: ["mustard"], diet: ["vegetarian", "pescatarian", "gluten-free"], cond: ["bp"], taste: "spicy", img: "images/d024-elote", ar: { name: "إيلوتي", desc: "ذرة مشوية بالمايونيز والجبنة والفلفل والليمون", why: "ذرة مشوية بالمايونيز والجبنة والفلفل", origin: "الميكسيك", story: "الذرة الحلوة كانت بتتاكل في الأمريكتين قبل وصول الأوروبيين، والمايا كانوا بياكلوها على الكوز مشوية أو مسلوقة. الإيلوتي هو الكوز المشوي المتتبل بالمايونيز والجبنة والفلفل.", ing: ["ذرة","مايونيز","جبنة كوتيخا","فلفل حار","ليمون","كزبرة"] }, en: { name: "Elote", desc: "Grilled corn with mayo, cheese, chilli and lime", why: "Grilled corn with mayo, cheese and chilli", origin: "Mexico", story: "Sweet corn was eaten across the Americas before Europeans arrived, and the Maya ate it off the cob, roasted or boiled. Elote is that corn grilled and dressed with mayo, cheese and chilli.", ing: ["corn","mayonnaise","cotija cheese","chilli","lemon","coriander"] } },
  { id: "D025", group: "starters", country: "nigeria", price: 120, calories: 380, protein: 30, carbs: 8, fat: 26, sugar: 2, est: true, halal: true, sodium: 680, satfat: 9, al: ["peanuts"], may: [], diet: ["contains meat", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: ["diabetes"], taste: "medium", img: "images/d025-suya", ar: { name: "سويا", desc: "أسياخ لحم مشوية بتوابل الفول السوداني", why: "أسياخ الشارع النيجيرية بتوابل الفول السوداني", origin: "شمال نيجيريا", story: "شوي حساوي: شرائح رقيقة لحمة أو فراخ على أسياخ خشب، متفركة بالياجي، خلطة الفول السوداني والفلفل، وبتتشوى على فحم مكشوف. بيتباع بالليل على شوايات الشارع.", ing: ["لحم بقري","فول سوداني","زنجبيل","بابريكا","بصل","فلفل"] }, en: { name: "Suya Skewers", desc: "Grilled beef skewers with peanut spice", why: "Nigeria's street skewer, spiced with peanut", origin: "Northern Nigeria", story: "A Hausa grill: thin slices of beef or chicken on wooden skewers, rubbed with yaji, the peanut and chilli spice mix, and cooked over open coals. Sold at night from roadside grills.", ing: ["beef","peanut","ginger","paprika","onion","pepper"] } },
  { id: "D026", group: "starters", country: "southafrica", price: 60, calories: 180, protein: 6, carbs: 24, fat: 7, sugar: 7, est: true, halal: true, sodium: 520, satfat: 1, al: [], may: ["celery", "mustard"], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "medium", img: "images/d026-chakalaka", ar: { name: "تشاكالاكا", desc: "خضار حارة بالكاري والفاصوليا", why: "خضار بالكاري والفاصوليا، جانب البراي", origin: "جوهانسبرج، جنوب أفريقيا", story: "تتبيلة خضار حارة من جزر وكرنب وفلفل وطماطم، بيقولوا بدأت في التاونشيبس ومناجم الدهب حوالين جوهانسبرج، حيث عمال المناجم الموزمبيقيين طبخوا اللي كان متاح.", ing: ["فاصوليا","كرنب","جزر","فلفل","طماطم","كاري"] }, en: { name: "Chakalaka", desc: "Spicy vegetable relish with beans and curry", why: "Vegetable relish with beans, the braai side", origin: "Johannesburg, South Africa", story: "A spicy vegetable relish of carrot, cabbage, pepper and tomato, said to have started in the townships and gold mines around Johannesburg, where Mozambican miners cooked what they had.", ing: ["beans","cabbage","carrot","pepper","tomato","curry powder"] } },
  { id: "D027", group: "salads", country: "levant", price: 55, calories: 210, protein: 5, carbs: 24, fat: 11, sugar: 3, est: true, halal: true, sodium: 260, satfat: 2, al: ["gluten"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d15-tabbouleh", ar: { name: "تبولة", desc: "بقدونس وبرغل وطماطم ونعناع بزيت الزيتون والليمون", why: "بقدونس وبرغل وليمون، سلطة الشام الخضراء", origin: "جبال لبنان وسوريا", story: "جاي من جبال لبنان وسوريا، حيث البرغل كان الحبوب اليومية. لبنان عامل له يوم وطني أول سبت في يوليو.", ing: ["بقدونس","برغل","طماطم","نعناع","ليمون","زيت زيتون"] }, en: { name: "Tabbouleh", desc: "Parsley, bulgur, tomato and mint with olive oil and lemon", why: "Parsley, bulgur and lemon, the green Levantine salad", origin: "Mountains of Lebanon and Syria", story: "It comes from the mountains of Lebanon and Syria, where bulgur was the everyday grain. Lebanon gives it a national day, the first Saturday of July.", ing: ["parsley","bulgur","tomato","mint","lemon","olive oil"] } },
  { id: "D028", group: "salads", country: "levant", price: 60, calories: 240, protein: 5, carbs: 26, fat: 13, sugar: 5, est: true, halal: true, sodium: 380, satfat: 2, al: ["gluten"], may: ["sulphites"], diet: ["vegan", "vegetarian", "pescatarian", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d16-fattoush", ar: { name: "فتوش", desc: "خس وطماطم وخيار وخبز محمص بدبس الرمان والزعتر", why: "خضار مع خبز محمص ودبس رمان", origin: "الشام، القرن العاشر", story: "كتاب طبخ عربي من القرن العاشر فيه وصفات ثريد نباتي قريبة منه، ورحالة في القرن التسعتاشر وصفوا خبز بايت متبلل ومخلوط بخيار وأعشاب وزيت. الفكرة كلها خبز بايت وخضرة.", ing: ["خس","طماطم","خيار","فجل","خبز محمص","دبس رمان","زعتر"] }, en: { name: "Fattoush", desc: "Lettuce, tomato, cucumber and toasted pita with pomegranate molasses", why: "Vegetables with crisp bread and pomegranate molasses", origin: "Levant, 10th century", story: "A 10th-century Arabic cookbook has vegetarian tharid recipes close to it, and 19th-century travellers described stale bread soaked and mixed with cucumber, herbs and oil. Stale bread and greens is the whole idea.", ing: ["lettuce","tomato","cucumber","radish","toasted bread","pomegranate molasses","thyme"] } },
  { id: "D029", group: "salads", country: "morocco", price: 60, calories: 190, protein: 4, carbs: 18, fat: 12, sugar: 7, est: true, halal: true, sodium: 380, satfat: 2, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d029-zaalouk", ar: { name: "زعلوك", desc: "سلطة باذنجان وطماطم مطهوة بالكمون وزيت الزيتون", why: "باذنجان مشوي بالطماطم والكمون", origin: "المغرب", story: "سلطة مغربية من باذنجان مشوي وطماطم بالثوم والكمون. بولاية وولفرت وصفتها كواحدة من أحسن السلطات المطهوة في المغرب، وهي مش أكتر من خضار وتوابل.", ing: ["باذنجان","طماطم","ثوم","كمون","زيت زيتون"] }, en: { name: "Zaalouk", desc: "Cooked aubergine and tomato salad with cumin and olive oil", why: "Smoky aubergine with tomato and cumin", origin: "Morocco", story: "A Moroccan salad of grilled aubergine and tomato with garlic and cumin. Paula Wolfert called it one of the best cooked salads in Morocco, and it is nothing more than vegetables and spice.", ing: ["aubergine","tomato","garlic","cumin","olive oil"] } },
  { id: "D030", group: "salads", country: "greece", price: 90, calories: 280, protein: 9, carbs: 14, fat: 22, sugar: 6, est: true, halal: true, sodium: 720, satfat: 10, al: ["milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free"], cond: [], taste: "not spicy", img: "images/d17-greek-salad", ar: { name: "سلطة يونانية", desc: "طماطم وخيار وجبنة فيتا وزيتون وزعتر", why: "طماطم وخيار وفيتا وزيتون بزيت الزيتون", origin: "اليونان", story: "خورياثيكي معناها سلطة القرية، وهي كده فعلًا: طماطم وخيار وبصل وفيتا وزيتون مع أوريجانو وزيت زيتون. من غير خس، ولا ورقة خس في الأصل اليوناني.", ing: ["طماطم","خيار","فيتا","زيتون","بصل أحمر","زعتر"] }, en: { name: "Greek Salad", desc: "Tomato, cucumber, feta, olives and oregano", why: "Tomato, cucumber, feta and olives", origin: "Greece", story: "Choriatiki means village salad, and that is what it is: tomato, cucumber, onion, feta and olives with oregano and olive oil. No lettuce, and never a leaf of it in the Greek original.", ing: ["tomato","cucumber","feta","olives","red onion","thyme"] } },
  { id: "D031", group: "salads", country: "america", price: 45, calories: 180, protein: 2, carbs: 14, fat: 13, sugar: 10, est: true, halal: true, sodium: 280, satfat: 2, al: ["eggs"], may: ["mustard", "sulphites"], diet: ["vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d19-coleslaw", ar: { name: "كول سلو", desc: "كرنب وجزر بصوص كريمي", why: "كرنب وجزر بصوص كريمي، جانب البرجر", origin: "هولندا لإنجلترا", story: "الكلمة تحريف إنجليزي في القرن التمنتاشر للهولندي كولسلا يعني سلطة كرنب، وكتاب طبخ هولندي من ١٦٦٧ فيه وصفة كرنب متبل. المايونيز هو النسخة الأغنى اللي جت بعدين.", ing: ["كرنب","جزر","مايونيز","خل","سكر"] }, en: { name: "Coleslaw", desc: "Shredded cabbage and carrot in a creamy dressing", why: "Cabbage and carrot in creamy dressing", origin: "The Netherlands to England", story: "The word is an 18th-century anglicisation of the Dutch koolsla, cabbage salad, and the 1667 Dutch cookbook The Sensible Cook already has a dressed cabbage recipe. Mayonnaise is the later, richer version.", ing: ["cabbage","carrot","mayonnaise","vinegar","sugar"] } },
  { id: "D032", group: "salads", country: "mexico", price: 95, calories: 420, protein: 28, carbs: 18, fat: 26, sugar: 3, est: true, halal: true, sodium: 760, satfat: 7, al: ["gluten", "milk"], may: ["eggs", "fish", "mustard"], diet: ["contains meat", "contains chicken", "low sugar", "high protein"], cond: ["diabetes"], taste: "not spicy", img: "images/d20-caesar-salad", ar: { name: "سيزر بالدجاج", desc: "خس روماني ودجاج وبارميزان وخبز محمص بصوص سيزر", why: "سلطة سيزر اخترعت في تيخوانا", origin: "تيخوانا، المكسيك", story: "منسوبة للرستورانير سيزار كارديني، مهاجر إيطالي فتح مطعم في تيخوانا عشان الأمريكيين يشربوا في زمن منع الكحول. بنته قالت إن السلطة اتعملت من اللي فاضل في المطبخ.", ing: ["خس روماني","دجاج","بارميزان","خبز محمص","صوص سيزر"] }, en: { name: "Chicken Caesar Salad", desc: "Romaine, chicken, parmesan and croutons with Caesar dressing", why: "Caesar salad, invented in Tijuana", origin: "Tijuana, Mexico", story: "It is attributed to Caesar Cardini, an Italian immigrant who ran a restaurant in Tijuana so Americans could drink through Prohibition. His daughter said the salad was improvised from what was left in the kitchen.", ing: ["romaine","chicken","parmesan","toasted bread","Caesar dressing"] } },
  { id: "D033", group: "mains", country: "egypt", price: 45, calories: 490, protein: 18, carbs: 82, fat: 12, sugar: 5, est: false, halal: true, sodium: 470, satfat: 1.7, al: ["gluten"], may: ["eggs"], diet: ["vegan", "vegetarian", "pescatarian", "lactose-free", "low sugar"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d21-koshari", ar: { name: "كشري", desc: "أرز ومكرونة وعدس وحمص وصلصة طماطم وبصل مقلي", why: "الطبق القومي المصري: أرز وعدس ومكرونة في طبق واحد", origin: "السويس والقاهرة، مصر", story: "أرز وعدس ومكرونة، أكل رخيص بيشبع عدد كبير، اتباع على عربيات قبل ما يدخل المطاعم بزمن. ريتشارد بيرتون سجّله فطار أهل السويس سنة ١٨٥٣، والاسم جاي من الكيشري الهندي. وبعدها بقى الطبق القومي لمصر.", ing: ["أرز","مكرونة","عدس","حمص","صلصة طماطم","بصل مقلي","كمون"] }, en: { name: "Koshari", desc: "Rice, pasta, lentils and chickpeas with tomato sauce and crisp onions", why: "Egypt's national street dish: rice, lentils and pasta in one bowl", origin: "Suez and Cairo, Egypt", story: "Rice, lentils and pasta cooked as cheap filling food for a crowd, sold from carts long before it reached restaurants. Richard Burton recorded it as the breakfast of Suez in 1853, and the name comes from the Hindi khichri. It became Egypt's national dish.", ing: ["rice","pasta","lentils","chickpeas","tomato sauce","crisp fried onion","cumin"] } },
  { id: "D034", group: "mains", country: "egypt", price: 90, calories: 376, protein: 33.8, carbs: 22, fat: 18, sugar: 3, est: false, halal: true, sodium: 610, satfat: 5, al: [], may: [], diet: ["contains meat", "contains chicken", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: ["diabetes", "heart"], taste: "not spicy", img: "images/d034-molokhia", ar: { name: "ملوخية بالفراخ", desc: "ملوخية خضراء بالثوم مع نص فرخة وأرز", why: "ملوخية بالثوم والكزبرة، الطبق البيتي الأشهر", origin: "مصر", story: "ملوخية من ورق الجوت بدأت في مصر، وانتقلت مع المطبخ العربي في العصور الوسطى للشام وشمال أفريقيا. الورق بيتقطع ناعم وبيتطهى بالثوم والكزبرة.", ing: ["ملوخية","فراخ","ثوم","كزبرة","أرز"] }, en: { name: "Molokhia with Chicken", desc: "Green molokhia with garlic, half a chicken and rice", why: "Jute-leaf stew with garlic and coriander, the home classic", origin: "Egypt", story: "A jute-leaf stew that began in Egypt and travelled with medieval Arab cooking across the Levant and North Africa. The leaves are shredded fine and cooked with garlic and coriander.", ing: ["molokhia leaves","chicken","garlic","coriander","rice"] } },
  { id: "D035", group: "mains", country: "egypt", price: 70, calories: 480, protein: 12, carbs: 62, fat: 18, sugar: 5, est: true, halal: true, sodium: 480, satfat: 3, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d23-mahshi", ar: { name: "محشي", desc: "ورق عنب وكوسة وباذنجان محشي أرز بالبقدونس", why: "خضار محشية أرز وأعشاب، في كل بيت مصري", origin: "المطابخ العثمانية", story: "دولمة معناها «محشي» بالتركي، وعيلة المحشي من الورق والخضار انتشرت مع الدولة العثمانية. النسخة المصرية محافظة على حشوة الأرز والأعشاب وبتزيد طماطم وأعشاب كتير.", ing: ["ورق عنب","كوسة","باذنجان","أرز","بقدونس","شبت","زيت"] }, en: { name: "Mahshi", desc: "Vine leaves, courgette and aubergine stuffed with herbed rice", why: "Vegetables stuffed with herbed rice, in every Egyptian home", origin: "Ottoman kitchens", story: "Dolma means stuffed in Turkish, and the family of stuffed leaves and vegetables spread with the Ottoman Empire. The Egyptian version keeps the rice-and-herb filling and leans on tomato and plenty of herbs.", ing: ["vine leaves","courgette","aubergine","rice","parsley","dill","oil"] } },
  { id: "D036", group: "mains", country: "egypt", price: 110, calories: 690, protein: 34, carbs: 68, fat: 30, sugar: 6, est: true, halal: true, sodium: 640, satfat: 12, al: ["gluten", "milk"], may: ["celery"], diet: ["contains meat", "high protein"], cond: [], taste: "not spicy", img: "images/d036-fatta", ar: { name: "فتة باللحمة", desc: "أرز وخبز محمص بالمرقة واللحمة والزبادي بالثوم", why: "طبق العيد: أرز وخبز محمص ومرقة لحمة بالزبادي", origin: "مصر", story: "مفيش أصل مكتوب للفتة، فبنوصفها زي ما هي: طبق مصري للمناسبات والنفاس، أرز وخبز محمص تحت مرقة اللحمة، مع لحمة وزبادي بالثوم.", ing: ["أرز","خبز بلدي","لحمة","زبادي","ثوم","مرقة"] }, en: { name: "Fatta with Beef", desc: "Rice, toasted bread, beef broth, beef and garlic yoghurt", why: "The feast dish: rice, crisp bread and yoghurt-meat broth", origin: "Egypt", story: "There is no written origin for fattah, so it is described by what it is: an Egyptian dish for feasts and new mothers, rice and crisp bread under meat broth, beef and garlic yoghurt.", ing: ["rice","baladi bread","beef","yoghurt","garlic","stock"] } },
  { id: "D037", group: "mains", country: "egypt", price: 55, calories: 320, protein: 8, carbs: 34, fat: 17, sugar: 8, est: true, halal: true, sodium: 420, satfat: 2, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d25-mesaqaa", ar: { name: "مسقعة", desc: "باذنجان وطماطم وفلفل متسوين في الفرن", why: "باذنجان بالطماطم والفلفل، أكل البيت القديم", origin: "بغداد، القرن التلاتاشر", story: "باذنجان بالطبقات مع لحمة مفرومة متبلة موجود في كتاب طبخ بغدادي من القرن التلاتاشر، وبعدها في كتب عثمانية ومصرية في القرن التسعتاشر. النسخة المصرية بسيطة: باذنجان وطماطم وفلفل في الفرن.", ing: ["باذنجان","طماطم","فلفل","بصل","زيت زيتون"] }, en: { name: "Mesaqaa", desc: "Baked aubergine, tomato and pepper", why: "Aubergine baked with tomato and pepper, old home comfort", origin: "Baghdad, 13th century", story: "Aubergine layered with spiced mince appears in a 13th-century Baghdad cookbook, and again in 19th-century Ottoman and Egyptian books. The Egyptian version keeps it plain: aubergine, tomato and pepper, baked.", ing: ["aubergine","tomato","pepper","onion","olive oil"] } },
  { id: "D038", group: "mains", country: "levant", price: 80, calories: 353, protein: 24, carbs: 30, fat: 15, sugar: 3, est: false, halal: true, sodium: 700, satfat: 4, al: ["gluten", "milk"], may: ["sulphites"], diet: ["contains meat", "contains chicken", "low sugar"], cond: ["diabetes", "heart"], taste: "not spicy", img: "images/d26-chicken-shawarma", ar: { name: "شاورما دجاج", desc: "شاورما دجاج متبلة بالخبز والصوص والمخلل", why: "شاورما دجاج متبلة على السيخ، ساندوتش الشارع", origin: "الأناضول العثماني، القرن التسعتاشر", story: "شوي اللحمة على سيخ واقف وتقطيعها وهي بتشوى بدأ كدونر كباب في الدولة العثمانية في القرن التسعتاشر، ومنسوب لجزار اسمه إسكندر في بورصة. الجيروس اليوناني والشاورما الشامية الاتنين جايين منه.", ing: ["دجاج","خبز","ثوم","زبادي","بهارات","مخلل"] }, en: { name: "Chicken Shawarma", desc: "Marinated chicken shawarma in bread with sauce and pickles", why: "Marinated chicken off the spit, the street sandwich", origin: "Ottoman Anatolia, 19th century", story: "Grilling a vertical stack of meat and carving it as it cooks began as döner kebab in the 19th-century Ottoman Empire, credited to a butcher named Iskender in Bursa. Greek gyros and Levantine shawarma both come from it.", ing: ["chicken","bread","garlic","yoghurt","spices","pickles"] } },
  { id: "D039", group: "mains", country: "levant", price: 130, calories: 620, protein: 26, carbs: 74, fat: 24, sugar: 5, est: true, halal: true, sodium: 780, satfat: 7, al: ["nuts"], may: [], diet: ["contains meat", "contains chicken", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: [], taste: "not spicy", img: "images/d29-maqluba", ar: { name: "مقلوبة", desc: "أرز مقلوب بالدجاج والباذنجان والقرنبيط واللوز", why: "أرز مقلوب بالدجاج والباذنجان، طبق المناسبات", origin: "العراق العباسي، القرن التلاتاشر", story: "أول ذكر للمقلوبة في كتاب طبخ بغدادي من القرن التلاتاشر، بس كانت طبق بيض مش أرز. فيه حكاية شعبية بتربط الاسم بدخول صلاح الدين القدس سنة ١١٨٧، والمؤرخين مالهمش دليل عليها.", ing: ["أرز","دجاج","باذنجان","قرنبيط","بهارات","لوز"] }, en: { name: "Maqluba", desc: "Upside-down rice with chicken, aubergine, cauliflower and almonds", why: "Upside-down rice with chicken and aubergine", origin: "Abbasid Iraq, 13th century", story: "The first maqluba is in a 13th-century Baghdad cookbook, though that one was an egg dish rather than a rice pilaf. A folk story ties the name to Saladin entering Jerusalem in 1187; historians find no evidence for it.", ing: ["rice","chicken","aubergine","cauliflower","spices","almonds"] } },
  { id: "D040", group: "mains", country: "morocco", price: 95, calories: 430, protein: 13, carbs: 72, fat: 9, sugar: 5, est: true, halal: true, sodium: 520, satfat: 1, al: ["gluten"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "lactose-free", "low sugar"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d30-couscous", ar: { name: "كسكس بالخضار", desc: "سيمولينا مطهوة على البخار مع خضار ومرقة", why: "كسكس مطهو على البخار بالخضار، طبق الجمعة", origin: "نوميديا، شمال أفريقيا", story: "محدش عارف الكسكس بدأ إمتى. لقوا أواني تشبه الكسكاس في مواقع في موريتانيا من ٧٠٠-٤٠٠ قبل الميلاد، والمؤرخة لوسي بولنز بتحطه في مملكة نوميديا الأمازيغية.", ing: ["سيمولينا","جزر","كوسة","حمص","بصل","بهارات"] }, en: { name: "Couscous with Vegetables", desc: "Steamed semolina with vegetables and broth", why: "Steamed couscous with vegetables, the Friday dish", origin: "Numidia, North Africa", story: "Nobody knows when couscous began. Steaming vessels that look like couscoussiers were found at sites in Mauritania dated 700-400 BCE, and food historian Lucie Bolens places it in the Berber kingdom of Numidia.", ing: ["semolina","carrot","courgette","chickpeas","onion","spices"] } },
  { id: "D041", group: "mains", country: "morocco", price: 140, calories: 480, protein: 32, carbs: 18, fat: 30, sugar: 4, est: true, halal: true, sodium: 680, satfat: 7, al: [], may: ["sulphites"], diet: ["contains meat", "contains chicken", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: ["diabetes"], taste: "not spicy", img: "images/d31-chicken-tagine", ar: { name: "طاجين دجاج بالليمون المخلل", desc: "دجاج مطهو ببطء مع ليمون مخلل وزيتون وتوابل", why: "طاجين دجاج بالليمون المخلل والزيتون", origin: "تافراوت، جنوب المغرب", story: "طاجين جاي من الكلمة اليونانية تاجينون، طاسة طين. البرمة بغطا مخروطي اللي أدت الطبق اسمه أصلها من تافراوت في جنوب المغرب، وبتطهو اللحمة على نار هادية بمية قليلة.", ing: ["دجاج","ليمون مخلل","زيتون","بصل","زعفران","زنجبيل"] }, en: { name: "Chicken Tagine with Preserved Lemon", desc: "Slow-cooked chicken with preserved lemon, olives and spices", why: "Chicken tagine with preserved lemon and olives", origin: "Tafraout, southern Morocco", story: "Tajine comes from the Greek tagenon, a shallow clay pan. The cone-lidded pot that gives the dish its name originated in Tafraout in southern Morocco, and it cooks meat slowly with very little liquid.", ing: ["chicken","preserved lemon","olives","onion","saffron","ginger"] } },
  { id: "D042", group: "mains", country: "morocco", price: 175, calories: 560, protein: 34, carbs: 34, fat: 30, sugar: 18, est: true, halal: true, sodium: 700, satfat: 10, al: ["nuts"], may: ["sulphites"], diet: ["contains meat", "gluten-free", "lactose-free", "high protein"], cond: [], taste: "not spicy", img: "images/d32-lamb-tagine-prunes", ar: { name: "طاجين لحم بالبرقوق", desc: "لحم غنم مطهو مع برقوق ولوز وقرفة وعسل", why: "لحم غنم بالبرقوق واللوز والقرفة", origin: "تافراوت، جنوب المغرب", story: "بيتطهى في نفس برمة الطين بغطا مخروطي. لحمة بالبرقوق واللوز والقرفة، الجمع بين الحلو والمالح اللي المطبخ المغربي بيشارك فيه المطبخ الأندلسي.", ing: ["لحم غنم","برقوق","بصل","لوز","قرفة","زعفران","عسل"] }, en: { name: "Lamb Tagine with Prunes", desc: "Lamb slow-cooked with prunes, almonds, cinnamon and honey", why: "Lamb with prunes, almonds and cinnamon", origin: "Tafraout, southern Morocco", story: "It cooks in the same cone-lidded clay pot. Meat with prunes, almonds and cinnamon is the sweet-and-savoury pairing that Moroccan cooking shares with the Andalusi kitchen.", ing: ["lamb","prunes","onion","almonds","cinnamon","saffron","honey"] } },
  { id: "D043", group: "mains", country: "morocco", price: 150, calories: 560, protein: 26, carbs: 48, fat: 28, sugar: 9, est: true, halal: true, sodium: 540, satfat: 7, al: ["gluten", "eggs", "nuts"], may: [], diet: ["contains meat", "contains chicken", "lactose-free", "high protein"], cond: ["bp"], taste: "not spicy", img: "images/d043-pastilla", ar: { name: "بسطيلة بالدجاج", desc: "رقاق محشي دجاج ولوز وقرفة ومغطى بالسكر البودرة", why: "رقاق محشي دجاج ولوز، حلو ومالح", origin: "الأندلس لفاس", story: "الاسم من الإسباني باستيا، «فطيرة صغيرة». كتاب طبخ أندلسي من القرن التلاتاشر فيه حشوة حمام بالقرفة واللوز والزعفران، قريبة من اللي بيتحط في البسطيلة النهاردة.", ing: ["رقاق","دجاج","لوز","قرفة","بيض","بقدونس"] }, en: { name: "Chicken Pastilla", desc: "Flaky pastry filled with chicken, almonds and cinnamon", why: "Filo pie of chicken and almonds, sweet and savoury", origin: "Andalusia to Fes", story: "The name comes from the Spanish pastilla, small pastry. A 13th-century Andalusi cookbook already has a stuffing of pigeon with cinnamon, almonds and saffron, close to what goes inside a bastila today.", ing: ["warqa pastry","chicken","almonds","cinnamon","egg","parsley"] } },
  { id: "D044", group: "mains", country: "algeria", price: 120, calories: 520, protein: 26, carbs: 66, fat: 17, sugar: 6, est: true, halal: true, sodium: 700, satfat: 4, al: ["gluten"], may: [], diet: ["contains meat", "lactose-free", "high protein"], cond: ["heart"], taste: "not spicy", img: "images/d34-chakhchoukha", ar: { name: "شخشوخة", desc: "رقاق مفتت بمرقة لحم وطماطم وحمص", why: "رقاق مفتت بمرقة اللحم والحمص", origin: "الجزائر", story: "طبق جزائري من رقاق السمولينا الرقيق اللي بيتفتت بالإيد في مرقة طماطم اسمها مرقة. التفتيت هو الحكاية: كل قطعة بتشرب الصوص بشكل مختلف.", ing: ["رقاق","لحم","طماطم","حمص","بصل","راس الحانوت"] }, en: { name: "Chakhchoukha", desc: "Torn flatbread in a beef, tomato and chickpea broth", why: "Torn flatbread in lamb and chickpea sauce", origin: "Algeria", story: "An Algerian dish of thin semolina flatbread torn by hand into a tomato stew called marqa. The tearing is the point: every piece soaks up sauce differently.", ing: ["warqa pastry","beef","tomato","chickpeas","onion","ras el hanout"] } },
  { id: "D045", group: "mains", country: "algeria", price: 105, calories: 480, protein: 28, carbs: 62, fat: 13, sugar: 4, est: true, halal: true, sodium: 680, satfat: 3, al: ["gluten"], may: [], diet: ["contains meat", "contains chicken", "lactose-free", "low sugar", "high protein"], cond: ["heart"], taste: "not spicy", img: "images/d045-rechta", ar: { name: "رشتة", desc: "نودلز رفيعة بمرقة دجاج ولفت وحمص", why: "نودلز بيتي بمرقة الدجاج واللفت", origin: "الجزائر العاصمة", story: "الاسم جاي من الفارسي ريستا يعني خيط، وهي الكلمة القديمة للمكرونة، ولسه موجودة في وهران وتلمسان بشكل تارشتا. نودلز بيتي رفيعة بتتقدم في مرقة دجاج ولفت.", ing: ["نودلز","دجاج","لفت","حمص","قرفة","بصل"] }, en: { name: "Rechta", desc: "Thin noodles in chicken broth with turnip and chickpeas", why: "Homemade noodles with chicken and turnip broth", origin: "Algiers, Algeria", story: "The name comes from the Persian rista, thread, the old word for pasta, and it survives in Oran and Tlemcen as tarechta. Fine homemade noodles are served in a chicken and turnip broth.", ing: ["noodles","chicken","turnip","chickpeas","cinnamon","onion"] } },
  { id: "D046", group: "mains", country: "algeria", price: 130, calories: 450, protein: 30, carbs: 20, fat: 27, sugar: 5, est: true, halal: true, sodium: 820, satfat: 6, al: [], may: [], diet: ["contains meat", "contains chicken", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: ["diabetes"], taste: "not spicy", img: "images/d36-tajine-zitoune", ar: { name: "طاجين الزيتون", desc: "دجاج وجزر وزيتون أخضر في مرقة بالليمون", why: "طاجين دجاج بالزيتون الأخضر والجزر", origin: "تافراوت، جنوب المغرب", story: "اسمه من برمة الطين بغطا مخروطي، اللي أصلها من تافراوت في جنوب المغرب. النسخة الجزائرية بتجوز الدجاج مع زيتون أخضر وجزر وليمون.", ing: ["دجاج","زيتون أخضر","جزر","ليمون","بصل","بهارات"] }, en: { name: "Tajine Zitoune", desc: "Chicken, carrot and green olives in a lemony broth", why: "Chicken tagine with green olives and carrot", origin: "Tafraout, southern Morocco", story: "It takes its name from the cone-lidded clay pot, which originated in Tafraout in southern Morocco. Algeria's version pairs chicken with green olives, carrot and lemon.", ing: ["chicken","green olives","carrot","lemon","onion","spices"] } },
  { id: "D047", group: "mains", country: "algeria", price: 115, calories: 470, protein: 22, carbs: 52, fat: 20, sugar: 6, est: true, halal: true, sodium: 740, satfat: 5, al: [], may: [], diet: ["contains meat", "gluten-free", "lactose-free"], cond: ["heart"], taste: "not spicy", img: "images/d37-algerian-dolma", ar: { name: "دولمة جزائرية", desc: "خضار محشية لحم وأرز مطهوة في مرقة طماطم", why: "خضار محشية لحمة وأرز، طبق العائلة", origin: "المطابخ العثمانية للجزائر", story: "الدولمة هي عيلة المحشي العثمانية من خضار وورق. النسخة الجزائرية بتحشي كوسة وجزر وبطاطس بلحمة وأرز وبتطهوهم مع بعض في مرقة طماطم.", ing: ["كوسة","جزر","بطاطس","لحم مفروم","أرز","طماطم","زيت زيتون"] }, en: { name: "Algerian Dolma", desc: "Vegetables stuffed with meat and rice, cooked in tomato broth", why: "Vegetables stuffed with meat and rice", origin: "Ottoman kitchens to Algeria", story: "Dolma is the Ottoman family of stuffed vegetables and leaves. The Algerian version fills courgette, carrot and potato with meat and rice and cooks them together in tomato broth.", ing: ["courgette","carrot","potato","minced beef","rice","tomato","olive oil"] } },
  { id: "D048", group: "mains", country: "iraq", price: 210, calories: 560, protein: 40, carbs: 16, fat: 34, sugar: 3, est: true, halal: true, sodium: 760, satfat: 8, al: ["fish"], may: [], diet: ["pescatarian", "contains fish", "contains seafood", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: ["diabetes"], taste: "not spicy", img: "images/d38-masgouf", ar: { name: "مسگوف", desc: "كارب نهري مشوي على اللهب بالتمر الهندي والبهارات", why: "كارب نهري مشوي على الحطب، طبق بغداد", origin: "بغداد والبصرة، العراق", story: "طبق من بلاد الرافدين: كارب نهري بيتفتح ويتتبل ويتشوى واقف على نار مكشوفة، وأصله من دجلة والفرات. بيتعامل معاه كطبق العراق القومي.", ing: ["كارب نهري","تمر هندي","طماطم","بهارات","زيت"] }, en: { name: "Masgouf", desc: "Open-fire grilled carp with tamarind and spices", why: "Carp grilled over wood, Baghdad's own dish", origin: "Baghdad and Basra, Iraq", story: "A Mesopotamian dish of freshwater carp split open, seasoned and grilled upright over an open fire, rooted in the Tigris and Euphrates. It is widely treated as Iraq's national dish.", ing: ["river carp","tamarind","tomato","spices","oil"] } },
  { id: "D049", group: "mains", country: "iraq", price: 125, calories: 490, protein: 22, carbs: 58, fat: 20, sugar: 8, est: true, halal: true, sodium: 760, satfat: 5, al: [], may: ["sulphites"], diet: ["contains meat", "gluten-free", "lactose-free"], cond: ["heart"], taste: "not spicy", img: "images/d39-iraqi-dolma", ar: { name: "دولمة عراقية", desc: "ورق عنب وخضار محشية أرز ولحم بدبس الرمان", why: "ورق عنب وخضار محشية بدبس الرمان", origin: "المطابخ العثمانية للعراق", story: "نفس عيلة المحشي العثمانية، بس في العراق بتتعمل في حلة واحدة: ورق عنب وباذنجان وكوسة وبصل محشيين أرز ولحمة، وبينتهي بدبس رمان يدّي حموضة.", ing: ["ورق عنب","باذنجان","كوسة","أرز","لحم مفروم","دبس رمان"] }, en: { name: "Iraqi Dolma", desc: "Vine leaves and vegetables stuffed with rice and meat, pomegranate molasses", why: "Vine leaves and vegetables with pomegranate molasses", origin: "Ottoman kitchens to Iraq", story: "The same Ottoman stuffed-vegetable family, done in Iraq as one pot: vine leaves, aubergine, courgette and onion filled with rice and mince, finished with pomegranate molasses for a sour edge.", ing: ["vine leaves","aubergine","courgette","rice","minced beef","pomegranate molasses"] } },
  { id: "D050", group: "mains", country: "iraq", price: 140, calories: 580, protein: 32, carbs: 56, fat: 26, sugar: 5, est: true, halal: true, sodium: 820, satfat: 9, al: ["gluten"], may: ["celery"], diet: ["contains meat", "lactose-free", "low sugar", "high protein"], cond: [], taste: "not spicy", img: "images/d40-tashreeb", ar: { name: "تشريب لحم", desc: "خبز مبلول بمرقة لحم غنم وحمص وبصل", why: "خبز مبلل بمرقة اللحم والحمص", origin: "العراق", story: "مفيش أصل موثق للتشريب، فبنوصفه زي ما هو: خبز مفتت في طبق بيتغرق بمرقة لحم غنم وحمص وبصل لحد ما يبقى أكل بالمعلقة.", ing: ["خبز","لحم غنم","مرقة","حمص","بصل","بهارات"] }, en: { name: "Tashreeb", desc: "Bread soaked in lamb broth with chickpeas and onion", why: "Bread soaked in lamb and chickpea broth", origin: "Iraq", story: "There is no documented origin for tashreeb, so it is described by what it is: torn bread laid in a bowl and soaked with lamb broth, chickpeas and onion until it collapses into a spoon dish.", ing: ["bread","lamb","stock","chickpeas","onion","spices"] } },
  { id: "D051", group: "mains", country: "iraq", price: 180, calories: 680, protein: 34, carbs: 76, fat: 28, sugar: 6, est: true, halal: true, sodium: 880, satfat: 9, al: ["nuts"], may: ["gluten", "celery", "sulphites"], diet: ["contains meat", "lactose-free", "high protein"], cond: [], taste: "not spicy", img: "images/d41-quzi", ar: { name: "قوزي", desc: "لحم غنم على أرز بالمكسرات والزبيب والبهارات", why: "لحم غنم على أرز باللوز والزبيب", origin: "العراق", story: "الخروف المحشي الكامل ظهر باسم قوزي في قاموس ريدهاوس العثماني سنة ١٨٩٠. العراق بيقدمه لحمة على أرز باللوز والزبيب والبهارات، طبق الترابيزة الكاملة.", ing: ["لحم غنم","أرز","لوز","زبيب","بهارات","مرقة"] }, en: { name: "Quzi", desc: "Roast lamb over spiced rice with nuts and raisins", why: "Lamb over rice with almonds and raisins", origin: "Iraq", story: "A whole stuffed lamb appears as qoozi in James Redhouse's 1890 Ottoman dictionary. Iraq serves it as lamb over rice with almonds, raisins and spice, the dish of a full table.", ing: ["lamb","rice","almonds","raisins","spices","stock"] } },
  { id: "D052", group: "mains", country: "turkey", price: 160, calories: 540, protein: 34, carbs: 12, fat: 40, sugar: 2, est: true, halal: true, sodium: 560, satfat: 16, al: [], may: [], diet: ["contains meat", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: ["diabetes", "bp"], taste: "not spicy", img: "images/d27-kebab", ar: { name: "كباب مشوي", desc: "كباب لحم مشوي على الفحم مع خبز أو أرز", why: "كباب مشوي على الفحم بالبهارات", origin: "فارس والأناضول", story: "الكباب جاي من فارس والأناضول، وكتاب طبخ بغدادي من القرن العاشر جمع نسخه الرافدينية والفارسية والعربية. اللحمة على سيخ على النار هي أقدم طريقة لطهيه.", ing: ["لحم بقري","بصل","بهارات","بقدونس"] }, en: { name: "Grilled Kebab", desc: "Charcoal-grilled beef kebab with bread or rice", why: "Charcoal-grilled kebab with warm spice", origin: "Persia and Anatolia", story: "Kebab comes from Persia and Anatolia, and a 10th-century Baghdadi cookbook already collects the Mesopotamian, Persian and Arab versions of it. Meat on a skewer over fire is the oldest way of cooking it.", ing: ["beef","onion","spices","parsley"] } },
  { id: "D053", group: "mains", country: "turkey", price: 150, calories: 560, protein: 30, carbs: 14, fat: 38, sugar: 3, est: true, halal: true, sodium: 620, satfat: 15, al: ["sesame"], may: [], diet: ["contains meat", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: ["diabetes"], taste: "not spicy", img: "images/d28-kofta", ar: { name: "كفتة مشوية", desc: "كفتة لحم مفروم بالبقدونس والبهارات مع طحينة", why: "كفتة لحم مفروم بالبقدونس على الجمر", origin: "العالم العربي، القرن العاشر", story: "أول وصفات الكفتة في أقدم كتب الطبخ العربية، والمطبخ البيزنطي كان عنده نسخته. أقدم الوصفات كرات لحم غنم كبيرة متغطية بخلطة زعفران وصفار بيض.", ing: ["لحم مفروم","بصل","بقدونس","بهارات","طحينة"] }, en: { name: "Grilled Kofta", desc: "Grilled spiced minced beef with parsley and tahini", why: "Minced lamb kofta with parsley over coals", origin: "The Arab world, 10th century", story: "The first kofta recipes are in the earliest Arab cookbooks, and the Byzantine kitchen had its own. The oldest versions are large ground-lamb balls glazed in saffron and egg yolk.", ing: ["minced beef","onion","parsley","spices","tahini"] } },
  { id: "D054", group: "mains", country: "turkey", price: 330, calories: 780, protein: 42, carbs: 62, fat: 38, sugar: 8, est: true, halal: true, sodium: 1180, satfat: 14, al: ["gluten", "milk"], may: [], diet: ["contains meat", "high protein"], cond: [], taste: "not spicy", img: "images/d054-iskender-kebab", ar: { name: "إسكندر كباب", desc: "كباب على مكعبات خبز بصوص الطماطم والزبادي", why: "كباب على خبز بصوص الطماطم والزبادي", origin: "بورصة، تركيا", story: "طبق من بورصة، منسوب لإسكندر أفندي، ومبني على سيخ الدونر اللي جزارين بورصة طوّروه: لحمة مقطعة على خبز، صوص طماطم سخن، زبدة سايحة، وزبادي على الجنب.", ing: ["لحم بقري","خبز","صوص طماطم","زبادي","زبدة","فلفل"] }, en: { name: "Iskender Kebab", desc: "Kebab over bread with tomato sauce and yoghurt", why: "Kebab on bread with tomato sauce and yoghurt", origin: "Bursa, Turkey", story: "A Bursa dish named after İskender Efendi, built on the döner spit that Bursa butchers developed: sliced meat over pita, hot tomato sauce, melted butter and yoghurt on the side.", ing: ["beef","bread","tomato sauce","yoghurt","butter","pepper"] } },
  { id: "D055", group: "mains", country: "greece", price: 260, calories: 520, protein: 38, carbs: 40, fat: 22, sugar: 4, est: true, halal: true, sodium: 860, satfat: 6, al: ["gluten", "milk"], may: [], diet: ["contains meat", "contains chicken", "low sugar", "high protein"], cond: ["diabetes"], taste: "not spicy", img: "images/d055-chicken-souvlaki", ar: { name: "سوفلاكي دجاج", desc: "أسياخ دجاج بالليمون والأوريجانو مع خبز وتزاتزيكي", why: "أسياخ دجاج مشوية بالليمون والأوريجانو", origin: "سانتوريني والبر اليوناني", story: "اليونانيين بيشووا على الأسياخ من العصر البرونزي: لقوا قواعد حجرية فيها فتحات للأسياخ في سانتوريني، من قبل ثورة ثيرا في القرن السبعتاشر قبل الميلاد. السوفلاكي هو التقنية دي بليمون وأوريجانو ودجاج.", ing: ["دجاج","ليمون","أوريجانو","زيت زيتون","خبز","زبادي","خيار"] }, en: { name: "Chicken Souvlaki", desc: "Lemon-oregano chicken skewers with pita and tzatziki", why: "Chicken skewers with lemon and oregano", origin: "Santorini and the Greek mainland", story: "Greeks have cooked on skewers since the Bronze Age: stone supports with slots for spits were found on Santorini, from before the Thera eruption in the 17th century BC. Souvlaki is that technique with lemon, oregano and chicken.", ing: ["chicken","lemon","oregano","olive oil","bread","yoghurt","cucumber"] } },
  { id: "D056", group: "mains", country: "italy", price: 120, calories: 800, protein: 30, carbs: 98, fat: 30, sugar: 7, est: false, halal: true, sodium: 1140, satfat: 13, al: ["gluten", "milk"], may: [], diet: ["vegetarian", "pescatarian", "high protein"], cond: [], taste: "not spicy", img: "images/d42-pizza-margherita", ar: { name: "بيتزا مارجريتا", desc: "عجين رقيق بصوص طماطم وموتزاريلا وريحان", why: "طماطم وموتزاريلا وريحان، الأصل", origin: "نابولي، إيطاليا", story: "الحكاية الشائعة بترجعها لسنة ١٨٨٩ في نابولي، لما بيقولوا إن بيّاز عمل بيتزا بالطماطم والموتزاريلا والريحان للملكة مارجريتا بألوان العلم الإيطالي. المؤرخين بيشكوا في الزيارة، بس البيتزا نفسها حقيقية.", ing: ["عجين","طماطم","موتزاريلا","ريحان","زيت زيتون"] }, en: { name: "Margherita Pizza", desc: "Thin crust with tomato sauce, mozzarella and basil", why: "Tomato, mozzarella and basil, the original", origin: "Naples, Italy", story: "The popular story dates it to 1889 in Naples, when a pizzaiolo is said to have topped a pie with tomato, mozzarella and basil for Queen Margherita, in the colours of the Italian flag. Historians doubt the visit, but the pie is real.", ing: ["dough","tomato","mozzarella","basil","olive oil"] } },
  { id: "D057", group: "mains", country: "italy", price: 150, calories: 420, protein: 22, carbs: 40, fat: 21, sugar: 5, est: false, halal: true, sodium: 700, satfat: 10, al: ["gluten", "milk"], may: ["eggs"], diet: ["contains meat", "low sugar"], cond: ["diabetes"], taste: "not spicy", img: "images/d43-lasagna", ar: { name: "لازانيا", desc: "طبقات باستا باللحمة المفرومة والبشاميل والجبنة", why: "طبقات باستا باللحمة والبشاميل", origin: "روما لإميليا", story: "الكلمة جاية من اللاتيني لازانوم يعني حلة، عن طريق طبق روماني وصفه أبيشيوس، ويمكن من اليوناني لاجانون يعني رقاقة عجين. النسخة المخبوزة بالطبقات هي الإيطالية.", ing: ["باستا","لحم مفروم","طماطم","بشاميل","جبنة بارميزان"] }, en: { name: "Lasagna", desc: "Layers of pasta with minced beef, bechamel and cheese", why: "Layered pasta with beef ragù and béchamel", origin: "Rome to Emilia", story: "The word comes from the Latin lasanum, a pot, through a Roman dish described by Apicius, and possibly from the Greek laganon, a flat sheet of dough. The layered baked version is the Italian one.", ing: ["pasta","minced beef","tomato","béchamel","parmesan"] } },
  { id: "D058", group: "mains", country: "italy", price: 140, calories: 620, protein: 18, carbs: 78, fat: 24, sugar: 4, est: true, halal: true, sodium: 760, satfat: 12, al: ["milk"], may: ["gluten", "celery"], diet: ["contains meat", "low sugar"], cond: [], taste: "not spicy", img: "images/d058-mushroom-risotto", ar: { name: "ريزوتو مشروم", desc: "أرز إيطالي بالمشروم والمرقة والبارميزان", why: "أرز أربوريو بالمشروم والبارميزان", origin: "ميلانو ووادي بو", story: "الأرز بيتزرع في جنوب إيطاليا من قرون وطلع شمال لمستنقعات وادي بو. الريزوتو أصله ميلاني، ونسخة المشروم هي نسخة الخريف، وبتتقفل بالزبدة والبارميزان.", ing: ["أرز أربوريو","مشروم","مرقة","بارميزان","زبدة","بصل"] }, en: { name: "Mushroom Risotto", desc: "Italian rice cooked with mushrooms, broth and parmesan", why: "Arborio rice with mushrooms and parmesan", origin: "Milan and the Po Valley", story: "Rice has grown in southern Italy for centuries and moved north to the marshes of the Po Valley. Risotto is Milanese in origin, and the mushroom version is the autumn one, finished with butter and parmesan.", ing: ["arborio rice","mushroom","stock","parmesan","butter","onion"] } },
  { id: "D059", group: "mains", country: "italy", price: 240, calories: 560, protein: 17, carbs: 74, fat: 20, sugar: 9, est: true, halal: true, sodium: 760, satfat: 5, al: ["gluten", "milk"], may: ["eggs"], diet: ["vegetarian", "pescatarian"], cond: ["heart"], taste: "not spicy", img: "images/d059-pasta-alla-norma", ar: { name: "باستا ألا نورما", desc: "باذنجان مقلي وطماطم وجبنة ريكوتا مملحة", why: "باذنجان مقلي وطماطم وجبنة", origin: "كاتانيا، صقلية", story: "طبق صقلي من كاتانيا: مكرونة بصوص طماطم وباذنجان مقلي وريكوتا مملحة. الاسم عادةً بيتربط بأوبرا نورما لبيّليني، كإطراء لطبق يستاهل.", ing: ["باستا","باذنجان","طماطم","ثوم","ريحان","ريكوتا"] }, en: { name: "Pasta alla Norma", desc: "Fried aubergine, tomato and salted ricotta", why: "Fried aubergine, tomato and salted ricotta", origin: "Catania, Sicily", story: "A Sicilian dish from Catania: pasta with tomato, fried aubergine and salted ricotta. The name is usually traced to Bellini's opera Norma, as a compliment to a dish thought worthy of it.", ing: ["pasta","aubergine","tomato","garlic","basil","ricotta salata"] } },
  { id: "D060", group: "mains", country: "france", price: 95, calories: 210, protein: 4, carbs: 22, fat: 12, sugar: 9, est: true, halal: true, sodium: 380, satfat: 2, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d49-ratatouille", ar: { name: "راتاتوي", desc: "باذنجان وكوسة وفلفل وطماطم بالزعتر البري", why: "باذنجان وكوسة وفلفل مطهو ببطء", origin: "بروفانس، فرنسا", story: "الطبق بشكله الحالي مبقاش ممكن غير لما الطماطم والفلفل والقرع وصلوا من الأمريكتين بعد القرن الستاشر واتقبلوا كأكل في التمنتاشر والتسعتاشر. الباذنجان وصل البحر المتوسط قبل كده.", ing: ["باذنجان","كوسة","فلفل","طماطم","بصل","زعتر"] }, en: { name: "Ratatouille", desc: "Aubergine, courgette, pepper and tomato with herbs", why: "Slow-cooked aubergine, courgette and pepper", origin: "Provence, France", story: "The modern dish only became possible after tomatoes, peppers and squash arrived from the Americas following the 16th century and were accepted as food in the 18th and 19th. Aubergine reached the Mediterranean earlier.", ing: ["aubergine","courgette","pepper","tomato","onion","thyme"] } },
  { id: "D061", group: "mains", country: "france", price: 320, calories: 620, protein: 52, carbs: 38, fat: 28, sugar: 2, est: true, halal: true, sodium: 890, satfat: 8, al: ["milk"], may: [], diet: ["contains meat", "contains chicken", "gluten-free", "low sugar", "high protein"], cond: ["diabetes"], taste: "not spicy", img: "images/d061-roast-chicken", ar: { name: "دجاج بلدي مشوي", desc: "فرخة بلدية مشوية بالزبدة والأعشاب مع بطاطس", why: "فرخة بلدية مشوية بالزبدة والأعشاب", origin: "فرنسا (مفيش أصل واحد)", story: "الدجاج المشوي مالوش بلد واحد: هو أبسط طريقة لطهي فرخة، على نار أو سيخ أو في الفرن، بتلف في دهنها. النسخة الفرنسية زبدة وأعشاب وفرخة بلدية.", ing: ["دجاج","زبدة","زعتر","ليمون","بطاطس","ثوم"] }, en: { name: "Roast Free-Range Chicken", desc: "Free-range chicken roasted with butter and herbs, potatoes alongside", why: "Free-range roast chicken with butter and herbs", origin: "France (no single origin)", story: "Roast chicken has no single birthplace: it is the plainest way to cook a bird, over fire, on a spit or in an oven, turning in its own fat. The French farmhouse version is butter, herbs and a free-range bird.", ing: ["chicken","butter","thyme","lemon","potato","garlic"] } },
  { id: "D062", group: "mains", country: "france", price: 340, calories: 700, protein: 40, carbs: 24, fat: 52, sugar: 1, est: true, halal: true, sodium: 820, satfat: 17, al: [], may: [], diet: ["contains meat", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: ["diabetes"], taste: "not spicy", img: "images/d062-duck-confit", ar: { name: "كونفي دي كانار", desc: "بط مطهو ببطء في دهنه مع بطاطس", why: "بط مطهو في دهنه، من الجنوب الغربي", origin: "جاسكوني، جنوب غرب فرنسا", story: "الكونفي طريقة قديمة لحفظ اللحمة: تطهوها ببطء في دهنها وبعدين تخزنها تحت الدهن. في جاسكوني بيستخدموا البطة كلها، والفخد المطهو بالطريقة دي هو الكونفي دي كانار.", ing: ["بط","دهن بط","ثوم","زعتر","بطاطس","ملح"] }, en: { name: "Duck Confit", desc: "Duck slow-cooked in its own fat, with potatoes", why: "Duck cooked in its own fat, from the south-west", origin: "Gascony, south-west France", story: "Confit is an old way of keeping meat: cook it slowly in its own fat, then store it under that fat. In Gascony the whole duck is used, and the leg, cooked this way, is the confit de canard.", ing: ["duck","duck fat","garlic","thyme","potato","salt"] } },
  { id: "D063", group: "mains", country: "france", price: 210, calories: 480, protein: 14, carbs: 32, fat: 32, sugar: 4, est: true, halal: true, sodium: 620, satfat: 15, al: ["gluten", "eggs", "milk"], may: [], diet: ["vegetarian", "pescatarian", "low sugar"], cond: ["diabetes"], taste: "not spicy", img: "images/d063-vegetable-quiche", ar: { name: "كيش خضار", desc: "تارت بيض وكريمة بالكوسة والفلفل والجبنة", why: "تارت بيض وخضار بالكريمة", origin: "لورين، فرنسا", story: "بيض وكريمة في عجين مسجلين في كتاب طبخ إنجليزي من القرن ال14، وطبق شبيه بالكيش اتقدم لتشارلز التالت دوق لورين سنة ١٥٨٦. النسخة دي من غير لحم مقدد وبتحتفظ بالكسترد.", ing: ["دقيق","بيض","كريمة","كوسة","فلفل","جبنة جرويير"] }, en: { name: "Vegetable Quiche", desc: "Egg and cream tart with courgette, pepper and cheese", why: "Egg and vegetable tart with cream", origin: "Lorraine, France", story: "Eggs and cream baked in pastry are recorded in a 14th-century English cookbook, and a quiche-like dish was served to Charles III, Duke of Lorraine, in 1586. This version leaves the cured meat out and keeps the custard.", ing: ["flour","egg","cream","courgette","pepper","gruyère"] } },
  { id: "D064", group: "mains", country: "spain", price: 210, calories: 610, protein: 30, carbs: 78, fat: 18, sugar: 4, est: true, halal: true, sodium: 980, satfat: 3, al: ["crustaceans", "molluscs"], may: [], diet: ["pescatarian", "contains seafood", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: ["heart"], taste: "not spicy", img: "images/d50-paella", ar: { name: "بايلا بالمأكولات البحرية", desc: "أرز بالزعفران والجمبري والمأكولات البحرية والفلفل", why: "أرز بالزعفران والجمبري والمأكولات البحرية", origin: "فالنسيا، إسبانيا", story: "طبق أرز من مجتمع فالنسيا، بيتسوى في طاسة واسعة قليلة العمق وهي اللي أدته اسمه. الأصل الفالنسي فيه أرنب ودجاج وبط وحلزون، ونسخة المأكولات البحرية هي اللي سافرت.", ing: ["أرز","جمبري","مأكولات بحرية","زعفران","فلفل","بازلاء"] }, en: { name: "Seafood Paella", desc: "Saffron rice with prawns, shellfish and pepper", why: "Saffron rice with prawns and shellfish", origin: "Valencia, Spain", story: "A rice dish from the Valencian Community, cooked in a wide shallow pan that gives it its name. The original valenciana has rabbit, chicken, duck and snails; the seafood version is the one that travelled.", ing: ["rice","prawns","shellfish","saffron","pepper","peas"] } },
  { id: "D065", group: "mains", country: "india", price: 145, calories: 425, protein: 30, carbs: 14, fat: 29, sugar: 6, est: false, halal: true, sodium: 700, satfat: 16, al: ["milk"], may: [], diet: ["contains meat", "contains chicken", "gluten-free", "high protein"], cond: [], taste: "not spicy", img: "images/d60-butter-chicken", ar: { name: "بتر تشيكن", desc: "دجاج في صوص طماطم وزبدة وكريمة بالتوابل", why: "دجاج في صوص طماطم بالزبدة والكريمة", origin: "دلهي القديمة، الخمسينات", story: "عمله كوندان لال جاجي وكوندان لال جوجرال، لاجئين هندوس بنجاب من بيشاور بعد التقسيم، وخلطوا فراخ التندوري الفاضلة في صوص طماطم بالزبدة. قدموه في مطعم موتي محل في دارياجانج بدلهي القديمة.", ing: ["دجاج","طماطم","زبدة","كريمة","جارام ماسالا","زنجبيل"] }, en: { name: "Butter Chicken", desc: "Chicken in a tomato, butter and cream sauce", why: "Chicken in tomato, butter and cream", origin: "Old Delhi, 1950s", story: "Created by Kundan Lal Jaggi and Kundan Lal Gujral, Punjabi Hindu refugees from Peshawar after Partition, who mixed leftover tandoori chicken into a tomato sauce rich with butter. They served it at Moti Mahal in Daryaganj, Old Delhi.", ing: ["chicken","tomato","butter","cream","garam masala","ginger"] } },
  { id: "D066", group: "mains", country: "india", price: 135, calories: 680, protein: 30, carbs: 88, fat: 22, sugar: 5, est: true, halal: true, sodium: 860, satfat: 8, al: ["milk"], may: [], diet: ["contains meat", "contains chicken", "gluten-free", "low sugar", "high protein"], cond: [], taste: "not spicy", img: "images/d61-biryani", ar: { name: "برياني دجاج", desc: "أرز بسمتي بالدجاج والزعفران والبصل المقلي", why: "أرز بسمتي بالزعفران والدجاج بالطبقات", origin: "الهند المغولية", story: "البرياني كان موجود في الهند في العهد المغولي، لكن هل اتولد هناك؟ ده محل خلاف. بيفتكروا أصله طبق أرز فارسي، بلاو أو برنج بريان: طهي بطيء ولحمة متبلة بالزبادي وتوابل هندية.", ing: ["أرز بسمتي","دجاج","زعفران","بصل","زبادي","توابل"] }, en: { name: "Chicken Biryani", desc: "Basmati rice with chicken, saffron and fried onion", why: "Saffron basmati layered with chicken", origin: "Mughal India", story: "Biryani was present in Mughal-era India, though whether it was created there is debated. It is thought to come from a Persian rice dish, pilau or birinj biryan: slow cooking, yoghurt-marinated meat and Indian spice.", ing: ["basmati rice","chicken","saffron","onion","yoghurt","mixed spice"] } },
  { id: "D067", group: "mains", country: "india", price: 115, calories: 420, protein: 20, carbs: 16, fat: 32, sugar: 4, est: true, halal: true, sodium: 680, satfat: 16, al: ["milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free", "low sugar"], cond: ["diabetes"], taste: "not spicy", img: "images/d62-palak-paneer", ar: { name: "بالاك بانير", desc: "سبانخ مطهوة بالتوابل مع مكعبات جبنة بانير", why: "سبانخ بالجبنة الهندية والزنجبيل", origin: "شبه القارة الهندية", story: "بانير في بيوريه تقيل من السبانخ، وبالاك هي كلمة سبانخ في الهندي والبنجابي والماراثي. واحد من الأطباق النباتية الأساسية في شبه القارة، ورخيص في عمله.", ing: ["سبانخ","بانير","بصل","ثوم","زنجبيل","سمن"] }, en: { name: "Palak Paneer", desc: "Spinach cooked with spices and cubes of paneer", why: "Spinach with paneer and ginger", origin: "Indian subcontinent", story: "Paneer in a thick purée of spinach, palak being the word for spinach in Hindi, Punjabi and Marathi. It is one of the standard vegetarian dishes of the subcontinent, and cheap to make.", ing: ["spinach","paneer","onion","garlic","ginger","ghee"] } },
  { id: "D068", group: "mains", country: "india", price: 100, calories: 440, protein: 16, carbs: 46, fat: 22, sugar: 5, est: true, halal: true, sodium: 580, satfat: 12, al: ["milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free", "low sugar"], cond: ["bp"], taste: "not spicy", img: "images/d63-dal-makhani", ar: { name: "دال مخني", desc: "عدس أسود مطهو ببطء بالزبدة والكريمة", why: "عدس أسود مطهو ببطء بالزبدة", origin: "دلهي القديمة، الخمسينات", story: "نفس مطبخ موتي محل ونفس الطاهيين. بعد الدجاج بالزبدة عايزين طبق نباتي يقعده جنبه، وزبون دائم اقترح عدس أسود يتطهى ببطء بالزبدة والكريمة.", ing: ["عدس أسود","زبدة","كريمة","طماطم","ثوم","زنجبيل"] }, en: { name: "Dal Makhani", desc: "Black lentils slow-cooked with butter and cream", why: "Black lentils slow-cooked with butter", origin: "Old Delhi, 1950s", story: "The same Moti Mahal kitchen, the same two chefs. After butter chicken they wanted a vegetarian dish to sit beside it, and a regular diner suggested black lentils simmered slow with butter and cream.", ing: ["black lentils","butter","cream","tomato","garlic","ginger"] } },
  { id: "D069", group: "mains", country: "china", price: 85, calories: 520, protein: 14, carbs: 72, fat: 18, sugar: 4, est: true, halal: true, sodium: 980, satfat: 4, al: ["eggs", "soy", "sesame"], may: ["gluten"], diet: ["vegetarian", "pescatarian", "lactose-free", "low sugar"], cond: ["heart"], taste: "not spicy", img: "images/d67-fried-rice", ar: { name: "فريد رايس", desc: "أرز مقلي بالبيض والخضار وصوص الصويا", why: "أرز مقلي بالبيض والخضار", origin: "الصين", story: "أرز مطهو بيتقلب على نار عالية في الووك مع بيض وخضار أو لحمة. بدأ كطريقة لاستخدام أرز اليوم اللي فات، وعشان كده الوصفة بتشترط أرز بارد وناشف.", ing: ["أرز","بيض","بازلاء","جزر","صويا","زيت سمسم"] }, en: { name: "Fried Rice", desc: "Wok-fried rice with egg, vegetables and soy sauce", why: "Rice fried with egg and vegetables", origin: "China", story: "Cooked rice stir-fried hard in a wok with egg, vegetables or meat. It began as a way to use rice left from the day before, which is why the recipe insists on cold, dry grains.", ing: ["rice","egg","peas","carrot","soy","sesame oil"] } },
  { id: "D070", group: "mains", country: "japan", price: 150, calories: 380, protein: 18, carbs: 52, fat: 9, sugar: 6, est: true, halal: true, sodium: 620, satfat: 2, al: ["fish", "soy"], may: ["gluten", "sulphites"], diet: ["pescatarian", "contains fish", "contains seafood", "lactose-free"], cond: ["heart"], taste: "not spicy", img: "images/d65-sushi", ar: { name: "سوشي سلمون وأفوكادو", desc: "أرز مخلل مع السلمون والأفوكادو في ورق البحر", why: "أرز مخلل بالسلمون والأفوكادو", origin: "اليابان", story: "السوشي بيتعرف بالأرز مش بالسمك: أرز متبل بالخل والسكر والملح، مع حاجة فوقه أو جواه. السمك النيء أشهر حاجة، بس الأرز المخلل هو الثابت.", ing: ["أرز","سلمون","أفوكادو","نوري","خل أرز","صويا"] }, en: { name: "Salmon Avocado Sushi", desc: "Seasoned rice with salmon and avocado in nori", why: "Vinegared rice with salmon and avocado", origin: "Japan", story: "Sushi is defined by the rice, not the fish: rice seasoned with vinegar, sugar and salt, with a topping or filling. Raw seafood is the most common, but the vinegared rice is the constant.", ing: ["rice","salmon","avocado","nori","rice vinegar","soy"] } },
  { id: "D071", group: "mains", country: "japan", price: 120, calories: 640, protein: 30, carbs: 78, fat: 22, sugar: 6, est: true, halal: true, sodium: 1400, satfat: 7, al: ["gluten", "eggs", "soy"], may: ["celery"], diet: ["contains meat", "contains chicken", "lactose-free", "high protein"], cond: [], taste: "not spicy", img: "images/d66-ramen", ar: { name: "رامن", desc: "نودلز قمح في مرقة دجاج بالصويا والبيض والبصل الأخضر", why: "نودلز في مرقة دجاج بالصويا", origin: "اليابان، من نودلز صينية", story: "طبق ياباني صيني: نودلز قمح قلوي في مرقة سخنة، غالبًا صويا أو ميسو. كل منطقة في اليابان ليها نسختها، والإضافات بتختلف من واحدة للتانية.", ing: ["نودلز","مرقة دجاج","صويا","بيض","بصل أخضر","زنجبيل"] }, en: { name: "Ramen", desc: "Wheat noodles in chicken and soy broth with egg and spring onion", why: "Noodles in chicken and soy broth", origin: "Japan, from Chinese noodles", story: "A Japanese-Chinese dish: alkaline wheat noodles in a hot broth, usually shoyu or miso. Nearly every region in Japan has its own version, and the toppings change from one to the next.", ing: ["noodles","chicken stock","soy","egg","spring onion","ginger"] } },
  { id: "D072", group: "mains", country: "japan", price: 260, calories: 640, protein: 36, carbs: 58, fat: 28, sugar: 6, est: true, halal: true, sodium: 900, satfat: 6, al: ["gluten", "eggs"], may: ["fish"], diet: ["contains meat", "contains chicken", "lactose-free", "high protein"], cond: [], taste: "not spicy", img: "images/d072-chicken-katsu", ar: { name: "تشيكن كاتسو", desc: "دجاج مغطى بالبقسماط ومقلي مع صوص كاتسو وأرز", why: "دجاج مغطى بالبقسماط ومقلي، مع صوص", origin: "طوكيو، ١٨٩٩", story: "الكاتسو جاي من الكوتليت الفرنسي، قطعة مغطاة بالبقسماط ومقلية في الزبدة، ووصل اليابان في عصر ميجي. القطعة المغطاة بالبقسماط اتعملت سنة ١٨٩٩ في مطعم رينجاتيه في طوكيو، والدجاج نفس الطريقة.", ing: ["دجاج","بقسماط","دقيق","بيض","صوص كاتسو","كرنب","أرز"] }, en: { name: "Chicken Katsu", desc: "Breaded fried chicken with katsu sauce and rice", why: "Breaded fried chicken with sauce", origin: "Tokyo, 1899", story: "Katsu came from the French côtelette, a breaded cutlet fried in butter, and reached Japan in the Meiji era. The cutlet was made in 1899 at Rengatei, a Tokyo restaurant serving European food, and chicken is the same method.", ing: ["chicken","breadcrumbs","flour","egg","katsu sauce","cabbage","rice"] } },
  { id: "D073", group: "mains", country: "korea", price: 140, calories: 480, protein: 24, carbs: 64, fat: 14, sugar: 6, est: false, halal: true, sodium: 780, satfat: 4, al: ["eggs"], may: ["gluten", "soy"], diet: ["contains meat", "lactose-free"], cond: ["heart"], taste: "spicy", img: "images/d68-bibimbap", ar: { name: "بيبيمباب", desc: "أرز بالخضار واللحم والبيض وصلصة الجوتشو", why: "أرز بالخضار واللحم والبيض، تخلطيه بنفسك", origin: "كوريا", story: "الأصل مش معروف. مدرسة بترجّعه لطقس الأجداد، حيث كانت القرابين بتتخلط في طبق واحد قبل الأكل؛ ومدرسة تانية بتقول فلاحين خلطوا الأرز بالأطباق الجانبية في الخلا.", ing: ["أرز","لحم بقري","سبانخ","جزر","بيض","جوتشو"] }, en: { name: "Bibimbap", desc: "Rice with vegetables, beef, egg and gochujang sauce", why: "Rice with vegetables, beef and egg, mixed at the table", origin: "Korea", story: "The origin is unknown. One school traces it to the ancestral rite, where the offerings were mixed into one bowl before eating; another to farmers mixing rice with side dishes outdoors.", ing: ["rice","beef","spinach","carrot","egg","gochujang"] } },
  { id: "D074", group: "mains", country: "korea", price: 165, calories: 540, protein: 34, carbs: 18, fat: 36, sugar: 10, est: true, halal: true, sodium: 980, satfat: 12, al: ["soy", "sesame"], may: ["gluten"], diet: ["contains meat", "lactose-free", "high protein"], cond: [], taste: "not spicy", img: "images/d69-bulgogi", ar: { name: "بولجوجي", desc: "شرائح لحم بقري متبلة بالصويا والكمثرى والسمسم", why: "لحم بقري متبل بالصويا والكمثرى", origin: "كوريا في عهد جوجوريو", story: "البولجوجي بيرجع لعهد جوجوريو، وكان اسمه ميكجوك، لحمة بقري مشوية على سيخ. في عهد جوسون كان اسمه نوبياني، لحمة مفرودة رقيقة، وكان أكل الأغنياء.", ing: ["لحم بقري","صويا","كمثرى","ثوم","سمسم","بصل أخضر"] }, en: { name: "Bulgogi", desc: "Thin beef slices marinated in soy, pear and sesame", why: "Beef marinated in soy and pear", origin: "Goguryeo Korea", story: "Bulgogi goes back to the Goguryeo era, when it was maekjeok, beef grilled on a skewer. In the Joseon period it was neobiani, thinly spread meat, and it was food for the wealthy.", ing: ["beef","soy","pear","garlic","sesame","spring onion"] } },
  { id: "D075", group: "mains", country: "korea", price: 125, calories: 420, protein: 24, carbs: 18, fat: 28, sugar: 6, est: true, halal: true, sodium: 1200, satfat: 9, al: ["soy"], may: ["gluten", "crustaceans", "fish"], diet: ["contains meat", "lactose-free"], cond: [], taste: "spicy", img: "images/d70-kimchi-jjigae", ar: { name: "كيمتشي جيجي", desc: "يخنة كيمتشي باللحم البقري والتوفو والبصل الأخضر", why: "يخنة الكيمتشي بالتوفو", origin: "كوريا، عهد جوسون", story: "الكيمتشي كان مخلل خضار عادي قبل عهد جوسون بكتير. أول ما الفلفل الحار وصل كوريا في نص الفترة دي، ظهر الكيمتشي الأحمر اللي نعرفه، واليخنة ظهرت معاه.", ing: ["كيمتشي","لحم","توفو","بصل أخضر","معجون فلفل"] }, en: { name: "Kimchi Jjigae", desc: "Kimchi stew with beef, tofu and spring onion", why: "Kimchi stew with tofu", origin: "Korea, Joseon era", story: "Kimchi was a plain pickled vegetable long before the Joseon era. Once chilli peppers reached Korea in the middle of that period, the red kimchi we know appeared, and the stew came with it.", ing: ["kimchi","beef","tofu","spring onion","chilli paste"] } },
  { id: "D076", group: "mains", country: "korea", price: 155, calories: 720, protein: 34, carbs: 52, fat: 40, sugar: 18, est: true, halal: true, sodium: 980, satfat: 10, al: ["gluten", "sesame"], may: ["soy"], diet: ["contains meat", "contains chicken", "lactose-free", "high protein"], cond: [], taste: "spicy", img: "images/d71-korean-fried-chicken", ar: { name: "كوريان فرايد تشيكن", desc: "فراخ مقلية مقرمشة بصوص حار حلو", why: "فراخ مقلية مقرمشة بصوص حار حلو", origin: "كوريا، عهد جوسون", story: "قلي الفراخ كان تقنية موجودة في كوريا في القرن الخمستاشر. طهاة جوسون الأوائل عملوا بوجي بصبوب الصويا وزيت السمسم ومية العجين والخل على الفراخ في زيت سخن؛ والنسخة المقلية مرتين حديثة جدًا.", ing: ["فراخ","دقيق","جوتشو","عسل","ثوم","سمسم"] }, en: { name: "Korean Fried Chicken", desc: "Double-fried chicken in a sweet and spicy glaze", why: "Double-fried chicken in sweet-hot glaze", origin: "Korea, Joseon era", story: "Frying chicken was already a technique in 15th-century Korea. Early Joseon cooks made pogye by pouring soy sauce, sesame oil, flour water and vinegar over chicken in hot oil; the modern double-fried version is much later.", ing: ["chicken","flour","gochujang","honey","garlic","sesame"] } },
  { id: "D077", group: "mains", country: "thailand", price: 130, calories: 480, protein: 24, carbs: 58, fat: 16, sugar: 9, est: false, halal: true, sodium: 720, satfat: 3, al: ["crustaceans", "eggs", "fish", "peanuts"], may: [], diet: ["pescatarian", "contains fish", "contains seafood", "gluten-free", "lactose-free"], cond: ["heart"], taste: "not spicy", img: "images/d64-pad-thai", ar: { name: "باد تاي", desc: "نودلز أرز بالجمبري والبيض والفول السوداني والليمون", why: "نودلز الأرز بالفول السوداني والليمون", origin: "تايلاند", story: "بدأ باسم كواي تياو باد تاي، وكواي تياو هي الكلمة التايلاندية للنودلز الأرز الصيني التقيل، ماخوذة من كلمة تيوتشو لشاهي فن. نودلز أرز وتمر هندي وصوص سمك وفول سوداني وليمون.", ing: ["نودلز أرز","جمبري","بيض","فول سوداني","ليمون","صوص السمك"] }, en: { name: "Pad Thai", desc: "Rice noodles with prawns, egg, peanuts and lime", why: "Rice noodles with peanut and lime", origin: "Thailand", story: "It began as kuai tiao pad thai, and kuai tiao is Thai for a thick Chinese rice noodle, borrowed from the Teochew word for shahe fen. Rice noodles, tamarind, fish sauce, peanut and lime.", ing: ["rice noodles","prawns","egg","peanut","lemon","fish sauce"] } },
  { id: "D078", group: "mains", country: "thailand", price: 280, calories: 620, protein: 30, carbs: 32, fat: 42, sugar: 8, est: true, halal: true, sodium: 1080, satfat: 26, al: [], may: ["crustaceans", "fish", "nuts"], diet: ["contains meat", "contains chicken", "gluten-free", "lactose-free", "high protein"], cond: [], taste: "spicy", img: "images/d078-green-curry", ar: { name: "كاري أخضر", desc: "كاري أخضر بحليب جوز الهند والدجاج والريحان", why: "كاري أخضر بحليب جوز الهند والدجاج", origin: "تايلاند", story: "الاسم من اللون اللي بيطلع من الفلفل الأخضر الطازج في حليب جوز الهند. الكلمة التايلاندية للدرجة دي من الأخضر هي وان، يعني حلو، وهي عن اللون مش الطعم.", ing: ["دجاج","حليب جوز هند","معجون كاري أخضر","باذنجان تايلاندي","ريحان","فلفل"] }, en: { name: "Green Curry", desc: "Green curry with coconut milk, chicken and basil", why: "Green curry with coconut milk and chicken", origin: "Thailand", story: "The name comes from the colour the fresh green chillies give the coconut milk. In Thai the word for that shade is wan, sweet, which is about the colour, not the taste.", ing: ["chicken","coconut milk","green curry paste","Thai aubergine","basil","pepper"] } },
  { id: "D079", group: "mains", country: "america", price: 110, calories: 520, protein: 28, carbs: 48, fat: 24, sugar: 6, est: true, halal: true, sodium: 900, satfat: 5, al: ["gluten", "eggs"], may: ["mustard", "sesame"], diet: ["contains meat", "contains chicken", "lactose-free", "high protein"], cond: ["heart"], taste: "not spicy", img: "images/d54-chicken-burger", ar: { name: "تشيكن برجر", desc: "برجر فراخ مقلي مع خس وطماطم وصوص", why: "برجر دجاج مقرمش بالخس والمايونيز", origin: "الولايات المتحدة", story: "أصل البرجر لسه محل جدل: كتاب طبخ إنجليزي من ١٧٥٨ بيقترح تقديم سجق هامبورغ مشوي وتحته توست، وهامبورغ كان عندها الروندستوك فورم. نسخة الدجاج تبديل من القرن العشرين.", ing: ["دجاج","خبز برجر","خس","طماطم","مايونيز","دقيق"] }, en: { name: "Chicken Burger", desc: "Crispy chicken burger with lettuce, tomato and sauce", why: "Crisp chicken burger with lettuce and mayo", origin: "United States", story: "The burger's origins are still argued over: a 1758 English cookbook already suggests serving a Hamburg sausage roasted with toast under it, and Hamburg had its own Rundstück warm. The chicken version is a 20th-century swap.", ing: ["chicken","burger bun","lettuce","tomato","mayonnaise","flour"] } },
  { id: "D080", group: "mains", country: "america", price: 140, calories: 540, protein: 30, carbs: 40, fat: 30, sugar: 7, est: true, halal: true, sodium: 880, satfat: 13, al: ["gluten", "milk"], may: ["sesame"], diet: ["contains meat", "high protein"], cond: [], taste: "not spicy", img: "images/d55-beef-burger", ar: { name: "بيف برجر", desc: "برجر لحم بقري مشوي مع جبنة شيدر وصوص", why: "برجر لحم بقري بالشيدر والصوص", origin: "الولايات المتحدة", story: "أصل البرجر لسه محل جدل؛ كتاب طبخ إنجليزي من ١٧٥٨ بيقترح سجق هامبورغ مشوي وتحته توست محمص. قرص اللحمة البقري في العيش هو النسخة الأمريكية على الطريق.", ing: ["لحم بقري","خبز برجر","شيدر","خس","طماطم","صوص"] }, en: { name: "Beef Burger", desc: "Grilled beef patty with cheddar and sauce", why: "Beef burger with cheddar and sauce", origin: "United States", story: "The burger's origin is still argued over; a 1758 English cookbook already suggests a Hamburg sausage roasted with toasted bread under it. The plain beef patty in a bun is the American roadside version.", ing: ["beef","burger bun","cheddar","lettuce","tomato","sauce"] } },
  { id: "D081", group: "mains", country: "america", price: 185, calories: 700, protein: 42, carbs: 42, fat: 44, sugar: 8, est: false, halal: true, sodium: 1180, satfat: 21, al: ["gluten", "milk"], may: ["sesame", "sulphites"], diet: ["contains meat", "high protein"], cond: [], taste: "not spicy", img: "images/d56-double-cheeseburger", ar: { name: "دبل تشيز برجر", desc: "قطعتين لحم وجبنة مضاعفة", why: "دبل لحم وشيدر، للأكل بجد", origin: "الولايات المتحدة، العشرينات", story: "الجبنة على البرجر بقت شائعة في العشرينات، بعد ما تربية البقر في السهول الكبرى خلت اللحمة أكل يومي. كذا مكان بينسب لنفسه أول تشيز برجر، ومفيش دعوى منهم حسمت الموضوع.", ing: ["لحم بقري","خبز برجر","شيدر","مخلل","صوص"] }, en: { name: "Double Cheeseburger", desc: "Two beef patties and double cheese", why: "Double beef and cheddar, the serious order", origin: "United States, 1920s", story: "Cheese on hamburgers became popular in the 1920s, once Great Plains ranching made beef an everyday food. Several places claim the first cheeseburger, and none of the claims settles it.", ing: ["beef","burger bun","cheddar","pickles","sauce"] } },
  { id: "D082", group: "mains", country: "america", price: 155, calories: 610, protein: 34, carbs: 40, fat: 38, sugar: 6, est: true, halal: true, sodium: 820, satfat: 17, al: ["gluten", "milk"], may: ["sesame"], diet: ["contains meat", "high protein"], cond: [], taste: "not spicy", img: "images/d57-mushroom-swiss-burger", ar: { name: "مشروم سويس برجر", desc: "لحم بقري مع مشروم وجبنة سويس", why: "لحم بمشروم وجبنة سويسرية", origin: "الولايات المتحدة", story: "البرجر نفسه ملوش مخترع متفق عليه، ونسخة المشروم والجبنة طلعت من الداينر الأمريكي. مشروم متشحّم بالزبدة وجبنة سويسرية سايحة على قرص لحمة.", ing: ["لحم بقري","خبز برجر","مشروم","جبنة سويس","زبدة"] }, en: { name: "Mushroom Swiss Burger", desc: "Beef with sautéed mushrooms and Swiss cheese", why: "Beef with mushrooms and Swiss cheese", origin: "United States", story: "The burger itself has no settled inventor, and the mushroom-and-cheese version grew out of the American diner. Mushrooms cooked down with butter, Swiss cheese melted over a beef patty.", ing: ["beef","burger bun","mushroom","Swiss cheese","butter"] } },
  { id: "D083", group: "mains", country: "america", price: 95, calories: 430, protein: 15, carbs: 48, fat: 20, sugar: 5, est: true, halal: true, sodium: 620, satfat: 3, al: ["gluten", "sesame"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "lactose-free", "low sugar"], cond: ["heart"], taste: "not spicy", img: "images/d58-veggie-burger", ar: { name: "برجر نباتي", desc: "قرص حمص وخضار مشوي مع صوص الطحينة", why: "برجر خضار وحمص، نباتي بالكامل", origin: "لندن، ١٩٨٢", story: "الاسم يمكن اتولد في لندن سنة ١٩٨٢ على إيد جريجوري سامز، اللي سماه فيجي برجر وباعه من محل أكل طبيعي عيلته كانت بتديره من الستينات.", ing: ["حمص","خبز برجر","كوسة","جزر","طحينة"] }, en: { name: "Veggie Burger", desc: "Chickpea patty with grilled vegetables and tahini", why: "Vegetable and chickpea patty, fully plant-based", origin: "London, 1982", story: "The name may have been coined in London in 1982 by Gregory Sams, who called it the VegeBurger and sold it through a natural food shop his family had run since the 1960s.", ing: ["chickpeas","burger bun","courgette","carrot","tahini"] } },
  { id: "D084", group: "mains", country: "america", price: 105, calories: 580, protein: 30, carbs: 50, fat: 28, sugar: 5, est: true, halal: true, sodium: 900, satfat: 6, al: ["gluten", "eggs"], may: ["milk", "mustard", "sulphites"], diet: ["contains meat", "contains chicken", "low sugar", "high protein"], cond: [], taste: "not spicy", img: "images/d59-crispy-chicken-sandwich", ar: { name: "ساندويتش دجاج كريسبي", desc: "دجاج مقرمش مع صوص حار وكول سلو", why: "ساندوتش دجاج مقرمش بالكول سلو", origin: "الولايات المتحدة", story: "ساندوتش الدجاج هو دجاج، غالبًا صدر أو فخد، بين عيش؛ على خبز برجر مع فيليه سخن مقرمش بيتسمى تشيكن برجر. النسخة المقلية بالكول سلو هي نسخة الفاست فود الأمريكية.", ing: ["دجاج","خبز","دقيق","مايونيز","كول سلو","مخلل"] }, en: { name: "Crispy Chicken Sandwich", desc: "Crispy chicken with hot sauce and slaw", why: "Crispy chicken sandwich with slaw", origin: "United States", story: "A chicken sandwich is chicken, usually breast or thigh, between bread; on a bun with a hot crisp fillet it is called a chicken burger. The fried, slaw-topped version is the American fast-food one.", ing: ["chicken","bread","flour","mayonnaise","coleslaw","pickles"] } },
  { id: "D085", group: "mains", country: "mexico", price: 260, calories: 620, protein: 34, carbs: 46, fat: 32, sugar: 5, est: true, halal: true, sodium: 980, satfat: 13, al: [], may: [], diet: ["contains meat", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: [], taste: "spicy", img: "images/d085-birria-tacos", ar: { name: "تاكوز بيريا", desc: "ثلاث تاكوز لحم بقري بمرقة الفلفل الأحمر مع بصل وكزبرة", why: "تاكوز لحم بقري بمرقة الفلفل الحمراء", origin: "خاليسكو، الميكسيك", story: "البيريا كان اسم أهل خاليسكو للحمة المطهوة في حفرة أو فرن طين، اللي مناطق تانية في المكسيك بتسميها بارباكوا. التاكوز هي الطريقة الحديثة لتقديمها، مع المرقة للغمس.", ing: ["لحم بقري","فلفل منقوع","طماطم","بصل","كزبرة","تورتيا ذرة","ليمون"] }, en: { name: "Birria Tacos", desc: "Three beef tacos in chilli broth with onion and coriander", why: "Beef tacos dipped in chilli broth", origin: "Jalisco, Mexico", story: "Birria was the Jalisco name for meat cooked in a pit or earth oven, what other parts of Mexico call barbacoa. Tacos are the modern way of serving it, with the broth for dipping.", ing: ["beef","soaked chillies","tomato","onion","coriander","corn tortilla","lemon"] } },
  { id: "D086", group: "mains", country: "ethiopia", price: 280, calories: 620, protein: 34, carbs: 52, fat: 28, sugar: 8, est: true, halal: true, sodium: 980, satfat: 8, al: ["eggs", "milk"], may: [], diet: ["contains meat", "contains chicken", "gluten-free", "high protein"], cond: [], taste: "spicy", img: "images/d086-doro-wat", ar: { name: "دورو وات", desc: "يخنة دجاج حارة بالبربرة والبصل مع إنجيرا", why: "يخنة الدجاج الوطنية، بربرة وبصل مطهو ساعات", origin: "إثيوبيا", story: "الووت بيتقدم على الإنجيرا وبيتاكل معاها، فالاثنين كبروا مع بعض؛ التيف وصواني الطهي ظاهرة في آثار أكسوم. دورو ووت هي نسخة الفراخ، مبنية على البربرية والبصل المطهو طويل.", ing: ["دجاج","بصل","بربرة","زبدة","ثوم","زنجبيل","إنجيرا","بيض"] }, en: { name: "Doro Wat", desc: "Spicy chicken stew with berbere and onion, with injera", why: "The national stew: berbere and onion cooked for hours", origin: "Ethiopia", story: "Wat is served on injera and eaten with it, so the two developed together; teff and griddle trays appear in Aksumite archaeology. Doro wat is the chicken version, built on berbere and long-cooked onion.", ing: ["chicken","onion","berbere","butter","garlic","ginger","injera","egg"] } },
  { id: "D087", group: "mains", country: "ethiopia", price: 260, calories: 540, protein: 38, carbs: 34, fat: 26, sugar: 3, est: true, halal: true, sodium: 820, satfat: 9, al: ["milk"], may: [], diet: ["contains meat", "contains chicken", "gluten-free", "low sugar", "high protein"], cond: ["diabetes"], taste: "not spicy", img: "images/d087-doro-tibbs", ar: { name: "دورو تيبس", desc: "قطع دجاج مقلية بالزبدة والفلفل مع إنجيرا", why: "دجاج مقطع على النار، الطبق اللي بيتقدم للضيوف", origin: "إثيوبيا", story: "تيبس هي لحمة مقطعة صغيرة ومقلية في الطاسة وبتوصل الترابيزة وهي لسه فيها. بتقعد جنب الووت على الإنجيرا، عادة مع بصل وفلفل أخضر وروزماري.", ing: ["دجاج","زبدة","فلفل","بصل","ثوم","إنجيرا"] }, en: { name: "Doro Tibbs", desc: "Sautéed chicken with spiced butter and chilli, with injera", why: "Chicken cut and sautéed to order, the guest's dish", origin: "Ethiopia", story: "Tibbs is meat cut small and fried in a pan, then brought to the table still in it. It sits beside the wots on the injera, usually with onion, green chilli and rosemary.", ing: ["chicken","butter","pepper","onion","garlic","injera"] } },
  { id: "D088", group: "mains", country: "ethiopia", price: 200, calories: 420, protein: 16, carbs: 46, fat: 18, sugar: 4, est: true, halal: true, sodium: 760, satfat: 4, al: ["milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free", "low sugar"], cond: ["heart"], taste: "not spicy", img: "images/d088-shiro-wat", ar: { name: "شيرو وات", desc: "يخنة حمص مطحون بالتوابل، أكلة الصيام", why: "حمص مطحون بالتوابل، أكل الصيام في إثيوبيا", origin: "شمال إثيوبيا وإريتريا", story: "شيرو هو دقيق حمص أو فول مدمس مطحون مطهو مع بصل وثوم وبربرية لحد ما يبقى خضّة تقيلة، من شمال إثيوبيا وجنوب إريتريا. الطبق اللي بيتاكل في أيام الصوم، وسعره رخيص.", ing: ["دقيق حمص","بصل","ثوم","زبدة","فلفل","إنجيرا"] }, en: { name: "Shiro Wat", desc: "Ground chickpea stew with spiced butter, the fasting dish", why: "Ground chickpea with spice, Ethiopia's fasting staple", origin: "Northern Ethiopia and Eritrea", story: "Shiro is ground chickpea or broad bean flour cooked with onion, garlic and berbere into a thick stew, from northern Ethiopia and southern Eritrea. It is the dish eaten on fasting days, and it is cheap.", ing: ["chickpea flour","onion","garlic","butter","pepper","injera"] } },
  { id: "D089", group: "mains", country: "ethiopia", price: 190, calories: 380, protein: 18, carbs: 48, fat: 12, sugar: 6, est: true, halal: true, sodium: 720, satfat: 3, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["heart"], taste: "spicy", img: "images/d089-yemisir-wat", ar: { name: "يميسير وات", desc: "عدس أحمر بالبربرة، نباتي بالكامل", why: "عدس أحمر بالبربرة، الطبق النباتي الأشهر", origin: "إثيوبيا", story: "يميسير معناها عدس، وووت معناها خضّة: عدس أحمر مطهو مع بصل وثوم وزنجبيل وبربرية لحد ما يتماسك. الخضّة اليومية بدون لحمة على الترابيزة الإثيوبية.", ing: ["عدس أحمر","بصل","بربرة","ثوم","زيت","إنجيرا"] }, en: { name: "Yemisir Wat", desc: "Red lentil stew with berbere, fully plant-based", why: "Red lentils with berbere, the best-known meatless dish", origin: "Ethiopia", story: "Yemisir means lentil, and wat means stew: red lentils cooked down with onion, garlic, ginger and berbere until they hold together. It is the everyday meatless stew of the Ethiopian table.", ing: ["red lentils","onion","berbere","garlic","oil","injera"] } },
  { id: "D090", group: "mains", country: "nigeria", price: 240, calories: 640, protein: 28, carbs: 82, fat: 20, sugar: 9, est: true, halal: true, sodium: 980, satfat: 6, al: [], may: [], diet: ["contains meat", "contains chicken", "gluten-free", "lactose-free", "high protein"], cond: [], taste: "not spicy", img: "images/d090-jollof-rice", ar: { name: "أرز جولوف", desc: "أرز مطهو في صوص طماطم وفلفل مع دجاج", why: "أرز مطهو في صوص الطماطم والفلفل، طبق الحفلات", origin: "السنغال، غرب أفريقيا", story: "أرز في حلة واحدة من السنغال، بيتطهى بأرز حبة طويلة وطماطم وفلفل وبصل وتوابل، وله نسخ إقليمية في غرب أفريقيا. كل بلد بيعمله بيقول إن نسخته هي الصح.", ing: ["أرز","طماطم","فلفل أحمر","بصل","دجاج","توابل","زيت"] }, en: { name: "Jollof Rice", desc: "Rice cooked down in tomato and pepper sauce with chicken", why: "Rice cooked in tomato and pepper sauce, the party dish", origin: "Senegal, West Africa", story: "A one-pot rice from Senegal, cooked with long-grain rice, tomato, chilli, onion and spice, with regional versions across West Africa. Every country that makes it argues that theirs is the right one.", ing: ["rice","tomato","red pepper","onion","chicken","mixed spice","oil"] } },
  { id: "D091", group: "mains", country: "nigeria", price: 280, calories: 720, protein: 32, carbs: 68, fat: 36, sugar: 5, est: true, halal: true, sodium: 940, satfat: 10, al: [], may: [], diet: ["contains meat", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: [], taste: "not spicy", img: "images/d091-egusi-fufu", ar: { name: "إيجوسي مع فوفو", desc: "شوربة بذور البطيخ مع لحم بقري ومفوفو", why: "بذور البطيخ المطحونة باللحم، مع الفوفو", origin: "نيجيريا", story: "إيغوسي هي بذور القرع والشمام الغنية بالبروتين، بتتجفف وتتطحن وتتطهى خضّة تخينة مع ورق أخضر. الفوفو، الكسافا أو اليام المهروس، هو النشويات اللي بتتاكل معاها.", ing: ["بذور بطيخ","لحم بقري","سبانخ","فلفل","بصل","فوفو"] }, en: { name: "Egusi with Fufu", desc: "Melon-seed stew with beef, served with fufu", why: "Ground melon seeds with beef, eaten with fufu", origin: "Nigeria", story: "Egusi are the protein-rich seeds of melon and squash, dried and ground and cooked into a thick stew with leafy greens. Fufu, pounded cassava or yam, is the starch it is eaten with.", ing: ["melon seeds","beef","spinach","pepper","onion","fufu"] } },
  { id: "D092", group: "mains", country: "southafrica", price: 230, calories: 700, protein: 30, carbs: 78, fat: 30, sugar: 6, est: true, halal: true, sodium: 1020, satfat: 11, al: ["gluten"], may: ["celery", "mustard"], diet: ["contains meat", "lactose-free", "high protein"], cond: [], taste: "medium", img: "images/d092-bunny-chow", ar: { name: "باني تشاو", desc: "نصف رغيف محشي كاري لحم", why: "كاري في رغيف خبز، من ديربان", origin: "ديربان، جنوب أفريقيا", story: "رغيف عيش متجوف ومحشي كاري، اتعمل في ديربان اللي فيها جالية هندية كبيرة من القرن التسعتاشر. تاريخ اختراعه بيرجع للأربعينات والحكاية بالظبط عليها خلاف.", ing: ["خبز","لحم بقري","كاري","طماطم","بصل","بطاطس","ثوم"] }, en: { name: "Bunny Chow", desc: "Half a loaf hollowed out and filled with beef curry", why: "Curry served in a bread loaf, born in Durban", origin: "Durban, South Africa", story: "A hollowed-out loaf of bread filled with curry, made in Durban, where a large Indian community has lived since the 19th century. Its invention is dated to the 1940s and the exact story is disputed.", ing: ["bread","beef","curry powder","tomato","onion","potato","garlic"] } },
  { id: "D093", group: "mains", country: "southafrica", price: 250, calories: 620, protein: 34, carbs: 36, fat: 36, sugar: 12, est: true, halal: true, sodium: 880, satfat: 15, al: ["gluten", "eggs", "milk"], may: ["celery", "mustard", "sulphites"], diet: ["contains meat", "high protein"], cond: [], taste: "medium", img: "images/d093-bobotie", ar: { name: "بوبوتي", desc: "لحم مفروم بالكاري والزبيب مع طبقة بيض مخبوزة", why: "لحم مفروم بالكاري والزبيب، الطبق الكيب تاوني", origin: "جنوب أفريقيا", story: "لحمة مفرومة متبلة متخبزة تحت طبق بيض مالح، وفيها فواكه مجففة وبودرة كاري. شبهة نسخة من طبق روماني لحمة متخبزة باللبن، ومطبخ الكيب ملايو شكّله.", ing: ["لحم مفروم","بصل","كاري","زبيب","بيض","حليب","خبز"] }, en: { name: "Bobotie", desc: "Spiced mince with raisins under a baked egg custard", why: "Spiced mince with raisins, Cape Town's own dish", origin: "South Africa", story: "Spiced minced meat baked under a savoury egg custard, with dried fruit and curry powder in the mince. It looks like a descendant of a Roman dish of meat baked with milk, and Cape Malay cooking shaped it.", ing: ["minced beef","onion","curry powder","raisins","egg","milk","bread"] } },
  { id: "D094", group: "desserts", country: "egypt", price: 60, calories: 520, protein: 11, carbs: 58, fat: 27, sugar: 32, est: true, halal: true, sodium: 180, satfat: 16, al: ["gluten", "milk", "nuts"], may: [], diet: ["vegetarian", "pescatarian"], cond: ["bp"], taste: "not spicy", img: "images/d72-om-ali", ar: { name: "أم علي", desc: "حلوى بالحليب والعجين والمكسرات وجوز الهند", why: "حلوى الحليب والمكسرات الساخنة، من مطبخ القاهرة", origin: "القاهرة، مصر", story: "أشهر حكاية بتربطه بسنة ١٢٥٧ ومقتل شجر الدر، اللي اتقتلت انتقامًا لمقتل جوزها، وبيقولوا مراته الأولى أم علي عملت الحلوى احتفالًا. حليب وعجين ومكسرات متسوية في الفرن.", ing: ["حليب","عجين","مكسرات","جوز هند","سكر"] }, en: { name: "Om Ali", desc: "Baked milk pudding with pastry, nuts and coconut", why: "Hot milk-and-nut pudding born in Cairo", origin: "Cairo, Egypt", story: "The most repeated story ties it to 1257 and the death of Shajar al-Durr, killed in revenge for murdering her husband; his first wife, Om Ali, is said to have had the pudding made to celebrate. Milk, pastry and nuts, baked hot.", ing: ["milk","dough","nuts","coconut","sugar"] } },
  { id: "D095", group: "desserts", country: "egypt", price: 55, calories: 430, protein: 7, carbs: 62, fat: 17, sugar: 30, est: true, halal: true, sodium: 240, satfat: 9, al: ["gluten", "milk"], may: ["nuts"], diet: ["vegetarian", "pescatarian"], cond: ["bp"], taste: "not spicy", img: "images/d74-basbousa", ar: { name: "بسبوسة", desc: "سمولينا بالجوز الهند مشربة بالقطر", why: "سمولينا بجوز الهند والقطر، حلوى كل مناسبة", origin: "المطابخ العباسية، القرن التاسع", story: "الـ Oxford Companion to Food بيرجّعها للمأمونية، حلوى عباسية من القرن التاسع كانت أرز مطهو في سمن وقطر، وبعدين اتعملت بالسمولينا. النسخة المصرية بجوز هند وقطر على الكيك السخن.", ing: ["سمولينا","جوز هند","قطر","زبدة"] }, en: { name: "Basbousa", desc: "Semolina and coconut cake soaked in syrup", why: "Semolina, coconut and syrup, the everyday celebration sweet", origin: "Abbasid kitchens, 9th century", story: "The Oxford Companion to Food traces it to ma'mounia, a 9th-century Abbasid sweet of rice cooked in fat and syrup, later remade with semolina. The Egyptian version adds coconut and pours syrup over the hot cake.", ing: ["semolina","coconut","syrup","butter"] } },
  { id: "D096", group: "desserts", country: "levant", price: 75, calories: 560, protein: 12, carbs: 64, fat: 29, sugar: 34, est: true, halal: true, sodium: 220, satfat: 17, al: ["gluten", "milk", "nuts"], may: [], diet: ["vegetarian", "pescatarian"], cond: ["bp"], taste: "not spicy", img: "images/d73-kunafa", ar: { name: "كنافة", desc: "كنافة بالجبنة والقطر والفستق", why: "كنافة بالجبنة والقطر والفستق", origin: "مصر الفاطمية أو دمشق الأموية", story: "حكاية إن الكنافة اتعملت لخليفة في رمضان مكتوبة من القرن العاشر، وبتتحط مرة في مصر الفاطمية ومرة في دمشق الأموية. الثابت في كل نسخة جبنة وعجين رقيق وقطر.", ing: ["كنافة","جبنة عكاوي","قطر","فستق"] }, en: { name: "Knafeh", desc: "Shredded pastry with cheese, syrup and pistachio", why: "Cheese knafeh with syrup and pistachio", origin: "Fatimid Egypt or Umayyad Damascus", story: "The story of knafeh being made for a caliph in Ramadan is written down as early as the 10th century, placed either in Fatimid Egypt or Umayyad Damascus. Cheese, fine pastry and syrup are the constant.", ing: ["kataifi","akkawi cheese","syrup","pistachio"] } },
  { id: "D097", group: "desserts", country: "turkey", price: 65, calories: 480, protein: 8, carbs: 52, fat: 27, sugar: 26, est: true, halal: true, sodium: 180, satfat: 12, al: ["gluten", "milk", "nuts"], may: [], diet: ["vegetarian", "pescatarian"], cond: ["bp"], taste: "not spicy", img: "images/d75-baklava", ar: { name: "بقلاوة", desc: "طبقات فيلو بالفستق والسمن والقطر", why: "فيلو بالفستق والسمن والقطر", origin: "مطابخ القصر العثماني", story: "أول ذكر للبقلاوة في أعمال الشاعر التركي كايغوسوز أبدال من بداية القرن الخمستاشر، ومذكورة في سجلات مطبخ القصر العثماني سنة ١٤٧٣ في عهد محمد الفاتح. فيلو ومكسرات وسمن وقطر.", ing: ["فيلو","فستق","سمن","قطر"] }, en: { name: "Baklava", desc: "Layers of filo with pistachio, butter and syrup", why: "Filo, pistachio, butter and syrup", origin: "Ottoman palace kitchens", story: "The earliest mention of baklava is in the work of the early 15th-century Turkish poet Kaygusuz Abdal, and it is recorded in the Ottoman palace kitchen registers by 1473, under Mehmed II. Filo, nuts, butter and syrup.", ing: ["filo","pistachio","ghee","syrup"] } },
  { id: "D098", group: "desserts", country: "italy", price: 75, calories: 450, protein: 8, carbs: 44, fat: 26, sugar: 28, est: true, halal: true, sodium: 120, satfat: 15, al: ["gluten", "eggs", "milk"], may: ["soy"], diet: ["vegetarian", "pescatarian"], cond: ["bp"], taste: "not spicy", img: "images/d76-tiramisu", ar: { name: "تيراميسو", desc: "طبقات بسكوت بالقهوة وكريمة الماسكاربوني والكاكاو", why: "بسكوت قهوة وماسكاربوني وكاكاو", origin: "تريفيزو، إيطاليا", story: "الأصل خلاف. عادةً بيتحط في تريفيزو في الستينات أو السبعينات، وفيه ناس بترجّعه لساباتودين، خلطة بسيطة من صفار البيض والسكر بتتاكل مع بسكوت. قهوة وماسكاربوني وكاكاو.", ing: ["بسكوت","قهوة","ماسكاربوني","بيض","سكر","كاكاو"] }, en: { name: "Tiramisu", desc: "Coffee-soaked ladyfingers with mascarpone cream and cocoa", why: "Espresso-soaked biscuits with mascarpone", origin: "Treviso, Italy", story: "The origin is disputed. It is usually placed in Treviso in the 1960s or 70s, and some trace it to sbatudin, a simple mix of egg yolks and sugar eaten with biscuits. Coffee, mascarpone, cocoa.", ing: ["biscuits","coffee","mascarpone","egg","sugar","cocoa"] } },
  { id: "D099", group: "desserts", country: "france", price: 85, calories: 380, protein: 6, carbs: 32, fat: 26, sugar: 26, est: true, halal: true, sodium: 90, satfat: 16, al: ["eggs", "milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free"], cond: ["bp"], taste: "not spicy", img: "images/d77-creme-brulee", ar: { name: "كريم بروليه", desc: "كاسترد بالكريمة والفانيليا بطبقة سكر محروق", why: "كريمة فانيليا بسكر محروق", origin: "فرنسا، القرن السبعتاشر", story: "أقدم وصفة معروفة في كتاب ماسيالو سنة ١٦٩١، وفيه السكر بيتحرق على الوش بمجراف سخن. صفار بيض ولبن بيتحولوا لكسترد، وبعدين قشرة سكر محروق.", ing: ["كريمة","بيض","سكر","فانيليا"] }, en: { name: "Creme Brulee", desc: "Vanilla cream custard under a burnt sugar crust", why: "Vanilla custard under burnt sugar", origin: "France, 17th century", story: "The earliest known recipe is in François Massialot's 1691 cookbook, where the sugar is burned on top with a hot shovel. Egg yolks and milk set to a custard, then a crust of burnt sugar.", ing: ["cream","egg","sugar","vanilla"] } },
  { id: "D100", group: "desserts", country: "france", price: 85, calories: 520, protein: 8, carbs: 54, fat: 30, sugar: 34, est: true, halal: true, sodium: 220, satfat: 18, al: ["gluten", "eggs", "milk"], may: ["soy"], diet: ["vegetarian", "pescatarian"], cond: ["bp"], taste: "not spicy", img: "images/d79-chocolate-fondant", ar: { name: "فوندان شوكولاتة", desc: "كيك شوكولاتة سايل من جوه", why: "كيك شوكولاتة سائل من جوه", origin: "فرنسا", story: "مفيش أصل موثق للفوندان، فبنوصفه زي ما هو: كيك شوكولاتة فرنسي صغير بيتسوى لحد ما يتماسك من بره وبيفضل سايل من جوه، وبيتقدم سخن على الترابيزة.", ing: ["شوكولاتة","زبدة","بيض","سكر","دقيق"] }, en: { name: "Chocolate Fondant", desc: "Warm chocolate cake with a molten centre", why: "Chocolate cake, molten inside", origin: "France", story: "No documented origin turned up for the fondant, so it is described by what it is: a small French chocolate cake baked just short of set so the middle stays liquid, served warm at the table.", ing: ["chocolate","butter","egg","sugar","flour"] } },
  { id: "D101", group: "desserts", country: "spain", price: 90, calories: 480, protein: 6, carbs: 58, fat: 24, sugar: 18, est: true, halal: true, sodium: 260, satfat: 5, al: ["gluten"], may: ["soy", "milk"], diet: ["vegetarian", "pescatarian"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d101-churros", ar: { name: "تشوروز", desc: "عجين مقلي بالسكر مع شوكولاتة ساخنة", why: "عجين مقلي بالسكر، مع شوكولاتة ساخنة", origin: "إسبانيا والبرتغال", story: "الأصل مش واضح. مؤرخ الأكل مايكل كروندل بيقول إن الشورو النهاردة قريب من فطير دقيق ومية في كتاب أبيشيوس الروماني من القرن الأول، وإن العجين المقلي موجود في حوض المتوسط من زمان.", ing: ["دقيق","مياه","سكر","زيت","قرفة","شوكولاتة"] }, en: { name: "Churros", desc: "Fried dough with sugar and hot chocolate", why: "Fried dough with sugar and hot chocolate", origin: "Spain and Portugal", story: "The origin is unclear. Food historian Michael Krondl points out that today's churro is close to a flour-and-water fritter in Apicius, a Roman cookbook of the 1st century, and that fried dough has been made around the Mediterranean forever.", ing: ["flour","water","sugar","oil","cinnamon","chocolate"] } },
  { id: "D102", group: "desserts", country: "thailand", price: 80, calories: 420, protein: 5, carbs: 76, fat: 11, sugar: 28, est: true, halal: true, sodium: 90, satfat: 8, al: ["sesame"], may: ["nuts"], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp"], taste: "not spicy", img: "images/d102-mango-sticky-rice", ar: { name: "أرز لزج بالمانجو", desc: "أرز لزج بحليب جوز الهند مع شرائح مانجو", why: "أرز لزج بحليب جوز الهند مع مانجو", origin: "تايلاند وجنوب شرق آسيا", story: "حلوى من أرز لزج محلى بسكر النخيل وحليب جوز الهند، بتتقدم مع مانجو طازج. حلويات الأرز اللزج الملفوفة في ورق الموز والمطهوة على البخار أقدم من نسخة المانجو.", ing: ["أرز لزج","حليب جوز هند","سكر","مانجو","سمسم"] }, en: { name: "Mango Sticky Rice", desc: "Coconut sticky rice with sliced mango", why: "Coconut sticky rice with mango", origin: "Thailand and Southeast Asia", story: "A dessert of glutinous rice sweetened with palm sugar and coconut milk, served with fresh mango. Sticky rice sweets wrapped in banana leaf and steamed are older than the mango version.", ing: ["glutinous rice","coconut milk","sugar","mango","sesame"] } },
  { id: "D103", group: "desserts", country: "america", price: 80, calories: 470, protein: 10, carbs: 42, fat: 30, sugar: 28, est: true, halal: true, sodium: 320, satfat: 18, al: ["gluten", "eggs", "milk"], may: ["soy"], diet: ["vegetarian", "pescatarian"], cond: ["bp"], taste: "not spicy", img: "images/d78-cheesecake", ar: { name: "تشيز كيك", desc: "تشيز كيك بجبنة كريمي وقاعدة بسكوت", why: "تشيز كيك كريمي على قاعدة بسكوت", origin: "اليونان القديمة لنيويورك", story: "تارت من جبنة طرية طازجة مع سكر وبيض أو كريمة، على قاعدة بسكوت مفتت أو عجين أو إسفنج. النسخة المخبوزة والغير مخبوزة الاتنين قديمين، ونسخة الجبنة الكريمي هي الفرع الأمريكي.", ing: ["جبنة كريمي","بسكوت","سكر","بيض","زبدة"] }, en: { name: "Cheesecake", desc: "Cream cheese cake on a biscuit base", why: "Creamy cheesecake on a biscuit base", origin: "Ancient Greece to New York", story: "A tart of soft fresh cheese with sugar and egg or cream, on a base of crushed biscuit, pastry or sponge. The baked and unbaked versions are both old, and the cream-cheese one is the American branch.", ing: ["cream cheese","biscuits","sugar","egg","butter"] } },
  { id: "D104", group: "desserts", country: "nigeria", price: 70, calories: 420, protein: 6, carbs: 56, fat: 20, sugar: 18, est: true, halal: true, sodium: 180, satfat: 3, al: ["gluten"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d104-puff-puff", ar: { name: "بف بف", desc: "كرات عجين مقلية بالسكر", why: "كرات عجين مقلية، حلوى الشارع", origin: "نيجيريا وغرب أفريقيا", story: "عجين مقلي مخمّر بالخميرة، بيتحط بالملعقة في زيت سخن ويتقلب في السكر. الاسم نيجيري؛ ونفس الحلوى ليها أسماء تانية في غرب ووسط أفريقيا.", ing: ["دقيق","خميرة","سكر","مياه","زيت"] }, en: { name: "Puff Puff", desc: "Fried sweet dough balls", why: "Fried dough balls, the street sweet", origin: "Nigeria and West Africa", story: "Fried dough, leavened with yeast, dropped in spoonfuls into hot oil and rolled in sugar. The name is Nigerian; the same pastry has other names all across West and Central Africa.", ing: ["flour","yeast","sugar","water","oil"] } },
  { id: "D105", group: "desserts", country: "southafrica", price: 90, calories: 520, protein: 6, carbs: 68, fat: 24, sugar: 44, est: true, halal: true, sodium: 320, satfat: 14, al: ["gluten", "eggs", "milk"], may: [], diet: ["vegetarian", "pescatarian"], cond: ["bp"], taste: "not spicy", img: "images/d105-malva-pudding", ar: { name: "مالفا بودينج", desc: "كيك مشمش دافئ بصوص الكريمة", why: "كيك مشمش دافئ بالكريمة، حلوى جنوب أفريقيا", origin: "كيب تاون، جنوب أفريقيا", story: "بودنج إسفنجي بيتحط عليه مربى مشمش قبل الخبز، فالقاع بيتحول لصوص. بيعتقد إنه جاي من بودنج هولندي جابه المستعمرون في نص القرن السبعتاشر، والوصفة موجودة في كتب جنوب أفريقية من السبعينات.", ing: ["دقيق","سكر","بيض","مشمش","كريمة","زبدة","صودا"] }, en: { name: "Malva Pudding", desc: "Warm apricot sponge with a cream sauce", why: "Warm apricot sponge with cream, South Africa's pudding", origin: "Cape Town, South Africa", story: "A sponge pudding with apricot jam poured over before baking, so the bottom turns into sauce. It is thought to come from a Dutch pudding brought by colonists in the mid-1600s, and the recipe is in South African books from the 1970s.", ing: ["flour","sugar","egg","apricot","cream","butter","baking soda"] } },
  { id: "D106", group: "drinks", country: "egypt", price: 35, calories: 120, protein: 2, carbs: 28, fat: 0, sugar: 22, est: true, halal: true, sodium: 5, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d106-orange-juice", ar: { name: "عصير برتقال", desc: "عصير برتقال طازج", why: "عصير برتقال طازج، المشروب الأول على كل ترابيزة", origin: "الولايات المتحدة، الأربعينات", story: "عصير البرتقال بقى مشروب جماهيري بسبب الحرب العالمية التانية: الحكومة الأمريكية كانت محتاجة مصدر فيتامين سي العساكر يشربوه فعلًا، وعصير البرتقال البودرة كان الحل اللي عاش.", ing: ["برتقال"] }, en: { name: "Orange Juice", desc: "Fresh orange juice", why: "Fresh orange juice, on every Egyptian table", origin: "United States, 1940s", story: "Orange juice became a mass drink through the Second World War: the US government needed a vitamin C source soldiers would actually drink, and powdered orange juice was the answer that stuck.", ing: ["orange"] } },
  { id: "D107", group: "drinks", country: "egypt", price: 45, calories: 160, protein: 1, carbs: 40, fat: 0, sugar: 36, est: true, halal: true, sodium: 5, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d81-mango-juice", ar: { name: "عصير مانجو", desc: "عصير مانجو طازج", why: "عصير مانجو مصري طازج في الصيف", origin: "الهند", story: "كلمة مانجو دخلت الإنجليزي في القرن الستاشر من الملايوية مانجا، من المالايالام، وأصلها تاميلية لشجرة المانجو والفاكهة غير الناضجة. المشروب عصير الفاكهة دي معصور ومبرد.", ing: ["مانجو","مياه"] }, en: { name: "Mango Juice", desc: "Fresh mango juice", why: "Egyptian mango juice, the summer drink", origin: "India", story: "The word mango came into English in the 16th century from the Malay manga, from Malayalam, and ultimately from Tamil for mango tree and unripe fruit. The drink is that fruit pressed and chilled.", ing: ["mango","water"] } },
  { id: "D108", group: "drinks", country: "egypt", price: 30, calories: 110, protein: 1, carbs: 27, fat: 0, sugar: 24, est: true, halal: true, sodium: 8, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d108-lemon-mint", ar: { name: "ليمون بالنعناع", desc: "ليمون طازج مع النعناع والثلج", why: "ليمون بالنعناع، منعش ومصري أصيل", origin: "القاهرة، مصر", story: "رسالة مصرية من القرن الاتناشر عن الليمون للطبيب ابن جميع بتوثق مشروبات الليمون، وعصير ليمون مسكر اسمه قطرميزات كان بيتباع في القاهرة في القرن التلتاشر. النعناع إضافة الصيف.", ing: ["ليمون","نعناع","سكر","مياه"] }, en: { name: "Lemon and Mint", desc: "Fresh lemon with mint and ice", why: "Lemon and mint, Egypt's own refresher", origin: "Cairo, Egypt", story: "A 12th-century Egyptian treatise on lemon by the court physician Ibn Jumay documents lemon drinks, and a sugared lemon juice called qatarmizat was sold in Cairo in the 13th century. Mint is the summer addition.", ing: ["lemon","mint","sugar","water"] } },
  { id: "D109", group: "drinks", country: "morocco", price: 25, calories: 45, protein: 0, carbs: 11, fat: 0, sugar: 10, est: true, halal: true, sodium: 5, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d83-mint-tea", ar: { name: "شاي بالنعناع", desc: "شاي أخضر بالنعناع الطازج", why: "أتاي مغربي بالنعناع، صب من علو", origin: "المغرب، القرن التمنتاشر والتسعتاشر", story: "الشاي الأخضر وصل شمال أفريقيا مع التجارة البريطانية في القرنين التمنتاشر والتسعتاشر عن طريق ميناء الصويرة. الشاي بالنعناع انتشر من المغرب على المغرب الكبير والصحراء.", ing: ["شاي أخضر","نعناع","سكر"] }, en: { name: "Mint Tea", desc: "Green tea with fresh mint", why: "Moroccan mint tea, poured from a height", origin: "Morocco, 18th-19th century", story: "Gunpowder tea reached North Africa through British trade in the 18th and 19th centuries, landing at the port of Essaouira. Green tea with mint spread from Morocco across the Maghreb and into the Sahara.", ing: ["green tea","mint","sugar"] } },
  { id: "D110", group: "drinks", country: "turkey", price: 30, calories: 15, protein: 0, carbs: 2, fat: 0, sugar: 0, est: true, halal: true, sodium: 5, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d84-turkish-coffee", ar: { name: "قهوة تركي", desc: "قهوة تركي مطحونة ناعم", why: "قهوة بن مطحون ناعم، تُقدَّم تقيلة", origin: "إسطنبول عن طريق اليمن", story: "شرب القهوة انتشر في العالم الإسلامي في القرن الستاشر، من الحجاز للقاهرة وبعدها الشام وإسطنبول. البن كان بيتزرع في اليمن، ووصلها من غابات إثيوبيا اللي كان بينمو فيها بري.", ing: ["بن","مياه"] }, en: { name: "Turkish Coffee", desc: "Finely ground Turkish coffee", why: "Finely ground coffee, served thick", origin: "Istanbul via Yemen", story: "Coffee drinking spread through the Islamic world in the 16th century, from the Hijaz to Cairo, then Syria and Istanbul. The beans were grown in Yemen, brought there from the wild forests of Ethiopia.", ing: ["coffee beans","water"] } },
  { id: "D111", group: "drinks", country: "italy", price: 20, calories: 0, protein: 0, carbs: 0, fat: 0, sugar: 0, est: true, halal: true, sodium: 5, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d87-sparkling-water", ar: { name: "مياه غازية", desc: "مياه غازية بالليمون", why: "مياه غازية إيطالية، رفيقة البيتزا", origin: "إنجلترا، الأربعينات من القرن التمنتاشر", story: "المية الغازية الطبيعية كانت من العيون؛ أول مية غازية صناعية بتنسب لويليام براونريج في أوائل الأربعينات من القرن التمنتاشر. اتباعت كمشروب صحي قبل ما تبقى مية سفرة.", ing: ["مياه غازية","ليمون"] }, en: { name: "Sparkling Water", desc: "Sparkling water with a slice of lemon", why: "Italian sparkling water, pizza's partner", origin: "England, 1740s", story: "Naturally sparkling water came from springs; the first artificial carbonated water is credited to William Brownrigg in the early 1740s. It was sold as a health drink long before it was a table water.", ing: ["sparkling water","lemon"] } },
  { id: "D112", group: "drinks", country: "america", price: 25, calories: 140, protein: 0, carbs: 35, fat: 0, sugar: 35, est: true, halal: true, sodium: 15, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d86-cola", ar: { name: "كولا", desc: "مشروب غازي بارد", why: "كولا مثلجة، المشروب الافتراضي", origin: "أتلانتا، الولايات المتحدة", story: "الكولا مشروب غازي بطعم جوز الكولا والفانيليا والتوابل. النسخة اللي اتباعت من صيدلية في أتلانتا سنة ١٨٨٦ هي اللي بقت المشروب العالمي.", ing: ["كولا","مياه غازية"] }, en: { name: "Cola", desc: "Chilled cola", why: "Ice-cold cola", origin: "Atlanta, United States", story: "Cola is a carbonated soft drink flavoured with kola nut, vanilla and spice. The version sold from a pharmacy in Atlanta in 1886 is the one that became the global drink.", ing: ["cola","sparkling water"] } },
  { id: "D113", group: "drinks", country: "nigeria", price: 40, calories: 90, protein: 0, carbs: 22, fat: 0, sugar: 20, est: true, halal: true, sodium: 10, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d113-zobo", ar: { name: "زوبو", desc: "شراب الكركديه بالزنجبيل", why: "كركديه بالزنجبيل، مشروب نيجيري بارد", origin: "نيجيريا", story: "مشروب بيتعمل من الكركديه المجفف مع فواكه وتوابل، بيتقدم بارد. اسمه زوبو في نيجيريا وسوبولو في غانا، وسافر للكاريبي بنفس الطريقة.", ing: ["كركديه","زنجبيل","سكر","مياه"] }, en: { name: "Zobo", desc: "Hibiscus drink with ginger", why: "Hibiscus with ginger, Nigeria's cold drink", origin: "Nigeria", story: "A drink brewed from dried hibiscus, called roselle, with fruit and spice, served cold. It is zobo in Nigeria and sobolo in Ghana, and it travelled to the Caribbean the same way.", ing: ["hibiscus","ginger","sugar","water"] } },
  { id: "D114", group: "drinks", country: "egypt", price: 40, calories: 110, protein: 0.4, carbs: 28, fat: 0.1, sugar: 26, est: true, halal: true, sodium: 5, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d114-lemon-sherbet", ar: { name: "شربات ليمون", desc: "شربات ليمون بارد بالليمون الطازج والسكر ومية ورد", why: "ليمون طازج بسكر ومية ورد، مشروب الصيف المصري", origin: "مصر", story: "الشربات في مصر مشروب سكري بيتعمل من عصير الليمون والسكر ومية الورد، وبيتقدم ساقع في الصيف وفي رمضان. الاسم من الشربات العربي القديم اللي كان بيشرب مع الحلويات.", ing: ["ليمون", "سكر", "مياه", "مية ورد"] }, en: { name: "Lemon Sherbet", desc: "Chilled lemon sherbet with fresh lemon, sugar and a little rose water", why: "Fresh lemon with sugar and rose water, the Egyptian summer drink", origin: "Egypt", story: "Sharbat in Egypt is a sweet drink of lemon juice, sugar and a little rose water, served cold in summer and through Ramadan. The name comes from the older Arabic sharbat, drunk alongside sweets.", ing: ["lemon", "sugar", "water", "rose water"] } },
  { id: "D115", group: "drinks", country: "egypt", price: 35, calories: 90, protein: 0.2, carbs: 22, fat: 0, sugar: 21, est: true, halal: true, sodium: 6, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d118-karkade", ar: { name: "كركديه", desc: "كركديه بارد منقوع بالليمون، أحمر غامق وحامض حلو", why: "كركديه منقوع بارد، مشروب مصر والسودان", origin: "مصر والسودان", story: "الكركديه بيتعمل من منقوع سبلات الكركديه في مية، وبيتشرب ساقع في مصر والسودان وفي غرب أفريقيا كمان باسم بيساب. بيتقدم في الأفراح والأعياد وبيتباع على العربيات.", ing: ["كركديه", "مياه", "سكر", "ليمون"] }, en: { name: "Karkade", desc: "Cold hibiscus infusion with lemon, deep red and sweet-sour", why: "Cold hibiscus infusion, the drink of Egypt and Sudan", origin: "Egypt and Sudan", story: "Karkade is an infusion of hibiscus calyces in water, drunk cold in Egypt and Sudan and across West Africa as bissap. It is served at weddings and feasts and sold from street carts.", ing: ["hibiscus", "water", "sugar", "lemon"] } },
  { id: "D116", group: "drinks", country: "egypt", price: 45, calories: 180, protein: 0.3, carbs: 45, fat: 0, sugar: 42, est: true, halal: true, sodium: 12, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d119-sugarcane-juice", ar: { name: "عصير قصب", desc: "عصير قصب طازج معصور على البارد بليمون", why: "قصب معصور في اللحظة، عصير الشارع المصري", origin: "مصر", story: "قصب السكر بيتزرع في صعيد مصر من قرون، وعصره على البارد وبيتشرب في نفس اليوم. عربيات العصير في الشارع المصري بتعصره قدامك وبتضيف ليمون.", ing: ["قصب", "ليمون", "تلج"] }, en: { name: "Sugarcane Juice", desc: "Fresh cold-pressed sugarcane juice with lemon", why: "Sugarcane pressed to order, the Egyptian street juice", origin: "Egypt", story: "Sugarcane has been grown in Upper Egypt for centuries, and its juice is pressed cold and drunk the same day. Street presses in Egypt crush it in front of you and add a squeeze of lemon.", ing: ["sugarcane", "lemon", "ice"] } },
  { id: "D117", group: "drinks", country: "turkey", price: 40, calories: 70, protein: 4.5, carbs: 6, fat: 3, sugar: 5, est: true, halal: true, sodium: 320, satfat: 1.8, al: ["milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d120-ayran", ar: { name: "عيران", desc: "زبادي مخفوق بالملح والنعناع، بارد", why: "زبادي مالح بارد، شراب المائدة التركي", origin: "تركيا", story: "العيران زبادي بيتخفف بالمياه ويتضاف له ملح، وبيتشرب مع الكباب والمشاوي في تركيا والبلقان والقوقاز. أسماءه بتختلف من بلد لبلد: عيران، ده، لاسي.", ing: ["زبادي", "مياه", "ملح", "نعناع"] }, en: { name: "Ayran", desc: "Whisked yoghurt with salt and mint, served cold", why: "Salted cold yoghurt, the Turkish table drink", origin: "Turkey", story: "Ayran is yoghurt thinned with water and salted, drunk alongside kebabs and grilled meat in Turkey, the Balkans and the Caucasus. It goes by different names across the region: ayran, doogh, lassi.", ing: ["yoghurt", "water", "salt", "mint"] } },
  { id: "D118", group: "drinks", country: "egypt", price: 60, calories: 220, protein: 5, carbs: 40, fat: 4, sugar: 36, est: true, halal: true, sodium: 45, satfat: 2.4, al: ["milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d121-mango-smoothie", ar: { name: "سموذي مانجو", desc: "مانجو مضروب مع زبادي وتلج، تقيل ومثلج", why: "مانجو بلدي مضروب بالزبادي", origin: "مصر", story: "مانجو العويس والزبدية بتطلع في مصر في الصيف، والسموذي بيتعمل منها مضروبة مع زبادي وتلج. مشروب حديث مفيش له تاريخ قديم، بيتشرب في الصيف وفي الكافيهات.", ing: ["مانجو", "زبادي", "تلج", "عسل"] }, en: { name: "Mango Smoothie", desc: "Mango blended with yoghurt and ice, thick and cold", why: "Egyptian mango blended with yoghurt", origin: "Egypt", story: "Egyptian mango varieties like owais and zebda ripen in summer, and the smoothie is that fruit blended with yoghurt and ice. A modern drink with no old history, sold in summer and in cafes.", ing: ["mango", "yoghurt", "ice", "honey"] } },
  { id: "D119", group: "desserts", country: "egypt", price: 60, calories: 280, protein: 6, carbs: 48, fat: 7, sugar: 26, est: true, halal: true, sodium: 85, satfat: 4.2, al: ["milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d115-rice-pudding", ar: { name: "رز بلبن بالقرفة", desc: "أرز مطهو باللبن والسكر، بارد، وعليه قرفة", why: "أرز بلبن بارد بالقرفة، حلو البيت المصري", origin: "مصر", story: "أرز بيتطهى باللبن والسكر لحد ما يثقل، وبيتبرد وعليه قرفة. بيتاكل في البيوت المصرية على طول السنة، وفي رمضان كحلو بعد الفطار.", ing: ["أرز", "لبن", "سكر", "قرفة"] }, en: { name: "Rice Pudding with Cinnamon", desc: "Rice cooked in milk and sugar, served cold with cinnamon", why: "Cold rice pudding with cinnamon, the Egyptian home dessert", origin: "Egypt", story: "Rice cooked down in milk and sugar until thick, chilled and dusted with cinnamon. It is made in Egyptian homes all year, and in Ramadan as the sweet after iftar.", ing: ["rice", "milk", "sugar", "cinnamon"] } },
  { id: "D120", group: "desserts", country: "france", price: 70, calories: 240, protein: 2, carbs: 38, fat: 9, sugar: 30, est: true, halal: true, sodium: 40, satfat: 5.5, al: ["milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free"], cond: ["bp"], taste: "not spicy", img: "images/d116-baked-apple", ar: { name: "تفاح مشوي بالقرفة", desc: "تفاحة مشوية بالسكر والقرفة والزبدة مع كريمة", why: "تفاح مشوي بالقرفة والزبدة", origin: "فرنسا", story: "تفاح بيتشوى في الفرن بالسكر والقرفة والزبدة لحد ما يطرى، وبيتقدم دافي مع كريمة. حلو فرنسي بيت بيتي، وبيتعمل كمان في انجلترا وألمانيا بأسماء مختلفة.", ing: ["تفاح", "سكر", "قرفة", "زبدة", "كريمة"] }, en: { name: "Baked Apple with Cinnamon", desc: "Apple baked with sugar, cinnamon and butter, served with cream", why: "Apple baked with cinnamon and butter", origin: "France", story: "Apples baked with sugar, cinnamon and butter until soft, served warm with cream. A French home dessert, made across England and Germany under other names too.", ing: ["apple", "sugar", "cinnamon", "butter", "cream"] } },
  { id: "D121", group: "desserts", country: "france", price: 80, calories: 330, protein: 6, carbs: 28, fat: 22, sugar: 24, est: true, halal: true, sodium: 55, satfat: 13, al: ["eggs", "milk"], may: ["soy"], diet: ["vegetarian", "pescatarian", "gluten-free"], cond: ["bp"], taste: "not spicy", img: "images/d117-chocolate-mousse", ar: { name: "موس شوكولاتة", desc: "موس شوكولاتة غامق بالبيض والكريمة", why: "شوكولاتة غامقة مخفوقة بالبيض والكريمة", origin: "فرنسا", story: "الموس كلمة فرنسية معناها رغوة، والوصفة اتكتبت في كتب الطبخ الفرنسية من القرن التمنتاشر. شوكولاتة بتسيح مع صفار بيض وبيضاء مضروبة، وبتبرد لحد ما تتماسك.", ing: ["شوكولاتة", "بيض", "كريمة", "سكر"] }, en: { name: "Chocolate Mousse", desc: "Dark chocolate mousse with egg and cream", why: "Dark chocolate whipped with egg and cream", origin: "France", story: "Mousse is French for foam, and the dish appears in French cookbooks from the 18th century. Chocolate melted with egg yolks and folded with whipped whites, then chilled until set.", ing: ["chocolate", "egg", "cream", "sugar"] } },
  { id: "D122", group: "desserts", country: "italy", price: 65, calories: 140, protein: 0.3, carbs: 35, fat: 0, sugar: 33, est: true, halal: true, sodium: 5, satfat: 0, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d122-lemon-sorbet", ar: { name: "سوربيه ليمون", desc: "سوربيه ليمون مثلج بالليمون الطازج والسكر", why: "ليمون مثلج، آخر الطبق بارد وحامض", origin: "صقلية، إيطاليا", story: "السوربيه جاي من الشربات العربي اللي وصل صقلية، حيث التلج كان بيتجاب من إتنا وبيتخلط بالعصير. الاسم الإيطالي سوربيتو من نفس الجذر.", ing: ["ليمون", "سكر", "مياه"] }, en: { name: "Lemon Sorbet", desc: "Frozen lemon sorbet with fresh lemon and sugar", why: "Frozen lemon, cold and sharp at the end of the meal", origin: "Sicily, Italy", story: "Sorbet comes from the Arab sharbat that reached Sicily, where snow was brought down from Etna and mixed with fruit juice. The Italian sorbetto shares the same root.", ing: ["lemon", "sugar", "water"] } },
  { id: "D123", group: "desserts", country: "belgium", price: 55, calories: 170, protein: 2.4, carbs: 9, fat: 13, sugar: 4.5, est: true, halal: true, sodium: 3, satfat: 8, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp"], taste: "not spicy", img: "images/d123-dark-chocolate", ar: { name: "شوكولاتة داكنة 85٪", desc: "مكعبات شوكولاتة داكنة 85٪ كاكاو", why: "شوكولاتة داكنة سادة، سكر قليل", origin: "بلجيكا", story: "الشوكولاتة الداكنة بتتعمل من كتلة الكاكاو وزبدة الكاكاو والسكر، وكل ما نسبة الكاكاو تعلى السكر يقل. 85٪ معناها 15٪ سكر باقي.", ing: ["شوكولاتة داكنة", "كاكاو", "سكر"] }, en: { name: "Dark Chocolate 85%", desc: "Squares of 85% cocoa dark chocolate", why: "Plain dark chocolate, low sugar", origin: "Belgium", story: "Dark chocolate is cocoa mass, cocoa butter and sugar, and the higher the cocoa the less sugar is left. At 85% about 15% of the bar is sugar.", ing: ["dark chocolate", "cocoa", "sugar"] } },
  { id: "D124", group: "desserts", country: "levant", price: 70, calories: 300, protein: 8, carbs: 10, fat: 26, sugar: 2, est: true, halal: true, sodium: 180, satfat: 3, al: ["nuts"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d124-roasted-nuts", ar: { name: "مكسرات مشوية بالملح", desc: "لوز وفستق محمصين بالملح، طبق صغير", why: "مكسرات محمصة بالملح، حلو المازة", origin: "الشام", story: "المكسرات المحمصة بالملح بتتقدم في الشام في آخر الأكل مع الفواكه المجففة والقهوة. مفيش وصفة، حمص وملح وخلاص.", ing: ["لوز", "فستق", "ملح"] }, en: { name: "Roasted Salted Nuts", desc: "Roasted almonds and pistachios with salt, a small plate", why: "Roasted salted nuts, the mezze sweet", origin: "The Levant", story: "Roasted salted nuts are served in the Levant at the end of a meal with dried fruit and coffee. There is no recipe beyond the roast and the salt.", ing: ["almonds", "pistachio", "salt"] } },
  { id: "D125", group: "desserts", country: "levant", price: 60, calories: 180, protein: 8, carbs: 8, fat: 13, sugar: 4, est: true, halal: true, sodium: 260, satfat: 7, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp"], taste: "not spicy", img: "images/d125-labneh-mint", ar: { name: "لبنة بالليمون والنعناع", desc: "لبنة مصفاة بزيت زيتون وليمون ونعناع", why: "لبنة بزيت زيتون وليمون، آخر الطبق", origin: "الشام", story: "اللبنة زبادي بيتصفى لحد ما يتماسك، وبيتقدم في الشام بزيت زيتون ونعناع. بيتاكل فطار ومع المازة، وبينتهي بيه الأكل في كتير من البيوت.", ing: ["لبنة", "زيت زيتون", "ليمون", "نعناع", "ملح"] }, en: { name: "Labneh with Lemon and Mint", desc: "Strained labneh with olive oil, lemon and mint", why: "Strained yoghurt with olive oil and lemon", origin: "The Levant", story: "Labneh is yoghurt strained until thick, served in the Levant with olive oil and mint. It is breakfast food and mezze food, and many homes end a meal with it.", ing: ["labneh", "olive oil", "lemon", "mint", "salt"] } },
  { id: "D126", group: "salads", country: "egypt", price: 40, calories: 90, protein: 1.5, carbs: 8, fat: 6, sugar: 3, est: true, halal: true, sodium: 210, satfat: 1, al: [], may: ["sulphites"], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d126-green-salad", ar: { name: "سلطة خضراء", desc: "خس وخيار وبصل أخضر بزيت زيتون وخل", why: "خضرة سادة بزيت زيتون وخل", origin: "مصر", story: "سلطة خضرة سادة بزيت الزيتون والخل، بتتقدم مع المشاوي والأكل البيتي في مصر والشام. مفيش فيها فاكهة ولا حاجة مطبوخة.", ing: ["خس", "خيار", "بصل أخضر", "زيت زيتون", "خل", "ملح"] }, en: { name: "Green Salad", desc: "Lettuce, cucumber and spring onion with olive oil and vinegar", why: "Plain greens with olive oil and vinegar", origin: "Egypt", story: "Plain greens with olive oil and vinegar, served next to grills and home cooking in Egypt and the Levant. No fruit, nothing cooked.", ing: ["lettuce", "cucumber", "spring onion", "olive oil", "vinegar", "salt"] } },
  { id: "D127", group: "salads", country: "italy", price: 95, calories: 280, protein: 14, carbs: 8, fat: 20, sugar: 5, est: true, halal: true, sodium: 380, satfat: 11, al: ["milk"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free", "low sugar"], cond: ["diabetes", "bp"], taste: "not spicy", img: "images/d127-caprese", ar: { name: "سلطة كابريزي", desc: "طماطم وموتزاريلا وريحان بزيت زيتون وملح", why: "طماطم وموتزاريلا وريحان، سلطة إيطالية سادة", origin: "كامبانيا، إيطاليا", story: "السلطة من كامبانيا وبتتقول إنها اتسمت على اسم جزيرة كابري. تلات مكونات بس: طماطم وموتزاريلا وريحان، والألوان دي ألوان علم إيطاليا.", ing: ["طماطم", "موتزاريلا", "ريحان", "زيت زيتون", "ملح"] }, en: { name: "Caprese Salad", desc: "Tomato, mozzarella and basil with olive oil and salt", why: "Tomato, mozzarella and basil, plain Italian", origin: "Campania, Italy", story: "It comes from Campania and is said to be named after the island of Capri. Three things only: tomato, mozzarella and basil, and those colours are the Italian flag.", ing: ["tomato", "mozzarella", "basil", "olive oil", "salt"] } },
  { id: "D128", group: "salads", country: "france", price: 130, calories: 380, protein: 24, carbs: 18, fat: 24, sugar: 4, est: true, halal: true, sodium: 620, satfat: 4, al: ["eggs"], may: ["sulphites"], diet: ["vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "heart"], taste: "not spicy", img: "images/d128-nicoise", ar: { name: "سلطة نيسواز", desc: "تونة وبيض وبطاطس وزيتون وطماطم بزيت الزيتون", why: "تونة وبيض وخضار بزيت زيتون، سلطة نيس", origin: "نيس، فرنسا", story: "السلطة من مدينة نيس على البحر المتوسط، وفيها كل حاجة كانت بتطلع من السوق المحلي: تونة وزيتون وطماطم وبيض. نيساوية بيقولوا إن البطاطس مش أصلية، وغيرهم بيحطها.", ing: ["تونة", "بيض", "بطاطس", "زيتون", "طماطم", "زيت زيتون", "خل"] }, en: { name: "Salade Niçoise", desc: "Tuna, egg, potato, olives and tomato with olive oil", why: "Tuna, egg and vegetables with olive oil, from Nice", origin: "Nice, France", story: "From the city of Nice on the Mediterranean, built from what the local market had: tuna, olives, tomato and egg. Cooks in Nice argue over whether potato belongs in it at all.", ing: ["tuna", "egg", "potato", "olives", "tomato", "olive oil", "vinegar"] } },
  { id: "D129", group: "salads", country: "turkey", price: 60, calories: 220, protein: 9, carbs: 26, fat: 9, sugar: 3, est: true, halal: true, sodium: 320, satfat: 1.2, al: [], may: ["sulphites"], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d129-piyaz", ar: { name: "بياز", desc: "فاصوليا بيضاء بالبصل والبقدونس وزيت الزيتون والخل", why: "فاصوليا بيضاء بالبصل والخل، سلطة تركية", origin: "تركيا", story: "بياز سلطة فاصوليا بيضاء بالبصل والخل، من أكتر السلطات اللي بتتقدم مع الكباب في تركيا. أحيانًا بتتقدم ببيض مسلوق فوقها.", ing: ["فاصوليا بيضاء", "بصل", "بقدونس", "زيت زيتون", "خل", "ملح"] }, en: { name: "Piyaz", desc: "White beans with onion, parsley, olive oil and vinegar", why: "White beans with onion and vinegar, a Turkish salad", origin: "Turkey", story: "Piyaz is a white bean salad with onion and vinegar, one of the salads most often served beside kebab in Turkey. Sometimes a boiled egg goes on top.", ing: ["white beans", "onion", "parsley", "olive oil", "vinegar", "salt"] } },
  { id: "D130", group: "salads", country: "germany", price: 55, calories: 240, protein: 4, carbs: 32, fat: 11, sugar: 4, est: true, halal: true, sodium: 340, satfat: 1.5, al: [], may: ["sulphites"], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "medium", img: "images/d130-potato-salad", ar: { name: "سلطة بطاطس بالخل", desc: "بطاطس مسلوقة بالبصل والخردل والخل والزيت", why: "بطاطس بالخل والخردل، الجانب الألماني", origin: "ألمانيا", story: "سلطة بطاطس بصوص الخل والزيت، مش بالمايونيز، ودي النسخة اللي بتتقدم مع النقانق والمشاوي في ألمانيا. كل منطقة ليها نسبتها من الخردل والخل.", ing: ["بطاطس", "بصل", "خردل", "خل", "زيت", "ملح", "بقدونس"] }, en: { name: "Potato Salad with Vinegar", desc: "Boiled potato with onion, mustard, vinegar and oil", why: "Potato with vinegar and mustard, the German side", origin: "Germany", story: "A potato salad dressed with vinegar and oil rather than mayonnaise, the version served with sausage and grilled meat in Germany. Every region has its own ratio of mustard to vinegar.", ing: ["potato", "onion", "mustard", "vinegar", "oil", "salt", "parsley"] } },
  { id: "D131", group: "salads", country: "china", price: 45, calories: 90, protein: 2, carbs: 6, fat: 7, sugar: 3, est: true, halal: true, sodium: 400, satfat: 1, al: ["sesame"], may: ["sulphites"], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d131-cucumber-salad", ar: { name: "سلطة خيار بالسمسم", desc: "خيار مكسور بالملح وزيت السمسم والثوم والخل", why: "خيار مكسور بالثوم وزيت السمسم", origin: "الصين", story: "الخيار بيتكسر بالسكينة أو بالمدق مش بيتقطع، عشان يتشرب التتبيلة. ملح وثوم وخل وزيت سمسم، وبيتقدم بارد كطبق جانبي في الصين.", ing: ["خيار", "زيت سمسم", "سمسم", "خل أرز", "ثوم", "ملح"] }, en: { name: "Smacked Cucumber Salad", desc: "Smashed cucumber with salt, sesame oil, garlic and vinegar", why: "Smashed cucumber with garlic and sesame oil", origin: "China", story: "The cucumber is smashed with the flat of a knife or a pestle rather than sliced, so it takes the dressing. Salt, garlic, vinegar and sesame oil, served cold as a side in China.", ing: ["cucumber", "sesame oil", "sesame", "rice vinegar", "garlic", "salt"] } },
  { id: "D132", group: "salads", country: "india", price: 65, calories: 260, protein: 12, carbs: 34, fat: 8, sugar: 4, est: true, halal: true, sodium: 280, satfat: 1, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d132-lentil-salad", ar: { name: "سلطة عدس", desc: "عدس بارد بالطماطم والبصل والكزبرة والليمون والكمون", why: "عدس بالليمون والكمون، سلطة بتشبع", origin: "الهند", story: "عدس مطهو وبيتبرد وبيتخلط بالطماطم والبصل والكزبرة والليمون والكمون. الطبق ده قريب من الدال الهندي بس بيتقدم بارد كسلطة، ومش بيتعصر عليه ليمون غير قبل التقديم.", ing: ["عدس", "طماطم", "بصل", "كزبرة", "ليمون", "زيت زيتون", "كمون"] }, en: { name: "Lentil Salad", desc: "Cold lentils with tomato, onion, coriander, lemon and cumin", why: "Lentils with lemon and cumin, a filling salad", origin: "India", story: "Cooked lentils cooled and mixed with tomato, onion, coriander, lemon and cumin. It is close to an Indian dal but served cold as a salad, and the lemon goes on just before serving.", ing: ["lentils", "tomato", "onion", "coriander", "lemon", "olive oil", "cumin"] } },
  { id: "D133", group: "starters", country: "egypt", price: 50, calories: 210, protein: 11, carbs: 30, fat: 6, sugar: 4, est: true, halal: true, sodium: 320, satfat: 0.9, al: [], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free", "low sugar"], cond: ["diabetes", "bp", "heart"], taste: "not spicy", img: "images/d133-lentil-soup", ar: { name: "شوربة عدس", desc: "شوربة عدس أصفر بالكمون والليمون والجزر", why: "شوربة العدس الأصفر بالكمون، فطار الشتا", origin: "مصر والشام", story: "شوربة عدس أصفر بتتطهى بالبصل والجزر والكمون وتتضرب لحد ما تنعم، وبيتعصر عليها ليمون. بتتفطر في مصر والشام في الشتا، وبتتباع في الشارع في الشام.", ing: ["عدس أصفر", "بصل", "جزر", "كمون", "ثوم", "زيت زيتون", "ليمون", "ملح"] }, en: { name: "Lentil Soup", desc: "Yellow lentil soup with cumin, lemon and carrot", why: "Yellow lentil soup with cumin, the winter opener", origin: "Egypt and the Levant", story: "Yellow lentils cooked with onion, carrot and cumin, blended smooth, with lemon squeezed in at the table. Eaten through the winter in Egypt and the Levant, and sold from street stalls in Damascus and Aleppo.", ing: ["red lentils", "onion", "carrot", "cumin", "garlic", "olive oil", "lemon", "salt"] } },
  { id: "D134", group: "mains", country: "levant", price: 85, calories: 300, protein: 15, carbs: 16, fat: 20, sugar: 8, est: true, halal: true, sodium: 520, satfat: 4, al: ["eggs"], may: [], diet: ["vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "medium", img: "images/d134-shakshuka", ar: { name: "شكشوكة", desc: "بيض مطهو في صوص طماطم وفلفل بالكمون والبابريكا", why: "بيض في صوص طماطم وفلفل، فطار على طول اليوم", origin: "تونس، وبعدها الشام", story: "الاسم من الدارجة التونسية ومعناه «خليط». طماطم وفلفل وكمون بيتطهوا لصوص، والبيض بيتفتح فوقهم ويتغطى لحد ما يستوي. بيتاكل فطار وغدا في تونس والشام وإسرائيل.", ing: ["طماطم", "بيض", "بصل", "فلفل", "كمون", "بابريكا", "زيت زيتون"] }, en: { name: "Shakshuka", desc: "Eggs poached in tomato and pepper sauce with cumin and paprika", why: "Eggs in tomato and pepper sauce, breakfast any time", origin: "Tunisia, then the Levant", story: "The name is Tunisian dialect for a mixture. Tomato, pepper and cumin cook down to a sauce, eggs are cracked on top and covered until set. It is breakfast and lunch across Tunisia, the Levant and Israel.", ing: ["tomato", "egg", "onion", "pepper", "cumin", "paprika", "olive oil"] } },
  { id: "D135", group: "mains", country: "italy", price: 150, calories: 620, protein: 32, carbs: 74, fat: 22, sugar: 8, est: true, halal: true, sodium: 780, satfat: 8, al: ["milk"], may: [], diet: ["contains meat", "gluten-free", "high protein"], cond: [], taste: "not spicy", img: "images/d135-spaghetti-bolognese", ar: { name: "سباجيتي بولونيز", desc: "سباجيتي بلحمة مفرومة وصوص طماطم وجزر وبارميزان", why: "سباجيتي بلحمة مفرومة وصوص طماطم", origin: "بولونيا، إيطاليا", story: "الصوص في بولونيا اسمه راجو، وبيتطهى على نار هادية ساعات. النسخة اللي بقت عالمية: لحمة مفرومة وطماطم وجزر على سباجيتي، وده غير الوصفة البولونية الأصلية اللي فيها لبن وحاجة أقل من طماطم.", ing: ["سباجيتي", "لحمة مفرومة", "طماطم", "بصل", "جزر", "ثوم", "زيت زيتون", "بارميزان"] }, en: { name: "Spaghetti Bolognese", desc: "Spaghetti with minced beef, tomato sauce, carrot and parmesan", why: "Spaghetti with minced beef and tomato", origin: "Bologna, Italy", story: "In Bologna the sauce is called ragù and simmers for hours. The version that went around the world is minced beef, tomato and carrot on spaghetti, which is not quite the Bolognese original with milk and far less tomato.", ing: ["spaghetti", "minced beef", "tomato", "onion", "carrot", "garlic", "olive oil", "parmesan"] } },
  { id: "D136", group: "mains", country: "egypt", price: 165, calories: 420, protein: 46, carbs: 2, fat: 26, sugar: 1, est: true, halal: true, sodium: 480, satfat: 6, al: [], may: [], diet: ["contains meat", "contains chicken", "gluten-free", "lactose-free", "low sugar", "high protein"], cond: ["diabetes", "bp"], taste: "not spicy", img: "images/d136-grilled-chicken", ar: { name: "فراخ مشوية بالأعشاب", desc: "صدور فراخ مشوية بالليمون والزعتر والثوم مع أرز", why: "فراخ مشوية بالليمون والزعتر، الطبق الخفيف", origin: "مصر", story: "صدور فراخ بتتتبل بالليمون والزعتر والثوم وزيت الزيتون وتتشوى على الفحم أو الجريل. طبق بسيط موجود في مطاعم المشاوي المصرية ومع الأرز أو السلطة.", ing: ["فراخ", "ليمون", "ثوم", "زعتر", "زيت زيتون", "أرز", "ملح"] }, en: { name: "Grilled Chicken with Herbs", desc: "Grilled chicken breast with lemon, thyme and garlic, with rice", why: "Chicken grilled with lemon and thyme, the light plate", origin: "Egypt", story: "Chicken breast marinated in lemon, thyme, garlic and olive oil, grilled over charcoal or on a griddle. A plain plate on every Egyptian grill menu, served with rice or salad.", ing: ["chicken", "lemon", "garlic", "thyme", "olive oil", "rice", "salt"] } },
  { id: "D137", group: "mains", country: "levant", price: 110, calories: 480, protein: 14, carbs: 68, fat: 16, sugar: 6, est: true, halal: true, sodium: 420, satfat: 2, al: ["sesame"], may: [], diet: ["vegan", "vegetarian", "pescatarian", "gluten-free", "lactose-free"], cond: ["bp", "heart"], taste: "not spicy", img: "images/d137-veg-rice-bowl", ar: { name: "بولة أرز بالخضار المشوية", desc: "أرز بالخضار المشوية والحمص والطحينة والليمون", why: "أرز وخضار مشوية وحمص بصوص طحينة", origin: "الشام", story: "أرز بيتحط عليه خضار مشوية وحمص وصوص طحينة بالليمون. طبق حديث على شكل بولة، بس مكوناته كلها من المطبخ الشامي: الأرز والحمص والطحينة.", ing: ["أرز", "كوسة", "باذنجان", "فلفل", "حمص", "طحينة", "ليمون", "زيت زيتون"] }, en: { name: "Roasted Vegetable Rice Bowl", desc: "Rice with roasted vegetables, chickpeas, tahini and lemon", why: "Rice, roasted vegetables and chickpeas with tahini", origin: "The Levant", story: "Rice topped with roasted vegetables, chickpeas and a lemon tahini sauce. A modern bowl in shape, but every part of it comes from Levantine cooking: rice, chickpeas and tahini.", ing: ["rice", "courgette", "aubergine", "pepper", "chickpeas", "tahini", "lemon", "olive oil"] } }
];

const CUISINES = [
  { key: "egypt", ar: "مصري", en: "Egyptian" },
  { key: "levant", ar: "شامي", en: "Levantine" },
  { key: "morocco", ar: "مغربي", en: "Moroccan" },
  { key: "algeria", ar: "جزائري", en: "Algerian" },
  { key: "iraq", ar: "عراقي", en: "Iraqi" },
  { key: "turkey", ar: "تركي", en: "Turkish" },
  { key: "greece", ar: "يوناني", en: "Greek" },
  { key: "italy", ar: "إيطالي", en: "Italian" },
  { key: "france", ar: "فرنسي", en: "French" },
  { key: "spain", ar: "إسباني", en: "Spanish" },
  { key: "india", ar: "هندي", en: "Indian" },
  { key: "china", ar: "صيني", en: "Chinese" },
  { key: "japan", ar: "ياباني", en: "Japanese" },
  { key: "korea", ar: "كوري", en: "Korean" },
  { key: "thailand", ar: "تايلاندي", en: "Thai" },
  { key: "america", ar: "أمريكي", en: "American" },
  { key: "mexico", ar: "مكسيكي", en: "Mexican" },
  { key: "ethiopia", ar: "إثيوبي", en: "Ethiopian" },
  { key: "nigeria", ar: "نيجيري", en: "Nigerian" },
  { key: "southafrica", ar: "جنوب أفريقي", en: "South African" }
];

const GROUPS = [
  { key: "starters", ar: "مقبلات وأطباق جانبية", en: "Starters & sides" },
  { key: "salads", ar: "سلطات", en: "Salads" },
  { key: "mains", ar: "أطباق رئيسية", en: "Mains" },
  { key: "desserts", ar: "حلويات", en: "Desserts" },
  { key: "drinks", ar: "مشروبات", en: "Drinks" }
];

/* ===== 4) حالة الصفحة ===== */
const state = {
  lang: document.documentElement.getAttribute("lang") === "ar" ? "ar" : "en",
  group: "mains",
  country: "egypt",
  cart: {},              // { "D01": 2 }
  focus: "browse",       // browse | order
  pending: null,         // طلب بيتبني في الشات: { step, name, phone }
  sessionId: sessionStorage.getItem("dejo_session") || newSession()
};

function newSession() {
  const id = (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : "s-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  sessionStorage.setItem("dejo_session", id);
  return id;
}

/* ===== 5) أدوات صغيرة ===== */
const $ = function (id) { return document.getElementById(id); };

function t(key, lang) {
  const L = lang || state.lang;
  return (I18N[L] && I18N[L][key]) || I18N.en[key] || key;
}

function money(n, lang) {
  const L = lang || state.lang;
  const v = Math.round(Number(n) * 100) / 100;
  return v.toLocaleString(L === "ar" ? "en-EG" : "en-US") + " " + t("currency", L);
}

function dishById(id) {
  return DISHES.find(function (d) { return d.id === id; });
}

function dishName(d) { return d[state.lang].name; }
function dishDesc(d) { return d[state.lang].desc; }
function cuisineLabel(key) {
  const c = CUISINES.find(function (x) { return x.key === key; });
  return c ? c[state.lang] : key;
}

function groupLabel(key) {
  const g = GROUPS.find(function (x) { return x.key === key; });
  return g ? g[state.lang] : key;
}

function cartCount() {
  return Object.keys(state.cart).reduce(function (s, k) { return s + state.cart[k]; }, 0);
}

function cartTotal() {
  return Object.keys(state.cart).reduce(function (s, k) {
    return s + state.cart[k] * dishById(k).price;
  }, 0);
}

/* ===== 6) الوضع الليلي ===== */
const THEME_KEY = "dejo_theme";

function applyTheme(theme, save) {
  document.documentElement.setAttribute("data-theme", theme);
  const dark = theme === "dark";
  const btn = $("theme-toggle");
  const icon = $("theme-icon");
  const label = $("theme-label");
  if (btn) btn.setAttribute("aria-pressed", dark ? "true" : "false");
  if (icon) icon.textContent = dark ? "☀" : "☾";
  if (label) label.textContent = dark ? t("themeLight") : t("themeDark");
  if (save) {
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }
}

function initTheme() {
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light", false);
  const btn = $("theme-toggle");
  if (btn) {
    btn.addEventListener("click", function () {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  }
  /* أول زيارة = غامق، والاختيار المحفوظ هو اللي بيكسب. مش بنتابع إعداد النظام. */
}

/* ===== 7) اللغة ===== */
const LANG_KEY = "dejo_lang";

function applyLang(lang, save) {
  state.lang = lang === "ar" ? "ar" : "en";
  document.documentElement.setAttribute("lang", state.lang);
  document.documentElement.setAttribute("dir", state.lang === "ar" ? "rtl" : "ltr");

  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    el.textContent = t(el.getAttribute("data-i18n"));
  });

  const hero = $("hero-img");
  if (hero) hero.alt = state.lang === "ar" ? "ترابيزة أكل في ديجو" : "A table at Dejo";

  const langLabel = $("lang-label");
  if (langLabel) langLabel.textContent = t("langLabel");

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light", false);

  const chatInput = $("chat-input");
  if (chatInput) {
    chatInput.placeholder = state.lang === "ar" ? "اكتبي سؤالك…" : "Type your question…";
  }

  if (save) {
    try { localStorage.setItem(LANG_KEY, state.lang); } catch (e) {}
  }

  renderTabs();
  renderSubtabs();
  renderMenu();
  renderCart();
}

function initLang() {
  applyLang(state.lang, false);
  const btn = $("lang-toggle");
  if (btn) {
    btn.addEventListener("click", function () {
      applyLang(state.lang === "ar" ? "en" : "ar", true);
    });
  }
}

/* ===== 8) التابات ===== */
function renderTabs() {
  const box = $("tabs");
  if (!box) return;
  box.innerHTML = "";
  GROUPS.forEach(function (g) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tab";
    b.textContent = groupLabel(g.key);
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", g.key === state.group ? "true" : "false");
    b.addEventListener("click", function () {
      state.group = g.key;
      renderTabs();
      renderSubtabs();
      renderMenu();
      $("menu").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    box.appendChild(b);
  });
  requestAnimationFrame(updateTabsFade);
}

/* صف البلدان بيتبدّل مع كل مجموعة: البلدان اللي ليها أطباق في المجموعة دي */
function groupCountries(group) {
  const seen = [];
  DISHES.forEach(function (d) {
    if (d.group === group && seen.indexOf(d.country) === -1) seen.push(d.country);
  });
  return CUISINES.filter(function (c) { return seen.indexOf(c.key) !== -1; }).map(function (c) { return c.key; });
}

function renderSubtabs() {
  const box = $("subtabs");
  if (!box) return;
  box.innerHTML = "";
  box.classList.remove("hidden");
  const list = groupCountries(state.group);
  if (list.indexOf(state.country) === -1) state.country = list[0];
  list.forEach(function (key) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "subtab";
    b.textContent = cuisineLabel(key);
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", key === state.country ? "true" : "false");
    b.addEventListener("click", function () {
      state.country = key;
      renderSubtabs();
      renderMenu();
    });
    box.appendChild(b);
  });
  requestAnimationFrame(updateTabsFade);
}

/* بيوري إن التابات بتتسحب: ظل على الطرف اللي فيه تابات لسه مخفية */
function fadeRow(row) {
  if (!row) return;
  const max = row.scrollWidth - row.clientWidth;
  if (max <= 4) {
    row.classList.remove("fade-start");
    row.classList.remove("fade-end");
    return;
  }
  const pos = Math.abs(row.scrollLeft);
  row.classList.toggle("fade-start", pos > 4);
  row.classList.toggle("fade-end", pos < max - 4);
}

function updateTabsFade() {
  fadeRow($("tabs"));
  fadeRow($("subtabs"));
}

/* ===== 9) كروت الأطباق ===== */
const IMAGE_EXTS = ["jpg", "png", "webp"];

/* بيبني صورة الطبق. لو الملف مش موجود، بيسيب خانة بلون القسم
   وحرف اسم الطبق، فالموقع ما بيبانش مكسور أبداً. */
function dishMedia(d) {
  const wrap = document.createElement("div");
  wrap.className = "dish-media";

  const ph = document.createElement("div");
  ph.className = "ph";
  ph.dataset.country = d.country;
  ph.setAttribute("aria-hidden", "true");
  const initial = document.createElement("span");
  initial.textContent = dishName(d).trim().charAt(0);
  ph.appendChild(initial);
  wrap.appendChild(ph);
  if (!d.img) return wrap;

  const img = document.createElement("img");
  img.alt = dishName(d);
  img.loading = "lazy";
  img.decoding = "async";
  let attempt = 0;

  img.addEventListener("load", function () { ph.remove(); });
  img.addEventListener("error", function () {
    if (attempt < IMAGE_EXTS.length) {
      img.src = d.img + "." + IMAGE_EXTS[attempt];
      attempt += 1;
    } else {
      img.remove();
    }
  });

  img.src = d.img + "." + IMAGE_EXTS[attempt];
  attempt += 1;
  wrap.appendChild(img);
  return wrap;
}

/* سطر الأرقام: كل رقم في عنصر لوحده عشان مايتقلبش مع العربي */
function macroPairs(d) {
  var out = [{ key: "kcal", v: d.calories, u: t("kcal") }];
  if (d.protein != null) out.push({ key: "protein", v: d.protein, u: "g" });
  if (d.carbs != null) out.push({ key: "carbs", v: d.carbs, u: "g" });
  if (d.fat != null) out.push({ key: "fat", v: d.fat, u: "g" });
  if (d.sodium != null) out.push({ key: "sodiumMg", v: d.sodium, u: "mg" });
  if (d.satfat != null) out.push({ key: "satfatG", v: d.satfat, u: "g" });
  return out;
}
function buildMacroLine(d, extraClass) {
  var wrap = document.createElement("p");
  wrap.className = "macros" + (extraClass ? " " + extraClass : "");
  macroPairs(d).forEach(function (m) {
    var item = document.createElement("span");
    item.className = "macro";
    var label = document.createElement("span");
    label.className = "macro-label";
    label.textContent = m.key === "kcal" ? "" : t(m.key);
    var val = document.createElement("bdi");
    val.className = "macro-val";
    val.setAttribute("dir", "ltr");
    val.textContent = m.v + " " + m.u;
    item.appendChild(label);
    item.appendChild(val);
    wrap.appendChild(item);
  });
  var est = document.createElement("span");
  est.className = "macro macro-est";
  est.textContent = t("est");
  wrap.appendChild(est);
  return wrap;
}

/* عدد الكروت في الصف حسب عرض الشاشة */
function maxColumns() {
  const w = window.innerWidth;
  if (w >= 1180) return 3;
  if (w >= 780) return 2;
  return 1;
}

/* الصفوف بتتقسم بالتساوي: لو عندنا 5 أطباق و3 أعمدة، بنعمل 3 + 2
   مش 3 + 2 + فراغ، ولو عندنا 2 بس، بياخدوا نص الشاشة كل واحد.
   النتيجة: مفيش صف فيه فراغ على الجنب مهما كان عدد الأطباق. */
function splitRows(n) {
  if (!n) return [];
  const cols = Math.max(1, Math.min(maxColumns(), n));
  const rows = Math.ceil(n / cols);
  const base = Math.floor(n / rows);
  let extra = n - base * rows;
  const out = [];
  let i = 0;
  for (let r = 0; r < rows; r++) {
    const size = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    out.push([i, i + size]);
    i += size;
  }
  return out;
}

function renderMenu() {
  const grid = $("menu-grid");
  if (!grid) return;
  const list = DISHES.filter(function (d) { return d.group === state.group && d.country === state.country; });
  $("section-title").textContent = groupLabel(state.group) + " · " + cuisineLabel(state.country);
  $("section-count").textContent = list.length + t("dishesCount");
  grid.innerHTML = "";

  const ranges = splitRows(list.length);
  let rowIndex = -1;
  let rowEl = null;

  list.forEach(function (d, idx) {
    const r = ranges.findIndex(function (rg) { return idx >= rg[0] && idx < rg[1]; });
    if (r !== rowIndex) {
      rowIndex = r;
      rowEl = document.createElement("div");
      rowEl.className = "dish-row";
      grid.appendChild(rowEl);
    }
    const card = document.createElement("article");
    card.className = "dish";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", dishName(d));
    card.addEventListener("click", function (ev) {
      if (ev.target.closest(".add, details, summary, button, a, input, label")) return;
      openDish(d);
    });
    card.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openDish(d);
      }
    });

    const body = document.createElement("div");
    body.className = "dish-body";

    const h3 = document.createElement("h3");
    h3.textContent = dishName(d);

    const desc = document.createElement("p");
    desc.className = "dish-desc";
    desc.textContent = dishDesc(d);

    const tagRow = document.createElement("p");
    tagRow.className = "dish-tags";
    (d.diet || []).concat(d.cond || []).forEach(function (key) {
      const sp = document.createElement("span");
      sp.className = "dish-tag";
      sp.textContent = gLabel(DIET_LABEL, key, state.lang) || gLabel(COND_LABEL, key, state.lang);
      tagRow.appendChild(sp);
    });
    const tasteSp = document.createElement("span");
    tasteSp.className = "dish-tag dish-tag-taste";
    tasteSp.textContent = gLabel(TASTE_LABEL, d.taste, state.lang);
    tagRow.appendChild(tasteSp);

    const origin = document.createElement("p");
    origin.className = "dish-origin";
    const cLabel = document.createElement("span");
    cLabel.className = "dish-country";
    cLabel.textContent = cuisineLabel(d.country);
    origin.appendChild(cLabel);

    const storyOrigin = document.createElement("p");
    storyOrigin.className = "dish-origin-line";
    storyOrigin.textContent = d[state.lang].origin || "";

    const why = document.createElement("p");
    why.className = "dish-story";
    why.textContent = d[state.lang].story || d[state.lang].why;

    const ing = document.createElement("details");
    ing.className = "dish-ing";
    const sum = document.createElement("summary");
    sum.textContent = t("ingredients");
    const ingList = document.createElement("p");
    ingList.textContent = d[state.lang].ing.join(" · ");
    ing.appendChild(sum);
    ing.appendChild(ingList);
    const arNow = state.lang === "ar";
    const alCodes = d.al || [];
    if (alCodes.length) {
      const al = document.createElement("p");
      al.className = "dish-allergens";
      al.textContent = (arNow ? "مسببات الحساسية: " : "Allergens: ") +
        alCodes.map(function (c) { return gLabel(AL_LABEL, c, arNow ? "ar" : "en"); }).join(" · ");
      ing.appendChild(al);
    }
    if ((d.may || []).length) {
      const may = document.createElement("p");
      may.className = "dish-allergens dish-may";
      may.textContent = (arNow ? "ممكن يكون فيه: " : "May contain: ") +
        d.may.map(function (c) { return gLabel(AL_LABEL, c, arNow ? "ar" : "en"); }).join(" · ");
      ing.appendChild(may);
    }

    if ((d.fr || []).length) {
      const fr = document.createElement("p");
      fr.className = "dish-allergens dish-fruit";
      fr.textContent = (arNow ? "فواكه: " : "Fruit: ") +
        d.fr.map(function (f) { return gLabel(FRUIT_LABEL, f, arNow ? "ar" : "en"); }).join(" · ");
      ing.appendChild(fr);
    }

    const info = buildMacroLine(d, "dish-info");

    const foot = document.createElement("div");
    foot.className = "dish-foot";
    const price = document.createElement("span");
    price.className = "price";
    price.textContent = money(d.price);
    const add = document.createElement("button");
    add.type = "button";
    add.className = "add";
    add.textContent = state.lang === "ar" ? "أضف" : "Add";
    add.addEventListener("click", function () {
      state.cart[d.id] = (state.cart[d.id] || 0) + 1;
      renderCart();
      add.textContent = state.lang === "ar" ? "اتضاف ✓" : "Added ✓";
      setTimeout(function () { add.textContent = state.lang === "ar" ? "أضف" : "Add"; }, 900);
    });
    foot.appendChild(price);
    foot.appendChild(add);

    body.appendChild(origin);
    body.appendChild(h3);
    body.appendChild(desc);
    body.appendChild(storyOrigin);
    body.appendChild(why);
    body.appendChild(ing);
    body.appendChild(info);
    body.appendChild(foot);

    card.appendChild(dishMedia(d));
    card.appendChild(body);
    rowEl.appendChild(card);
  });
}

/* ===== 10) الطلب والبار ===== */
function renderCart() {
  const box = $("order-lines");
  if (!box) return;
  box.innerHTML = "";
  const ids = Object.keys(state.cart);

  if (!ids.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = t("emptyCart");
    box.appendChild(p);
  }

  ids.forEach(function (id) {
    const d = dishById(id);
    const line = document.createElement("div");
    line.className = "line";

    const name = document.createElement("span");
    name.className = "line-name";
    name.textContent = dishName(d);

    const price = document.createElement("span");
    price.className = "line-price";
    price.textContent = money(d.price * state.cart[id]);

    const qty = document.createElement("div");
    qty.className = "qty";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "minus");
    minus.addEventListener("click", function () { changeQty(id, -1); });
    const count = document.createElement("span");
    count.textContent = state.cart[id];
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "plus");
    plus.addEventListener("click", function () { changeQty(id, 1); });
    qty.appendChild(minus);
    qty.appendChild(count);
    qty.appendChild(plus);

    line.appendChild(name);
    line.appendChild(price);
    line.appendChild(qty);
    box.appendChild(line);
  });

  const total = money(cartTotal());
  $("order-total").textContent = total;
  $("bar-total").textContent = total;

  const n = cartCount();
  $("bar-count").textContent = n === 0 ? t("cartEmpty") : (n === 1 ? t("oneItem") : n + t("dishesInBasket"));
  const bar = document.querySelector(".bar");
  if (bar) bar.classList.toggle("is-empty", n === 0);
}

function changeQty(id, delta) {
  state.cart[id] = (state.cart[id] || 0) + delta;
  if (state.cart[id] <= 0) delete state.cart[id];
  renderCart();
}

/* ===== 11) وضع الطلب: الموقع يوري بس اللي اختارته ===== */
function setFocus(mode) {
  state.focus = mode;
  document.body.classList.toggle("is-focused", mode === "order");
  const back = $("back-to-menu");
  if (back) back.classList.toggle("hidden", mode !== "order");
  if (mode === "order") {
    const order = $("order");
    if (order) order.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/* ===== 12) الحجز ===== */
function showError(msg) {
  const err = $("book-error");
  err.textContent = msg;
  err.classList.remove("hidden");
}

function saveDemoBooking(data) {
  const number = "DJ-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  let all = [];
  try { all = JSON.parse(localStorage.getItem("dejo_bookings") || "[]"); } catch (e) { all = []; }
  all.push({ number: number, at: new Date().toISOString(), booking: data });
  try { localStorage.setItem("dejo_bookings", JSON.stringify(all)); } catch (e) {}
  return number;
}

function showBookingCard(number, data) {
  $("booking-number").textContent = number;
  $("booking-when").textContent = data.customer_name + " · " + data.party_size + t("guests") +
    " · " + data.slot_date + " " + data.slot_time;

  const box = $("booking-lines");
  box.innerHTML = "";
  data.items.forEach(function (item) {
    const d = dishById(item.id);
    if (!d) return;
    const line = document.createElement("div");
    line.className = "line";
    const name = document.createElement("span");
    name.className = "line-name";
    name.textContent = dishName(d) + " × " + item.qty;
    const price = document.createElement("span");
    price.className = "line-price";
    price.textContent = money(d.price * item.qty);
    line.appendChild(name);
    line.appendChild(price);
    box.appendChild(line);
  });

  $("booking-total").textContent = money(data.total);
  $("booking-note").textContent = gDemoMode() ? t("noteDemo") : t("noteLive");
  $("booking-card").classList.remove("hidden");
  setFocus("order");
}

async function submitBooking(e) {
  e.preventDefault();
  const err = $("book-error");
  err.classList.add("hidden");

  const data = {
    restaurant: RESTAURANT,
    lang: state.lang,
    session_id: state.sessionId,
    customer_name: $("customer_name").value.trim(),
    phone: $("phone").value.trim(),
    email: $("email").value.trim(),
    party_size: Number($("party_size").value),
    slot_date: $("date").value,
    slot_time: $("time").value,
    remind_me: $("remind_me").checked,
    items: Object.keys(state.cart).map(function (id) { return { id: id, qty: state.cart[id] }; }),
    total: cartTotal()
  };

  if (!data.customer_name || !data.phone || !data.email || !data.slot_date || !data.slot_time) {
    showError(t("errFields"));
    return;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) {
    showError(t("errEmail"));
    return;
  }
  if (!data.items.length) {
    showError(t("errCart"));
    return;
  }

  const btn = $("book-submit");
  btn.disabled = true;
  btn.textContent = t("sending");

  try {
    let number = null;
    try { number = await sbBook(data); } catch (e3) { console.error(e3); number = null; }
    if (number) {
      showBookingCard(number, data);
      btn.disabled = false;
      btn.textContent = t("fSubmit");
      return;
    }
    if (DEMO_MODE) {
      number = saveDemoBooking(data);
    } else {
      const res = await fetch(BOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const out = await res.json();
      number = out.booking_id || out.id || "—";
    }
    showBookingCard(number, data);
  } catch (e2) {
    showError(t("errBooking"));
    console.error(e2);
  } finally {
    btn.disabled = false;
    btn.textContent = t("fSubmit");
  }
}

/* ===== 12.5) صفحة الطبق: الكارت بيتفتح على طبق واحد كبير =====
   صورة كبيرة، الاسم بالعربي والإنجليزي، الدولة، الحكاية، المكونات،
   مسببات الحساسية، السعرات، السعر، وزرار إضافة خاص بيها. */
let dishViewBuilt = false;

function buildDishView() {
  if (dishViewBuilt) return;
  dishViewBuilt = true;

  const view = document.createElement("div");
  view.id = "dish-view";
  view.className = "dish-view";
  view.setAttribute("role", "dialog");
  view.setAttribute("aria-modal", "true");
  view.innerHTML =
    '<div class="dish-view-scrim" data-close="1"></div>' +
    '<div class="dish-view-panel" role="document">' +
      '<button type="button" class="dish-view-close" aria-label="Close">×</button>' +
      '<div class="dish-view-media"></div>' +
      '<div class="dish-view-body">' +
        '<p class="dish-view-country"></p>' +
        '<h2 class="dish-view-name"></h2>' +
        '<p class="dish-view-name-alt"></p>' +
        '<p class="dish-view-origin"></p>' +
        '<p class="dish-view-story"></p>' +
        '<h3 class="dish-view-h" data-i18n="ingredients"></h3>' +
        '<p class="dish-view-ing"></p>' +
        '<p class="dish-view-allergens"></p>' +
        '<p class="dish-view-cal"></p>' +
      '</div>' +
      '<div class="dish-view-foot">' +
        '<button type="button" class="dish-view-add">' +
          '<span class="dish-view-add-label"></span>' +
          '<span class="dish-view-price"></span>' +
        '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(view);

  view.querySelector(".dish-view-scrim").addEventListener("click", closeDish);
  view.querySelector(".dish-view-close").addEventListener("click", closeDish);
  view.querySelector(".dish-view-add").addEventListener("click", function () {
    const id = view.dataset.id;
    if (!id) return;
    state.cart[id] = (state.cart[id] || 0) + 1;
    renderCart();
    const b = view.querySelector(".dish-view-add");
    b.querySelector(".dish-view-add-label").textContent = state.lang === "ar" ? "اتضاف ✓" : "Added ✓";
    closeDish();
    gAfterAdd(id);
  });
}

function gAfterAdd(id) {
  var panel = $("chat-panel");
  if (!panel || panel.classList.contains("hidden") || !guide.on) return;
  var d = typeof dishById === "function" ? dishById(id) : null;
  if (!d) return;
  var ar = guide.lang === "ar";
  addMessage(ar ? "ضفت " + d.ar.name + " للطلب. تحبي نكمّل إيه؟" : "Added " + d.en.name + " to the order. What next?", "bot");
  guide.step = "meal";
  renderChips(ar ? ["كملي لي وجبة كاملة", "أحجز ترابيزة", "أشوف المنيو"] : ["Build me a full meal", "Book a table", "Show me the menu"]);
}
function openDish(d) {
  buildDishView();
  const view = $("dish-view");
  const other = state.lang === "ar" ? "en" : "ar";
  const arView = state.lang === "ar";
  const allergens = (d.al || []).map(function (c) { return gLabel(AL_LABEL, c, arView ? "ar" : "en"); });

  view.dataset.id = d.id;
  view.querySelector(".dish-view-country").textContent = cuisineLabel(d.country);
  view.querySelector(".dish-view-name").textContent = dishName(d);
  view.querySelector(".dish-view-name-alt").textContent = d[other].name;
  view.querySelector(".dish-view-origin").textContent = d[state.lang].origin || "";
  view.querySelector(".dish-view-story").textContent = d[state.lang].story || d[state.lang].desc;
  view.querySelector(".dish-view-h").textContent = t("ingredients");
  view.querySelector(".dish-view-ing").textContent = d[state.lang].ing.join(" · ");
  const mayList = (d.may || []).map(function (c) { return gLabel(AL_LABEL, c, arView ? "ar" : "en"); });
  const fruitList = (d.fr || []).map(function (f) { return gLabel(FRUIT_LABEL, f, arView ? "ar" : "en"); });
  view.querySelector(".dish-view-allergens").textContent =
    (fruitList.length ? (arView ? "فواكه: " : "Fruit: ") + fruitList.join(" · ") + " · " : "") +
    (allergens.length ? (arView ? "مسببات الحساسية: " : "Allergens: ") + allergens.join(" · ") : "") +
    (mayList.length ? (allergens.length ? " · " : "") + (arView ? "ممكن يكون فيه: " : "May contain: ") + mayList.join(" · ") : "");
  const calEl = view.querySelector(".dish-view-cal");
  calEl.textContent = "";
  calEl.appendChild(buildMacroLine(d));
  view.querySelector(".dish-view-price").textContent = money(d.price);
  view.querySelector(".dish-view-add-label").textContent = state.lang === "ar" ? "أضف للطلب" : "Add to order";

  const media = view.querySelector(".dish-view-media");
  media.innerHTML = "";
  const ph = document.createElement("div");
  ph.className = "ph";
  ph.dataset.country = d.country;
  const initial = document.createElement("span");
  initial.textContent = dishName(d).trim().charAt(0);
  ph.appendChild(initial);
  media.appendChild(ph);
  if (d.img) {
    const img = document.createElement("img");
    img.alt = dishName(d);
    let attempt = 0;
    img.addEventListener("load", function () { ph.remove(); });
    img.addEventListener("error", function () {
      if (attempt < IMAGE_EXTS.length) { img.src = d.img + "." + IMAGE_EXTS[attempt]; attempt += 1; }
      else { img.remove(); }
    });
    img.src = d.img + "." + IMAGE_EXTS[attempt];
    attempt += 1;
    media.appendChild(img);
  }

  view.classList.add("is-on");
  document.documentElement.classList.add("dish-view-open");
  view.querySelector(".dish-view-close").focus();
}

function closeDish() {
  const view = $("dish-view");
  if (!view) return;
  view.classList.remove("is-on");
  document.documentElement.classList.remove("dish-view-open");
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeDish();
});

/* ===== 13) الشات ===== */
function addMessage(text, who) {
  const box = $("messages");
  const el = document.createElement("div");
  el.className = "msg " + who;
  el.textContent = text;
  box.appendChild(el);
  box.scrollTop = box.scrollHeight;
  return el;
}

/* ===== المساعد الغذائي =====
   شغال على الداتا نفسها من غير أي مفتاح: أسئلة واحدة واحدة وفلترة على
   الحساسية والوسوم والأرقام. نفس الترتيب اللي في الـworkflow لما n8n يتربط. */
const AL_ORDER = ["gluten","milk","eggs","sesame","peanuts","nuts","soy","fish","crustaceans","molluscs","celery","mustard","sulphites","lupin"];
const AL_LABEL = {
  gluten: { ar: "جلوتين", en: "gluten" }, milk: { ar: "ألبان", en: "milk" },
  eggs: { ar: "بيض", en: "egg" }, sesame: { ar: "سمسم", en: "sesame" },
  peanuts: { ar: "فول سوداني", en: "peanuts" }, nuts: { ar: "مكسرات", en: "tree nuts" },
  soy: { ar: "صويا", en: "soy" }, fish: { ar: "سمك", en: "fish" },
  crustaceans: { ar: "قشريات (جمبري)", en: "crustaceans" }, molluscs: { ar: "رخويات", en: "molluscs" },
  celery: { ar: "كرفس", en: "celery" }, mustard: { ar: "خردل", en: "mustard" },
  sulphites: { ar: "كبريتيت", en: "sulphites" }, lupin: { ar: "ترمس", en: "lupin" }
};
/* الكلمات اللي الزبون يشوفها بكلام عادي، مش مصطلحات */
const DIET_LABEL = {
  vegan: { ar: "نباتي صرف", en: "vegan" },
  vegetarian: { ar: "نباتي (بيسمح باللبن والبيض)", en: "vegetarian" },
  pescatarian: { ar: "نباتي مع سمك", en: "vegetarian with fish" },
  "contains meat": { ar: "فيه لحوم", en: "contains meat" },
  "contains chicken": { ar: "فيه فراخ", en: "contains chicken" },
  "contains fish": { ar: "فيه سمك", en: "contains fish" },
  "contains seafood": { ar: "فيه مأكولات بحرية", en: "contains seafood" },
  "gluten-free": { ar: "خالي من الجلوتين", en: "gluten-free" },
  "lactose-free": { ar: "خالي من اللاكتوز", en: "lactose-free" },
  "low sugar": { ar: "سكر قليل", en: "low sugar" },
  "high protein": { ar: "بروتين عالي", en: "high protein" }
};
const LIMITS = { sugar: 5, carb: 40, sodium: 600, satfat: 5 };
const FRUIT_LABEL = {
  lemon: { ar: "ليمون", en: "lemon" }, orange: { ar: "برتقال", en: "orange" }, mango: { ar: "مانجا", en: "mango" },
  pear: { ar: "كمثرى", en: "pear" }, apricot: { ar: "مشمش", en: "apricot" }, plum: { ar: "برقوق", en: "plum" },
  grape: { ar: "عنب", en: "grape" }, tamarind: { ar: "تمر هندي", en: "tamarind" }, pomegranate: { ar: "رمان", en: "pomegranate" },
  avocado: { ar: "أفوكادو", en: "avocado" }, tomato: { ar: "طماطم", en: "tomato" }, olive: { ar: "زيتون", en: "olive" },
  coconut: { ar: "جوز هند", en: "coconut" }
};
const COND_LABEL = {
  diabetes: { ar: "مناسب للسكري", en: "suitable for diabetes" },
  bp: { ar: "قليل الصوديوم", en: "low sodium" },
  heart: { ar: "قليل الدهون المشبعة", en: "low saturated fat" }
};
/* سطر واحد تحت كل اختيار: يعني إيه بكلام عادي */
const DIET_HINT = {
  vegan: { ar: "مفيش أي حاجة من الحيوان: لا لحم، لا سمك، لا لبن، لا بيض.", en: "Nothing from an animal at all: no meat, no fish, no milk, no egg." },
  vegetarian: { ar: "مفيش لحم ولا فراخ ولا سمك، بس اللبن والبيض مسموحين.", en: "No meat, no chicken, no fish; milk and egg are fine." },
  pescatarian: { ar: "نفس النباتي، والسمك والمأكولات البحرية مسموحين.", en: "The same as vegetarian, with fish and seafood allowed." },
  "gluten-free": { ar: "مفيش قمح ولا شعير ولا جاودار.", en: "No wheat, no barley, no rye." },
  "lactose-free": { ar: "مفيش لبن ولا حاجة معمولة من اللبن.", en: "No milk and nothing made from milk." },
  "low sugar": { ar: "سكر قليل في الطبق.", en: "Low sugar in the dish." },
  "high protein": { ar: "بروتين عالي في الطبق.", en: "High in protein." }
};
const COND_HINT = {
  diabetes: { ar: "سكر 5 جم أو أقل، وكارب 40 جم أو أقل.", en: "5g sugar or less, 40g carbs or less." },
  bp: { ar: "صوديوم 600 مج أو أقل.", en: "600mg sodium or less." },
  heart: { ar: "دهون مشبعة 5 جم أو أقل.", en: "5g saturated fat or less." }
};
const TASTE_LABEL = { spicy: { ar: "حار", en: "spicy" }, medium: { ar: "متوسط", en: "medium" }, "not spicy": { ar: "مش حار", en: "not spicy" } };

const AL_WORDS = [
  { code: "gluten", re: /جلوتين|قمح|سيلياك|gluten|celiac|wheat/i },
  { code: "milk", re: /ألبان|البان|لاكتوز|حليب|لبن|dairy|lactose|milk/i },
  { code: "eggs", re: /بيض|egg/i },
  { code: "sesame", re: /سمسم|طحينة|sesame|tahini/i },
  { code: "peanuts", re: /فول سوداني|peanut/i },
  { code: "nuts", re: /مكسرات|لوز|فستق|بندق|nuts?|almond|pistachio|hazelnut/i },
  { code: "soy", re: /صويا|soy/i },
  { code: "fish", re: /سمك|fish/i },
  { code: "crustaceans", re: /جمبري|قشريات|prawn|shrimp|crustacean/i },
  { code: "molluscs", re: /رخويات|محار|mussel|oyster|squid|mollusc/i },
  { code: "celery", re: /كرفس|celery/i },
  { code: "mustard", re: /خردل|mustard/i },
  { code: "sulphites", re: /كبريتيت|سلفايت|sulphite|sulfite/i },
  { code: "lupin", re: /ترمس|lupin/i }
];
const AVOID_WORDS = [
  { key: "chicken", re: /فراخ|دجاج|chicken/i, label: { ar: "فراخ", en: "chicken" } },
  { key: "beef", re: /لحمة|لحم|بقري|beef|steak/i, label: { ar: "لحوم", en: "beef" } },
  { key: "lamb", re: /ضاني|غنم|خروف|lamb/i, label: { ar: "ضاني", en: "lamb" } },
  { key: "fish", re: /سمك|fish/i, label: { ar: "سمك", en: "fish" } },
  { key: "seafood", re: /بحري|مأكولات بحرية|seafood|shellfish/i, label: { ar: "مأكولات بحرية", en: "seafood" } }
];
const DIET_WORDS = [
  { key: "vegan", re: /نباتي صرف|فيجان|vegan/i },
  { key: "vegetarian", re: /نباتي(?! صرف| مع سمك)|vegetarian(?! with fish)/i },
  { key: "pescatarian", re: /نباتي مع سمك|سمك بس|بيسكاتاريان|pescatarian|vegetarian with fish/i },
  { key: "high protein", re: /بروتين عالي|بروتين عالى|high protein/i },
  { key: "gluten-free", re: /خالي من الجلوتين|من غير جلوتين|gluten[- ]free/i },
  { key: "lactose-free", re: /خالي من اللاكتوز|من غير لاكتوز|lactose[- ]free/i },
  { key: "low sugar", re: /سكر قليل|قليل السكر|low sugar/i }
];
const COND_WORDS = [
  { key: "diabetes", re: /سكري|سكر في الدم|diabet/i },
  { key: "bp", re: /ضغط|صوديوم|ملح|blood pressure|sodium|salt/i },
  { key: "heart", re: /كوليسترول|دهون مشبعة|قلب|cholesterol|saturated|heart/i }
];
const FRUIT_WORDS = [
  { key: "lemon", re: /ليمون|lemon/i }, { key: "orange", re: /برتقال|orange/i },
  { key: "mango", re: /مانجا|مانجو|mango/i }, { key: "pear", re: /كمثرى|pear/i },
  { key: "apricot", re: /مشمش|apricot/i }, { key: "plum", re: /برقوق|plum|prune/i },
  { key: "grape", re: /عنب|زبيب|grape|raisin/i }, { key: "tamarind", re: /تمر هندي|tamarind/i },
  { key: "pomegranate", re: /رمان|pomegranate/i }, { key: "avocado", re: /أفوكادو|افوكادو|avocado/i },
  { key: "tomato", re: /طماطم|tomato/i }, { key: "olive", re: /زيتون|olive/i },
  { key: "coconut", re: /جوز هند|coconut/i }
];
const FRUIT_ASK = /فاكهة معينة|فواكه معينة|فاكهة معينة|specific fruit|which fruit/i;
const MEAL_WORDS = /وجبة كاملة|وجبة|كاملة|meal|combo|full meal|set/i;
const NONE_WORDS = /مفيش|مش عندي|ولا حاجة|لا يوجد|no allergies|none|nothing|nope|مفيش حساسية|مفيش حالة|no condition/i;
const LIGHT_WORDS = /خفيف|خفيفة|light|قليل السعرات|low cal/i;
const FILLING_WORDS = /مشبع|مشبعة|تقيل|filling|hearty/i;
const START_WORDS = /ابدأ من الأول|من الأول|من جديد|^\s*ابدأ\s*$|restart|start over|^\s*again\s*$|start again/i;

const guide = { on: false, step: "idle", al: [], avoid: [], diet: [], cond: [], fr: [], target: null, lang: "ar",
  mealType: "", date: "", time: "", party: null, budget: null, moving: false, meal: [], drink: null, booking: null };

function gLang(text) {
  if (/[\u0600-\u06FF]/.test(text || "")) return "ar";
  if (/[A-Za-z]/.test(text || "")) return "en";
  return (guide && guide.lang) || "ar";
}
function gLabel(map, key, lang) { const m = map[key]; return m ? m[lang] : key; }
function gJoin(arr, lang) { return arr.join(lang === "ar" ? " و" : ", "); }
function gAlList(codes, lang) { return gJoin(codes.map(function (c) { return gLabel(AL_LABEL, c, lang); }), lang); }
function gDishAl(d) { return (d.al || []); }
function gHas(d, code) { return gDishAl(d).indexOf(code) >= 0; }
function gAvoidHit(d, key) {
  if (key === "chicken") return (d.diet || []).indexOf("contains chicken") >= 0;
  if (key === "beef") return (d.ing || []).some(function (x) { return /beef|lamb|duck/i.test(x); });
  if (key === "lamb") return (d.ing || []).some(function (x) { return /lamb/i.test(x); });
  if (key === "fish") return (d.diet || []).indexOf("contains fish") >= 0;
  if (key === "seafood") return (d.diet || []).indexOf("contains seafood") >= 0;
  return false;
}
function gFits(d) {
  for (var i = 0; i < guide.al.length; i++) if (gHas(d, guide.al[i])) return false;
  for (var j = 0; j < guide.avoid.length; j++) if (gAvoidHit(d, guide.avoid[j])) return false;
  for (var k = 0; k < guide.diet.length; k++) if ((d.diet || []).indexOf(guide.diet[k]) < 0) return false;
  for (var c = 0; c < guide.cond.length; c++) if ((d.cond || []).indexOf(guide.cond[c]) < 0) return false;
  for (var f = 0; f < guide.fr.length; f++) if ((d.fr || []).indexOf(guide.fr[f]) >= 0) return false;
  return true;
}
function gViolations(d) {
  var lang = guide.lang, v = [];
  guide.al.forEach(function (a) { if (gHas(d, a)) v.push(gLabel(AL_LABEL, a, lang)); });
  guide.avoid.forEach(function (x) { if (gAvoidHit(d, x)) v.push(x); });
  guide.diet.forEach(function (t) { if ((d.diet || []).indexOf(t) < 0) v.push(gLabel(DIET_LABEL, t, lang)); });
  guide.cond.forEach(function (t) { if ((d.cond || []).indexOf(t) < 0) v.push(gLabel(COND_LABEL, t, lang)); });
  guide.fr.forEach(function (t) { if ((d.fr || []).indexOf(t) >= 0) v.push(gLabel(FRUIT_LABEL, t, lang)); });
  return v;
}
function gCountAfterDrop(kind, key, groupKey) {
  var save = { al: guide.al.slice(), diet: guide.diet.slice(), cond: guide.cond.slice(), fr: guide.fr.slice() };
  if (kind === "al") guide.al = guide.al.filter(function (x) { return x !== key; });
  if (kind === "diet") guide.diet = guide.diet.filter(function (x) { return x !== key; });
  if (kind === "cond") guide.cond = guide.cond.filter(function (x) { return x !== key; });
  if (kind === "fr") guide.fr = guide.fr.filter(function (x) { return x !== key; });
  var n = DISHES.filter(function (d) { return (!groupKey || d.group === groupKey) && gFits(d); }).length;
  guide.al = save.al; guide.diet = save.diet; guide.cond = save.cond; guide.fr = save.fr;
  return n;
}
function gNearMiss(groupKey) {
  var ar = guide.lang === "ar", fixes = [];
  var pool = DISHES.filter(function (d) { return !groupKey || d.group === groupKey; })
    .map(function (d) { return { d: d, v: gViolations(d) }; })
    .filter(function (x) { return x.v.length; })
    .sort(function (a, b) { return a.v.length - b.v.length || a.d.price - b.d.price; });
  if (!pool.length) return null;
  var top = pool[0];
  guide.diet.forEach(function (t) { if ((top.d.diet || []).indexOf(t) < 0) fixes.push({ kind: "diet", key: t, label: ar ? "لو شيلنا شرط " + gLabel(DIET_LABEL, t, "ar") : "If we drop " + gLabel(DIET_LABEL, t, "en") }); });
  var best = fixes.map(function (f) { return { f: f, n: gCountAfterDrop(f.kind, f.key, groupKey) }; })
    .filter(function (x) { return x.n > 0; })
    .sort(function (a, b) { return b.n - a.n; })[0] || null;
  return { dish: top.d, v: top.v, fix: best };
}
function gNearMissLine(groupKey) {
  var ar = guide.lang === "ar", nm = gNearMiss(groupKey), one = gSlotOne(groupKey, guide.lang);
  if (!nm) return ar ? "مفيش أي حاجة في " + gSlotLabel(groupKey, "ar") + " على المنيو." : "There is nothing at all in " + gSlotLabel(groupKey, "en") + " on the menu.";
  var head = ar ? "معلش، مش لاقي " + one + " ينفع مع الشروط دي." : "Sorry, I couldn't find a " + one + " that fits all of that.";
  var parts = [], d = nm.dish;
  guide.al.forEach(function (a) { if (gHas(d, a)) parts.push(ar ? "فيه " + gLabel(AL_LABEL, a, "ar") : "it contains " + gLabel(AL_LABEL, a, "en")); });
  guide.fr.forEach(function (f) { if ((d.fr || []).indexOf(f) >= 0) parts.push(ar ? "فيه " + gLabel(FRUIT_LABEL, f, "ar") : "it contains " + gLabel(FRUIT_LABEL, f, "en")); });
  guide.diet.forEach(function (t) { if ((d.diet || []).indexOf(t) < 0) parts.push(ar ? "مش " + gLabel(DIET_LABEL, t, "ar") : "it isn't " + gLabel(DIET_LABEL, t, "en")); });
  guide.cond.forEach(function (c) {
    if ((d.cond || []).indexOf(c) >= 0) return;
    var w = c === "bp" ? { ar: "الضغط", en: "blood pressure" } : c === "heart" ? { ar: "الكوليسترول", en: "cholesterol" } : { ar: "السكري", en: "diabetes" };
    parts.push(ar ? "مش متسجل إنه مناسب لـ" + w.ar : "it isn't marked suitable for " + w.en);
  });
  if (!parts.length) parts = nm.v;
  var near = ar ? "أقرب حاجة: " + d.ar.name + " بـ" + money(d.price, "ar") + "، بس " + gJoin(parts, "ar") + "."
                : "The closest is " + d.en.name + " at " + money(d.price, "en") + ", but " + gJoin(parts, "en") + ".";
  var hard = guide.al.length || guide.cond.length || guide.fr.length;
  var fix = nm.fix ? (ar ? nm.fix.f.label + "، يبقى فيه " + nm.fix.n + " اختيار ينفع." : nm.fix.f.label + ", " + nm.fix.n + " would fit.")
                   : (hard ? (ar ? "ومش هقترح نشيل حساسية أو حالة صحية عشان نلاقي حاجة، فالسؤال هنا للمطبخ."
                                  : "I won't suggest dropping an allergy or a health condition to make something fit, so this is one to ask the kitchen about.")
                           : (ar ? "ومفيش شرط واحد لوحده لو شيلناه هيحلها." : "And no single change fixes it."));
  return head + "\n" + near + "\n" + fix;
}
function gSort(list) {
  var t = guide.target, arr = list.slice();
  if (t && t.kind === "protein") arr.sort(function (a, b) { return b.protein - a.protein; });
  else if (t && (t.kind === "calories" || t.kind === "light")) arr.sort(function (a, b) { return a.calories - b.calories; });
  else if (t && t.kind === "price") arr.sort(function (a, b) { return a.price - b.price; });
  else if (t && t.kind === "filling") arr.sort(function (a, b) { return b.protein - a.protein; });
  return arr;
}
function gReasons(d) {
  var lang = guide.lang, ar = lang === "ar", out = [];
  guide.diet.forEach(function (t) { if ((d.diet || []).indexOf(t) >= 0) out.push(gLabel(DIET_LABEL, t, lang)); });
  if (guide.al.length) out.push(ar ? "من غير " + gAlList(guide.al, "ar") : "no " + gAlList(guide.al, "en"));
  if (guide.fr.length) out.push(ar ? "من غير " + gJoin(guide.fr.map(function (f) { return gLabel(FRUIT_LABEL, f, "ar"); }), "ar") : "no " + gJoin(guide.fr.map(function (f) { return gLabel(FRUIT_LABEL, f, "en"); }), "en"));
  guide.cond.forEach(function (c) {
    if ((d.cond || []).indexOf(c) < 0) return;
    if (c === "diabetes") out.push(ar ? "سكر " + d.sugar + " جم وكارب " + d.carbs + " جم (تقديري)" : d.sugar + "g sugar, " + d.carbs + "g carbs (estimate)");
    if (c === "bp") out.push(ar ? "صوديوم " + d.sodium + " مج (تقديري)" : d.sodium + "mg sodium (estimate)");
    if (c === "heart") out.push(ar ? "دهون مشبعة " + d.satfat + " جم (تقديري)" : d.satfat + "g saturated fat (estimate)");
  });
  if (guide.target && guide.target.kind === "protein") out.push(d.protein + (ar ? "جم بروتين" : "g protein"));
  if (guide.target && (guide.target.kind === "light" || guide.target.kind === "calories")) out.push(d.calories + (ar ? " كالوري" : " kcal"));
  if (guide.target && guide.target.kind === "price") out.push(money(d.price, lang));
  if (!out.length) out.push(d.calories + (ar ? " كالوري" : " kcal"));
  return out.join(" · ");
}
function gLine(d) {
  var lang = guide.lang, al = gDishAl(d), warn = "";
  if (al.length) warn = lang === "ar" ? " (فيه " + gAlList(al, "ar") + ")" : " (contains " + gAlList(al, "en") + ")";
  return "• " + d[lang].name + " — " + money(d.price, lang) + " · " + gReasons(d) + warn;
}
function gFilterSummary() {
  var ar = guide.lang === "ar", parts = [];
  if (guide.al.length) parts.push(ar ? "من غير " + gAlList(guide.al, "ar") : "no " + gAlList(guide.al, "en"));
  if (guide.fr.length) parts.push(ar ? "من غير " + gJoin(guide.fr.map(function (f) { return gLabel(FRUIT_LABEL, f, "ar"); }), "ar") : "no " + gJoin(guide.fr.map(function (f) { return gLabel(FRUIT_LABEL, f, "en"); }), "en"));
  guide.diet.forEach(function (t) { parts.push(gLabel(DIET_LABEL, t, guide.lang)); });
  guide.cond.forEach(function (c) {
    if (c === "diabetes") parts.push(ar ? "مناسب للسكري (سكر لحد " + LIMITS.sugar + " جم، كارب لحد " + LIMITS.carb + " جم)" : "diabetes (sugar up to " + LIMITS.sugar + "g, carbs up to " + LIMITS.carb + "g)");
    else if (c === "bp") parts.push(ar ? "قليل الصوديوم (لحد " + LIMITS.sodium + " مج)" : "blood pressure (sodium up to " + LIMITS.sodium + "mg)");
    else if (c === "heart") parts.push(ar ? "قليل الدهون المشبعة (لحد " + LIMITS.satfat + " جم)" : "cholesterol (saturated fat up to " + LIMITS.satfat + "g)");
  });
  if (guide.budget) parts.push(ar ? "ميزانية " + money(guide.budget, "ar") : "budget " + money(guide.budget, "en"));
  if (!parts.length) return "";
  return (ar ? "الفلاتر: " : "Filters: ") + gJoin(parts, guide.lang);
}
function gContactLine() {
  if (!guide.al.length && !guide.fr.length) return "";
  return guide.lang === "ar"
    ? "اسألي المطبخ عن التلامس المتبادل: مطابقة الطبق للفلاتر معناها إنه مطابق للحساسية اللي اخترتها على الورق، مش إنه خالي من أي أثر."
    : "Ask the kitchen about cross-contact: matching the filters only means the dish fits what you told me, not that it is free of traces.";
}
function gDoctorLine() {
  return guide.lang === "ar"
    ? "الأرقام دي تقديرية، والفلترة مش نصيحة طبية. اسألي دكتورك قبل ما تعتمدي على أي حاجة هنا."
    : "These numbers are estimates and this filter is not medical advice. Check with your doctor before relying on any of it.";
}
function gAskFilters() {
  var ar = guide.lang === "ar";
  guide.step = "filters";
  return {
    text: ar ? "أهلاً بك في ديجو. قبل ما أرشحلك حاجة: عندك حساسية من أي أكل؟ ولا فيه حاجة مش بتاكليها خالص؟"
             : "Welcome to Dejo. Before I suggest anything: do you have an allergy, or anything you don't eat at all?",
    chips: (ar
      ? [{ t: "مفيش حساسية" }, { t: "نباتي صرف", h: DIET_HINT.vegan.ar }, { t: "نباتي", h: DIET_HINT.vegetarian.ar }, { t: "نباتي مع سمك", h: DIET_HINT.pescatarian.ar }, { t: "مش باكل فراخ" }, { t: "مش باكل لحمة" }, { t: "حساسية من سمسم" }, { t: "حساسية من ألبان" }, { t: "حساسية من جلوتين" }, { t: "حساسية من مكسرات" }, { t: "حساسية من فاكهة معينة" }]
      : [{ t: "No allergies" }, { t: "Vegan", h: DIET_HINT.vegan.en }, { t: "Vegetarian", h: DIET_HINT.vegetarian.en }, { t: "Vegetarian with fish", h: DIET_HINT.pescatarian.en }, { t: "No chicken" }, { t: "No beef" }, { t: "Sesame allergy" }, { t: "Milk allergy" }, { t: "Gluten allergy" }, { t: "Nut allergy" }, { t: "Allergy to a specific fruit" }])
  };
}
function gAskCond() {
  var ar = guide.lang === "ar";
  guide.step = "cond";
  return {
    text: ar ? "تمام. بتاكلي حوالين حالة صحية معينة؟ سكري، ضغط، كوليسترول؟ ولا مفيش؟"
             : "Good. Are you eating around a health condition? Diabetes, blood pressure, cholesterol? Or none?",
    chips: (ar
      ? [{ t: "مناسب للسكري", h: COND_HINT.diabetes.ar }, { t: "قليل الصوديوم", h: COND_HINT.bp.ar }, { t: "قليل الدهون المشبعة", h: COND_HINT.heart.ar }, { t: "مفيش حالة" }]
      : [{ t: "Suitable for diabetes", h: COND_HINT.diabetes.en }, { t: "Low sodium", h: COND_HINT.bp.en }, { t: "Low saturated fat", h: COND_HINT.heart.en }, { t: "No condition" }])
  };
}
function gAskNarrow() {
  var ar = guide.lang === "ar", left = DISHES.filter(gFits).length, excl = [];
  if (guide.al.length) excl.push((ar ? "الحساسية: " : "allergies: ") + gAlList(guide.al, ar ? "ar" : "en"));
  if (guide.avoid.length) excl.push((ar ? "مش بتاكلي: " : "you don't eat: ") + gJoin(guide.avoid.map(function (k) {
    var w = AVOID_WORDS.filter(function (x) { return x.key === k; })[0]; return w ? w.label[ar ? "ar" : "en"] : k;
  }), ar ? "ar" : "en"));
  if (guide.diet.length) excl.push((ar ? "النظام: " : "diet: ") + gJoin(guide.diet.map(function (t) { return gLabel(DIET_LABEL, t, ar ? "ar" : "en"); }), ar ? "ar" : "en"));
  if (guide.cond.length) excl.push((ar ? "الحالة: " : "condition: ") + gJoin(guide.cond.map(function (c) { return gLabel(COND_LABEL, c, ar ? "ar" : "en"); }), ar ? "ar" : "en"));
  guide.step = "narrow";
  return {
    text: (ar
      ? (excl.length ? "تمام، شيلت " + excl.join("، ") + "." : "تمام، مفيش حاجة متشالة.") + "\n" +
        (left === 1 ? "فاضل طبق واحد ينفعك." : "فاضل " + left + " طبق ينفعك.") +
        " تحبي حاجة خفيفة ولا مشبعة؟ ولا عندك رقم بروتين معين؟"
      : (excl.length ? "Right. I've excluded " + excl.join("; ") + "." : "Right. Nothing excluded.") + "\n" +
        (left === 1 ? "One dish still fits." : left + " dishes still fit.") +
        " Do you want something light or filling? Or do you have a protein target?"),
    chips: ar ? ["حاجة خفيفة", "حاجة مشبعة", "بروتين ٣٠ جرام", "بروتين ٤٠ جرام", "مفيش تفضيل تاني"] : ["Something light", "Something filling", "30g protein", "40g protein", "Nothing else"]
  };
}
function gResults() {
  var ar = guide.lang === "ar", fits = gSort(DISHES.filter(gFits));
  var tail = (guide.cond.length ? "\n\n" + gDoctorLine() : "") + (gContactLine() ? "\n" + gContactLine() : "");
  if (!fits.length) {
    var near = DISHES.map(function (d) { return { d: d, v: gViolations(d) }; })
      .filter(function (x) { return x.v.length; })
      .sort(function (a, b) { return a.v.length - b.v.length; })[0];
    if (!near) return { text: ar ? "مفيش حاجة على المنيو تنفع." : "Nothing on the menu fits.", chips: ar ? ["ابدأ من الأول"] : ["Start over"] };
    return {
      text: (ar ? "مفيش طبق واحد ينفع مع كل اللي قلته. أقرب حاجة: " + near.d.ar.name + "، بس فيها " + gJoin(near.v, "ar") + ".\nتحبي أوسّع البحث شوية؟"
                : "Nothing on the menu fits all of that. The nearest is " + near.d.en.name + ", but it has " + gJoin(near.v, "en") + ".\nShall I widen the search?") + tail,
      chips: ar ? ["ابدأ من الأول", "وسّع البحث", "كملي لي وجبة كاملة"] : ["Start over", "Widen it", "Build me a full meal"]
    };
  }
  var top = fits.slice(0, 5);
  var head = ar ? (fits.length === 1 ? "فيه طبق واحد ينفعك:" : "دي " + Math.min(5, fits.length) + " من " + fits.length + " طبق ينفعوك:")
                : (fits.length === 1 ? "One dish fits:" : "Here are " + Math.min(5, fits.length) + " of the " + fits.length + " that fit:");
  var flt = gFilterSummary();
  return {
    text: (flt ? flt + "\n" : "") + head + "\n" + top.map(gLine).join("\n") + tail,
    chips: ar ? ["كملي لي وجبة كاملة", "تحت ٤٠٠", "حاجة أرخص", "بروتين أعلى", "ابدأ من الأول"] : ["Build me a full meal", "Under 400", "Cheaper", "More protein", "Start over"]
  };
}
function gPick(key, used, left) {
  var pool = DISHES.filter(function (d) { return d.group === key && gFits(d) && !used[d.id]; });
  if (!pool.length) return null;
  if (left != null) {
    var cap = key === "mains" ? Math.min(left, Math.round(guide.budget * 0.55)) : left;
    var room = pool.filter(function (d) { return d.price <= cap; });
    if (!room.length) room = pool.filter(function (d) { return d.price <= left; });
    if (!room.length) return null;
    return room.sort(function (a, b) { return (b.protein || 0) - (a.protein || 0) || a.price - b.price; })[0];
  }
  return gSort(pool)[0];
}
function gSlotLabel(key, lang) {
  var m = { starters: { ar: "مقبلات أو طبق جانبي", en: "starter or side" }, mains: { ar: "طبق رئيسي", en: "main" }, desserts: { ar: "حلويات", en: "dessert" }, drinks: { ar: "مشروب", en: "drink" } };
  return (m[key] || { ar: key, en: key })[lang];
}
function gSlotOne(key, lang) {
  var m = { starters: { ar: "مقبلات", en: "starter" }, mains: { ar: "طبق رئيسي", en: "main" }, desserts: { ar: "حلويات", en: "dessert" }, drinks: { ar: "مشروب", en: "drink" } };
  return (m[key] || { ar: key, en: key })[lang];
}
function gCompose() {
  var lang = guide.lang, ar = lang === "ar", used = {}, picks = {}, missing = [], total = 0, prot = 0, cal = 0, left = guide.budget;
  guide.meal = [];
  ["mains", "starters", "desserts", "drinks"].forEach(function (k) {
    var d = gPick(k, used, left);
    if (!d) { missing.push(k); return; }
    used[d.id] = 1; picks[k] = d; total += d.price; prot += d.protein || 0; cal += d.calories || 0;
    if (left != null) left -= d.price;
  });
  guide.lastTotal = total;
  var lines = ["starters", "mains", "desserts", "drinks"].filter(function (k) { return picks[k]; }).map(function (k) {
    var d = picks[k]; guide.meal.push(d);
    return "• " + gSlotLabel(k, lang) + ": " + d[lang].name + " — " + money(d.price, lang) + " · " + gReasons(d);
  });
  var head = ar ? "وجبة كاملة على مقاسك:" : "A full meal that fits:";
  var sum = ar ? "\nالمجموع: " + money(total, lang) + (guide.budget ? " من أصل " + money(guide.budget, lang) : "") + " · " + prot + " جم بروتين · " + cal + " كالوري"
               : "\nTotal: " + money(total, lang) + (guide.budget ? " out of your " + money(guide.budget, lang) + " budget" : "") + " · " + prot + "g protein · " + cal + " kcal";
  var miss = "";
  if (missing.length) {
    var parts = [];
    if (guide.budget && missing.indexOf("mains") >= 0) {
      var cheapest = DISHES.filter(function (d) { return d.group === "mains" && gFits(d); }).sort(function (a, b) { return a.price - b.price; })[0];
      if (cheapest) parts.push(ar ? "أرخص طبق رئيسي ينفع مع الشروط هو " + cheapest.ar.name + " بـ" + money(cheapest.price, "ar") + "، يعني فوق الميزانية بـ" + money(cheapest.price - guide.budget, "ar") + "."
                                 : "The cheapest main that fits is " + cheapest.en.name + " at " + money(cheapest.price, "en") + ", which is " + money(cheapest.price - guide.budget, "en") + " over your budget.");
    }
    missing.forEach(function (k) {
      if (guide.budget && k !== "mains") {
        var ch = DISHES.filter(function (d) { return d.group === k && gFits(d); }).sort(function (a, b) { return a.price - b.price; })[0];
        if (ch) parts.push(ar ? "مفيش " + gSlotOne(k, "ar") + " بيدخل في ميزانية " + money(guide.budget, "ar") + ". أرخص واحد " + ch.ar.name + " بـ" + money(ch.price, "ar") + "."
                              : "No " + gSlotOne(k, "en") + " fits inside the " + money(guide.budget, "en") + " budget. The cheapest is " + ch.en.name + " at " + money(ch.price, "en") + ".");
        else parts.push(gNearMissLine(k));
        return;
      }
      if (!(guide.budget && k === "mains")) parts.push(gNearMissLine(k));
    });
    miss = "\n\n" + parts.join("\n\n");
  }
  var tail = (guide.cond.length ? "\n\n" + gDoctorLine() : "") + (gContactLine() ? "\n" + gContactLine() : "");
  return { text: head + "\n" + lines.join("\n") + sum + miss + tail,
           chips: ar ? ["أرخص", "وجبة تانية", "ابدأ من الأول"] : ["Cheaper", "Another meal", "Start over"] };
}
function gComposeTable() {
  var lang = guide.lang, ar = lang === "ar", n = guide.party, used = {}, total = 0, prot = 0, cal = 0;
  guide.meal = [];
  function take(key, count, restricted) {
    var pool = DISHES.filter(function (d) { return d.group === key && !used[d.id] && (!restricted || gFits(d)); });
    pool = guide.budget ? pool.slice().sort(function (a, b) { return a.price - b.price; }) : gSort(pool);
    var out = [];
    for (var i = 0; i < pool.length && out.length < count; i++) { out.push(pool[i]); used[pool[i].id] = 1; }
    return out;
  }
  function pickN(key, count, restrictedCount) {
    var res = restrictedCount ? take(key, restrictedCount, true) : [];
    return res.concat(take(key, count - res.length, false));
  }
  var hasRestrict = guide.al.length || guide.diet.length || guide.avoid.length || guide.fr.length;
  var mains = pickN("mains", n, hasRestrict ? Math.min(2, n) : 0);
  var starters = pickN("starters", 2, hasRestrict ? 1 : 0);
  var desserts = pickN("desserts", 2, hasRestrict ? 1 : 0);
  var drinks = pickN("drinks", n, hasRestrict ? Math.min(2, n) : 0);
  var sections = [["mains", mains], ["starters", starters], ["desserts", desserts], ["drinks", drinks]];
  var lines = [];
  sections.forEach(function (sec) {
    if (!sec[1].length) return;
    sec[1].forEach(function (d) {
      guide.meal.push(d); total += d.price; prot += d.protein || 0; cal += d.calories || 0;
      var mark = gFits(d) ? " ✓" : "";
      lines.push("• " + d[lang].name + " — " + money(d.price, lang) + mark);
    });
  });
  var head = ar ? "ترابيزة لـ" + n + "، وجبة كاملة:" : "Table for " + n + ", a full meal:";
  var sum = ar ? "\nالمجموع: " + money(total, lang) + (guide.budget ? " من أصل " + money(guide.budget, lang) : "") + " · حوالي " + money(Math.round(total / n), lang) + " للفرد · " + prot + " جم بروتين"
               : "\nTotal: " + money(total, lang) + (guide.budget ? " out of your " + money(guide.budget, lang) + " budget" : "") + " · about " + money(Math.round(total / n), lang) + " each · " + prot + "g protein";
  var note = hasRestrict ? (ar ? "\n✓ = الطبق مطابق للفلاتر اللي اخترتها، مش معناها إنه خالي من الأثر. اسألي المطبخ عن التلامس المتبادل. الباقي من المنيو كله، قوليلي لو حد تاني محتاج تبديل."
                                : "\n✓ = the dish matches the filters you chose, not that it is free of traces. Ask the kitchen about cross-contact. The rest are from the full menu, so tell me if anyone else needs a swap.")
                          : "";
  var tail = guide.cond.length ? "\n\n" + gDoctorLine() : "";
  return { text: head + "\n" + lines.join("\n") + sum + note + tail,
           chips: ar ? ["أرخص", "وجبة تانية", "ابدأ من الأول"] : ["Cheaper", "Another meal", "Start over"] };
}

const SLOTS = { lunch: ["12:30", "13:30", "14:30"], dinner: ["18:30", "19:30", "20:30", "21:30"] };
function gToday() { var d = new Date(); return d.toISOString().slice(0, 10); }
function gTaken() {
  try { return (JSON.parse(localStorage.getItem("dejo_bookings") || "[]") || []).map(function (b) {
    return b && b.booking ? (b.booking.slot_date + " " + b.booking.slot_time) : "";
  }); } catch (e) { return []; }
}
function gIsFree(time, ignoreNumber) {
  var key = (guide.date || gToday()) + " " + time;
  try {
    var all = JSON.parse(localStorage.getItem("dejo_bookings") || "[]") || [];
    for (var i = 0; i < all.length; i++) {
      var b = all[i] && all[i].booking;
      if (!b) continue;
      if (ignoreNumber && all[i].number === ignoreNumber) continue;
      if (b.slot_date + " " + b.slot_time === key) return false;
    }
  } catch (e) {}
  return true;
}
function gAskMealType() {
  var ar = guide.lang === "ar";
  guide.step = "mealtype";
  return {
    text: ar ? "أهلاً بك في ديجو. جاي/ة لغدا ولا عشا؟" : "Welcome to Dejo. Are you here for lunch or dinner?",
    chips: ar ? [{ t: "غدا", h: "من 12:30 لـ 15:00" }, { t: "عشا", h: "من 18:30 لـ 22:00" }] : [{ t: "Lunch", h: "12:30 to 15:00" }, { t: "Dinner", h: "18:30 to 22:00" }]
  };
}
function gAskParty() {
  var ar = guide.lang === "ar";
  guide.step = "party";
  return {
    text: ar ? "تحب ترابيزة كام فرد؟" : "How many people at the table?",
    chips: ar ? [{ t: "٢" }, { t: "٣" }, { t: "٤" }, { t: "٦" }] : [{ t: "2" }, { t: "3" }, { t: "4" }, { t: "6" }]
  };
}
function gAskDrink() {
  var ar = guide.lang === "ar", pool = DISHES.filter(function (d) { return d.group === "drinks" && gFits(d); });
  var main = guide.meal.filter(function (d) { return d.group === "mains"; })[0] || null;
  guide.step = "drink";
  if (!pool.length) return { text: ar ? "مفيش مشروب ينفع مع الفلاتر دي. نكمل من غيره؟" : "No drink fits those filters. Shall we go on without one?", chips: ar ? ["نكمل من غير مشروب"] : ["Continue without a drink"] };
  var paired = main ? pool.filter(function (d) { return d.country === main.country; }) : [];
  var picks = (paired.length ? paired : pool).slice(0, 3);
  var head = ar ? "تحبي تشربي حاجة؟" : "Would you like something to drink?";
  if (main && paired.length) head = ar ? "مع " + main.ar.name + "، أحسن حاجة من نفس المطبخ:" : "With the " + main.en.name + ", I'd keep it in the same kitchen:";
  else if (main) head = ar ? "مع " + main.ar.name + "، تحبي تشربي حاجة؟" : "With the " + main.en.name + ", would you like something to drink?";
  return {
    text: head,
    chips: picks.map(function (d) {
      var h = (main && d.country === main.country) ? (ar ? "بيتماشى مع " + main.ar.name : "goes with " + main.en.name) : money(d.price, guide.lang);
      return { t: d[guide.lang].name, h: h };
    }).concat([{ t: ar ? "من غير مشروب" : "No drink" }])
  };
}
function gAskTime() {
  var ar = guide.lang === "ar", list = SLOTS[guide.mealType || "dinner"];
  guide.step = "time";
  return {
    text: ar ? "أنهي معاد يناسبك؟" : "Which time suits you?",
    chips: list.map(function (t) {
      var mine = guide.moving && guide.booking && guide.booking.data && guide.booking.data.slot_time === t;
      var h = mine ? (ar ? "حجزك الحالي" : "your current booking") : (gIsFree(t) ? (ar ? "فاضي" : "free") : (ar ? "محجوز" : "taken"));
      return { t: t, h: h };
    })
  };
}
function gCheckSlot(time) {
  var ar = guide.lang === "ar";
  guide.time = time;
  var own = guide.moving && guide.booking ? guide.booking.number : null;
  if (gIsFree(time, own)) {
    guide.step = "confirm";
    return {
      text: ar ? "معاد " + time + " يوم " + guide.date + " فاضي، لسه محتاج تأكيدك قبل ما أحجزه."
               : time + " on " + guide.date + " is free. I still need your confirmation before I book it.",
      chips: ar ? ["أكد الحجز", "غيّر المعاد"] : ["Confirm the booking", "Change the time"]
    };
  }
  var list = SLOTS[guide.mealType || "dinner"], idx = list.indexOf(time), alts = [];
  for (var i = 1; i < list.length && alts.length < 2; i++) {
    var t2 = list[(idx + i) % list.length];
    if (gIsFree(t2, own)) alts.push(t2);
  }
  guide.step = "confirm";
  if (!alts.length) return { text: ar ? "معاد " + time + " محجوز، ومفيش معاد تاني فاضي في الفترة دي." : time + " is taken and nothing else is free in that window.", chips: ar ? ["غيّر اليوم", "ابدأ من الأول"] : ["Change the day", "Start over"] };
  guide.time = alts[0];
  return {
    text: ar ? "معاد " + time + " محجوز. أقرب معاد فاضي " + alts[0] + "، أحجزه؟"
             : time + " is taken. The nearest free time is " + alts[0] + ". Shall I take that?",
    chips: ar ? ["أكد " + alts[0], "معاد تاني"] : ["Confirm " + alts[0], "Another time"]
  };
}
function gDemoMode() {
  var c = (typeof window !== "undefined" && window.DEJO_CONFIG) || {};
  var realSb = !!(c.SUPABASE_URL && c.SUPABASE_ANON_KEY);
  return !realSb && DEMO_MODE;
}
function gDemoNote() {
  if (!gDemoMode()) return "";
  return guide.lang === "ar"
    ? "\nملاحظة: ده حجز تجريبي محفوظ في المتصفح بس، ومحدش في المطعم شايفه لحد ما نوصّل قاعدة البيانات."
    : "\nNote: this is a demo booking, saved in this browser only. Nobody at the restaurant sees it until the booking backend is connected.";
}
function gItemLines(items) {
  var lang = guide.lang, out = [];
  (items || []).forEach(function (it) {
    var d = typeof dishById === "function" ? dishById(it.id) : null;
    if (d) out.push("• " + d[lang].name + " — " + money(it.price * (it.qty || 1), lang));
  });
  return out;
}
function gWhatNext() {
  var ar = guide.lang === "ar";
  return ar ? "المطبخ يبدأ على " + guide.time + ". لو اتأخرت، قوليلي هنا وأنا أحرّك المعاد."
            : "The kitchen starts at " + guide.time + ". If you're running late, tell me here and I'll move the table.";
}
function gEndChips() {
  var ar = guide.lang === "ar";
  return ar ? ["غيّر المعاد", "أطلب حاجة كمان", "خلصت"] : ["Change the time", "Order something else", "I'm done"];
}
function gPartyText(lang) {
  if (!guide.party) return "";
  return lang === "ar" ? "، عدد " + guide.party : ", party of " + guide.party;
}
function gBook() {
  var ar = guide.lang === "ar";
  var items = [];
  guide.meal.forEach(function (d) { if (d) items.push({ id: d.id, qty: 1, price: d.price }); });
  if (guide.drink) items.push({ id: guide.drink.id, qty: 1, price: guide.drink.price });
  var total = items.reduce(function (a, b) { return a + b.price; }, 0);
  if (guide.moving && guide.booking) {
    var kept = guide.booking.number;
    guide.booking.data.slot_time = guide.time;
    guide.booking.data.party_size = guide.party;
    guide.booking.data.items = items;
    guide.booking.data.total = total;
    try {
      var all = JSON.parse(localStorage.getItem("dejo_bookings") || "[]") || [];
      for (var i = 0; i < all.length; i++) {
        if (all[i] && all[i].number === kept && all[i].booking) {
          all[i].booking.slot_time = guide.time;
          all[i].booking.party_size = guide.party;
          all[i].booking.items = items;
          all[i].booking.total = total;
        }
      }
      localStorage.setItem("dejo_bookings", JSON.stringify(all));
    } catch (e) {}
    guide.moving = false;
    guide.step = "done";
    if (typeof showBookingCard === "function") showBookingCard(kept, guide.booking.data);
    return {
      text: (ar ? "تم. الحجز " + kept + " بقى " + guide.time + " يوم " + guide.date + gPartyText("ar") + "." : "Moved. Booking " + kept + " is now " + guide.time + " on " + guide.date + gPartyText("en") + ".") +
        "\n\n" + gWhatNext() + gDemoNote(),
      chips: gEndChips()
    };
  }
  var booking = { customer_name: "", phone: "", party_size: guide.party || null, slot_date: guide.date, slot_time: guide.time, items: items, total: total, session_id: state.sessionId, remind_me: false };
  var number = saveDemoBooking(booking);
  guide.booking = { number: number, data: booking };
  guide.step = "reminder";
  showBookingCard(number, booking);
  var items = gItemLines(booking.items);
  var head = ar ? "تمام، الترابيزة محجوزة." : "Done, the table is booked.";
  var when = ar ? guide.time + " يوم " + guide.date + gPartyText("ar") : guide.time + " on " + guide.date + gPartyText("en");
  var ref = ar ? "رقم الحجز " + number : "Reference " + number;
  return {
    text: head + "\n" + items.join("\n") +
      "\n" + when + " · " + ref +
      "\n\n" + gWhatNext() + gDemoNote() +
      "\n\n" + (ar ? "تحبي أفكرك قبل المعاد بنص ساعة؟" : "Would you like a reminder half an hour before?"),
    chips: ar ? ["أيوه فكرني", "لا مش محتاجة"] : ["Yes, remind me", "No thanks"]
  };
}
function gCancel() {
  var ar = guide.lang === "ar", num = guide.booking && guide.booking.number;
  try {
    var all = (JSON.parse(localStorage.getItem("dejo_bookings") || "[]") || []).filter(function (b) { return !(b && b.number === num); });
    localStorage.setItem("dejo_bookings", JSON.stringify(all));
  } catch (e) {}
  guide.booking = null; guide.moving = false; guide.step = "done";
  return {
    text: ar ? "اتلغى الحجز " + (num || "") + ". مفيش حجز عليك دلوقتي." : "Cancelled " + (num || "the booking") + ". Nothing is booked now.",
    chips: ar ? ["احجز تاني", "أشوف المنيو"] : ["Book again", "Show me the menu"]
  };
}
function gReminder(text) {
  var ar = guide.lang === "ar", yes = /أيوه|ايوه|اه|نعم|فكرني|yes|remind|sure|ok/i.test(text);
  if (guide.booking) {
    guide.booking.data.remind_me = yes;
    try {
      var all = JSON.parse(localStorage.getItem("dejo_bookings") || "[]");
      for (var i = 0; i < all.length; i++) {
        if (all[i] && all[i].number === guide.booking.number && all[i].booking) { all[i].booking.remind_me = yes; }
      }
      localStorage.setItem("dejo_bookings", JSON.stringify(all));
    } catch (e) {}
  }
  guide.step = "done";
  return {
    text: ar ? (yes ? "هفكرك قبل المعاد بنص ساعة." : "من غير تذكير، عادي.") + "\nكله جاهز."
            : (yes ? "I'll remind you half an hour before." : "No reminder, that's fine.") + "\nYou're all set.",
    chips: gEndChips()
  };
}
function gDigits(t) {
  return String(t || "").replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
                        .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); });
}
function gParse(text) {
  var t = text || "", found = { al: [], avoid: [], diet: [], cond: [], fr: [], target: null, none: false, party: null, budget: null };
  var norm = gDigits(t);
  if (NONE_WORDS.test(t)) found.none = true;
  AL_WORDS.forEach(function (w) { if (w.re.test(t)) found.al.push(w.code); });
  AVOID_WORDS.forEach(function (w) {
    var neg = new RegExp("(مش|ماب|بدون|no|without|don't|dont|not)[^.]{0,12}(" + w.re.source + ")", "i");
    if (neg.test(t)) found.avoid.push(w.key);
  });
  DIET_WORDS.forEach(function (w) { if (w.re.test(t)) found.diet.push(w.key); });
  FRUIT_WORDS.forEach(function (w) { if (w.re.test(t)) found.fr.push(w.key); });
  COND_WORDS.forEach(function (w) { if (w.re.test(t)) found.cond.push(w.key); });
  var pm = t.match(/(\d{2,3})\s*(?:ج|جم|جرام|g|gram|grams)?\s*(?:بروتين|protein)/i) || t.match(/(?:بروتين|protein)[^\d]{0,6}(\d{2,3})/i);
  if (pm) found.target = { kind: "protein", value: parseInt(pm[1], 10) };
  else if (LIGHT_WORDS.test(t)) found.target = { kind: "light", value: 0 };
  else if (FILLING_WORDS.test(t)) found.target = { kind: "filling", value: 0 };
  else if (/رخيص|أرخص|cheap|cheaper/i.test(t)) found.target = { kind: "price", value: 0 };
  var pm2 = norm.match(/(\d{1,2})\s*(?:أفراد|افراد|أشخاص|اشخاص|ضيوف|اشخاص|people|persons|guests|pax)/i)
         || norm.match(/(?:for|لـ|ل|table of)\s*(\d{1,2})\b/i)
         || norm.match(/^\s*(\d{1,2})\s*$/);
  if (pm2) { var pn = parseInt(pm2[1], 10); if (pn >= 1 && pn <= 20) found.party = pn; }
  var bm = norm.match(/(?:أقل من|اقل من|تحت|في حدود|ميزانية|بحد أقصى|under|below|less than|within|max|budget)[^\d]{0,10}(\d{2,4})/i)
        || norm.match(/(\d{2,4})\s*(?:جنيه|ج\.م|egp|pounds|le\b)/i);
  if (bm) { var bn = parseInt(bm[1], 10); if (bn >= 20 && bn <= 5000) found.budget = bn; }
  return found;
}
function guideStart(lang) {
  guide.on = true; guide.step = "idle"; guide.al = []; guide.avoid = []; guide.diet = []; guide.cond = []; guide.fr = []; guide.target = null;
  guide.lang = lang || state.lang;
  guide.date = gToday(); guide.time = ""; guide.meal = []; guide.drink = null; guide.booking = null;
  return gAskMealType();
}
function guideAdd(p) {
  p.fr.forEach(function (a) { if (guide.fr.indexOf(a) < 0) guide.fr.push(a); });
  p.al.forEach(function (a) { if (guide.al.indexOf(a) < 0) guide.al.push(a); });
  p.avoid.forEach(function (a) { if (guide.avoid.indexOf(a) < 0) guide.avoid.push(a); });
  p.diet.forEach(function (a) { if (guide.diet.indexOf(a) < 0) guide.diet.push(a); });
  p.cond.forEach(function (a) { if (guide.cond.indexOf(a) < 0) guide.cond.push(a); });
}
function guideReply(text) {
  var lang = gLang(text);
  guide.lang = lang;
  var p = gParse(text), ar = lang === "ar";
  if (START_WORDS.test(text)) {
    var panel = $("messages");
    if (panel) panel.innerHTML = "";
    return guideStart(lang);
  }
  if (guide.booking && /ألغي|الغي|cancel|إلغاء/i.test(text)) return gCancel();
  if (FRUIT_ASK.test(text)) {
    guide.step = "fruit";
    return {
      text: ar ? "أنهي فاكهة بالظبط؟ قوليلي اسمها وأنا أشيل كل طبق فيها." : "Which fruit exactly? Name it and I'll remove every dish that has it.",
      chips: ar ? [{ t: "ليمون", h: FRUIT_LABEL.lemon.ar }, { t: "طماطم", h: FRUIT_LABEL.tomato.ar }, { t: "مانجا", h: FRUIT_LABEL.mango.ar }, { t: "جوز هند", h: FRUIT_LABEL.coconut.ar }, { t: "أفوكادو", h: FRUIT_LABEL.avocado.ar }, { t: "زيتون", h: FRUIT_LABEL.olive.ar }]
                : [{ t: "Lemon" }, { t: "Tomato" }, { t: "Mango" }, { t: "Coconut" }, { t: "Avocado" }, { t: "Olive" }]
    };
  }
  if (guide.step === "fruit") {
    if (!p.fr.length) {
      return { text: ar ? "معلش، مفهمتش الفاكهة. اكتبي اسمها بالإنجليزي أو العربي." : "Sorry, I didn't get the fruit. Type its name.", chips: ar ? ["ليمون", "طماطم", "مانجا"] : ["Lemon", "Tomato", "Mango"] };
    }
    guideAdd(p);
    return gAskCond();
  }
  if (guide.step === "mealtype") {
    guide.mealType = /عشا|dinner|evening/i.test(text) ? "dinner" : "lunch";
    if (p.party) guide.party = p.party;
    if (p.party) return gAskFilters();
    return gAskParty();
  }
  if (guide.step === "party") {
    if (p.party) guide.party = p.party;
    guideAdd(p);
    if (!guide.party) return { text: ar ? "كام فرد؟ اكتبي الرقم." : "For how many people? Type the number.", chips: gAskParty().chips };
    if (p.al.length || p.diet.length || p.avoid.length || p.fr.length) return gAskCond();
    return gAskFilters();
  }
  if (guide.step === "drink") {
    var pool = DISHES.filter(function (d) { return d.group === "drinks"; });
    guide.drink = pool.filter(function (d) { return d[lang].name === text || d.en.name === text; })[0] || null;
    return gAskTime();
  }
  if (guide.step === "time") {
    var tm = (text.match(/(\d{1,2}):(\d{2})/) || [])[0];
    if (!tm) return gAskTime();
    return gCheckSlot(tm);
  }
  if (guide.step === "confirm") {
    if (/غيّر|تاني|another|change/i.test(text)) return gAskTime();
    if (/أكد|اكد|confirm|yes|أيوه|ايوه/i.test(text)) return gBook();
    return gCheckSlot(guide.time);
  }
  if (guide.step === "reminder") return gReminder(text);
  if (guide.step === "done") {
    if (/خلصت|خلص|تم|done|finished|that's it|no thanks|لا شكرا/i.test(text)) {
      var num = guide.booking ? guide.booking.number : "", at = guide.booking && guide.booking.data ? guide.booking.data.slot_time : guide.time;
      return {
        text: ar ? "بالهنا والشفا. حجزك " + num + " في " + at + "." : "Enjoy it. Booking " + num + " is at " + at + ".",
        chips: ar ? ["أشوف المنيو", "ابدأ من الأول"] : ["Show me the menu", "Start over"]
      };
    }
    if (/أطلب|اطلب|order something|something else|حاجة كمان/i.test(text)) { guide.moving = false; guide.step = "results"; return gResults(); }
    if (/غيّر|change|move|معاد|time/i.test(text)) { guide.moving = !!guide.booking; return gAskTime(); }
    if (/احجز|book/i.test(text)) { guide.moving = false; return gAskTime(); }
    if (/منيو|menu/i.test(text)) { guide.step = "done"; return { text: ar ? "المنيو قدامك. تحبي أرشحلك حاجة؟" : "The menu is right there. Want a suggestion?", chips: ar ? ["رشحلي حاجة", "ابدأ من الأول"] : ["Suggest something", "Start over"] }; }
    return gAskFilters();
  }
  if (guide.step === "idle" || guide.step === "filters") {
    if (!p.al.length && !p.avoid.length && !p.diet.length && !p.none) {
      return { text: ar ? "معلش، مفهمتش. عندك حساسية من حاجة معينة؟ ولا فيه أكل مش بتاكليه؟" : "Sorry, I didn't catch that. Any allergy, or anything you don't eat?", chips: gAskFilters().chips };
    }
    guideAdd(p);
    return gAskCond();
  }
  if (guide.step === "cond") {
    if (!p.cond.length && !p.none && !p.al.length && !p.diet.length) {
      return { text: ar ? "معلش، مفهمتش. بتاكلي حوالين سكري أو ضغط أو كوليسترول؟ ولا مفيش؟" : "Sorry, I didn't catch that. Diabetes, blood pressure, cholesterol, or none?", chips: gAskCond().chips };
    }
    guideAdd(p);
    return gAskNarrow();
  }
  if (guide.step === "meal") {
    if (/أرخص|ارخص|cheaper|رخيص/i.test(text)) {
      guide.budget = Math.max(60, Math.round((guide.lastTotal || 300) * 0.8));
      var cheaper = guide.party >= 3 ? gComposeTable() : gCompose();
      return { text: cheaper.text, chips: cheaper.chips };
    }
    if (/وجبة تانية|another meal|حاجة تانية/i.test(text)) {
      var again = guide.party >= 3 ? gComposeTable() : gCompose();
      return { text: again.text, chips: again.chips };
    }
    if (MEAL_WORDS.test(text)) { var again2 = guide.party >= 3 ? gComposeTable() : gCompose(); return { text: again2.text, chips: again2.chips }; }
    if (/احجز|book/i.test(text) && !/مشروب|drink/i.test(text)) return gAskTime();
    if (/مشروب|drink|أيوه|ايوه|yes/i.test(text) && !/من غير|no drink|لا/i.test(text)) return gAskDrink();
    return gAskTime();
  }
  if (guide.step === "narrow" || guide.step === "results") {
    if (p.target) guide.target = p.target;
    if (p.budget) guide.budget = p.budget;
    if (p.party) guide.party = p.party;
    guideAdd(p);
    if (MEAL_WORDS.test(text) || /كملي|كمّل|continue|book a table|احجز|حجز/i.test(text)) {
      var composed = guide.party >= 3 ? gComposeTable() : gCompose();
      guide.step = "meal";
      var hasDrink = guide.meal.some(function (d) { return d.group === "drinks"; });
      if (hasDrink) return { text: composed.text + "\n\n" + (ar ? "تحبي أحجزلك ترابيزة؟" : "Shall I book a table for you?"), chips: ar ? ["أيوه احجز", "لسه مش دلوقتي"] : ["Yes, book a table", "Not yet"] };
      return { text: composed.text + "\n\n" + (ar ? "تحبي نضيف مشروب؟" : "Shall we add a drink?"), chips: ar ? ["أيوه مشروب", "من غير مشروب"] : ["Yes, a drink", "No drink"] };
    }
    return gResults();
  }
  return gAskFilters();
}
function renderChips(list) {
  var box = $("chat-chips");
  if (!box) return;
  box.innerHTML = "";
  (list || []).forEach(function (item) {
    var label = typeof item === "string" ? item : item.t;
    var hint = typeof item === "string" ? "" : (item.h || "");
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (hint ? " chip-2" : "");
    var main = document.createElement("span");
    main.className = "chip-label";
    main.textContent = label;
    b.appendChild(main);
    if (hint && hint.length <= 12) {
      var sub = document.createElement("span");
      sub.className = "chip-hint";
      sub.textContent = "· " + hint;
      b.appendChild(sub);
    }
    b.addEventListener("click", function () {
      var input = $("chat-input");
      input.value = label;
      $("chat-form").dispatchEvent(new Event("submit", { cancelable: true }));
    });
    box.appendChild(b);
  });
}

const DEMO_REPLIES = {
  en: [
    { test: /gluten|celiac|wheat/i, reply: "Gluten sits in koshari, the pastas and the breaded dishes. Hummus has sesame, Om Ali has nuts and dairy. Clear of gluten: moussaka, grilled kebab, butter chicken, mango juice." },
    { test: /allerg|nut|sesame|dairy|lactose|حساسية|مكسرات|سمسم/i, reply: "Tell me what you're avoiding and I'll name the dishes that are clear of it. Allergens are on every dish in the kitchen sheet." },
    { test: /calorie|diet|light|protein|sugar|calories|كالوري|دايت|سكر|بروتين/i, reply: "Rough numbers per dish: koshari 610 kcal, molokhia 520, mahshi 480, hummus 290, moussaka 320. They're estimates, not lab figures." },
    { test: /vegan|vegetarian|نباتي/i, reply: "Vegetarian: mahshi, moussaka, hummus, falafel, margherita pizza, palak paneer, chana masala. Fully vegan: mahshi, moussaka, hummus, falafel, chana masala." },
    { test: /time|open|close|hours|book|table|مواعيد|مفتوح|احجز|حجز/i, reply: "We're open noon to midnight, every day. Tables at 6, 7, 8 and 9 PM, and I can book one right here." },
    { test: /price|cost|how much|سعر|بكام/i, reply: "Prices start at 25 EGP for a mint tea and go to 210 EGP for the seafood paella. Every price is on the menu above." },
    { test: /deliver|delivery|توصيل/i, reply: "We do delivery and pickup. Tell me the area when you book and we'll confirm the timing." }
  ],
  ar: [
    { test: /جلوتين|قمح|سيلياك/i, reply: "الجلوتين في الكشري والباستا والأطباق المغطاة بالبقسماط. الحمص فيه سمسم، وأم علي فيها مكسرات وألبان. الخالي من الجلوتين: المسقعة، الكباب المشوي، بتر تشيكن، عصير المانجو." },
    { test: /حساسية|مكسرات|سمسم|ألبان|لاكتوز|allerg|nut|sesame|dairy/i, reply: "قوليلي بتتجنبي إيه وأنا أسمّيلك الأطباق الخالية منه. مسببات الحساسية مكتوبة لكل طبق في شيت المطبخ." },
    { test: /كالوري|سعرات|دايت|سكر|بروتين|calorie|diet|sugar/i, reply: "أرقام تقريبية للطبق: كشري 610 كالوري، ملوخية 520، محشي 480، حمص 290، مسقعة 320. دي تقديرات مش أرقام معمل." },
    { test: /نباتي|vegan|vegetarian/i, reply: "نباتي: محشي، مسقعة، حمص، فلافل، بيتزا مارجريتا، بالاك بانير، تشانا ماسالا. فيجان خالص: محشي، مسقعة، حمص، فلافل، تشانا ماسالا." },
    { test: /مواعيد|مفتوح|تقفل|احجز|حجز|book|table|time|open/i, reply: "مفتوحين من 12 الظهر لـ 12 بالليل كل يوم. المواعيد 6 و7 و8 و9 مساءً، وأقدر أحجزلك من هنا." },
    { test: /سعر|بكام|price|cost/i, reply: "الأسعار من 25 ج.م لشاي النعناع لحد 210 ج.م لبايلا المأكولات البحرية. كل الأسعار في المنيو فوق." },
    { test: /توصيل|deliver/i, reply: "فيه توصيل واستلام من المطعم. قوليلي المنطقة وقت الحجز وأنا أأكدلك الميعاد." }
  ]
};

/* لغة الرد = لغة السؤال، مش لغة الصفحة: سؤال عربي يرد عربي، وإنجليزي يرد إنجليزي. */
function questionLang(text) {
  return /[\u0600-\u06FF]/.test(text) ? "ar" : "en";
}

/* أسئلة الحساسية والنظام والأرقام في الوضع التجريبي بتتفلتر من المنيو نفسه،
   مش من رد ثابت: نفس الأعلام اللي في الداتابيز (allergens / tags / calories / price). */
const ALLERGEN_WORDS = [
  { re: /سمسم|sesame/i, ar: "سمسم", en: "sesame" },
  { re: /مكسرات|nuts?|almond|pistachio/i, ar: "مكسرات", en: "nuts" },
  { re: /فول سوداني|peanut/i, ar: "فول سوداني", en: "peanuts" },
  { re: /لاكتوز|ألبان|البان|dairy|lactose|milk/i, ar: "لاكتوز", en: "dairy" },
  { re: /جلوتين|قمح|سيلياك|gluten|celiac|wheat/i, ar: "جلوتين", en: "gluten" },
  { re: /بيض|egg/i, ar: "بيض", en: "egg" },
  { re: /صويا|soy/i, ar: "صويا", en: "soy" },
  { re: /مأكولات بحرية|shellfish|prawn|shrimp/i, ar: "مأكولات بحرية", en: "shellfish" },
  { re: /سمك|fish/i, ar: "سمك", en: "fish" }
];

function demoDishLine(list, n, lang) {
  const L = lang || state.lang;
  return list.slice(0, n).map(function (d) {
    return "· " + d[L].name + " — " + money(d.price, L) + (d.calories ? " · " + d.calories + " " + t("kcal", L) : "");
  }).join("\n");
}

const OFF_MENU = /dentist|doctor|hospital|clinic|insurance|تقويم|أسنان|اسنان|دكتور|طبيب|مستشفى|تأمين|بنك|bank|visa/i;

function demoFiltered(text, lang) {
  const L = lang || state.lang;
  const ar = L === "ar";

  /* سؤال بره المطعم: ما نخترعش سعر ولا خدمة */
  if (OFF_MENU.test(text)) {
    return ar
      ? "ده مش في منيو المطعم، ومش عندي معلومة عنه. أقدر أساعدك في الأطباق والأسعار والحجز بس."
      : "That isn't on the restaurant's menu and I don't have that information. I can help with dishes, prices and bookings.";
  }

  /* حساسية */
  for (let i = 0; i < ALLERGEN_WORDS.length; i++) {
    const w = ALLERGEN_WORDS[i];
    if (w.re.test(text)) {
      const key = ar ? w.ar : w.en;
      const list = DISHES.filter(function (d) {
        const arr = (ar ? d.allergens : d.allergens_en) || [];
        return arr.indexOf(key) === -1;
      });
      if (!list.length) return t("chatFallback", L);
      return (ar
        ? "من غير " + key + " عندنا " + list.length + " طبق، منها:\n"
        : "Clear of " + key + ": " + list.length + " dishes, for example:\n") +
        demoDishLine(list, 4, L) +
        (ar ? "\nمسببات الحساسية مكتوبة على كل طبق، وأكدّي مع الويتر قبل الطلب."
            : "\nAllergens are listed on every dish; please confirm with the waiter before ordering.");
    }
  }

  /* نظام غذائي */
  const dietMap = [
    { re: /فيجان|vegan/i, ar: "فيجان", en: "vegan" },
    { re: /نباتي|vegetarian/i, ar: "نباتي", en: "vegetarian" },
    { re: /خالي من الجلوتين|خالي جلوتين|gluten[- ]free/i, ar: "خالي جلوتين", en: "gluten-free" }
  ];
  for (let i = 0; i < dietMap.length; i++) {
    const dm = dietMap[i];
    if (dm.re.test(text)) {
      const key = ar ? dm.ar : dm.en;
      const list = DISHES.filter(function (d) {
        return ((ar ? d.tags : d.tags_en) || []).indexOf(key) !== -1;
      });
      if (!list.length) return t("chatFallback", L);
      return (ar ? key + ": " + list.length + " طبق، منها:\n" : key + ": " + list.length + " dishes, for example:\n") +
        demoDishLine(list, 4, L);
    }
  }

  /* أقل من عدد سعرات */
  const cal = text.match(/(\d{2,4})\s*(كالوري|سعرة|سعرات|kcal|calories|cal)?/i);
  if (/كالوري|سعرة|سعرات|calorie|kcal|light|خفيف|دايت/i.test(text) && cal) {
    const max = parseInt(cal[1], 10);
    const list = DISHES.filter(function (d) { return d.calories && d.calories <= max; });
    if (list.length) {
      return (ar ? "أقل من " + max + " كالوري: " + list.length + " طبق، منها:\n"
                 : "Under " + max + " kcal: " + list.length + " dishes, for example:\n") + demoDishLine(list, 4, L);
    }
  }

  /* ميزانية */
  const money_ = text.match(/(\d{2,4})\s*(جنيه|ج\.م|egp|pounds?)?/i);
  if (/جنيه|ميزانية|budget|egp|pound|سعر|بكام|price|cost/i.test(text) && money_) {
    const max = parseInt(money_[1], 10);
    const list = DISHES.filter(function (d) { return d.price <= max; });
    if (list.length) {
      return (ar ? "في حدود " + max + " ج.م: " + list.length + " طبق، منها:\n"
                 : "Up to " + max + " EGP: " + list.length + " dishes, for example:\n") + demoDishLine(list, 4, L);
    }
    const cheap = DISHES.slice().sort(function (a, b) { return a.price - b.price; }).slice(0, 2);
    return (ar ? "الميزانية دي أقل من أرخص طبق عندنا. أرخص اختيارين:\n"
               : "That budget is under our cheapest dish. The two cheapest are:\n") + demoDishLine(cheap, 2, L);
  }

  /* حلال: الإجابة من الداتا نفسها */
  if (/حلال|halal|حلال؟|pork|خنزير|alcohol|كحول/i.test(text)) {
    const all = DISHES.filter(function (d) { return d.halal !== false; });
    const none = DISHES.length - all.length;
    return (ar
      ? "أيوه، كل المنيو حلال: " + all.length + " طبق" + (none ? " و" + none + " مش حلال" : "") +
        "، ومفيش خنزير ولا كحول في أي وصفة ولا في الطبخ."
      : "Yes, the whole menu is halal: " + all.length + " dishes" + (none ? ", and " + none + " that aren't" : "") +
        ", with no pork and no alcohol in any recipe or in the cooking.");
  }

  /* سكري */
  if (/سكري|سكر الدم|diabet/i.test(text)) {
    const list = DISHES.filter(function (d) { return (d.sugar || 0) <= 10; });
    if (list.length) {
      return (ar ? "أطباق السكر فيها 10 جم أو أقل (" + list.length + " طبق):\n"
                 : "Dishes with 10 g sugar or less (" + list.length + "):\n") + demoDishLine(list, 4, L) +
        (ar ? "\nده تقدير من المكونات، مش نصيحة طبية." : "\nThat's an estimate from the ingredients, not medical advice.");
    }
  }

  /* كارب */
  if (/كارب|كربوهيدرات|carb/i.test(text)) {
    const lim = (text.match(/(\d{1,3})/) || [])[1];
    const max = lim ? parseInt(lim, 10) : 20;
    const list = DISHES.filter(function (d) { return d.carbs != null && d.carbs <= max; })
      .sort(function (a, b) { return a.carbs - b.carbs; });
    if (list.length) {
      return (ar ? "كارب " + max + " جم أو أقل: " + list.length + " طبق، منها:\n"
                 : max + " g carbs or less: " + list.length + " dishes, for example:\n") + demoDishLine(list, 4, L);
    }
  }

  /* بروتين */
  const prot = text.match(/(\d{1,3})\s*(جرام|جم|g|gram)?/i);
  if (/بروتين|protein/i.test(text)) {
    const min = prot ? parseInt(prot[1], 10) : 30;
    const list = DISHES.filter(function (d) { return (d.protein || 0) >= min; })
      .sort(function (a, b) { return b.protein - a.protein; });
    if (list.length) {
      return (ar ? "بروتين " + min + " جم أو أكتر: " + list.length + " طبق، منها:\n"
                 : min + " g protein or more: " + list.length + " dishes, for example:\n") + demoDishLine(list, 4, L);
    }
    const top = DISHES.slice().sort(function (a, b) { return (b.protein || 0) - (a.protein || 0); }).slice(0, 3);
    return (ar ? "مفيش طبق بالرقم ده. أعلى بروتين عندنا:\n" : "Nothing reaches that. Our highest-protein dishes:\n") + demoDishLine(top, 3, L);
  }

  return null;
}

function demoReply(text) {
  const lang = questionLang(text);
  const smart = demoFiltered(text, lang);
  if (smart) return smart;
  const set = DEMO_REPLIES[lang] || DEMO_REPLIES.en;
  for (let i = 0; i < set.length; i++) {
    if (set[i].test.test(text)) return set[i].reply;
  }
  return t("chatFallback", lang);
}

const ORDER_WORDS = /(order|book|reserve|table|اطلب|أطلب|احجز|أحجز|حجز|ترابيزة)/i;

/* طلب من الشات: بياخد الاسم والموبايل في خطوتين وبعدها بيعمل الحجز
   من نفس السلة، فالنتيجة واحدة زي الفورم بالظبط. */
function chatOrderStep(text) {
  const p = state.pending;
  const lang = questionLang(text);

  if (p.step === "name") {
    if (text.length < 2) { addMessage(t("nameNeeded", lang), "bot"); return; }
    p.name = text;
    p.step = "phone";
    addMessage(t("askPhone", lang), "bot");
    return;
  }

  if (p.step === "phone") {
    const digits = text.replace(/[^0-9]/g, "");
    if (digits.length < 8) { addMessage(t("phoneNeeded", lang), "bot"); return; }
    p.phone = text;

    const now = new Date();
    const iso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const time = $("time").value || "20:00";

    const data = {
      restaurant: RESTAURANT,
      lang: lang,
      session_id: state.sessionId,
      customer_name: p.name,
      phone: p.phone,
      email: $("email").value.trim() || "guest@dejo.example",
      party_size: Number($("party_size").value) || 2,
      slot_date: iso,
      slot_time: time,
      remind_me: $("remind_me").checked,
      items: Object.keys(state.cart).map(function (id) { return { id: id, qty: state.cart[id] }; }),
      total: cartTotal(),
      source: "assistant"
    };

    let number = DEMO_MODE ? saveDemoBooking(data) : "—";
    state.pending = null;
    $("customer_name").value = data.customer_name;
    $("phone").value = data.phone;
    addMessage(t("orderDone", lang) + number, "bot");
    showBookingCard(number, data);
  }
}

async function sendChat(e) {
  e.preventDefault();
  const input = $("chat-input");
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, "user");
  input.value = "";
  input.disabled = true;
  $("chat-send").disabled = true;

  if (state.focus !== "order") setFocus("order");

  if (state.pending) {
    chatOrderStep(text);
    input.disabled = false;
    $("chat-send").disabled = false;
    input.focus();
    return;
  }

  if (ORDER_WORDS.test(text) && !DEMO_MODE) {
    if (!cartCount()) {
      addMessage(t("orderEmpty", questionLang(text)), "bot");
    } else {
      state.pending = { step: "name", name: "", phone: "" };
      addMessage(t("orderStart", questionLang(text)), "bot");
    }
    input.disabled = false;
    $("chat-send").disabled = false;
    input.focus();
    return;
  }

  if (DEMO_MODE) {
    const g = guideReply(text);
    addMessage(g.text, "bot");
    renderChips(g.chips);
    input.disabled = false;
    $("chat-send").disabled = false;
    input.focus();
    return;
  }

  const waiting = addMessage(t("chatThinking"), "bot");

  try {
    if (DEMO_MODE) {
      await new Promise(function (r) { setTimeout(r, 450); });
      waiting.textContent = demoReply(text);
    } else {
      const res = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          sessionId: state.sessionId,
          restaurant: RESTAURANT,
          lang: state.lang,
          items: Object.keys(state.cart).map(function (id) { return { id: id, qty: state.cart[id] }; }),
          total: cartTotal()
        })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      waiting.textContent = data.reply || t("chatFallback");

      /* لو الـ workflow عمل حجز، بيرجّع بياناته، والصفحة بتوريها. */
      if (data.booking_id && data.items) {
        showBookingCard(data.booking_id, {
          customer_name: data.customer_name || "",
          party_size: data.party_size || 2,
          slot_date: data.slot_date || "",
          slot_time: data.slot_time || "",
          items: data.items,
          total: data.total || cartTotal()
        });
      }
    }
  } catch (err) {
    waiting.className = "msg err";
    waiting.textContent = t("chatError");
    console.error(err);
  } finally {
    input.disabled = false;
    $("chat-send").disabled = false;
    input.focus();
  }
}

/* ===== 14) التشغيل ===== */
/* لو الرابط مش مربوط بمطعم: الصفحة تقول كده وتقفل الكتابة والحجز. */
function applyTenant() {
  if (TENANT_KNOWN) return;
  const grid = $("menu-grid");
  if (grid) {
    grid.innerHTML = '<p class="tenant-off">' + (state.lang === "ar"
      ? "اللينك ده مش مربوط بمطعم. العنوان الصح: /r/dejo"
      : "This link isn't connected to a restaurant. The right address is /r/dejo") + "</p>";
  }
  ["chat-input", "chat-send", "book-submit"].forEach(function (id) {
    const el = $(id);
    if (el) el.disabled = true;
  });
  const panel = $("chat-panel");
  if (panel) panel.classList.add("hidden");
}

function init() {
  initTheme();
  initLang();

  const hero = $("hero-img");
  if (hero) hero.addEventListener("error", function () { hero.remove(); });

  const today = new Date();
  const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString().slice(0, 10);
  $("date").value = iso;
  $("date").min = iso;

  ["tabs", "subtabs"].forEach(function (id) {
    const row = $(id);
    if (row) row.addEventListener("scroll", updateTabsFade, { passive: true });
  });
  window.addEventListener("resize", updateTabsFade);
  let lastCols = maxColumns();
  window.addEventListener("resize", function () {
    if (maxColumns() !== lastCols) {
      lastCols = maxColumns();
      renderMenu();
    }
  });

  $("book-form").addEventListener("submit", submitBooking);
  $("chat-form").addEventListener("submit", sendChat);
  let chatGreeted = false;
  $("chat-open").addEventListener("click", function () {
    $("chat-panel").classList.remove("hidden");
    if (!chatGreeted) {
      chatGreeted = true;
      if (DEMO_MODE) {
        const g = guideStart(state.lang);
        addMessage(g.text, "bot");
        renderChips(g.chips);
      } else {
        addMessage(t("chatHelloLive"), "bot");
      }
    }
    $("chat-input").focus();
  });
  $("chat-close").addEventListener("click", function () {
    $("chat-panel").classList.add("hidden");
  });

  const back = $("back-to-menu");
  if (back) {
    back.addEventListener("click", function () {
      setFocus("browse");
      const menu = $("menu");
      if (menu) menu.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }


  applyTenant();
}

document.addEventListener("DOMContentLoaded", init);
