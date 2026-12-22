import type { Locale } from "@/lib/format";

// Every sentence the bot says, in both languages (F23). Replies are built in
// bot/replies.ts; this file holds only words, so a translation fix touches nothing else.
export const texts = {
  uz: {
    welcome: "Savdo markazi botiga xush kelibsiz! Do'kon nomini yozing yoki tugmani tanlang.",
    findPrompt: "Do'kon nomini yoki bo'limini yozing, masalan: «poyabzal».",
    notFound: "Bunday do'kon topilmadi. Boshqacha yozib ko'ring yoki saytda qidiring.",
    manyFound: "Bir nechta do'kon topildi. Keraklisini tanlang:",
    floor: "Qavat",
    where: "Joyi",
    hours: "Ish vaqti",
    phone: "Telefon",
    openOnMap: "🗺 Xaritada ko'rish",
    btnFind: "🔎 Do'kon topish",
    btnMap: "🗺 Qavatlar xaritasi",
    btnPromotions: "🏷 Aksiyalar",
    btnSections: "📂 Bo'limlar",
    btnWebApp: "🌐 Saytni ochish",
    btnHours: "🕙 Ish vaqti",
    btnAddress: "📍 Manzil",
    btnContact: "📞 Aloqa",
    btnLanguage: "🌐 Русский",
    mallHours: "Markazning ish vaqti",
    mallAddress: "Manzil",
    mallPhone: "Telefon",
    mallTelegram: "Telegram",
    unknown: "Bu ma'lumot hozircha kiritilmagan.",
    error: "Xatolik yuz berdi. Birozdan keyin qayta urinib ko'ring.",
    privacy:
      "Maxfiylik\n\n" +
      "Xaridor sifatida sizdan ism, telefon yoki ro'yxatdan o'tish so'ralmaydi. Yozgan do'kon nomingiz saqlanmaydi.\n\n" +
      "Do'konchi sifatida: faqat Telegram ID raqamingiz va rozilik bergan vaqtingiz saqlanadi (telefon saqlanmaydi), " +
      "aksiya yuborish huquqi uchun. Ma'lumot Germaniyadagi (Frankfurt) serverda turadi. " +
      "Huquq olinsa yoki /delete yuborsangiz, ma'lumot o'chiriladi.\n\n" +
      "Qonun: O'zbekiston Respublikasining «Shaxsga doir ma'lumotlar to'g'risida»gi ZRU-547-sonli Qonuni.",
    deleteNothing: "Sizning ma'lumotingiz saqlanmagan: o'chiradigan narsa yo'q.",
    deleteAsk:
      "Do'konchi sifatida saqlangan ma'lumotingiz (Telegram ID va rozilik vaqti) o'chiriladi va aksiya yuborish huquqingiz yo'qoladi. Davom etamizmi?",
    deleteYes: "Ha, o'chirish",
    deleteNo: "Yo'q, qoldirish",
    deleted: "Ma'lumotingiz o'chirildi.",
    deleteCancelled: "Bekor qilindi. Hech narsa o'chirilmadi.",
    consentAsk:
      "Do'kon vakili sifatida aksiya yuborish uchun Telegram ID raqamingiz va rozilik vaqtingiz saqlanadi (telefon saqlanmaydi). " +
      "Ma'lumot Frankfurtdagi serverda turadi, /delete bilan o'chirasiz. Qonun: ZRU-547. Rozimisiz?",
    consentYes: "Roziman",
    consentNo: "Rad etaman",
    consentOk: "Rahmat! Endi aksiya yuborishingiz mumkin: /promo",
    consentRefused: "Tushunarli. Hech narsa saqlanmadi.",
    inviteBad: "Taklif havolasi yaroqsiz: u ishlatilgan yoki muddati o'tgan. Markaz ma'muriyatidan yangisini so'rang.",
    alreadyTenant: "Siz allaqachon do'kon vakili sifatida ulangansiz, taklif havolasi endi kerak emas. Aksiya yuborish: /promo",
    notTenant: "Aksiya yuborish faqat do'kon vakillari uchun. Taklif havolasi kerak.",
    promoHelp:
      "Aksiya yuborish: /promo yozing, keyingi qatordan shartini, OXIRGI qatorga tugash sanasini (KK.OO.YYYY). Rasm qo'shsangiz, shu matnni rasm izohiga yozing.\n\n" +
      "Masalan:\n/promo\nBarcha poyabzalga 20% chegirma\n31.12.2026",
    promoDate: "Oxirgi qatorda sana KK.OO.YYYY ko'rinishida bo'lishi kerak, masalan 31.12.2026.",
    promoPast: "Tugash sanasi o'tib ketgan.",
    promoFar: "Muddat bir yildan oshmasligi kerak.",
    promoLong: "Shart juda uzun (ko'pi bilan 1000 belgi).",
    promoPhotoBad: "Rasm yuklanmadi yoki 5 MB dan katta. Boshqa rasm yuboring.",
    promoLimit: "Tekshiruvda 5 ta aksiyangiz bor. Biri ko'rib chiqilgach yangisini yuboring.",
    promoSent: "Aksiya qabul qilindi. Kontent-menejer tasdiqlagach saytda chiqadi.",
  },
  ru: {
    welcome: "Добро пожаловать в бот торгового центра! Напишите название магазина или выберите кнопку.",
    findPrompt: "Напишите название магазина или раздела, например: «обувь».",
    notFound: "Такой магазин не найден. Попробуйте написать иначе или поищите на сайте.",
    manyFound: "Найдено несколько магазинов. Выберите нужный:",
    floor: "Этаж",
    where: "Расположение",
    hours: "Время работы",
    phone: "Телефон",
    openOnMap: "🗺 Показать на карте",
    btnFind: "🔎 Найти магазин",
    btnMap: "🗺 Карта этажей",
    btnPromotions: "🏷 Акции",
    btnSections: "📂 Разделы",
    btnWebApp: "🌐 Открыть сайт",
    btnHours: "🕙 Время работы",
    btnAddress: "📍 Адрес",
    btnContact: "📞 Контакты",
    btnLanguage: "🌐 O'zbekcha",
    mallHours: "Время работы центра",
    mallAddress: "Адрес",
    mallPhone: "Телефон",
    mallTelegram: "Telegram",
    unknown: "Эта информация пока не заполнена.",
    error: "Произошла ошибка. Попробуйте чуть позже.",
    privacy:
      "Конфиденциальность\n\n" +
      "У покупателя мы не спрашиваем имя, телефон или регистрацию. Название, которое вы пишете, не сохраняется.\n\n" +
      "У арендатора сохраняются только Telegram ID и время согласия (телефон не сохраняется) " +
      "для права отправлять акции. Данные хранятся на сервере в Германии (Франкфурт). " +
      "Если право отозвано или вы отправите /delete, данные удаляются.\n\n" +
      "Закон: Закон Республики Узбекистан «О персональных данных» № ЗРУ-547.",
    deleteNothing: "Ваших данных у нас нет: удалять нечего.",
    deleteAsk:
      "Сохранённые данные арендатора (Telegram ID и время согласия) будут удалены, и право отправлять акции пропадёт. Продолжить?",
    deleteYes: "Да, удалить",
    deleteNo: "Нет, оставить",
    deleted: "Ваши данные удалены.",
    deleteCancelled: "Отменено. Ничего не удалено.",
    consentAsk:
      "Чтобы отправлять акции от имени магазина, сохраняются ваш Telegram ID и время согласия (телефон не сохраняется). " +
      "Данные хранятся во Франкфурте, удалить можно командой /delete. Закон: ЗРУ-547. Согласны?",
    consentYes: "Согласен",
    consentNo: "Отказываюсь",
    consentOk: "Спасибо! Теперь можно отправлять акции: /promo",
    consentRefused: "Понятно. Ничего не сохранено.",
    inviteBad: "Ссылка-приглашение недействительна: она уже использована или истекла. Попросите новую у администрации центра.",
    alreadyTenant: "Вы уже подключены как представитель магазина, ссылка-приглашение больше не нужна. Отправить акцию: /promo",
    notTenant: "Отправлять акции могут только представители магазинов. Нужна ссылка-приглашение.",
    promoHelp:
      "Чтобы отправить акцию, напишите /promo, со следующей строки условия, в ПОСЛЕДНЕЙ строке дату окончания (ДД.ММ.ГГГГ). Если есть фото, напишите этот текст в подписи к фото.\n\n" +
      "Пример:\n/promo\nСкидка 20% на всю обувь\n31.12.2026",
    promoDate: "В последней строке нужна дата в виде ДД.ММ.ГГГГ, например 31.12.2026.",
    promoPast: "Дата окончания уже прошла.",
    promoFar: "Срок не должен превышать одного года.",
    promoLong: "Условия слишком длинные (не более 1000 символов).",
    promoPhotoBad: "Фото не загрузилось или больше 5 МБ. Отправьте другое.",
    promoLimit: "У вас уже 5 акций на проверке. Отправьте новую, когда одну рассмотрят.",
    promoSent: "Акция принята. Появится на сайте после подтверждения контент-менеджером.",
  },
} satisfies Record<Locale, Record<string, string>>;

export type Texts = (typeof texts)["uz"];
