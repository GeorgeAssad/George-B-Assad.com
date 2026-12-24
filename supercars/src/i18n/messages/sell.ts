/* The selling pages: Home, the "not in the list" band, the gift idea and the questions. */

import { ltr } from "../config";
import { pair } from "../pair";

export const home = pair(
  {
    metaTitle: "Turn your car into art",
    title: "Turn your car into art.",
    lead: (count: number, price: string) => `${count} supercar posters on 7 mm board, black or white. From ${price}.`,
    wall: "Three of the posters",
    see: (title: string) => `See the ${title}`,
    rowTitle: (count: number) => `${count} cars. Black or white.`,
    rowLead: "Posters on 7 mm MDF board. Swipe, pick yours and choose a size.",
    previous: "Previous posters",
    next: "More posters",
    walkTitle: "Walk up to it.",
    walk: {
      front: { title: "Straight on.", body: "Your car, its name, engine, power and top speed, with its country's flag." },
      side: { title: "Come closer.", body: "Printed on a 7 mm board with a solid edge. It stands off the wall like a piece, not a sheet of paper." },
      room: { title: "Now in your room.", body: "Dark or bright, it takes over the wall. Pick black or white to match yours." },
    },
    walkAlt: (title: string, step: string) => `${title} poster: ${step.replace(/\.$/, "").toLowerCase()}`,
    orWhite: "Or see it in white",
    sizeTitle: "See it at its real size.",
    sizeLead: (title: string) => `The ${title} in four sizes. Tap a size to add it or take it away.`,
    proofLabel: "SuperCars in numbers",
  },
  {
    metaTitle: "حوّل سيارتك لتحفة",
    title: "حوّل سيارتك لتحفة.",
    lead: (count: number, price: string) => `${count} بوستر لأقوى السيارات على لوح سماكة 7 ملم، أسود أو أبيض. الأسعار من ${price}.`,
    wall: "تلات بوسترات من المجموعة",
    see: (title: string) => `شوف ${title}`,
    rowTitle: (count: number) => `${count} سيارة. أسود أو أبيض.`,
    rowLead: "بوسترات على لوح MDF سماكة 7 ملم. مرّر، اختار سيارتك وبعدين القياس.",
    previous: "البوسترات السابقة",
    next: "بوسترات أكتر",
    walkTitle: "قرّب عليها.",
    walk: {
      front: { title: "من قدّام.", body: "سيارتك واسمها ومحرّكها وقوّتها وسرعتها القصوى، مع علم بلدها." },
      side: { title: "قرّب أكتر.", body: "مطبوعة على لوح 7 ملم بحافة متينة. بتبيّن عالحيط قطعة فنية، مو ورقة." },
      room: { title: "وهلق بغرفتك.", body: "غرفتك غامقة أو فاتحة، رح تخطف النظر. اختار الأسود أو الأبيض حسب حيطك." },
    },
    walkAlt: (title: string, step: string) => `بوستر ${title}: ${step.replace(/\.$/, "")}`,
    orWhite: "أو شوفها بالأبيض",
    sizeTitle: "شوفها بحجمها الحقيقي.",
    sizeLead: (title: string) => `${title} بأربع قياسات. اكبس على أي قياس لتضيفه أو تشيله.`,
    proofLabel: "SuperCars بالأرقام",
  },
);

export const room = pair(
  {
    group: "Sizes on the wall",
    onlyOne: "Show only one",
    all: "Show all four",
    bankCard: "Bank card",
    oneNote: "True to scale. The bank card is 8.6 × 5.4 cm, like every bank card. Add a second size to compare.",
    manyNote: "True to scale. The sofa is about 2.2 m wide. Leave only one size on to see it next to a bank card.",
    oneLabel: (size: string) => `A ${size} poster on a living room wall, next to a bank card, true to scale`,
    manyLabel: (sizes: string) => `Posters of ${sizes} side by side above a sofa, true to scale`,
  },
  {
    group: "القياسات عالحيط",
    onlyOne: "فرجيني واحد بس",
    all: "فرجيني الأربعة",
    bankCard: "بطاقة بنك",
    oneNote: `بالقياس الحقيقي. بطاقة البنك قياسها ${ltr("8.6 × 5.4")} سم، متل كل بطاقات البنوك. ضيف قياس تاني لتقارن.`,
    manyNote: "بالقياس الحقيقي. الكنباية عرضها حوالي 2.2 متر. خلّي قياس واحد بس لتشوفه جنب بطاقة بنك.",
    oneLabel: (size: string) => `بوستر ${size} على حيط غرفة القعدة، جنب بطاقة بنك، بالقياس الحقيقي`,
    manyLabel: (sizes: string) => `بوسترات ${sizes} جنب بعض فوق الكنباية، بالقياس الحقيقي`,
  },
);

export const band = pair(
  {
    title: "Not in the list?",
    lead: "Type your car, its year and its colour. You see the poster at once, and we make it for the same price.",
    action: "Make my own car",
  },
  {
    title: "سيارتك مو بالقائمة؟",
    lead: "اكتب سيارتك وسنة صنعها ولونها. بتشوف البوستر فوراً، ومنصنعه إلك بنفس السعر.",
    action: "اعمل بوستر لسيارتي",
  },
);

export const gift = pair(
  {
    title: "Give someone their car.",
    lead: "Tick “gift” at checkout: no prices in the box, and your note inside.",
    action: "Find their car",
    tag: "For you",
    alt: (title: string) => `The white ${title} poster on a wall`,
  },
  {
    title: "اهدي حدا سيارته.",
    lead: "علّم على «هدية» وقت الطلب: ما منحط أسعار بالعلبة، ومنحط رسالتك جوّاتها.",
    action: "دوّر على سيارته",
    tag: "إلك",
    alt: (title: string) => `بوستر ${title} الأبيض عالحيط`,
  },
);

export const faq = pair(
  {
    title: "Questions",
    more: "Something else? Ask us in the chat at the bottom of the page.",
    items: {
      material: { q: "What is the poster made of?", a: "A 7 mm MDF board with the artwork printed on it, with a black or a white background." },
      sizes: { q: "Which size should I choose?", a: "40 × 60 cm is right for most walls: it reads well from across the room. 20 × 30 and 30 × 40 cm suit a desk, a shelf or a hallway. 50 × 70 cm is for a big wall." },
      ownCar: { q: "My car is not in the list. Can I still get it?", a: "Yes. Open “Your own car”, type the brand, the full model name, the year and the colour, and we make the same poster for it, at the same price." },
      figures: { q: "Who fills in the engine, power and speed?", a: "We do. We look up the real figures of your exact car and check them before we print." },
      howLong: { q: "How long does delivery take?", a: "Every poster is made to order, checked, printed and shipped with tracking. Plan on 7–10 business days in total (placeholder estimate for the prototype)." },
      gift: { q: "Can I send it as a gift?", a: "Yes. Tick “This order is a gift” at checkout: we leave the prices off the packing slip and you can add a short note." },
      track: { q: "Can I track my order without an account?", a: "Yes. Enter your order number on the Track order page. No account is needed." },
      realStore: { q: "Is this a real store?", a: "Not yet. This is a prototype: checkout is a demonstration, no payment is taken and nothing is shipped." },
    },
  },
  {
    title: "أسئلة",
    more: "عندك سؤال تاني؟ اسألنا بالمحادثة بآخر الصفحة.",
    items: {
      material: { q: "من شو معمول البوستر؟", a: "لوح MDF سماكة 7 ملم مطبوعة عليه الصورة، بخلفية سودا أو بيضا." },
      sizes: {
        q: "أي قياس بختار؟",
        a: `قياس ${ltr("40 × 60")} سم مناسب لأغلب الحيطان وبينشاف منيح من آخر الغرفة. ${ltr("20 × 30")} و${ltr("30 × 40")} سم حلوين للمكتب أو الرف أو الممر. ${ltr("50 × 70")} سم للحيط الكبير.`,
      },
      ownCar: { q: "سيارتي مو بالقائمة، فيني أطلبها؟", a: "أكيد. افتح «سيارتك إنت»، اكتب الماركة واسم الموديل الكامل وسنة الصنع واللون، ومنعملك نفس البوستر وبنفس السعر." },
      figures: { q: "مين بيعبّي المحرك والقوة والسرعة؟", a: "نحنا. منجيب الأرقام الحقيقية لسيارتك بالضبط ومنتأكد منها قبل الطباعة." },
      howLong: { q: "قديش بياخد التوصيل؟", a: "كل بوستر بينعمل عالطلب: منراجعه ومنطبعه ومنشحنه مع رقم تتبّع. احسب من 7 لـ 10 أيام شغل (تقدير مؤقت للنسخة التجريبية)." },
      gift: { q: "فيني ابعته هدية؟", a: "إي. علّم على «هاد الطلب هدية» وقت ما تكمّل الطلب: ما منحط الأسعار بورقة التغليف وفيك تضيف رسالة قصيرة." },
      track: { q: "فيني تتبّع طلبي بدون حساب؟", a: "إي. اكتب رقم طلبك بصفحة «تتبّع طلبك». ما بدك حساب." },
      realStore: { q: "هاد متجر حقيقي؟", a: "لسا لأ. هاي نسخة تجريبية: الدفع للتجربة بس، ما بينسحب مصاري وما بينشحن شي." },
    },
  },
);

export type FaqId = keyof typeof faq.en.items;
