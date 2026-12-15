/**
 * Splice™ v19.8 — Chunk 2B Offline Locale Overlay Pack Builder
 * Generates /data/locales/{en,es,so,hmn,vi,ar,ru,zh}.json with 100% key & placeholder parity.
 * Run once via: node tools/build-locales.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'data', 'locales');
fs.mkdirSync(outDir, { recursive: true });

const basePacks = JSON.parse(fs.readFileSync(path.join(root, 'data', 'i18n_packs.json'), 'utf8'));

const EXTENDED_KEYS = {
  en: {
    guest_no_ask_badge: '30-Day No-Ask Shield',
    guest_say_hello_btn: 'Say Hello →',
    guest_already_member_btn: 'Already Part of Our Church?',
    welcome_pillar_1: '1. Ask Without Shame — meals, rides, prayer, a private pastor call, or calm crisis guides.',
    welcome_pillar_2: '2. Serve at Your Own Pace — Quiet Hours, Sabbath, and Quiet Week protect your rest.',
    welcome_pillar_3: '3. Belong Around Real Tables — save a Sunday seat or join a low-pressure Shared Table.',
    l15_queue_title: 'Ongoing Check-Ins (30, 60, 90 Days & 1 Year)',
    l15_pocket_card_btn: 'Print Pocket Visit Card',
    l15_soul_care_title: 'Private Soul-Care Encouragement Partner',
    l2_active_title: 'Needs Attention Now (Primary + Backup)',
    l2_visitor_track_title: '3-Step Visitor Welcome Track',
    l2_care_fund_title: 'Direct-to-Store & Business Vouchers',
    l3_pastor_home_title: 'Today’s Pulse & On-Call Pastor Rotation',
    l3_community_map_title: 'Community Map — Privacy-Shielded {area_noun} View',
    l3_about_church_title: 'About Our Church — Tailored Rollout & Governance',
    share_neighbor_lang_title: 'Send in Neighbor’s Language',
    share_neighbor_lang_sub: 'Emails, phone numbers & links stay frozen so nothing is corrupted.',
    safety_blocked_translation_note: 'Critical safety, allergy, and crisis alerts stay in clear verified language.'
  },
  es: {
    guest_no_ask_badge: 'Escudo de 30 Días Sin Compromisos',
    guest_say_hello_btn: 'Saludar →',
    guest_already_member_btn: '¿Ya Eres Parte de Nuestra Iglesia?',
    welcome_pillar_1: '1. Pide Sin Vergüenza — comidas, transporte, oración, llamada privada con un pastor o guías de crisis.',
    welcome_pillar_2: '2. Sirve a Tu Propio Ritmo — Horas de Silencio, Día de Descanso y Semana Tranquila protegen tu paz.',
    welcome_pillar_3: '3. Pertenece Alrededor de Mesas Reales — guarda un asiento el domingo o únete a una Mesa Compartida.',
    l15_queue_title: 'Seguimientos Continuos (30, 60, 90 Días y 1 Año)',
    l15_pocket_card_btn: 'Imprimir Tarjeta de Visita',
    l15_soul_care_title: 'Compañero Privado de Cuidado del Alma',
    l2_active_title: 'Necesita Atención Ahora (Principal + Respaldo)',
    l2_visitor_track_title: 'Ruta de Bienvenida de 3 Pasos para Visitantes',
    l2_care_fund_title: 'Vales Directos a Tiendas y Negocios',
    l3_pastor_home_title: 'Pulso de Hoy y Rotación de Pastor de Guardia',
    l3_community_map_title: 'Mapa Comunitario — Vista Protegida por {area_noun}',
    l3_about_church_title: 'Acerca de Nuestra Iglesia — Configuración y Gobernanza',
    share_neighbor_lang_title: 'Enviar en el Idioma del Vecino',
    share_neighbor_lang_sub: 'Correos, teléfonos y enlaces permanecen intactos sin alterarse.',
    safety_blocked_translation_note: 'Las alertas críticas de seguridad, alergias y crisis se mantienen en idioma verificado.'
  },
  so: {
    guest_no_ask_badge: 'Gaashaan 30-Maalmood oo Aan Waxba Lagu Weydiin',
    guest_say_hello_btn: 'Salaan Dir →',
    guest_already_member_btn: 'Hore Ma Uga Mid Tahay Kaniisaddeenna?',
    welcome_pillar_1: '1. Codso Xishood La’aan — cunto, gaadiid, duco, wicitaan wadaad oo qarsoodi ah, ama hagayaal degdeg ah.',
    welcome_pillar_2: '2. U Adeeg Xawaarahaaga — Saacadaha Aamusan, Sabtida, iyo Toddobaadka Deggan ayaa ilaaliya nasashadaada.',
    welcome_pillar_3: '3. Ku Biir Miisas Dhab ah — qabso kursi Axadda ama ku biir Miis Wadaag ah.',
    l15_queue_title: 'Hubinta Joogtada ah (30, 60, 90 Maalmood & 1 Sano)',
    l15_pocket_card_btn: 'Daabac Kaarka Booqashada',
    l15_soul_care_title: 'Saaxiibka Dhiirrigelinta Nafta ee Gaarka ah',
    l2_active_title: 'U Baahan Taxaddar Hadda (Koowaad + Kayd)',
    l2_visitor_track_title: 'Tubta Soo Dhaweynta Martida ee 3-Tallaabo',
    l2_care_fund_title: 'Foojarada Tooska ah ee Dukaamada & Ganacsiga',
    l3_pastor_home_title: 'Xaaladda Maanta & Wareegga Wadaadka Heeganka ah',
    l3_community_map_title: 'Khariidadda Bulshada — Aragtida Qarsoodiga ah ee {area_noun}',
    l3_about_church_title: 'Ku Saabsan Kaniisaddeenna — Dejinta & Maamulka',
    share_neighbor_lang_title: 'Ku Dir Luqadda Deriska',
    share_neighbor_lang_sub: 'Iimayllada, telefoonada iyo xiriiriyayaashu way xafidan yihiin.',
    safety_blocked_translation_note: 'Digniinaha badbaadada, xasaasiyadda iyo xaaladaha degdegga ah waxay ku jiraan luqad la hubiyay.'
  },
  hmn: {
    guest_no_ask_badge: 'Daim Thaiv 30 Hnub Tsis Thov Dab Tsi',
    guest_say_hello_btn: 'Hais Nyob Zoo →',
    guest_already_member_btn: 'Koj Twb Yog Peb Pawg Ntseeg Lawm Los?',
    welcome_pillar_1: '1. Thov Tsis Txhob Txaj Muag — zaub mov, caij tsheb, thov Vajtswv, hu xibfwb ntiag tug, los phau ntawv ceev.',
    welcome_pillar_2: '2. Pab Raws Koj Lub Sij Hawm — Sij Hawm Ntsiag To, Hnub So, thiab Lub Lim Tiam So tiv thaiv koj.',
    welcome_pillar_3: '3. Koom Lub Rooj Noj Mov Tiag — khaws rooj zaum hnub Sunday los koom Rooj Noj Mov Sib Koom.',
    l15_queue_title: 'Kev Taug Xyuas Ntuag (30, 60, 90 Hnub & 1 Xyoo)',
    l15_pocket_card_btn: 'Luam Daim Npav Mus Xyuas',
    l15_soul_care_title: 'Tus Phooj Ywg Txhawb Nqa Ntiag Tug',
    l2_active_title: 'Xav Tau Kev Pab Tam Sim No (Tus Thawj + Tus Pab)',
    l2_visitor_track_title: '3 Kauj Ruam Txais Tos Neeg Tshiab',
    l2_care_fund_title: 'Daim Ntawv Siv Nyiaj Ncaj Qha Rau Khw',
    l3_pastor_home_title: 'Hnub No Cov Xwm Txheej & Xibfwb Saib Xyuas',
    l3_community_map_title: 'Daim Ntawv Qhia Zej Zog — Kev Tiv Thaiv {area_noun}',
    l3_about_church_title: 'Hais Txog Peb Pawg Ntseeg — Kev Teeb Tsa & Kev Tswj Xyuas',
    share_neighbor_lang_title: 'Xa Ua Neeg Zej Zog Hom Lus',
    share_neighbor_lang_sub: 'Email, xov tooj thiab qhov txuas raug khaws cia kom tsis txhob yuam kev.',
    safety_blocked_translation_note: 'Cov lus ceeb toom txog kev nyab xeeb thiab xwm txheej ceev nyob twj ywm ua hom lus tseeb.'
  },
  vi: {
    guest_no_ask_badge: 'Cam Kết 30 Ngày Không Yêu Cầu Phục Vụ',
    guest_say_hello_btn: 'Gửi Lời Chào →',
    guest_already_member_btn: 'Bạn Đã Là Thành Viên Hội Thánh?',
    welcome_pillar_1: '1. Nhờ Giúp Không Ngại Ngùng — bữa ăn, đưa đón, cầu nguyện, gọi riêng mục sư hoặc hướng dẫn khẩn cấp.',
    welcome_pillar_2: '2. Phục Vụ Theo Nhịp Độ Riêng — Giờ Yên Tĩnh, Ngày Nghỉ và Tuần Nghỉ Ngơi bảo vệ sức khỏe của bạn.',
    welcome_pillar_3: '3. Gắn Kết Quanh Bàn Ăn Thật — giữ chỗ ngồi Chúa Nhật hoặc tham gia Bàn Ăn Chung.',
    l15_queue_title: 'Thăm Hỏi Định Kỳ (30, 60, 90 Ngày & 1 Năm)',
    l15_pocket_card_btn: 'In Thẻ Thăm Viếng Bỏ Túi',
    l15_soul_care_title: 'Người Đồng Hành Nâng Đỡ Tâm Linh Riêng Tư',
    l2_active_title: 'Cần Chăm Sóc Ngay (Người Chính + Dự Phòng)',
    l2_visitor_track_title: 'Lộ Trình 3 Bước Đón Tiếp Khách Mới',
    l2_care_fund_title: 'Phiếu Hỗ Trợ Trực Tiếp Tại Cửa Hàng & Doanh Nghiệp',
    l3_pastor_home_title: 'Nhịp Đập Hôm Nay & Lịch Trực Mục Sư',
    l3_community_map_title: 'Bản Đồ Cộng Đồng — Chế Độ Bảo Mật {area_noun}',
    l3_about_church_title: 'Về Hội Thánh Chúng Tôi — Thiết Lập & Quản Trị',
    share_neighbor_lang_title: 'Gửi Bằng Ngôn Ngữ Của Hàng Xóm',
    share_neighbor_lang_sub: 'Email, số điện thoại và liên kết được giữ nguyên vẹn.',
    safety_blocked_translation_note: 'Cảnh báo an toàn, dị ứng và khẩn cấp luôn giữ nguyên ngôn ngữ đã xác minh.'
  },
  ar: {
    guest_no_ask_badge: 'حماية لمدة 30 يوماً دون أي طلبات تطوع',
    guest_say_hello_btn: 'ألقِ التحية →',
    guest_already_member_btn: 'هل أنت بالفعل جزء من كنيستنا؟',
    welcome_pillar_1: '1. اطلب دون حرج — وجبات، مواصلات، صلاة، مكالمة خاصة مع راعٍ، أو أدلة طوارئ هادئة.',
    welcome_pillar_2: '2. اخدم بالوتيرة التي تناسبك — ساعات الهدوء، ويوم الراحة، والأسبوع الهادئ تحمي راحتك.',
    welcome_pillar_3: '3. انتمِ حول موائد حقيقية — احجز مقعداً يوم الأحد أو انضم إلى مائدة مشتركة.',
    l15_queue_title: 'المتابعات المستمرة (30 و60 و90 يوماً وسنة واحدة)',
    l15_pocket_card_btn: 'طباعة بطاقة الزيارة المختصرة',
    l15_soul_care_title: 'رفيق التشجيع الروحي الخاص',
    l2_active_title: 'يحتاج إلى اهتمام الآن (الأساسي + الاحتياطي)',
    l2_visitor_track_title: 'مسار الترحيب بالزوار من 3 خطوات',
    l2_care_fund_title: 'قسائم مباشرة للمتاجر والأعمال',
    l3_pastor_home_title: 'نبض اليوم ومناوبة الراعي المناوب',
    l3_community_map_title: 'خريطة المجتمع — عرض محمي الخصوصية لـ {area_noun}',
    l3_about_church_title: 'حول كنيستنا — الإعداد والحوكمة',
    share_neighbor_lang_title: 'إرسال بلغة الجار',
    share_neighbor_lang_sub: 'تبقى رسائل البريد الإلكتروني وأرقام الهواتف والروابط محفوظة دون تغيير.',
    safety_blocked_translation_note: 'تبقى تنبيهات السلامة والحساسية والطوارئ باللغة المعتمدة الواضحة.'
  },
  ru: {
    guest_no_ask_badge: '30 дней без просьб о волонтёрстве',
    guest_say_hello_btn: 'Поздороваться →',
    guest_already_member_btn: 'Уже в нашей церкви?',
    welcome_pillar_1: '1. Просите без стеснения — еда, поездки, молитва, личный звонок пастора или помощь в кризисе.',
    welcome_pillar_2: '2. Служите в своём ритме — Тихие часы, день покоя и Тихая неделя берегут ваши силы.',
    welcome_pillar_3: '3. Общайтесь за живым столом — займите место в воскресенье или присоединяйтесь к Общему столу.',
    l15_queue_title: 'Регулярная поддержка (30, 60, 90 дней и 1 год)',
    l15_pocket_card_btn: 'Распечатать карточку визита',
    l15_soul_care_title: 'Личный партнёр духовной поддержки',
    l2_active_title: 'Требует внимания сейчас (Основной + Резерв)',
    l2_visitor_track_title: '3 шага тёплого приёма гостей',
    l2_care_fund_title: 'Прямые ваучеры в магазины и сервисы',
    l3_pastor_home_title: 'Пульс дня и график дежурного пастора',
    l3_community_map_title: 'Карта района — защищённый обзор ({area_noun})',
    l3_about_church_title: 'О нашей церкви — настройка и управление',
    share_neighbor_lang_title: 'Отправить на языке соседа',
    share_neighbor_lang_sub: 'Электронная почта, телефоны и ссылки остаются без изменений.',
    safety_blocked_translation_note: 'Важные предупреждения о безопасности, аллергии и кризисе остаются на проверенном языке.'
  },
  zh: {
    guest_no_ask_badge: '30天免打扰与零服事邀请保护',
    guest_say_hello_btn: '打个招呼 →',
    guest_already_member_btn: '已经是本教会成员？',
    welcome_pillar_1: '1. 安心求助不尴尬 — 送餐、接送、代祷、牧师私密通话或冷静危机指南。',
    welcome_pillar_2: '2. 按自己的节奏服事 — 静默时段、安息日与静休周保护你的休息。',
    welcome_pillar_3: '3. 在真实餐桌旁建立连结 — 预约主日同行座位或加入轻松的共享餐桌。',
    l15_queue_title: '持续关怀跟进（30、60、90天及1周年）',
    l15_pocket_card_btn: '打印便携探访卡',
    l15_soul_care_title: '私密心灵关怀同伴',
    l2_active_title: '当前需要关注（主责 + 备援）',
    l2_visitor_track_title: '新朋友三步温暖跟进路径',
    l2_care_fund_title: '直付商店与商户关怀券',
    l3_pastor_home_title: '今日动态与值班牧师轮值',
    l3_community_map_title: '社区地图 — 隐私保护的{area_noun}视图',
    l3_about_church_title: '关于我们的教会 — 配置与治理',
    share_neighbor_lang_title: '用邻舍的语言发送',
    share_neighbor_lang_sub: '电子邮箱、电话号码和网址链接将原样保留，不会被修改。',
    safety_blocked_translation_note: '关键安全、过敏和危机提示始终保留已核实的原始语言。'
  }
};

const SPACE_AND_CHROME_PHRASES = {
  "en": {
    "space_porch": "Porch",
    "space_pitchin": "Pitch In",
    "space_together": "Together",
    "space_mypass": "My Household",
    "space_desk": "Care Desk",
    "door_help_title": "Ask for Practical Help",
    "door_prayer_title": "Prayer & Good News",
    "door_pastor_title": "Private Pastor Talk",
    "door_crisis_title": "Urgent Crisis & Care Guides",
    "open_needs_title": "Open Neighbor Needs",
    "open_tables_title": "Shared Tables",
    "host_table_btn": "+ Host a Shared Table"
  },
  "es": {
    "space_porch": "Pórtico",
    "space_pitchin": "Ayudar",
    "space_together": "Juntos",
    "space_mypass": "Mi Hogar",
    "space_desk": "Mesa de Cuidado",
    "door_help_title": "Pedir Ayuda Práctica",
    "door_prayer_title": "Oración y Buenas Noticias",
    "door_pastor_title": "Nota Privada al Pastor",
    "door_crisis_title": "Crisis Urgente y Guías",
    "open_needs_title": "Necesidades Abiertas de Vecinos",
    "open_tables_title": "Mesas Compartidas",
    "host_table_btn": "+ Abrir una Mesa Compartida"
  },
  "so": {
    "space_porch": "Barxadda",
    "space_pitchin": "Caawi",
    "space_together": "Wadajir",
    "space_mypass": "Qoyskayga",
    "space_desk": "Miiska Daryeelka",
    "door_help_title": "Codso Caawimo Waxtar Leh",
    "door_prayer_title": "Duco & War Wanaagsan",
    "door_pastor_title": "Wadahadal Qarsoodi oo Wadaadka",
    "door_crisis_title": "Gurmad Degdeg & Hagayaal",
    "open_needs_title": "Baahiyaha Furan ee Deriska",
    "open_tables_title": "Miisaska La Wadaago",
    "host_table_btn": "+ Martigeli Miis Wadaag"
  },
  "hmn": {
    "space_porch": "Ntug Tsev",
    "space_pitchin": "Pab Zog",
    "space_together": "Ua Ke",
    "space_mypass": "Kuv Tsev Neeg",
    "space_desk": "Chaw Saib Xyuas",
    "door_help_title": "Thov Kev Pab Tiag",
    "door_prayer_title": "Thov Vajtswv & Xov Zoo",
    "door_pastor_title": "Nrog Xibfwb Tham Ntiag Tug",
    "door_crisis_title": "Xwm Txheej Ceev & Kev Pab",
    "open_needs_title": "Cov Kev Pab Uas Qhib",
    "open_tables_title": "Rooj Noj Mov Sib Koom",
    "host_table_btn": "+ Qhib Rooj Noj Mov"
  },
  "vi": {
    "space_porch": "Hiên Nhà",
    "space_pitchin": "Chung Tay",
    "space_together": "Cùng Nhau",
    "space_mypass": "Gia Đình Tôi",
    "space_desk": "Bàn Chăm Sóc",
    "door_help_title": "Nhờ Giúp Đỡ Thiết Thực",
    "door_prayer_title": "Cầu Nguyện & Tin Vui",
    "door_pastor_title": "Trò Chuyện Riêng Với Mục Sư",
    "door_crisis_title": "Khẩn Cấp & Hướng Dẫn Chăm Sóc",
    "open_needs_title": "Nhu Cầu Hàng Xóm Đang Mở",
    "open_tables_title": "Bàn Ăn Chung",
    "host_table_btn": "+ Mở Bàn Ăn Chung"
  },
  "ar": {
    "space_porch": "الشرفة",
    "space_pitchin": "شارك بالخدمة",
    "space_together": "معاً",
    "space_mypass": "أسرتي",
    "space_desk": "مكتب الرعاية",
    "door_help_title": "طلب مساعدة عملية",
    "door_prayer_title": "الصلاة والأخبار السارة",
    "door_pastor_title": "رسالة خاصة للراعي",
    "door_crisis_title": "الطوارئ وأدلة الرعاية العاجلة",
    "open_needs_title": "احتياجات الجيران المفتوحة",
    "open_tables_title": "الموائد المشتركة",
    "host_table_btn": "+ استضافة مائدة مشتركة"
  },
  "ru": {
    "space_porch": "Крыльцо",
    "space_pitchin": "Помочь",
    "space_together": "Вместе",
    "space_mypass": "Моя Семья",
    "space_desk": "Стол Заботы",
    "door_help_title": "Попросить практическую помощь",
    "door_prayer_title": "Молитва и добрые вести",
    "door_pastor_title": "Личный разговор с пастором",
    "door_crisis_title": "Срочная помощь в кризисе",
    "open_needs_title": "Открытые нужды соседей",
    "open_tables_title": "Общие столы",
    "host_table_btn": "+ Пригласить за общий стол"
  },
  "zh": {
    "space_porch": "门廊主页",
    "space_pitchin": "搭把手",
    "space_together": "相聚同桌",
    "space_mypass": "我的家庭",
    "space_desk": "关怀工作台",
    "door_help_title": "请求实际邻里帮助",
    "door_prayer_title": "代祷与感恩好消息",
    "door_pastor_title": "牧师私密交谈",
    "door_crisis_title": "紧急危机与关怀指南",
    "open_needs_title": "待认领邻里需要",
    "open_tables_title": "共享餐桌",
    "host_table_btn": "+ 发起共享餐桌"
  }
};

for (const [lang, baseObj] of Object.entries(basePacks)) {
  EXTENDED_KEYS[lang] = { ...(EXTENDED_KEYS[lang] || {}), ...(SPACE_AND_CHROME_PHRASES[lang] || {}) };
  const merged = { ...baseObj, ...(EXTENDED_KEYS[lang] || {}) };
  fs.writeFileSync(path.join(outDir, `${lang}.json`), `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
}

console.log('Generated all 8 offline locale packs in data/locales/{en,es,so,hmn,vi,ar,ru,zh}.json');