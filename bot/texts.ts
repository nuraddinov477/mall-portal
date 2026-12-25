import type { Locale } from "@/lib/format";

// Every sentence the bot says, in both languages (F23). Replies are built in
// bot/replies.ts; this file holds only words, so a translation fix touches nothing else.
// privacy and consentAsk say the same as the site's privacy page ("Privacy" in
// messages/*.json), sentence by sentence; tests/bot-privacy.test.ts compares them.
export const texts = {
  uz: {
    welcome: "Savdo markazi botiga xush kelibsiz! Do'kon nomini yozing yoki tugmani tanlang.",
    findPrompt: "Do'kon nomini yoki bo'limini yozing, masalan: «poyabzal».",
    notFound: "Bunday do'kon topilmadi. Boshqacha yozib ko'ring yoki saytda qidiring.",
    similarFound: "Bunday do'kon topilmadi. Balki shuni qidirgandirsiz:",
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
      "Botdan foydalanish uchun ism, telefon raqami yoki ro'yxatdan o'tish kerak emas.\n\n" +
      "Telegram botga yozgan odam\n" +
      "• Telegram ID raqamingiz va nechta xabar yuborganingiz. Botga yozgan qidiruv matningiz saqlanmaydi.\n" +
      "Nega: Bir daqiqada juda ko'p xabar yuborilsa, to'xtatish uchun.\n" +
      "Qancha saqlanadi: 1 kun. Shundan keyingi birinchi so'rovda o'chiriladi.\n\n" +
      "Do'kon vakili\n" +
      "• Telegram ID raqamingiz, rozilik bergan vaqtingiz, do'koningiz va markaz xodimi yozgan ismingiz. Telefon raqamingiz so'ralmaydi.\n" +
      "Nega: Aksiyani haqiqatan do'kon vakili yuborganini bilish uchun.\n" +
      "Qancha saqlanadi: Huquqingiz olib tashlanguncha yoki botga /delete yuborguningizcha.\n\n" +
      "• Yuborgan aksiyangiz: matni, rasmi va muddati. Tasdiqlansa, saytda hammaga ko'rinadi.\n" +
      "Nega: Aksiyani saytda ko'rsatish uchun.\n" +
      "Qancha saqlanadi: Muddat belgilanmagan. Ma'lumotingiz o'chirilsa, aksiya qoladi, lekin sizga bog'lanmaydi.\n\n" +
      "• O'zgarishlar jurnalida: qaysi do'konga vakil qo'shilgani yoki olib tashlangani va rozilik vaqti. Ism va Telegram ID jurnalga yozilmaydi.\n" +
      "Nega: Kim nimani o'zgartirganini tekshirish uchun.\n" +
      "Qancha saqlanadi: Muddat belgilanmagan.\n\n" +
      "Baza Germaniyada, Frankfurt shahridagi Supabase serverida. " +
      "Do'kon vakili botga /delete yuboradi, Telegram ID, ism va rozilik yozuvi darrov o'chadi.\n\n" +
      "Qonun: O'zbekiston Respublikasining «Shaxsga doir ma'lumotlar to'g'risida»gi ZRU-547-sonli Qonuni.",
    deleteNothing:
      "Do'kon vakili sifatida ma'lumotingiz saqlanmagan: o'chiradigan narsa yo'q. Botga yozgan har bir odam kabi, Telegram ID raqamingiz xabarlar sonini cheklash uchun 1 kun saqlanadi, keyin o'zi o'chadi.",
    deleteAsk:
      "Do'kon vakili sifatida saqlangan ma'lumotingiz (Telegram ID, ism va rozilik vaqti) o'chiriladi va aksiya yuborish huquqingiz yo'qoladi. Xabarlar sonini cheklash uchun Telegram ID raqamingiz yana 1 kun saqlanadi, keyin o'zi o'chadi. Davom etamizmi?",
    deleteYes: "Ha, o'chirish",
    deleteNo: "Yo'q, qoldirish",
    deleted: "Ma'lumotingiz o'chirildi.",
    deleteCancelled: "Bekor qilindi. Hech narsa o'chirilmadi.",
    consentAsk:
      "Do'kon vakili sifatida aksiya yuborish uchun roziligingiz kerak. Nima saqlanadi:\n\n" +
      "• Telegram ID raqamingiz, rozilik bergan vaqtingiz, do'koningiz va markaz xodimi yozgan ismingiz. Telefon raqamingiz so'ralmaydi.\n" +
      "Nega: Aksiyani haqiqatan do'kon vakili yuborganini bilish uchun.\n" +
      "Qancha saqlanadi: Huquqingiz olib tashlanguncha yoki botga /delete yuborguningizcha.\n\n" +
      "• Yuborgan aksiyangiz: matni, rasmi va muddati. Tasdiqlansa, saytda hammaga ko'rinadi.\n" +
      "Nega: Aksiyani saytda ko'rsatish uchun.\n" +
      "Qancha saqlanadi: Muddat belgilanmagan. Ma'lumotingiz o'chirilsa, aksiya qoladi, lekin sizga bog'lanmaydi.\n\n" +
      "• O'zgarishlar jurnalida: qaysi do'konga vakil qo'shilgani yoki olib tashlangani va rozilik vaqti. Ism va Telegram ID jurnalga yozilmaydi.\n" +
      "Nega: Kim nimani o'zgartirganini tekshirish uchun.\n" +
      "Qancha saqlanadi: Muddat belgilanmagan.\n\n" +
      "Rozi bo'lmasangiz ham, botga yozgan har bir odam kabi:\n" +
      "• Telegram ID raqamingiz va nechta xabar yuborganingiz. Botga yozgan qidiruv matningiz saqlanmaydi.\n" +
      "Nega: Bir daqiqada juda ko'p xabar yuborilsa, to'xtatish uchun.\n" +
      "Qancha saqlanadi: 1 kun. Shundan keyingi birinchi so'rovda o'chiriladi.\n\n" +
      "Baza Germaniyada, Frankfurt shahridagi Supabase serverida. " +
      "Do'kon vakili botga /delete yuboradi, Telegram ID, ism va rozilik yozuvi darrov o'chadi.\n\n" +
      "Qonun: O'zbekiston Respublikasining «Shaxsga doir ma'lumotlar to'g'risida»gi ZRU-547-sonli Qonuni.\n\n" +
      "Rozimisiz?",
    consentYes: "Roziman",
    consentNo: "Rad etaman",
    consentOk: "Rahmat! Endi aksiya yuborishingiz mumkin: /promo",
    consentRefused: "Tushunarli. Siz do'kon vakili sifatida ulanmadingiz.",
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
    similarFound: "Такой магазин не найден. Возможно, вы искали:",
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
      "Чтобы пользоваться ботом, не нужны имя, номер телефона или регистрация.\n\n" +
      "Тот, кто пишет Telegram-боту\n" +
      "• Ваш Telegram ID и количество сообщений. Текст поиска, который вы пишете боту, не сохраняется.\n" +
      "Зачем: Чтобы остановить слишком частые сообщения в течение минуты.\n" +
      "Сколько хранится: 1 день. Удаляется при первом запросе после этого срока.\n\n" +
      "Представитель магазина\n" +
      "• Ваш Telegram ID, время согласия, ваш магазин и имя, которое записал сотрудник центра. Номер телефона мы не спрашиваем.\n" +
      "Зачем: Чтобы знать, что акцию действительно отправил представитель магазина.\n" +
      "Сколько хранится: Пока у вас не заберут доступ или пока вы не отправите боту /delete.\n\n" +
      "• Отправленная вами акция: текст, фото и срок. После одобрения её видят все посетители сайта.\n" +
      "Зачем: Чтобы показать акцию на сайте.\n" +
      "Сколько хранится: Срок не установлен. Если ваши данные удалены, акция остаётся, но уже не связана с вами.\n\n" +
      "• В журнале изменений: в какой магазин добавили или у какого убрали представителя и время согласия. Имя и Telegram ID в журнал не записываются.\n" +
      "Зачем: Чтобы проверить, кто что изменил.\n" +
      "Сколько хранится: Срок не установлен.\n\n" +
      "База находится в Германии, на сервере Supabase во Франкфурте. " +
      "Представитель магазина отправляет боту /delete: Telegram ID, имя и запись о согласии сразу удаляются.\n\n" +
      "Закон: Закон Республики Узбекистан «О персональных данных» № ЗРУ-547.",
    deleteNothing:
      "Как у представителя магазина ваших данных у нас нет: удалять нечего. Как и у каждого, кто пишет боту, ваш Telegram ID хранится 1 день для ограничения числа сообщений, потом удаляется сам.",
    deleteAsk:
      "Ваши данные представителя магазина (Telegram ID, имя и время согласия) будут удалены, и право отправлять акции пропадёт. Для ограничения числа сообщений ваш Telegram ID хранится ещё 1 день, потом удаляется сам. Продолжить?",
    deleteYes: "Да, удалить",
    deleteNo: "Нет, оставить",
    deleted: "Ваши данные удалены.",
    deleteCancelled: "Отменено. Ничего не удалено.",
    consentAsk:
      "Чтобы отправлять акции как представитель магазина, нужно ваше согласие. Что сохраняется:\n\n" +
      "• Ваш Telegram ID, время согласия, ваш магазин и имя, которое записал сотрудник центра. Номер телефона мы не спрашиваем.\n" +
      "Зачем: Чтобы знать, что акцию действительно отправил представитель магазина.\n" +
      "Сколько хранится: Пока у вас не заберут доступ или пока вы не отправите боту /delete.\n\n" +
      "• Отправленная вами акция: текст, фото и срок. После одобрения её видят все посетители сайта.\n" +
      "Зачем: Чтобы показать акцию на сайте.\n" +
      "Сколько хранится: Срок не установлен. Если ваши данные удалены, акция остаётся, но уже не связана с вами.\n\n" +
      "• В журнале изменений: в какой магазин добавили или у какого убрали представителя и время согласия. Имя и Telegram ID в журнал не записываются.\n" +
      "Зачем: Чтобы проверить, кто что изменил.\n" +
      "Сколько хранится: Срок не установлен.\n\n" +
      "Даже если вы не согласны, как и у каждого, кто пишет боту:\n" +
      "• Ваш Telegram ID и количество сообщений. Текст поиска, который вы пишете боту, не сохраняется.\n" +
      "Зачем: Чтобы остановить слишком частые сообщения в течение минуты.\n" +
      "Сколько хранится: 1 день. Удаляется при первом запросе после этого срока.\n\n" +
      "База находится в Германии, на сервере Supabase во Франкфурте. " +
      "Представитель магазина отправляет боту /delete: Telegram ID, имя и запись о согласии сразу удаляются.\n\n" +
      "Закон: Закон Республики Узбекистан «О персональных данных» № ЗРУ-547.\n\n" +
      "Согласны?",
    consentYes: "Согласен",
    consentNo: "Отказываюсь",
    consentOk: "Спасибо! Теперь можно отправлять акции: /promo",
    consentRefused: "Понятно. Вы не подключены как представитель магазина.",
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
