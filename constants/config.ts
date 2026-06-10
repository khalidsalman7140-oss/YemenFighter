// App Configuration
export const APP_CONFIG = {
  name: 'محارب اليمن',
  nameEn: 'Yemen Fighter',
  version: '2.0.0',
  ADMIN_EMAIL: 'khaildsalman7140@gmail.com',
  ADMIN_EMAIL_ALT: 'khalidsalman7140@gmail.com',
  ADMIN_PHONE: '783701365',
  ADMIN_SECRET_CODE: 'khaildsalman714094812',
  ADMIN_SECRET_CODE_ALT: 'khalidsalman714094812',
  ADMIN_NAME: 'خالد سلمان',
  BATTLE_ROOM_SECRET: '@@@&&&',
  TELEGRAM: '@tqgskek',
  INSTAGRAM: 'is.twr1656',
  // Kuraimi Bank Accounts
  KURAIMI_SAR: '3199395113',
  KURAIMI_USD: '3199288608',
  KURAIMI_YER: '3090958711',
  MAX_LEVEL: 100,
  INITIAL_COINS: 500,
  INITIAL_GEMS: 10,
};

export const PROFILE_BACKGROUNDS = [
  { id: 'bg_1', label: 'جبال اليمن', image: require('@/assets/images/bg_profile_1.jpg'), price: 0, currency: 'coins' },
  { id: 'bg_2', label: 'سماء الليل', image: require('@/assets/images/bg_profile_2.jpg'), price: 200, currency: 'coins' },
  { id: 'bg_3', label: 'نار الأبطال', image: require('@/assets/images/bg_profile_3.jpg'), price: 500, currency: 'coins' },
  { id: 'bg_4', label: 'صحراء حضرموت', image: require('@/assets/images/arena_aden.jpg'), price: 300, currency: 'coins' },
  { id: 'bg_5', label: 'قلعة صنعاء', image: require('@/assets/images/arena_sanaa.jpg'), price: 20, currency: 'gems' },
];

export const YEMENI_GOVERNORATES = [
  { id: 'sanaa', name: 'صنعاء', nameEn: "Sana'a", arena: 'arena_sanaa', difficulty: 1, districts: ['التحرير', 'الصافية', 'الروضة', 'بيت بوس', 'بني الحارث', 'سنحان', 'همدان', 'خولان', 'أرحب', 'نهم', 'بني مطر', 'حيفان', 'ذمار الحديثة'] },
  { id: 'aden', name: 'عدن', nameEn: 'Aden', arena: 'arena_aden', difficulty: 2, districts: ['المنصورة', 'الشيخ عثمان', 'خور مكسر', 'التواهي', 'المعلا', 'البريقة', 'دار سعد', 'الحسوة'] },
  { id: 'taiz', name: 'تعز', nameEn: "Ta'iz", arena: 'arena_sanaa', difficulty: 3, districts: ['القاهرة', 'المظفر', 'صالة', 'شرعب', 'المخا', 'الحجرية', 'جبل حبشي', 'ذباب', 'مقبنة', 'مواضع'] },
  { id: 'hodeidah', name: 'الحديدة', nameEn: 'Hodeidah', arena: 'arena_aden', difficulty: 2, districts: ['المدينة', 'الحالي', 'الهالي', 'التحيتا', 'بيت الفقيه', 'الخوخة', 'زبيد', 'الدريهمي'] },
  { id: 'hadramout', name: 'حضرموت', nameEn: 'Hadhramaut', arena: 'arena_sanaa', difficulty: 4, districts: ['المكلا', 'الغيل', 'سيئون', 'تريم', 'الشحر', 'حجر الصيعر', 'وادي حضرموت', 'القصب'] },
  { id: 'marib', name: 'مأرب', nameEn: "Ma'rib", arena: 'arena_aden', difficulty: 5, districts: ['مأرب', 'مدينة مأرب', 'رحبة', 'حريب', 'جبل مراد', 'بيحان', 'العبدية'] },
  { id: 'ibb', name: 'إب', nameEn: 'Ibb', arena: 'arena_sanaa', difficulty: 2, districts: ['إب', 'جبلة', 'يريم', 'حبيش', 'النادرة', 'السدة', 'القفر', 'مقدمة'] },
  { id: 'dhamar', name: 'ذمار', nameEn: 'Dhamar', arena: 'arena_aden', difficulty: 3, districts: ['ذمار', 'عنس', 'جهران', 'مفاليس', 'الحداء', 'وصاب العالي', 'وصاب السافل'] },
  { id: 'dhale', name: 'الضالع', nameEn: 'Ad Dali', arena: 'arena_sanaa', difficulty: 3, districts: ['الضالع', 'دمت', 'جحاف', 'قعطبة', 'مريس', 'الأزارق'] },
  { id: 'lahj', name: 'لحج', nameEn: 'Lahj', arena: 'arena_aden', difficulty: 2, districts: ['الحوطة', 'طور الباحة', 'يافع', 'القبيطة', 'راصد', 'المسيمير', 'الملاح', 'حالمين'] },
  { id: 'yafe', name: 'يافع', nameEn: "Yafe'", arena: 'arena_sanaa', difficulty: 3, districts: ['يافع الحارث', 'يافع الموسط', 'يافع السيد', 'يافع السعيد', 'ردفان'] },
  { id: 'abyan', name: 'أبين', nameEn: 'Abyan', arena: 'arena_aden', difficulty: 3, districts: ['زنجبار', 'جعار', 'لودر', 'شقرة', 'مودية', 'سرطاح', 'خنفر'] },
  { id: 'shabwah', name: 'شبوة', nameEn: 'Shabwah', arena: 'arena_sanaa', difficulty: 4, districts: ['عتق', 'بيحان', 'عسيلان', 'ميفعة', 'حبان', 'أرماء', 'مرخة'] },
  { id: 'bayda', name: 'البيضاء', nameEn: 'Al Bayda', arena: 'arena_aden', difficulty: 3, districts: ['البيضاء', 'رداع', 'الصومعة', 'السوادية', 'قانية', 'النعمان', 'العقل'] },
  { id: 'jawf', name: 'الجوف', nameEn: 'Al Jawf', arena: 'arena_sanaa', difficulty: 4, districts: ['الحزم', 'المتون', 'خب والشعف', 'الغيل', 'المصلوب', 'برط'] },
  { id: 'hajjah', name: 'حجة', nameEn: 'Hajjah', arena: 'arena_aden', difficulty: 3, districts: ['حجة', 'المفرق', 'كشر', 'شرس', 'ميدي', 'مسور', 'قيال'] },
  { id: 'amran', name: 'عمران', nameEn: 'Amran', arena: 'arena_sanaa', difficulty: 2, districts: ['عمران', 'ظلمة', 'خارف', 'حوث', 'سفيان', 'مسور'] },
  { id: 'saada', name: 'صعدة', nameEn: "Sa'dah", arena: 'arena_aden', difficulty: 5, districts: ['صعدة', 'حيدان', 'الصفراء', 'قطابر', 'باقم', 'شداء', 'رازح'] },
  { id: 'mahwit', name: 'المحويت', nameEn: 'Al Mahwit', arena: 'arena_sanaa', difficulty: 2, districts: ['المحويت', 'حفاش', 'شبام كوكبان', 'ملحان', 'الحديدة', 'رجال'] },
  { id: 'mahrah', name: 'المهرة', nameEn: 'Al Mahrah', arena: 'arena_aden', difficulty: 4, districts: ['الغيضة', 'قشن', 'حوف', 'شحن', 'المسيلة', 'سيحوت'] },
  { id: 'soqotra', name: 'سقطرى', nameEn: 'Socotra', arena: 'arena_sanaa', difficulty: 3, districts: ['حديبو', 'قلنسية', 'عبد الكوري'] },
  { id: 'rayma', name: 'ريمة', nameEn: 'Raymah', arena: 'arena_aden', difficulty: 2, districts: ['الجبين', 'كسمة', 'بلاد الطعام', 'خبان', 'مزهر'] },
];

// 40 Real Yemeni Fighters
export const FIGHTERS = [
  { id: 'sanaa_legend', name: 'الأسطورة الصنعانية', governorate: 'صنعاء', specialty: 'الجنبية والصمصامة', health: 120, attack: 90, defense: 80, speed: 75, rarity: 'legendary', price: 0, currency: 'coins', description: 'محارب أسطوري من قلب صنعاء القديمة، يحمل سيف الصمصامة المشهور', weapon: 'samsamah' },
  { id: 'aden_sea', name: 'أسد عدن البحري', governorate: 'عدن', specialty: 'القتال البحري الخاطف', health: 95, attack: 95, defense: 60, speed: 90, rarity: 'epic', price: 800, currency: 'coins', description: 'مقاتل شرس من ساحل عدن، سرعته كالموج لا تبارى', weapon: 'sea_sword' },
  { id: 'taiz_iron', name: 'حديد تعز', governorate: 'تعز', specialty: 'الكر والفر السريع', health: 100, attack: 85, defense: 75, speed: 88, rarity: 'rare', price: 500, currency: 'coins', description: 'بطل صمود من مدينة الجبال لا يُهزم', weapon: 'janbiya_royal' },
  { id: 'hadramout_knight', name: 'فارس الصحراء الكبرى', governorate: 'حضرموت', specialty: 'السيف والرمح الصحراوي', health: 130, attack: 80, defense: 90, speed: 65, rarity: 'legendary', price: 1500, currency: 'coins', description: 'فارس حضرموت يمتطي الخيل ويحمل رمح الأجداد', weapon: 'hadramout_spear' },
  { id: 'marib_guard', name: 'حارس مأرب الحديدي', governorate: 'مأرب', specialty: 'الدفاع الفولاذي المنيع', health: 150, attack: 70, defense: 100, speed: 55, rarity: 'epic', price: 1000, currency: 'coins', description: 'لا يخترق درعه أي سيف، حارس أرض سبأ', weapon: 'iron_shield' },
  { id: 'ibb_shadow', name: 'ظل إب الخاطف', governorate: 'إب', specialty: 'الضربة الخاطفة الخفية', health: 85, attack: 100, defense: 55, speed: 100, rarity: 'rare', price: 600, currency: 'coins', description: 'يضرب ويختفي كالبرق، لا أحد يصله', weapon: 'shadow_blade' },
  { id: 'dhale_fire', name: 'نار الضالع', governorate: 'الضالع', specialty: 'الهجوم الانفجاري المدمر', health: 105, attack: 92, defense: 68, speed: 80, rarity: 'epic', price: 900, currency: 'coins', description: 'لهجومه دوي الرعد ولضربته وقع النار', weapon: 'fire_sword' },
  { id: 'lahj_giant', name: 'عملاق لحج', governorate: 'لحج', specialty: 'القوة الهائلة الساحقة', health: 160, attack: 85, defense: 85, speed: 50, rarity: 'legendary', price: 2000, currency: 'coins', description: 'عملاق لا يسقط إلا إذا أسقطته الجبال', weapon: 'giant_axe' },
  { id: 'yafe_eagle', name: 'نسر يافع', governorate: 'يافع', specialty: 'الهجوم الجوي العالي', health: 90, attack: 88, defense: 62, speed: 95, rarity: 'epic', price: 850, currency: 'coins', description: 'يحوم عالياً ويهاجم بدقة النسر المحلق', weapon: 'eagle_blade' },
  { id: 'abyan_desert', name: 'محارب أبين الصحراوي', governorate: 'أبين', specialty: 'القتال في الرمال', health: 110, attack: 82, defense: 78, speed: 72, rarity: 'rare', price: 700, currency: 'coins', description: 'تعلم القتال من الصحراء الصامتة القاتلة', weapon: 'desert_sword' },
  { id: 'shabwah_oil', name: 'شبح شبوة', governorate: 'شبوة', specialty: 'الكمين والمراوغة', health: 88, attack: 96, defense: 58, speed: 92, rarity: 'rare', price: 750, currency: 'coins', description: 'يظهر من لا مكان ويُوقع كمائنه المميتة', weapon: 'ambush_knife' },
  { id: 'bayda_thunder', name: 'رعد البيضاء', governorate: 'البيضاء', specialty: 'الضربات الرعدية المتسلسلة', health: 100, attack: 91, defense: 70, speed: 82, rarity: 'epic', price: 950, currency: 'coins', description: 'ضرباته كالرعد متتالية لا تتوقف', weapon: 'thunder_sword' },
  { id: 'jawf_ancient', name: 'القديم من الجوف', governorate: 'الجوف', specialty: 'الحكمة القتالية القديمة', health: 115, attack: 78, defense: 88, speed: 68, rarity: 'legendary', price: 1800, currency: 'coins', description: 'يحمل أسرار القتال من حضارة معين وسبأ', weapon: 'ancient_blade' },
  { id: 'hajjah_mountain', name: 'جبل حجة', governorate: 'حجة', specialty: 'صلابة الجبال', health: 140, attack: 76, defense: 95, speed: 58, rarity: 'rare', price: 800, currency: 'coins', description: 'راسخ كجبال حجة لا يتزعزع', weapon: 'mountain_axe' },
  { id: 'amran_wolf', name: 'ذئب عمران', governorate: 'عمران', specialty: 'الشراسة والقتال الجماعي', health: 98, attack: 87, defense: 72, speed: 84, rarity: 'rare', price: 650, currency: 'coins', description: 'ذئب لا يتعب يطارد خصمه حتى النهاية', weapon: 'wolf_fangs' },
  { id: 'saada_iron', name: 'قهر صعدة', governorate: 'صعدة', specialty: 'المقاومة الفولاذية', health: 145, attack: 80, defense: 98, speed: 60, rarity: 'legendary', price: 2200, currency: 'coins', description: 'من الأرض التي لا تُكسر جاء محاربها', weapon: 'iron_sword' },
  { id: 'mahwit_forest', name: 'غابات المحويت', governorate: 'المحويت', specialty: 'القتال في الأدغال', health: 105, attack: 83, defense: 76, speed: 78, rarity: 'rare', price: 600, currency: 'coins', description: 'يتحرك بين الأشجار كالوهم القاتل', weapon: 'forest_blade' },
  { id: 'dhamar_ancient', name: 'حكيم ذمار', governorate: 'ذمار', specialty: 'استراتيجيات القتال', health: 108, attack: 84, defense: 80, speed: 74, rarity: 'rare', price: 700, currency: 'coins', description: 'يفكر قبل أن يضرب، وضربته تضع حداً للمعركة', weapon: 'strategy_sword' },
  { id: 'hodeidah_wave', name: 'موج الحديدة', governorate: 'الحديدة', specialty: 'الهجمات المتلاحقة كالأمواج', health: 102, attack: 88, defense: 66, speed: 88, rarity: 'epic', price: 880, currency: 'coins', description: 'هجماته لا تنتهي كأمواج البحر الثائرة', weapon: 'wave_trident' },
  { id: 'rayma_cloud', name: 'غيوم ريمة', governorate: 'ريمة', specialty: 'الضباب والمراوغة', health: 92, attack: 86, defense: 64, speed: 94, rarity: 'rare', price: 720, currency: 'coins', description: 'يختفي في الضباب ويظهر من حيث لا تتوقع', weapon: 'mist_blade' },
  { id: 'mahrah_ancient', name: 'مهري الأصيل', governorate: 'المهرة', specialty: 'الفروسية والرمح البعيد', health: 118, attack: 86, defense: 82, speed: 70, rarity: 'legendary', price: 1600, currency: 'coins', description: 'أصيل من أقصى المهرة يمتطي الخيل العربي', weapon: 'mahri_lance' },
  { id: 'soqotra_mystic', name: 'سحر سقطرى', governorate: 'سقطرى', specialty: 'القوى الغامضة الجزيرية', health: 110, attack: 93, defense: 73, speed: 80, rarity: 'legendary', price: 2500, currency: 'gems', description: 'من الجزيرة الغريبة يحمل أسرار الطبيعة المجهولة', weapon: 'mystic_blade' },
  // Legendary Historical Fighters
  { id: 'maadyakrib', name: 'معد يكرب صاحب الصمصامة', governorate: 'صنعاء', specialty: 'السيف الأسطوري الصمصامة', health: 200, attack: 150, defense: 120, speed: 90, rarity: 'legendary', price: 50, currency: 'gems', description: 'أشهر محارب عربي يحمل السيف الصمصامة الذي لا يُرد', weapon: 'samsamah' },
  { id: 'antar', name: 'عنترة بن شداد اليماني', governorate: 'مأرب', specialty: 'شعر القتال والبطولة', health: 180, attack: 140, defense: 110, speed: 85, rarity: 'legendary', price: 40, currency: 'gems', description: 'فارس شجاع من عصر الجاهلية لا يهاب الموت', weapon: 'antara_sword' },
  { id: 'shams', name: 'شمس بنت ملوك سبأ', governorate: 'مأرب', specialty: 'الحكمة والقيادة القتالية', health: 160, attack: 120, defense: 130, speed: 95, rarity: 'legendary', price: 45, currency: 'gems', description: 'ملكة القتال من حضارة سبأ تقود الجيوش بالحكمة والقوة', weapon: 'queen_sword' },
  { id: 'khaled_ibn_waleed_y', name: 'فارس اليمن الإسلامي', governorate: 'حضرموت', specialty: 'تكتيكات المعارك الإسلامية', health: 170, attack: 135, defense: 115, speed: 80, rarity: 'legendary', price: 35, currency: 'gems', description: 'محارب الإسلام الأول من أرض اليمن المبارك', weapon: 'islamic_sword' },
  // More Epic Fighters
  { id: 'sanaa_sniper', name: 'القناص الصنعاني', governorate: 'صنعاء', specialty: 'الدقة والصواب من بعيد', health: 88, attack: 105, defense: 55, speed: 85, rarity: 'epic', price: 1100, currency: 'coins', description: 'لا يخطئ هدفه مهما بعد', weapon: 'long_bow' },
  { id: 'aden_pirate', name: 'قرصان عدن', governorate: 'عدن', specialty: 'خداع وضربات مزدوجة', health: 95, attack: 98, defense: 62, speed: 91, rarity: 'epic', price: 980, currency: 'coins', description: 'مارق البحر الأحمر يضرب ضربتين بسيفين', weapon: 'dual_swords' },
  { id: 'taiz_berserker', name: 'مجنون تعز', governorate: 'تعز', specialty: 'الهجوم بلا توقف', health: 110, attack: 110, defense: 50, speed: 82, rarity: 'epic', price: 1050, currency: 'coins', description: 'لا يعرف التراجع، يهاجم حتى آخر رمق', weapon: 'berserk_axe' },
  { id: 'hadramout_assassin', name: 'فتاك حضرموت', governorate: 'حضرموت', specialty: 'الضربة القاضية الواحدة', health: 80, attack: 120, defense: 45, speed: 98, rarity: 'epic', price: 1200, currency: 'coins', description: 'ضربة واحدة تنهي المعركة إن أصابت', weapon: 'assassin_dagger' },
  { id: 'marib_titan', name: 'تيتان مأرب', governorate: 'مأرب', specialty: 'الضربات الأرضية المزلزلة', health: 180, attack: 95, defense: 110, speed: 45, rarity: 'legendary', price: 2800, currency: 'coins', description: 'ضربته تهز الأرض وتذعر الجيوش', weapon: 'titan_hammer' },
  { id: 'ibb_monk', name: 'راهب إب المقاتل', governorate: 'إب', specialty: 'القتال باليدين الفارغتين', health: 115, attack: 85, defense: 90, speed: 88, rarity: 'rare', price: 750, currency: 'coins', description: 'تعلم فنون القتال الروحية لا يحمل سلاحاً', weapon: 'bare_hands' },
  { id: 'dhale_guardian', name: 'حارس الضالع', governorate: 'الضالع', specialty: 'حماية الحلفاء في المعركة', health: 135, attack: 72, defense: 105, speed: 65, rarity: 'rare', price: 800, currency: 'coins', description: 'يضحي بنفسه لحماية رفاقه في المعركة', weapon: 'guardian_shield' },
  { id: 'lahj_whirlwind', name: 'إعصار لحج', governorate: 'لحج', specialty: 'الدوران والضربات الدائرية', health: 105, attack: 90, defense: 70, speed: 90, rarity: 'rare', price: 780, currency: 'coins', description: 'يدور كالإعصار ويحصد كل من حوله', weapon: 'whirlwind_sword' },
  { id: 'abyan_thunder', name: 'رعد أبين', governorate: 'أبين', specialty: 'الصواعق والضربات الكهربائية', health: 100, attack: 95, defense: 65, speed: 85, rarity: 'epic', price: 950, currency: 'coins', description: 'ضرباته كالصواعق في السرعة والقوة', weapon: 'thunder_blade' },
  { id: 'shabwah_nomad', name: 'بدوي شبوة', governorate: 'شبوة', specialty: 'القتال البدوي التقليدي', health: 112, attack: 80, defense: 82, speed: 78, rarity: 'rare', price: 650, currency: 'coins', description: 'ابن الصحراء الحر لا يعرف القيود', weapon: 'bedouin_sword' },
  { id: 'jawf_archer', name: 'رامي الجوف', governorate: 'الجوف', specialty: 'الرمي بالقوس من بعيد', health: 85, attack: 102, defense: 58, speed: 88, rarity: 'epic', price: 920, currency: 'coins', description: 'نادراً ما تفوته سهمه مهما بعد الهدف', weapon: 'ancient_bow' },
  { id: 'saada_defender', name: 'مدافع صعدة الحديدي', governorate: 'صعدة', specialty: 'الصمود تحت الضغط الشديد', health: 155, attack: 75, defense: 105, speed: 55, rarity: 'legendary', price: 2400, currency: 'coins', description: 'من أرض المقاومة جاء لا يستسلم أبداً', weapon: 'defender_shield' },
  { id: 'hodeidah_fisherman', name: 'صياد البحر الحديدي', governorate: 'الحديدة', specialty: 'الشبكة والخطاف في القتال', health: 108, attack: 88, defense: 72, speed: 80, rarity: 'rare', price: 700, currency: 'coins', description: 'يصطاد خصومه كما يصطاد السمك بدقة وحنكة', weapon: 'fisherman_hook' },
  { id: 'mahwit_ghost', name: 'شبح المحويت', governorate: 'المحويت', specialty: 'الاختفاء والظهور المفاجئ', health: 90, attack: 97, defense: 60, speed: 96, rarity: 'epic', price: 990, currency: 'coins', description: 'يختفي ثم يظهر في اللحظة الأخطر', weapon: 'ghost_blade' },
];

// Famous Swords & Weapons
export const WEAPONS = [
  // Basic Weapons
  { id: 'janbiya_basic', name: 'الجنبية اليمنية', type: 'melee', attack: 10, price: 0, currency: 'coins', rarity: 'common', description: 'الجنبية التقليدية اليمنية، سلاح الأجداد الأصيل', icon: 'sports-kabaddi' },
  { id: 'khunjar', name: 'الخنجر اليمني', type: 'melee', attack: 18, price: 200, currency: 'coins', rarity: 'common', description: 'خنجر صنعاني تقليدي مزخرف بالفضة', icon: 'sports-kabaddi' },
  // Swords - Historical & Famous
  { id: 'samsamah', name: 'الصمصامة - سيف معد يكرب', type: 'melee', attack: 100, price: 30, currency: 'gems', rarity: 'legendary', description: 'أشهر سيف في التاريخ العربي لمعد يكرب، سيف لا يُرد ولا يُكسر', icon: 'auto-fix-high' },
  { id: 'dhulfiqar', name: 'ذو الفقار', type: 'melee', attack: 90, price: 25, currency: 'gems', rarity: 'legendary', description: 'السيف الأسطوري ذو الفقار، معروف بشقيه الحادين', icon: 'auto-fix-high' },
  { id: 'hatef', name: 'سيف الهاتف', type: 'melee', attack: 75, price: 18, currency: 'gems', rarity: 'legendary', description: 'من أشهر سيوف الجاهلية يُقال إنه يتكلم في المعركة', icon: 'auto-fix-high' },
  { id: 'qadhib', name: 'القضيب اليماني', type: 'melee', attack: 60, price: 2000, currency: 'coins', rarity: 'epic', description: 'سيف يمني أصيل من اليمن السعيد الخالد', icon: 'auto-fix-high' },
  { id: 'ma_thur', name: 'سيف مأثور', type: 'melee', attack: 50, price: 1500, currency: 'coins', rarity: 'epic', description: 'سيف يمني تاريخي موروث من الأجداد الأوائل', icon: 'auto-fix-high' },
  { id: 'rusub', name: 'الرسوب اليمني', type: 'melee', attack: 45, price: 1200, currency: 'coins', rarity: 'epic', description: 'من أشهر السيوف اليمنية الحديدة', icon: 'auto-fix-high' },
  { id: 'lahhaz', name: 'اللحاظ', type: 'melee', attack: 40, price: 900, currency: 'coins', rarity: 'rare', description: 'سيف يمني حاد كالحلاق البارع', icon: 'auto-fix-high' },
  // Janbiya Upgrades
  { id: 'janbiya_silver', name: 'الجنبية الفضية', type: 'melee', attack: 25, price: 400, currency: 'coins', rarity: 'common', description: 'جنبية بمقبض فضي نفيس من أسواق صنعاء', icon: 'sports-kabaddi' },
  { id: 'janbiya_gold', name: 'الجنبية الذهبية', type: 'melee', attack: 40, price: 800, currency: 'coins', rarity: 'rare', description: 'جنبية ملكية بمقبض ذهبي خالص', icon: 'sports-kabaddi' },
  { id: 'janbiya_royal', name: 'الجنبية الأسطورية', type: 'melee', attack: 65, price: 15, currency: 'gems', rarity: 'legendary', description: 'جنبية أسطورية مرصعة بالألماس والذهب الخالص', icon: 'sports-kabaddi' },
  // Spears & Range
  { id: 'spear_ancient', name: 'رمح سبأ القديم', type: 'range', attack: 35, price: 800, currency: 'coins', rarity: 'rare', description: 'رمح تاريخي من عهد مملكة سبأ المجيدة', icon: 'track-changes' },
  { id: 'bow_desert', name: 'قوس الصحراء', type: 'range', attack: 30, price: 600, currency: 'coins', rarity: 'common', description: 'قوس حضرمي بسهام لا تخطئ الهدف', icon: 'track-changes' },
  { id: 'bow_ancient', name: 'قوس معين الأثري', type: 'range', attack: 55, price: 1800, currency: 'coins', rarity: 'epic', description: 'قوس من حضارة معين القديمة يصيب من مسافة بعيدة', icon: 'track-changes' },
  { id: 'lance_mahri', name: 'رمح مهري الفارس', type: 'range', attack: 48, price: 1400, currency: 'coins', rarity: 'epic', description: 'رمح الفارس المهري الطويل المعروف بدقة الإصابة', icon: 'track-changes' },
  // Armor & Defense
  { id: 'armor_leather', name: 'درع الجلد اليمني', type: 'armor', defense: 15, price: 300, currency: 'coins', rarity: 'common', description: 'درع جلدي تقليدي من جلود الثيران اليمنية', icon: 'security' },
  { id: 'armor_steel', name: 'درع الصلب', type: 'armor', defense: 35, price: 1200, currency: 'coins', rarity: 'rare', description: 'درع صلب يصد الضربات المتوسطة', icon: 'security' },
  { id: 'armor_epic', name: 'درع البطولة', type: 'armor', defense: 60, price: 2500, currency: 'coins', rarity: 'epic', description: 'درع الأبطال المصنوع من أجود الفولاذ اليمني', icon: 'security' },
  { id: 'armor_legendary', name: 'درع الأسطورة', type: 'armor', defense: 90, price: 20, currency: 'gems', rarity: 'legendary', description: 'درع لا يخترقه سيف أو رمح', icon: 'security' },
];

export const UPGRADE_PACKAGES = [
  { id: 'coins_500', label: '500 عملة ذهبية', amount: 500, type: 'coins', price_yer: 500, price_sar: 5, price_usd: 2, icon: '🪙', badge: '' },
  { id: 'coins_1500', label: '1500 عملة ذهبية', amount: 1500, type: 'coins', price_yer: 1200, price_sar: 10, price_usd: 3, icon: '🪙', badge: 'الأفضل' },
  { id: 'coins_5000', label: '5000 عملة ذهبية', amount: 5000, type: 'coins', price_yer: 3500, price_sar: 25, price_usd: 7, icon: '🪙', badge: 'الأوفر' },
  { id: 'gems_10', label: '10 جواهر نادرة', amount: 10, type: 'gems', price_yer: 1000, price_sar: 10, price_usd: 3, icon: '💎', badge: '' },
  { id: 'gems_50', label: '50 جواهر نادرة', amount: 50, type: 'gems', price_yer: 4000, price_sar: 35, price_usd: 10, icon: '💎', badge: 'الأشهر' },
  { id: 'gems_200', label: '200 جواهر نادرة', amount: 200, type: 'gems', price_yer: 13000, price_sar: 100, price_usd: 28, icon: '💎', badge: 'VIP' },
  { id: 'vip_month', label: 'اشتراك VIP شهري', amount: 1, type: 'vip', price_yer: 5000, price_sar: 40, price_usd: 11, icon: '👑', badge: 'مميز' },
];
