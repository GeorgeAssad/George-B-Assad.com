import { getRepositories } from "@/server/repositories";
import type { Money } from "@/domain/money";
import { ltr, type Lang } from "@/i18n/config";
import { dateRangeText, priceText, sizeText } from "@/i18n/format";
import { timeline } from "@/i18n/messages/order";
import { pair } from "@/i18n/pair";
import { newId } from "@/lib/ids";
import { shippingRules } from "@/data/shipping";
import { toPublicOrderView } from "@/lib/public-order";
import type { SupportAnswer } from "@/domain/support";
import type { SupportProvider } from "../contracts";

/* MOCK SUPPORT AGENT — rule-based answers over LOCAL DEMO data. Nothing here is
 * a production policy. A future AI agent implements the same `SupportProvider`
 * with tool access to real orders and catalog. */

const ORDER_ID_IN_TEXT = /\bSC-[A-Z0-9]{6,8}\b/i;

const answer = (text: string, suggestions: string[] = [], escalate = false): SupportAnswer => ({ text, suggestions, escalate, demo: true });

/* What the demo assistant says. It answers in the language of the question (or of the page). */
const COPY = pair(
  {
    menu: ["How much does a poster cost?", "How long is delivery?", "What sizes are available?", "Where is order SC-100234?"],
    openTracking: "Open the tracking page",
    toHuman: "Talk to a human",
    noOrder: (id: string) => `I couldn't find order ${id} in the demo data. Double-check the number, or try SC-100234.`,
    order: (id: string, stage: string, dates: string) => `Order ${id}: currently "${stage}". Estimated delivery ${dates}.`,
    tracking: (number: string, carrier: string) => ` Tracking: ${number} (${carrier}).`,
    human: "I'll flag this for a human teammate. In this demo no ticket is actually sent — in production this creates a support ticket.",
    track: "Send me your order number (like SC-100234) and I'll check its status, or use the Track Order page.",
    price: (list: string, flat: string) => `Demo prices: ${list}. The same for a car in our list and for your own car. Shipping: ${flat}; during a free-shipping offer it is free above the amount shown in the banner.`,
    sizes: (list: string) => `Available sizes: ${list}.`,
    delivery: (min: number, max: number, flat: string) => `Demo estimate: ${min}–${max} business days including production. Shipping is ${flat}, or free during a free-shipping offer.`,
    returns: "Our returns policy is still being finalised. See the Returns page for the placeholder text — nothing here is a binding policy yet.",
    pay: "This prototype never collects card details. The DEMO PAYMENT button simulates a successful payment so you can see the whole flow. No money moves.",
    colour: "Every poster comes with a black or a white background. The car, the name and the figures stay the same.",
    own: "Yes. Open Your own car, type the brand, the full model name, the year and the colour, and we make the same poster for it. We check the car and its figures before we print.",
    other: "I can help with prices, sizes, delivery and order status. What would you like to know?",
  },
  {
    menu: ["قديش سعر البوستر؟", "قديش بياخد التوصيل؟", "شو القياسات المتوفّرة؟", "وين صار الطلب SC-100234؟"],
    openTracking: "افتح صفحة التتبّع",
    toHuman: "بدي احكي مع موظف",
    noOrder: (id: string) => `ما لقيت الطلب ${ltr(id)} بالبيانات التجريبية. تأكد من الرقم، أو جرّب ${ltr("SC-100234")}.`,
    order: (id: string, stage: string, dates: string) => `الطلب ${ltr(id)}: هلق بمرحلة «${stage}». التوصيل المتوقّع ${dates}.`,
    tracking: (number: string, carrier: string) => ` رقم التتبّع: ${ltr(`${number} (${carrier})`)}.`,
    human: "رح حوّل سؤالك لحدا من الفريق. بهالنسخة التجريبية ما بينبعت شي فعلياً — بالنسخة الحقيقية بينفتح طلب مساعدة.",
    track: "ابعتلي رقم طلبك (متل SC-100234) وبشوفلك وين صار، أو استعمل صفحة «تتبّع طلبك».",
    price: (list: string, flat: string) => `الأسعار التجريبية: ${list}. نفس السعر للسيارات اللي بالقائمة ولسيارتك إنت. الشحن ${flat}، ووقت عرض الشحن المجاني بيصير ببلاش فوق المبلغ المكتوب بالشريط.`,
    sizes: (list: string) => `القياسات المتوفّرة: ${list}.`,
    delivery: (min: number, max: number, flat: string) => `التقدير التجريبي: من ${min} لـ ${max} أيام شغل مع الطباعة. الشحن ${flat}، أو مجاني وقت العرض.`,
    returns: "سياسة الإرجاع لسا عم تنكتب. شوف صفحة «الشحن والإرجاع» — النص اللي فيها مؤقت ومو سياسة ملزمة.",
    pay: "هالنسخة التجريبية ما بتاخد معلومات بطاقة أبداً. زر الدفع التجريبي بيمثّل دفعة ناجحة لتشوف كل الخطوات. ما بتنتقل أي مصاري.",
    colour: "كل بوستر إلو خلفية سودا أو بيضا. السيارة والاسم والأرقام بيضلّوا نفسهم.",
    own: "أكيد. افتح «سيارتك إنت»، واكتب الماركة واسم الموديل الكامل والسنة واللون، ومنعملك نفس البوستر. منتأكد من السيارة وأرقامها قبل ما نطبع.",
    other: "فيني ساعدك بالأسعار والقياسات والتوصيل وحالة الطلب. شو بتحب تعرف؟",
  },
);

/** Lower case, without Arabic vowel marks, so "تتبّع" and "تتبع" are the same word. */
const plain = (value: string): string => value.toLowerCase().replace(/[\u064B-\u065F]/g, "");

export const mockSupportAgent: SupportProvider = {
  id: "mock",

  async answerCustomer({ message, lang: page = "en" }): Promise<SupportAnswer> {
    const text = plain(message);
    const lang: Lang = /[\u0621-\u064A]/.test(message) ? "ar" : page;
    const say = COPY[lang];
    const money = (value: Money) => priceText(value, lang);
    const joined = (parts: readonly string[]) => parts.join(lang === "ar" ? "، " : ", ");
    const repos = getRepositories();

    const orderMatch = ORDER_ID_IN_TEXT.exec(message);
    if (orderMatch) {
      const id = orderMatch[0].toUpperCase();
      const view = await mockSupportAgent.getOrderStatus(id);
      if (!view) return answer(say.noOrder(id), [say.menu[3]!]);
      const current = view.timeline.find((t) => t.state === "active") ?? view.timeline[view.timeline.length - 1];
      const stage = current ? timeline[lang].stages[current.stage].label : view.status;
      const tracking = view.shipment?.trackingNumber ? say.tracking(view.shipment.trackingNumber, view.shipment.carrier) : "";
      return answer(`${say.order(view.id, stage, dateRangeText(view.estimatedDelivery.from, view.estimatedDelivery.to, lang))}${tracking}`, [say.openTracking]);
    }

    if (/(human|agent|person|complain|speak to|talk to|موظف|[إا]نسان|شكوى|احكي مع|[أا]حكي مع)/.test(text)) {
      return answer(say.human, [], true);
    }
    if (/(track|where.*order|order status|وين.*(طلب|صار)|تتبع|حالة الطلب)/.test(text)) {
      return answer(say.track, [say.menu[3]!]);
    }
    if (/(price|cost|how much|expensive|cheap|سعر|[أا]سعار|تمن|ثمن|غالي|رخيص)/.test(text) || (/(قديش|بكم)/.test(text) && !/(توصيل|يوصل|شحن|قياس|حجم)/.test(text))) {
      const [product, sizes] = await Promise.all([repos.products.getReadyProduct(), repos.products.listSizes()]);
      const list = joined(product.variants.map((v) => `${sizeText(sizes.find((s) => s.id === v.sizeId)?.label ?? v.sizeId, lang)}: ${money(v.price)}`));
      return answer(say.price(list, money(shippingRules.flatRate)), [say.menu[2]!]);
    }
    if (/(size|dimension|big|large|cm|قياس|حجم|كبير|صغير)/.test(text)) {
      const sizes = await repos.products.listSizes();
      return answer(say.sizes(joined(sizes.map((s) => sizeText(s.label, lang)))), [say.menu[0]!]);
    }
    if (/(deliver|ship|arrive|how long|when will|توصيل|يوصل|شحن|بياخد|[إا]يمتى)/.test(text)) {
      return answer(say.delivery(shippingRules.minBusinessDays, shippingRules.maxBusinessDays, money(shippingRules.flatRate)), [say.menu[3]!]);
    }
    if (/(return|refund|cancel|[إا]رجاع|رجع|[إا]لغاء|[أا]لغي|الغي)/.test(text)) {
      return answer(say.returns, [say.toHuman]);
    }
    if (/(pay|card|secure|checkout|دفع|بطاقة|مصاري|كاش)/.test(text)) {
      return answer(say.pay);
    }
    if (/(colou?r|black|white|background|style|design|look|لون|[أا]لوان|[أا]سود|[أا]بيض|خلفية|تصميم)/.test(text)) {
      return answer(say.colour, [say.menu[2]!]);
    }
    if (/(my car|own car|other car|not in the list|different car|request|custom|personal|سيارتي|مو بالقائمة|غير سيارة|مخصص)/.test(text)) {
      return answer(say.own, [say.menu[0]!]);
    }
    return answer(say.other, [...say.menu]);
  },

  async getOrderStatus(orderId) {
    const order = await getRepositories().orders.get(orderId);
    return order ? toPublicOrderView(order) : null;
  },

  async getProductInfo(query) {
    const { products } = getRepositories();
    const product = /own|custom|my car/i.test(query) ? await products.getOwnCarProduct() : await products.getReadyProduct();
    return { title: product.name, summary: product.description };
  },

  async getTracking(orderId) {
    const order = await getRepositories().orders.get(orderId);
    if (!order?.shipment) return null;
    return { carrier: order.shipment.carrier, ...(order.shipment.trackingNumber ? { trackingNumber: order.shipment.trackingNumber } : {}) };
  },

  async createSupportTicket() {
    return { id: newId("tkt_demo"), createdAt: new Date().toISOString(), status: "open" };
  },

  async escalateToHuman() {
    return { id: newId("tkt_demo"), createdAt: new Date().toISOString(), status: "open" };
  },
};

