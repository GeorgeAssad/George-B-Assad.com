/* About, How it works, the policy pages and the "something went wrong" pages. */

import { pair } from "../pair";

export const about = pair(
  {
    metaTitle: "About",
    metaDescription: "SuperCars makes car posters on 7 mm board: one car, one clean design, in black or white. Made to order, for people who love cars.",
    title: "Made for people who love cars.",
    lead: "We put the cars we dream about on the wall, the way they deserve: big, clean and done properly.",
    beliefs: [
      { title: "The car is the design.", body: "No frames, no effects, no slogans. One car, its name, and the figures that matter, with room to breathe." },
      { title: "A piece, not a sheet of paper.", body: "Every poster is printed on a 7 mm board. It has weight, an edge and a shadow on your wall." },
      { title: "Every car deserves one.", body: "A legend like the F40 or the car in your garage. If it is not in our list, tell us, and we make it." },
    ],
    proof: { cars: "cars on the wall", brands: "brands", sizes: "sizes, black or white", board: "board, printed to order", boardValue: "7 mm" },
    brandsTitle: "On our wall today",
    note: "This shop is still a prototype: no real payments, and company details will be added here when they are real. Vehicle names only say which car is shown. SuperCars is not affiliated with any manufacturer.",
  },
  {
    metaTitle: "مين نحنا",
    metaDescription: "SuperCars بتعمل بوسترات سيارات على لوح سماكة 7 ملم: سيارة وحدة، تصميم نضيف، بالأسود أو الأبيض. عالطلب، لناس بتحب السيارات.",
    title: "معمول لناس بتعشق السيارات.",
    lead: "منعلّق سيارات أحلامنا عالحيط متل ما بتستاهل: كبيرة، نضيفة، ومشغولة صح.",
    beliefs: [
      { title: "السيارة هي التصميم.", body: "بلا براويظ ولا مؤثرات ولا شعارات. سيارة وحدة، اسمها، والأرقام المهمة، ومساحة لتتنفّس." },
      { title: "قطعة فنية، مو ورقة.", body: "كل بوستر مطبوع على لوح 7 ملم. إله وزن وحافة وظل على حيطك." },
      { title: "كل سيارة بتستاهل.", body: "أسطورة متل F40 أو السيارة يلي بكراجك. إذا مو بقائمتنا، قلّنا ومنعملها." },
    ],
    proof: { cars: "سيارة عالحيط", brands: "ماركة", sizes: "قياسات، أسود أو أبيض", board: "لوح، بينطبع عالطلب", boardValue: "7 ملم" },
    brandsTitle: "على حيطنا اليوم",
    note: "المتجر لسا نسخة تجريبية: ما في دفع حقيقي، ومعلومات الشركة بتنضاف هون لما تصير جاهزة. أسماء السيارات بس لنعرّف شو بالصورة. SuperCars مو تابعة لأي شركة مصنّعة.",
  },
);

export const how = pair(
  {
    metaTitle: "How it works",
    metaDescription: "Pick your car, choose black or white and a size, and we print it on a 7 mm board and bring it to your door.",
    title: "From your screen to your wall.",
    lead: "Four steps. The first two take a minute, the rest is on us.",
    step: (n: number) => `Step ${n}: `,
    one: { title: "Find your car.", body: (n: number) => `${n} cars are ready to order. Yours is not there? Type it in, and we make it.` },
    two: { title: "Black or white. Four sizes.", body: (from: string, to: string) => `From ${from} to ${to}. See them side by side, at their real size, before you choose.` },
    three: { title: "We print it on a board.", body: "7 mm thick, with a solid edge. We check the car, its name and its figures before anything is printed.", alt: "A poster seen from the side: the board is 7 mm thick" },
    four: { title: "It arrives. You hang it.", body: (min: number, max: number) => `At your door in ${min}–${max} business days. You can follow it on the Track order page.`, alt: "A poster hanging in a living room" },
    proof: { from: "posters start at", sizes: "sizes, black or white", shipping: "shipping, tracked to your door", days: "business days to your door" },
    daysValue: (min: number, max: number) => `${min}–${max}`,
  },
  {
    metaTitle: "كيف منشتغل",
    metaDescription: "اختار سيارتك، أسود أو أبيض والقياس، ومنطبعها على لوح 7 ملم ومنوصلها لباب بيتك.",
    title: "من شاشتك لحيطك.",
    lead: "أربع خطوات. أول تنتين بياخدوا دقيقة، والباقي علينا.",
    step: (n: number) => `الخطوة ${n}: `,
    one: { title: "دوّر على سيارتك.", body: (n: number) => `${n} سيارة جاهزة للطلب. سيارتك مو بينهن؟ اكتبها ومنعملها.` },
    two: { title: "أسود أو أبيض. أربع قياسات.", body: (from: string, to: string) => `من ${from} لحد ${to}. شوفهن جنب بعض بحجمهن الحقيقي قبل ما تختار.` },
    three: { title: "منطبعها على لوح.", body: "سماكة 7 ملم بحافة متينة. منتأكد من السيارة واسمها وأرقامها قبل ما نطبع أي شي.", alt: "بوستر من الجنب: سماكة اللوح 7 ملم" },
    four: { title: "بتوصلك وبتعلّقها.", body: (min: number, max: number) => `لباب بيتك خلال من ${min} لـ ${max} أيام شغل. وفيك تتابعها بصفحة «تتبّع طلبك».`, alt: "بوستر معلّق بغرفة القعدة" },
    proof: { from: "البوسترات بتبلّش من", sizes: "قياسات، أسود أو أبيض", shipping: "شحن مع تتبّع لباب بيتك", days: "أيام شغل لتوصلك" },
    daysValue: (min: number, max: number) => `\u2066${min}–${max}\u2069`,
  },
);

export const legal = pair(
  {
    badge: "Placeholder — final text to be added before launch",
    shipping: {
      metaTitle: "Shipping & returns",
      title: "Shipping & returns.",
      intro: "Final shipping and returns information will be confirmed with our fulfilment partner before launch. Nothing here is a binding policy; the figures are the placeholder values used by the demo checkout.",
      ratesTitle: "Demo rates and timing",
      flat: (price: string) => `Flat shipping: ${price} per order`,
      free: "During a free-shipping offer, orders above the amount shown in the banner at the top of the page ship free",
      time: (min: number, max: number) => `Estimated total time including production: ${min}–${max} business days`,
      tracking: "Tracking details appear on your order page (Track order, at the top of every page) once shipped",
      destinationsTitle: "Demo shipping destinations",
      returnsTitle: "Returns and refunds",
      returnsIntro: "The final policy for made-to-order posters will be published before launch. It will cover:",
      returns: ["Damaged or defective items, and how to report them", "Print errors", "How posters of your own car are treated", "Timelines, refunds and who pays for return shipping"],
      questions: "Questions now? Use the support chat (demo assistant) or see",
      questionsLink: "Legal",
      questionsEnd: "for contact placeholders.",
    },
    privacy: {
      metaTitle: "Privacy",
      title: "Privacy.",
      intro: "A full privacy policy will be published before this store takes real orders. Until then, this page describes how the prototype itself behaves.",
      doesTitle: "What this prototype does",
      does: [
        "Your cart and your last few demo orders are kept in your browser's local storage on this device, and your language choice in a small cookie. They are not used to identify you.",
        "The prototype does not run advertising or analytics trackers, and does not collect card details. The checkout is a demonstration.",
        "Details you type into the demo checkout are sent to this site's server to create the demo order. Server logs are designed to leave out personal data.",
        "On “Your own car”, the description you type (brand, model, year, colour and notes) is sent to this site's server. If picture previews are switched on, it is passed to our image provider, ElevenLabs, to make the picture. Please do not write names, addresses or other personal details there.",
      ],
      coverTitle: "What the final policy will cover",
      cover: ["Who is responsible for your data (company details to be added)", "What we collect, why, and the legal basis", "Payment, fulfilment and email providers we share data with", "Retention, security, and your rights", "Cookies and analytics consent"],
    },
    terms: {
      metaTitle: "Terms",
      title: "Terms.",
      intro: "Final terms of sale and use will be added before launch. Nothing on this page is a binding agreement.",
      prototypeTitle: "This is a prototype",
      prototype: "This site demonstrates how ordering will work. No payments are taken, no orders are fulfilled, and prices, delivery times and specifications shown are placeholders.",
      coverTitle: "What the final terms will cover",
      cover: ["Ordering, pricing and payment", "Posters of your own car and content you provide", "Production, delivery and risk of loss", "Cancellations, returns and consumer rights", "Intellectual property and use of vehicle names", "Liability, governing law and contact details"],
    },
    notice: {
      metaTitle: "Legal",
      title: "Legal.",
      intro: "Company and legal information will be added here before launch. We haven't invented any.",
      companyTitle: "Company details",
      rows: { name: "Company name", registration: "Registration number", address: "Registered address", tax: "VAT / tax ID", email: "Contact email" },
      toAdd: "[to be added]",
      vehiclesTitle: "Vehicle names and artwork",
      vehicles: "Vehicle manufacturer and model names are used only to identify the car shown in an artwork. SuperCars is not affiliated with, or endorsed by, any vehicle manufacturer.",
    },
  },
  {
    badge: "نص مؤقت — النص النهائي بينضاف قبل الإطلاق",
    shipping: {
      metaTitle: "الشحن والإرجاع",
      title: "الشحن والإرجاع.",
      intro: "معلومات الشحن والإرجاع النهائية بتتأكد مع شريك التوصيل قبل الإطلاق. ما في شي هون يعتبر سياسة ملزمة؛ الأرقام مؤقتة ومستعملة بالدفع التجريبي.",
      ratesTitle: "الأسعار والمدة التجريبية",
      flat: (price: string) => `شحن بسعر ثابت: ${price} على كل طلب`,
      free: "وقت يكون في عرض شحن مجاني، الطلبات يلي فوق المبلغ المكتوب بأعلى الصفحة شحنها مجاني",
      time: (min: number, max: number) => `المدة المتوقّعة مع التصنيع: من ${min} لـ ${max} أيام شغل`,
      tracking: "تفاصيل التتبّع بتظهر بصفحة طلبك (تتبّع طلبك، بأعلى كل صفحة) بعد الشحن",
      destinationsTitle: "بلدان الشحن التجريبية",
      returnsTitle: "الإرجاع واسترداد المصاري",
      returnsIntro: "السياسة النهائية للبوسترات يلي بتنعمل عالطلب بتنتشر قبل الإطلاق. ورح تشمل:",
      returns: ["القطع المتضرّرة أو يلي فيها عيب، وكيف تبلّغ عنها", "أخطاء الطباعة", "كيف منتعامل مع بوسترات سيارتك الخاصة", "المُهل، واسترداد المصاري، ومين بيدفع شحن الإرجاع"],
      questions: "عندك سؤال هلق؟ استعمل محادثة المساعدة (مساعد تجريبي) أو شوف صفحة",
      questionsLink: "المعلومات القانونية",
      questionsEnd: "لمعلومات التواصل المؤقتة.",
    },
    privacy: {
      metaTitle: "الخصوصية",
      title: "الخصوصية.",
      intro: "سياسة الخصوصية الكاملة بتنتشر قبل ما المتجر يستقبل طلبات حقيقية. لوقتها، هالصفحة بتشرح كيف بتشتغل النسخة التجريبية.",
      doesTitle: "شو بتعمل النسخة التجريبية",
      does: [
        "سلتك وآخر طلباتك التجريبية محفوظين بذاكرة المتصفّح على هالجهاز، واختيارك للغة محفوظ بملف كوكي صغير. ما منستعملهن لنعرف مين إنت.",
        "النسخة التجريبية ما بتشغّل أدوات إعلانات أو تحليل، وما بتجمع بيانات بطاقات. الدفع للتجربة بس.",
        "المعلومات يلي بتكتبها بصفحة الدفع التجريبي بتنبعت لسيرفر الموقع ليعمل الطلب التجريبي. سجلات السيرفر مصمّمة ما تحفظ بيانات شخصية.",
        "بصفحة «سيارتك إنت»، الوصف يلي بتكتبه (الماركة والموديل والسنة واللون والملاحظات) بينبعت لسيرفر الموقع. وإذا كانت المعاينة بالصور مفعّلة، بينبعت لمزوّد الصور ElevenLabs ليعمل الصورة. لو سمحت لا تكتب هنيك أسماء أو عناوين أو أي معلومات شخصية.",
      ],
      coverTitle: "شو رح تشمل السياسة النهائية",
      cover: ["مين المسؤول عن بياناتك (معلومات الشركة بتنضاف)", "شو منجمع، وليش، والأساس القانوني", "مزوّدي الدفع والتوصيل والإيميل يلي منشارك معهن البيانات", "مدة الحفظ، والحماية، وحقوقك", "الكوكيز والموافقة على التحليل"],
    },
    terms: {
      metaTitle: "الشروط",
      title: "الشروط.",
      intro: "شروط البيع والاستخدام النهائية بتنضاف قبل الإطلاق. ما في شي بهالصفحة يعتبر اتفاق ملزم.",
      prototypeTitle: "هاي نسخة تجريبية",
      prototype: "هالموقع بيعرض كيف رح يصير الطلب. ما منقبض مصاري، وما منجهّز طلبات، والأسعار ومدة التوصيل والمواصفات المعروضة مؤقتة.",
      coverTitle: "شو رح تشمل الشروط النهائية",
      cover: ["الطلب والأسعار والدفع", "بوسترات سيارتك الخاصة والمحتوى يلي بتبعته", "التصنيع والتوصيل ومسؤولية الضياع", "الإلغاء والإرجاع وحقوق المستهلك", "الملكية الفكرية واستعمال أسماء السيارات", "المسؤولية والقانون المطبّق ومعلومات التواصل"],
    },
    notice: {
      metaTitle: "معلومات قانونية",
      title: "معلومات قانونية.",
      intro: "معلومات الشركة والمعلومات القانونية بتنضاف هون قبل الإطلاق. ما اخترعنا شي منها.",
      companyTitle: "معلومات الشركة",
      rows: { name: "اسم الشركة", registration: "رقم التسجيل", address: "العنوان المسجّل", tax: "الرقم الضريبي", email: "إيميل التواصل" },
      toAdd: "[بينضاف بعدين]",
      vehiclesTitle: "أسماء السيارات والتصاميم",
      vehicles: "أسماء الشركات والموديلات مستعملة بس لنعرّف بالسيارة الظاهرة بالتصميم. SuperCars مو تابعة لأي شركة سيارات ولا معتمدة منها.",
    },
  },
);

export const system = pair(
  {
    notFoundTitle: "Off the map.",
    notFoundBody: "We couldn't find that page. It may have moved, or the link may be wrong.",
    home: "Back to home",
    errorTitle: "Something slipped.",
    errorBody: "We hit a problem loading this page. Nothing has been charged. Please try again.",
    fatalBody: "We hit an unexpected problem. Nothing has been charged. Please try again.",
    reference: (id: string) => `Reference: ${id}`,
  },
  {
    notFoundTitle: "ضعنا شوي.",
    notFoundBody: "ما لقينا هالصفحة. يمكن تغيّر مكانها، أو الرابط غلط.",
    home: "عالصفحة الرئيسية",
    errorTitle: "صار خطأ.",
    errorBody: "ما قدرنا نحمّل الصفحة. ما انسحب منك شي. جرّب كمان مرة.",
    fatalBody: "صار خطأ ما كنا متوقعينه. ما انسحب منك شي. جرّب كمان مرة.",
    reference: (id: string) => `رقم المرجع: ${id}`,
  },
);

/** The demo checkout's destinations, by country code. */
export const countries = pair<Record<string, string>>(
  {},
  {
    AT: "النمسا", BE: "بلجيكا", CH: "سويسرا", CZ: "التشيك", DE: "ألمانيا", DK: "الدنمارك", ES: "إسبانيا", FI: "فنلندا", FR: "فرنسا", GB: "بريطانيا",
    GR: "اليونان", IE: "أيرلندا", IT: "إيطاليا", LU: "لوكسمبورغ", NL: "هولندا", NO: "النرويج", PL: "بولندا", PT: "البرتغال", SE: "السويد",
  },
);
