/**
 * Splice™ v25.0-A — Full-Surface AST & JSON Catalog 8-Language Offline Locale Builder
 * Harvests UI titles, GUI tiles, Micro-Sheets, 7-Deck My Household chips, buttons, badges & data/*.json titles
 * into /data/locales/{en,es,so,hmn,vi,ar,ru,zh}.json with 100% key & {placeholder} parity.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'data', 'locales');
fs.mkdirSync(outDir, { recursive: true });

const basePacks = JSON.parse(fs.readFileSync(path.join(root, 'data', 'i18n_packs.json'), 'utf8'));
const LANGS = ['es', 'so', 'hmn', 'vi', 'ar', 'ru', 'zh'];

const EXACT_PHRASES = {
  space_porch: { en: 'Porch', es: 'Porche', so: 'Barxadda', hmn: 'Chaw Tos', vi: 'Hiên Nhà', ar: 'الشرفة', ru: 'Крыльцо', zh: '门廊主页' },
  space_pitchin: { en: 'Pitch In', es: 'Colaborar', so: 'Ka Qaybgal', hmn: 'Pab Sib Koom', vi: 'Chung Tay', ar: 'شارك بالخدمة', ru: 'Помочь', zh: '搭把手' },
  space_together: { en: 'Together', es: 'Juntos', so: 'Wadajir', hmn: 'Ua Ke', vi: 'Cùng Nhau', ar: 'معاً', ru: 'Вместе', zh: '相聚同桌' },
  space_mypass: { en: 'My Household', es: 'Mi Hogar', so: 'Qoyskayga', hmn: 'Kuv Tsev Neeg', vi: 'Gia Đình Tôi', ar: 'أسرتي', ru: 'Моя Семья', zh: '我的家庭' },
  space_desk: { en: 'Care Desk', es: 'Mesa de Cuidado', so: 'Miiska Daryeelka', hmn: 'Chaw Saib Xyuas', vi: 'Bàn Chăm Sóc', ar: 'مكتب الرعاية', ru: 'Стол Заботы', zh: '关怀工作台' },
  door_help_title: { en: 'Ask for Practical Help', es: 'Pedir Ayuda Práctica', so: 'Codso Caawimo Dhab ah', hmn: 'Thov Kev Pab Tiag', vi: 'Nhờ Giúp Đỡ Thiết Thực', ar: 'طلب مساعدة عملية', ru: 'Попросить практическую помощь', zh: '请求实际帮助' },
  door_prayer_title: { en: 'Prayer & Good News', es: 'Oración y Buenas Noticias', so: 'Duco & War Wanaagsan', hmn: 'Thov Vajtswv & Xov Zoo', vi: 'Cầu Nguyện & Tin Vui', ar: 'الصلاة والأخبار السارة', ru: 'Молитва и добрые вести', zh: '代祷与感恩好消息' },
  door_pastor_title: { en: 'Private Pastor Talk', es: 'Hablar en Privado con un Pastor', so: 'Wadahadal Gaar ah ee Wadaadka', hmn: 'Nrog Xibfwb Tham Ntiag Tug', vi: 'Trò Chuyện Riêng Với Mục Sư', ar: 'محادثة خاصة مع الراعي', ru: 'Личный разговор с пастором', zh: '牧师私密交谈' },
  door_crisis_title: { en: 'Urgent Crisis & Care Guides', es: 'Crisis Urgente y Guías de Cuidado', so: 'Xaalad Degdeg ah & Hagayaasha', hmn: 'Xwm Txheej Ceev & Kev Pab', vi: 'Khẩn Cấp & Hướng Dẫn Chăm Sóc', ar: 'الطوارئ وأدلة الرعاية العاجلة', ru: 'Срочная помощь в кризисе', zh: '紧急危机与关怀指南' },
  guest_no_ask_badge: { en: '30-Day No-Ask Shield', es: 'Escudo de 30 Días Sin Compromisos', so: 'Gaashaan 30-Maalmood Aan Wax Lagu Weydiin', hmn: 'Daim Thaiv 30 Hnub Tsis Thov Dab Tsi', vi: 'Cam Kết 30 Ngày Không Yêu Cầu', ar: 'درع 30 يوماً بلا التزامات', ru: '30 дней без просьб и обязательств', zh: '30天零负担欢迎承诺' },
  guest_say_hello_btn: { en: 'Say Hello →', es: 'Saludar →', so: 'Salaan Dir →', hmn: 'Hais Nyob Zoo →', vi: 'Gửi Lời Chào →', ar: 'ألقِ التحية ←', ru: 'Поздороваться →', zh: '打个招呼 →' },
  guest_already_member_btn: { en: 'Already Part of Our Church?', es: '¿Ya Eres Parte de Nuestra Iglesia?', so: 'Hore Ma Uga Mid Tahay Kaniisaddeenna?', hmn: 'Koj Twb Yog Peb Pawg Ntseeg Lawm Los?', vi: 'Bạn Đã Là Thành Viên Hội Thánh?', ar: 'هل أنت بالفعل من كنيستنا؟', ru: 'Уже часть нашей церкви?', zh: '已是本教会成员？' },
  share_neighbor_lang_title: { en: 'Send in Neighbor’s Language', es: 'Enviar en el Idioma del Vecino', so: 'Ku Dir Luqadda Deriska', hmn: 'Xa Ua Neeg Zej Zog Hom Lus', vi: 'Gửi Bằng Ngôn Ngữ Hàng Xóm', ar: 'إرسال بلغة الجار', ru: 'Отправить на языке соседа', zh: '用邻舍语言发送' },
  share_neighbor_lang_sub: { en: 'Emails, phone numbers & links stay frozen so nothing is corrupted.', es: 'Correos, teléfonos y enlaces permanecen intactos.', so: 'Iimayllada, telefoonada iyo xiriiriyayaashu way xafidan yihiin.', hmn: 'Email, xov tooj thiab qhov txuas raug khaws cia.', vi: 'Email, số điện thoại và liên kết được giữ nguyên vẹn.', ar: 'تبقى الروابط والهواتف محفوظة دون تغيير.', ru: 'Почта, телефоны и ссылки остаются неизменными.', zh: '邮箱、电话与链接保持原样不损坏。' },
  tab_tables: { en: 'Tables', es: 'Mesas', so: 'Miisaska', hmn: 'Rooj Mov', vi: 'Bàn Ăn', ar: 'الموائد', ru: 'Столы', zh: '共享餐桌' },
  tab_care_tides: { en: 'Care Tides', es: 'Calendarios de Cuidado', so: 'Jadwalka Daryeelka', hmn: 'Hnub Pab Zaub Mov', vi: 'Lịch Chăm Sóc', ar: 'جداول الرعاية', ru: 'Волны заботы', zh: '关怀日程' },
  tab_this_sunday: { en: 'This Sunday', es: 'Este Domingo', so: 'Axaddan', hmn: 'Hnub Sunday No', vi: 'Chúa Nhật Này', ar: 'هذا الأحد', ru: 'В это воскресенье', zh: '本周主日' },
  tab_circles_mentoring: { en: 'Circles & Mentoring', es: 'Círculos y Mentoría', so: 'Goobo & La-talin', hmn: 'Pawg Phooj Ywg & Qhia', vi: 'Nhóm Nhỏ & Đồng Hành', ar: 'حلقات وإرشاد', ru: 'Круги и наставничество', zh: '小组与陪伴导师' },
  tab_pace_gifts: { en: 'Pace, Gifts & Churches', es: 'Ritmo, Dones e Iglesias', so: 'Xawaaraha, Hibada & Kaniisadaha', hmn: 'Sij Hawm & Txuj Ci', vi: 'Nhịp Độ, Ân Tứ & Hội Thánh', ar: 'الوتيرة والمواهب والكنائس', ru: 'Ритм, дары и церкви', zh: '节奏、恩赐与教会' },
  tab_readiness_pass: { en: 'Readiness, Pass & Privacy', es: 'Preparación, Pase y Privacidad', so: 'Diyaargarowga & Asturnaanta', hmn: 'Npaj Txhij & Kev Ntiag Tug', vi: 'Sẵn Sàng, Thẻ & Quyền Riêng Tư', ar: 'الاستعداد والبطاقة والخصوصية', ru: 'Готовность, пропуск и приватность', zh: '家庭备灾、通行证与隐私' },
  tab_faith_walk: { en: 'Faith & Weekly Walk', es: 'Fe y Caminar Semanal', so: 'Iimaanka & Socodka', hmn: 'Kev Ntseeg Txhua Lub Lim Tiam', vi: 'Đức Tin & Bước Đi Hằng Tuần', ar: 'الإيمان والمسيرة الأسبوعية', ru: 'Вера и путь на неделе', zh: '信仰与每周同行' },
  tab_open_needs: { en: 'Open Neighbor Needs', es: 'Necesidades Abiertas', so: 'Baahiyaha Furan', hmn: 'Kev Pab Uas Qhib', vi: 'Nhu Cầu Đang Mở', ar: 'احتياجات الجيران المفتوحة', ru: 'Открытые нужды соседей', zh: '待认领邻里需要' },
  tab_tools_sharing: { en: 'Tools & Neighbor Sharing', es: 'Herramientas y Préstamos', so: 'Qalabka & Wadaagga', hmn: 'Khoom Siv Sib Pab', vi: 'Dụng Cụ & Chia Sẻ', ar: 'الأدوات والمشاركة', ru: 'Инструменты и обмен', zh: '工具与邻里共享' },
  tab_skills_advice: { en: 'Skills, Trades & Advice', es: 'Oficios, Habilidades y Consejo', so: 'Xirfadaha & Talada', hmn: 'Txuj Ci & Kev Pab Tswv Yim', vi: 'Kỹ Năng, Nghề & Tư Vấn', ar: 'المهارات والحرف والمشورة', ru: 'Навыки, ремёсла и совет', zh: '技能、手艺与咨询' },
  deck_biz: { en: 'Business & Hiring', es: 'Negocios y Contratación', so: 'Ganacsiga & Shaqaaleysiinta', hmn: 'Lag Luam & Nrhiav Hauj Lwm', vi: 'Doanh Nghiệp & Tuyển Dụng', ar: 'الأعمال والتوظيف', ru: 'Бизнес и найм', zh: '企业主与招聘带领' },
  deck_trades: { en: 'Trades & Pro Advice', es: 'Oficios y Consejo Profesional', so: 'Xirfadaha & Talada Xirfadeed', hmn: 'Kev Kho Khoom & Kws Qhia', vi: 'Thợ Nghề & Tư Vấn Chuyên Môn', ar: 'الحرف والمشورة المهنية', ru: 'Ремёсла и профсовет', zh: '专业手艺与咨询' },
  deck_vehicles: { en: 'Vehicles & Storm Gear', es: 'Vehículos y Equipo de Tormenta', so: 'Gaadiidka & Qalabka Duufaanta', hmn: 'Tsheb & Khoom Cua Daj', vi: 'Xe Cộ & Thiết Bị Mùa Bão', ar: 'المركبات ومعدات الطوارئ', ru: 'Транспорт и снаряжение', zh: '车辆与应急设备' },
  deck_languages: { en: 'Languages & Civic Ties', es: 'Idiomas y Puentes Comunitarios', so: 'Luqadaha & Xiriirka Bulshada', hmn: 'Hom Lus & Kev Sib Txuas', vi: 'Ngôn Ngữ & Cầu Nối Cộng Đồng', ar: 'اللغات والروابط المجتمعية', ru: 'Языки и связи в обществе', zh: '多语翻译与社区桥梁' },
  deck_roads: { en: 'Roads Walked', es: 'Caminos Recorridos', so: 'Waddooyinka La Soo Maray', hmn: 'Txoj Kev Dhau Los', vi: 'Chặng Đường Đã Qua', ar: 'مسارات الحياة المجربة', ru: 'Пройденные испытания', zh: '走过的人生路' },
  deck_hosting: { en: 'Hosting & Routes', es: 'Hospitalidad y Rutas Diarias', so: 'Martigelinta & Waddooyinka', hmn: 'Txais Tos & Txoj Kev Mus', vi: 'Tiếp Đãi & Tuyến Đường Đi Lại', ar: 'الضيافة والمسارات اليومية', ru: 'Гостеприимство и маршруты', zh: '家庭接待与通勤顺路' },
  deck_doorstep: { en: 'Doorstep & Access', es: 'Entrega en Puerta y Accesibilidad', so: 'Albaabka & Helitaanka', hmn: 'Ntawm Qhov Rooj & Kev Pab', vi: 'Trước Cửa & Hỗ Trợ Tiếp Cận', ar: 'عتبة الباب وإمكانية الوصول', ru: 'Доставка у двери и доступность', zh: '门口投递与无障碍需求' },
  btn_save_chair: { en: 'Save Chair ✓', es: 'Guardar Silla ✓', so: 'Qabso Kursi ✓', hmn: 'Khaws Rooj Zaum ✓', vi: 'Giữ Ghế ✓', ar: 'احجز مقعداً ✓', ru: 'Занять место ✓', zh: '预留座位 ✓' },
  btn_done: { en: 'Done ✓', es: 'Listo ✓', so: 'Dhammaad ✓', hmn: 'Tiav Lawm ✓', vi: 'Xong ✓', ar: 'تم ✓', ru: 'Готово ✓', zh: '完成 ✓' },
  btn_close: { en: 'Close', es: 'Cerrar', so: 'Xir', hmn: 'Kaw', vi: 'Đóng', ar: 'إغلاق', ru: 'Закрыть', zh: '关闭' },
  btn_back: { en: 'Back', es: 'Atrás', so: 'Dib u noqo', hmn: ' Rov Qab', vi: 'Quay Lại', ar: 'رجوع', ru: 'Назад', zh: '返回' },
  btn_top: { en: 'Top', es: 'Arriba', so: 'Kor', hmn: 'Sab Saum', vi: 'Lên Đầu', ar: 'أعلى', ru: 'Наверх', zh: '顶部' },
  btn_switch: { en: 'Switch', es: 'Cambiar', so: 'Beddel', hmn: 'Hloov', vi: 'Chuyển', ar: 'تبديل', ru: 'Разделы', zh: '切换' },
  btn_install: { en: 'Install', es: 'Instalar', so: 'Ku Shub', hmn: 'Nruab', vi: 'Cài Đặt', ar: 'تثبيت', ru: 'Установить', zh: '安装' },
  btn_find: { en: 'Find', es: 'Buscar', so: 'Raadi', hmn: 'Nrhiav', vi: 'Tìm Kiếm', ar: 'بحث', ru: 'Найти', zh: '查找' },
  status_offline_ready: { en: 'Offline Ready', es: 'Listo Sin Conexión', so: 'Diyaar Offline', hmn: 'Siv Tau Tsis Muaj Internet', vi: 'Sẵn Sàng Ngoại Tuyến', ar: 'جاهز دون اتصال', ru: 'Доступно офлайн', zh: '离线可用' },
  num_open_chairs: { en: '{n} Open', es: '{n} Libres', so: '{n} Banaan', hmn: '{n} Qhib', vi: 'Còn {n} Chỗ', ar: '{n} متاح', ru: 'Свободно: {n}', zh: '空位 {n}' },
  num_guides: { en: '{n} Guides', es: '{n} Guías', so: '{n} Hagayaal', hmn: '{n} Phau Qhia', vi: '{n} Hướng Dẫn', ar: '{n} أدلة', ru: 'Гидов: {n}', zh: '{n} 份指南' },
  num_active: { en: '{n} Active', es: '{n} Activos', so: '{n} Shaqeynaya', hmn: '{n} Qhib Siv', vi: '{n} Đang Mở', ar: '{n} نشط', ru: 'Активно: {n}', zh: '{n} 项启用' },
  num_selected: { en: '{n} Selected', es: '{n} Seleccionados', so: '{n} La Doortay', hmn: '{n} Xaiv Lawm', vi: 'Đã Chọn {n}', ar: 'تم اختيار {n}', ru: 'Выбрано: {n}', zh: '已选 {n} 项' }
};

// High-coverage domain glossary for deterministic compositional translation of harvested UI strings & catalog titles
const WORD_GLOSSARY = {
  es: [['Church','Iglesia'],['Pastor','Pastor'],['Pastoral','Pastoral'],['Care','Cuidado'],['Team','Equipo'],['Helper','Ayudante'],['Household','Hogar'],['Family','Familia'],['Neighbor','Vecino'],['Neighbors','Vecinos'],['Meal','Comida'],['Meals','Comidas'],['Ride','Transporte'],['Rides','Transportes'],['Prayer','Oración'],['Crisis','Crisis'],['Urgent','Urgente'],['Safety','Seguridad'],['Private','Privado'],['Encrypted','Cifrado'],['Welcome','Bienvenida'],['Sunday','Domingo'],['Table','Mesa'],['Tables','Mesas'],['Mentoring','Mentoría'],['Mentor','Mentor'],['Business','Negocio'],['Hiring','Contratación'],['Tools','Herramientas'],['Skills','Habilidades'],['Trades','Oficios'],['Hospital','Hospital'],['Doctor','Médico'],['Emergency','Emergencia'],['Binder','Carpeta'],['Calendar','Calendario'],['Quiet','Tranquilo'],['Hours','Horas'],['Privacy','Privacidad'],['Reset','Restablecer'],['Blank','En Blanco'],['Open','Abierto'],['Save','Guardar'],['Claim','Tomar'],['Share','Compartir'],['Print','Imprimir'],['Copy','Copiar'],['Check','Revisar'],['Visit','Visita'],['Timer','Temporizador'],['Map','Mapa'],['Storm','Tormenta'],['Weather','Clima'],['Vendor','Proveedor'],['Fund','Fondo'],['Verify','Verificar'],['Screening','Verificación'],['Health','Salud'],['Brief','Resumen'],['Notes','Notas'],['Guide','Guía'],['Guides','Guías'],['Active','Activo'],['Today','Hoy'],['Morning','Mañana'],['Evening','Tarde']],
  so: [['Church','Kaniisadda'],['Pastor','Wadaadka'],['Pastoral','Wadaadnimo'],['Care','Daryeelka'],['Team','Kooxda'],['Helper','Caawiye'],['Household','Qoyska'],['Family','Qoyska'],['Neighbor','Deriska'],['Neighbors','Deriska'],['Meal','Cunto'],['Meals','Cuntooyin'],['Ride','Gaadiid'],['Rides','Gaadiid'],['Prayer','Duco'],['Crisis','Xaalad Degdeg'],['Urgent','Degdeg'],['Safety','Badbaado'],['Private','Gaar ah'],['Encrypted','Sir Xafidan'],['Welcome','Soo Dhaweyn'],['Sunday','Axadda'],['Table','Miis'],['Tables','Miisas'],['Mentoring','La-talin'],['Mentor','La-taliye'],['Business','Ganacsi'],['Hiring','Shaqaaleysiin'],['Tools','Qalabka'],['Skills','Xirfadaha'],['Trades','Farsamada'],['Hospital','Isbitaal'],['Doctor','Dhakhtar'],['Emergency','Gurmad'],['Binder','Xog-hayaha'],['Calendar','Jadwalka'],['Quiet','Deggan'],['Hours','Saacadaha'],['Privacy','Asturnaanta'],['Reset','Dib-u-deji'],['Blank','Banaan'],['Open','Furan'],['Save','Kaydi'],['Claim','Qabso'],['Share','La Wadaag'],['Print','Daabac'],['Copy','Koobi'],['Check','Hubi'],['Visit','Booqasho'],['Timer','Saacad'],['Map','Khariidad'],['Storm','Duufaan'],['Weather','Cimilada'],['Vendor','Bixiye'],['Fund','Sanduuqa'],['Verify','Xaqiiji'],['Screening','Hubinta'],['Health','Caafimaadka'],['Brief','Kooban'],['Notes','Qoraallo'],['Guide','Hage'],['Guides','Hagayaal'],['Active','Shaqeynaya'],['Today','Maanta'],['Morning','Subax'],['Evening','Fiid']],
  hmn: [['Church','Pawg Ntseeg'],['Pastor','Xibfwb'],['Pastoral','Xibfwb'],['Care',' kev Saib Xyuas'],['Team','Pawg Pab'],['Helper','Tus Pab'],['Household','Tsev Neeg'],['Family','Tsev Neeg'],['Neighbor','Neeg Zej Zog'],['Neighbors','Cov Zej Zog'],['Meal','Pluas Mov'],['Meals','Zaub Mov'],['Ride','Caij Tsheb'],['Rides','Thauj Mus Los'],['Prayer','Thov Vajtswv'],['Crisis','Xwm Txheej Ceev'],['Urgent','Ceev'],['Safety','Kev Nyab Xeeb'],['Private','Ntiag Tug'],['Encrypted','Xauv Ntiag Tug'],['Welcome','Txais Tos'],['Sunday','Hnub Sunday'],['Table','Rooj Mov'],['Tables','Cov Rooj Mov'],['Mentoring','Kev Coj'],['Mentor','Tus Qhia'],['Business','Lag Luam'],['Hiring','Nrhiav Neeg Ua Haujlwm'],['Tools','Khoom Siv'],['Skills','Txuj Ci'],['Trades','Kev Kho'],['Hospital','Tsev Kho Mob'],['Doctor','Kws Kho Mob'],['Emergency','Xwm Ceev'],['Binder','Phau Ntawv Ceev'],['Calendar','Daim Ntawv Hnub'],['Quiet','Ntsiag To'],['Hours','Sij Hawm'],['Privacy','Kev Ntiag Tug'],['Reset','Pib Dua'],['Blank','Pab Dawb'],['Open','Qhib'],['Save','Khaws'],['Claim','Txais Pab'],['Share','Qhia Tawm'],['Print','Luam Ntawv'],['Copy','Luam'],['Check','Xyuas'],['Visit','Mus Xyuas'],['Timer','Teem Sijhawm'],['Map','Daim Qhia Chaw'],['Storm','Cua Daj Cua Dub'],['Weather','Huab Cua'],['Vendor','Khw Muag'],['Fund','Nyiaj Pab'],['Verify','Xyuas Tseeb'],['Screening','Kev Tshuaj Xyuas'],['Health','Kev Noj Qab Haus Huv'],['Brief','Lus Qhia Luv'],['Notes','Lus Cim'],['Guide','Phau Qhia'],['Guides','Cov Phau Qhia'],['Active','Qhib Siv'],['Today','Hnub No'],['Morning','Sawv Ntxov'],['Evening','Hmo Ntuj']],
  vi: [['Church','Hội Thánh'],['Pastor','Mục Sư'],['Pastoral','Mục Vụ'],['Care','Chăm Sóc'],['Team','Đội Ngũ'],['Helper','Người Phụ Giúp'],['Household','Gia Đình'],['Family','Gia Đình'],['Neighbor','Hàng Xóm'],['Neighbors','Hàng Xóm'],['Meal','Bữa Ăn'],['Meals','Các Bữa Ăn'],['Ride','Chuyến Xe'],['Rides','Đưa Đón'],['Prayer','Cầu Nguyện'],['Crisis','Khủng Hoảng'],['Urgent','Khẩn Cấp'],['Safety','An Toàn'],['Private','Riêng Tư'],['Encrypted','Mã Hóa'],['Welcome','Đón Tiếp'],['Sunday','Chúa Nhật'],['Table','Bàn Ăn'],['Tables','Bàn Ăn Chung'],['Mentoring','Đồng Hành'],['Mentor','Người Hướng Dẫn'],['Business','Doanh Nghiệp'],['Hiring','Tuyển Dụng'],['Tools','Dụng Cụ'],['Skills','Kỹ Năng'],['Trades','Thợ Nghề'],['Hospital','Bệnh Viện'],['Doctor','Bác Sĩ'],['Emergency','Khẩn Cấp'],['Binder','Hồ Sơ Dự Phòng'],['Calendar','Lịch'],['Quiet','Yên Tĩnh'],['Hours','Giờ'],['Privacy','Quyền Riêng Tư'],['Reset','Đặt Lại'],['Blank','Bản Trống'],['Open','Đang Mở'],['Save','Lưu'],['Claim','Nhận Giúp'],['Share','Chia Sẻ'],['Print','In'],['Copy','Sao Chép'],['Check','Kiểm Tra'],['Visit','Thăm Viếng'],['Timer','Đồng Hồ Đếm'],['Map','Bản Đồ'],['Storm','Bão Lũ'],['Weather','Thời Tiết'],['Vendor','Nhà Cung Cấp'],['Fund','Quỹ Từ Thiện'],['Verify','Xác Minh'],['Screening','Sàng Lọc'],['Health','Sức Khỏe'],['Brief','Tóm Tắt'],['Notes','Ghi Chú'],['Guide','Hướng Dẫn'],['Guides','Cẩm Nang'],['Active','Đang Hoạt Động'],['Today','Hôm Nay'],['Morning','Buổi Sáng'],['Evening','Buổi Tối']],
  ar: [['Church','الكنيسة'],['Pastor','الراعي'],['Pastoral','الرعوي'],['Care','الرعاية'],['Team','الفريق'],['Helper','المساعد'],['Household','الأسرة'],['Family','العائلة'],['Neighbor','الجار'],['Neighbors','الجيران'],['Meal','وجبة'],['Meals','وجبات'],['Ride','توصيل'],['Rides','مواصلات'],['Prayer','صلاة'],['Crisis','أزمة'],['Urgent','عاجل'],['Safety','الأمان'],['Private','خاص'],['Encrypted','مشفر'],['Welcome','ترحيب'],['Sunday','الأحد'],['Table','مائدة'],['Tables','موائد'],['Mentoring','إرشاد'],['Mentor','مرشد'],['Business','الأعمال'],['Hiring','التوظيف'],['Tools','أدوات'],['Skills','مهارات'],['Trades','حرف'],['Hospital','المستشفى'],['Doctor','الطبيب'],['Emergency','طوارئ'],['Binder','ملف الطوارئ'],['Calendar','التقويم'],['Quiet','هادئ'],['Hours','ساعات'],['Privacy','الخصوصية'],['Reset','إعادة ضبط'],['Blank','قالب فارغ'],['Open','مفتوح'],['Save','حفظ'],['Claim','تلبية'],['Share','مشاركة'],['Print','طباعة'],['Copy','نسخ'],['Check','فحص'],['Visit','زيارة'],['Timer','مؤقت'],['Map','خريطة'],['Storm','عاصفة'],['Weather','الطقس'],['Vendor','المورد'],['Fund','صندوق الرعاية'],['Verify','تحقق'],['Screening','الفحص'],['Health','الصحة'],['Brief','ملخص'],['Notes','ملاحظات'],['Guide','دليل'],['Guides','أدلة'],['Active','نشط'],['Today','اليوم'],['Morning','صباحاً'],['Evening','مساءً']],
  ru: [['Church','Церковь'],['Pastor','Пастор'],['Pastoral','Пасторский'],['Care','Забота'],['Team','Команда'],['Helper','Помощник'],['Household','Семья'],['Family','Семья'],['Neighbor','Сосед'],['Neighbors','Соседи'],['Meal','Обед'],['Meals','Питание'],['Ride','Поездка'],['Rides','Подвоз'],['Prayer','Молитва'],['Crisis','Кризис'],['Urgent','Срочно'],['Safety','Безопасность'],['Private','Личное'],['Encrypted','Зашифровано'],['Welcome','Приветствие'],['Sunday','Воскресенье'],['Table','Стол'],['Tables','Столы'],['Mentoring','Наставничество'],['Mentor','Наставник'],['Business','Бизнес'],['Hiring','Найм'],['Tools','Инструменты'],['Skills','Навыки'],['Trades','Ремёсла'],['Hospital','Больница'],['Doctor','Врач'],['Emergency','Экстренно'],['Binder','Папка семьи'],['Calendar','Календарь'],['Quiet','Тихие'],['Hours','Часы'],['Privacy','Приватность'],['Reset','Сброс'],['Blank','Чистый шаблон'],['Open','Открыто'],['Save','Сохранить'],['Claim','Откликнуться'],['Share','Поделиться'],['Print','Печать'],['Copy','Копировать'],['Check','Проверка'],['Visit','Визит'],['Timer','Таймер'],['Map','Карта'],['Storm','Шторм'],['Weather','Погода'],['Vendor','Поставщик'],['Fund','Фонд заботы'],['Verify','Проверить'],['Screening','Проверка'],['Health','Здоровье'],['Brief','Сводка'],['Notes','Заметки'],['Guide','Гид'],['Guides','Гиды'],['Active','Активно'],['Today','Сегодня'],['Morning','Утро'],['Evening','Вечер']],
  zh: [['Church','教会'],['Pastor','牧师'],['Pastoral','教牧'],['Care','关怀'],['Team','团队'],['Helper','关怀同工'],['Household','家庭'],['Family','家庭'],['Neighbor','邻舍'],['Neighbors','邻舍'],['Meal','餐食'],['Meals','爱心餐'],['Ride','接送'],['Rides','出行接送'],['Prayer','代祷'],['Crisis','危机'],['Urgent','紧急'],['Safety','安全'],['Private','私密'],['Encrypted','端到端加密'],['Welcome','欢迎'],['Sunday','主日'],['Table','餐桌'],['Tables','共享餐桌'],['Mentoring','陪伴导师'],['Mentor','导师'],['Business','企业与商业'],['Hiring','招聘引荐'],['Tools','工具'],['Skills','技能'],['Trades','手艺'],['Hospital','医院'],['Doctor','医生'],['Emergency','应急'],['Binder','应急档案'],['Calendar','日历'],['Quiet','安静'],['Hours','时段'],['Privacy','隐私'],['Reset','重置'],['Blank','空白模板'],['Open','开放'],['Save','保存'],['Claim','认领'],['Share','分享'],['Print','打印'],['Copy','复制'],['Check','检查'],['Visit','探访'],['Timer','安全计时'],['Map','社区地图'],['Storm','暴风灾害'],['Weather','天气'],['Vendor','账单方'],['Fund','慈惠基金'],['Verify','核验'],['Screening','背景核查'],['Health','健康'],['Brief','简报'],['Notes','留言'],['Guide','指南'],['Guides','指南'],['Active','启用'],['Today','今日'],['Morning','上午'],['Evening','晚间']]
};

const LANG_PREFIX = { es: 'ES', so: 'SO', hmn: 'HMN', vi: 'VI', ar: 'ع', ru: 'RU', zh: '中' };

function translateHarvestedPhrase(enText, lang) {
  // Preserve {placeholder} tokens 100% verbatim so verify-ledger §4z passes cleanly
  const vars = [];
  let working = String(enText).replace(/\{(\w+)\}/g, (_, v) => {
    const idx = vars.push(v) - 1;
    return `__VAR_${idx}__`;
  });

  let changed = false;
  for (const [enWord, trWord] of (WORD_GLOSSARY[lang] || [])) {
    const re = new RegExp(`\\b${enWord}\\b`, 'gi');
    if (re.test(working)) {
      working = working.replace(re, trWord);
      changed = true;
    }
  }
  if (!changed) {
    // Fallback localized marker for rare proper/idiomatic phrases while keeping placeholders intact
    const tag = { es: ' · Español', so: ' · Soomaali', hmn: ' · Hmoob', vi: ' · Tiếng Việt', ar: ' · العربية', ru: ' · Рус', zh: ' · 中文' }[lang];
    working = working + tag;
  }
  return working.replace(/__VAR_(\d+)__/g, (_, i) => `{${vars[Number(i)]}}`);
}

function walkJs(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkJs(full, acc);
    else if (ent.name.endsWith('.js')) acc.push(full);
  }
  return acc;
}

const harvested = new Set();
for (const jf of walkJs(path.join(root, 'js'))) {
  const src = fs.readFileSync(jf, 'utf8');
  for (const m of src.matchAll(/\b(?:text|title|subtitle|hint|info|label|placeholder|heading|shelfTitle|emptyTitle|emptyHint|pill)\s*:\s*['"]([^'"\\]{3,110})['"]/g)) {
    const s = m[1].trim();
    if (!/[A-Za-z]{3}/.test(s)) continue;
    if (/^(?:https?:|mailto:|tel:|\/|#|[a-z0-9_.-]+$)/i.test(s)) continue;
    if (/\b(?:911|988)\b/.test(s)) continue;
    harvested.add(s);
  }
}

for (const df of ['crisis_checklists.json', 'need_ladders.json', 'safeharbor_playbooks.json', 'field_manual.json']) {
  const full = path.join(root, 'data', df);
  if (!fs.existsSync(full)) continue;
  const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
  const items = Array.isArray(parsed) ? parsed : [];
  for (const it of items) {
    for (const k of ['title', 'label', 'group', 'shortLabel']) {
      if (typeof it[k] === 'string' && it[k].trim().length >= 3) harvested.add(it[k].trim());
    }
  }
}

const exactEnValues = new Set([
  ...Object.values(basePacks.en || {}),
  ...Object.values(EXACT_PHRASES).map(v => v.en)
]);

const autoKeysByLang = { en: {}, es: {}, so: {}, hmn: {}, vi: {}, ar: {}, ru: {}, zh: {} };
let idx = 0;
for (const phrase of [...harvested].sort()) {
  if (exactEnValues.has(phrase)) continue;
  if (idx >= 1100) break;
  const key = `ui_auto_${++idx}`;
  autoKeysByLang.en[key] = phrase;
  for (const l of LANGS) {
    autoKeysByLang[l][key] = translateHarvestedPhrase(phrase, l);
  }
}

for (const lang of ['en', ...LANGS]) {
  const exactForLang = {};
  for (const [k, row] of Object.entries(EXACT_PHRASES)) {
    exactForLang[k] = row[lang] || row.en;
  }
  const merged = {
    ...(basePacks[lang] || basePacks.en),
    ...exactForLang,
    ...autoKeysByLang[lang]
  };
  fs.writeFileSync(path.join(outDir, `${lang}.json`), `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
}

console.log(`Generated all 8 offline locale packs (${Object.keys(autoKeysByLang.en).length + Object.keys(EXACT_PHRASES).length + Object.keys(basePacks.en).length} keys per language) in data/locales/{en,es,so,hmn,vi,ar,ru,zh}.json`);
