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
  },
} satisfies Record<Locale, Record<string, string>>;

export type Texts = (typeof texts)["uz"];
