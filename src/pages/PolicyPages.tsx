import { useStore } from '../context/StoreContext';
import { Reveal } from '../components/Reveal';

type Section = { t: string; bnT: string; a: string; bnA: string };

function PolicyPage({ titleEn, titleBn, sections }: { titleEn: string; titleBn: string; sections: Section[] }) {
  const { lang } = useStore();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-black text-ink">{lang === 'bn' ? titleBn : titleEn}</h1>
      <p className="mt-2 text-sm text-neutral-400">Last updated: December 2026</p>
      <div className="mt-8 space-y-8">
        {sections.map((s, i) => (
          <Reveal key={s.t} delay={i * 40}>
            <div>
              <h2 className="text-lg font-black text-ink">{lang === 'bn' ? s.bnT : s.t}</h2>
              <p className="mt-2 leading-relaxed text-neutral-600">{lang === 'bn' ? s.bnA : s.a}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

const REFUND_SECTIONS: Section[] = [
  {
    t: '7-Day Easy Return',
    bnT: '৭ দিনের সহজ রিটার্ন',
    a: 'If a product is damaged, defective, or not what you ordered, you can return it within 7 days of receiving it. The item must be unused and in its original packaging with all tags attached.',
    bnA: 'পণ্য ক্ষতিগ্রস্ত, ত্রুটিপূর্ণ বা অর্ডার করা পণ্য না হলে পাওয়ার ৭ দিনের মধ্যে ফেরত দিতে পারবেন। পণ্যটি অব্যবহৃত ও আসল প্যাকেজিংয়ে, সব ট্যাগসহ থাকতে হবে।',
  },
  {
    t: '100% Refund Guarantee',
    bnT: '১০০% টাকা ফেরত গ্যারান্টি',
    a: 'Receive a fake or significantly different product? We refund 100% of your money — no questions, no hassle. Every item is checked before dispatch, but if something slips through, you are fully covered.',
    bnA: 'নকল বা সম্পূর্ণ ভিন্ন পণ্য পেলে ১০০% টাকা ফেরত পাবেন — কোনো ঝামেলা ছাড়াই। পাঠানোর আগে প্রতিটি পণ্য পরীক্ষা করা হয়, তবুও কিছু চুকে গেলে আপনি সম্পূর্ণ নিরাপদ।',
  },
  {
    t: 'How to Request a Refund',
    bnT: 'রিফান্ড চাইভাবে নেবেন',
    a: 'Call or WhatsApp us at +8801344224546 within 7 days, or email bazzobd@gmail.com with your order details and a photo of the product. Our team responds within 24 hours.',
    bnA: '৭ দিনের মধ্যে +৮৮০১৩৪৪২২৪৫৪৬ নম্বরে কল বা WhatsApp করুন, অথবা bazzobd@gmail.com এ অর্ডারের বিবরণ ও পণ্যের ছবি পাঠান। ২৪ ঘণ্টার মধ্যে উত্তর পাবেন।',
  },
  {
    t: 'How You Get Your Money Back',
    bnT: 'টাকা কীভাবে ফেরত পাবেন',
    a: 'Choose whatever is easiest for you: a replacement product, or a refund through bKash / Nagad / bank transfer. Refunds are processed within 3-5 working days after we receive the returned item.',
    bnA: 'যেটি আপনার জন্য সহজ: নতুন পণ্য বা bKash / নগদ / ব্যাংক ট্রান্সফারে টাকা ফেরত। ফেরত পণ্য গ্রহণের ৩-৫ কর্মদিবসের মধ্যে টাকা পাঠানো হয়।',
  },
  {
    t: 'What Cannot Be Returned',
    bnT: 'যা ফেরত করা যাবে না',
    a: 'Used, washed, or intentionally damaged products, and opened cosmetics or food items for safety reasons cannot be returned. Perishable groceries can only be returned if spoiled or damaged on arrival.',
    bnA: 'ব্যবহৃত, ধোয়া বা ইচ্ছাকৃতভাবে ক্ষতিগ্রস্ত পণ্য এবং স্বাস্থ্যগত কারণে খোলা কসমেটিক্স বা খাবার ফেরত করা যাবে না। নষ্ট বা ক্ষতিগ্রস্ত অবস্থায় পেলে তবেই ফেরত দেওয়া যাবে।',
  },
];

export function RefundPolicyPage() {
  return (
    <PolicyPage
      titleEn="Refund Policy"
      titleBn="রিফান্ড পলিসি"
      sections={REFUND_SECTIONS}
    />
  );
}

const TERMS_SECTIONS: Section[] = [
  {
    t: 'Using Bazzo',
    bnT: 'ব্যাজো ব্যবহারের নিয়ম',
    a: 'By placing an order on Bazzo, you agree to these terms. You confirm that the information you provide (phone number, address, payment details) is accurate and that you are authorised to use the payment method you choose.',
    bnA: 'ব্যাজোতে অর্ডার করলে আপনি এই শর্তগুলোতে সম্মত হচ্ছেন। আপনি নিশ্চিত করছেন যে আপনার দেওয়া তথ্য (ফোন নম্বর, ঠিকানা, পেমেন্ট) সঠিক এবং আপনি নির্বাচিত পেমেন্ট মাধ্যমটি ব্যবহারের অনুমতি রাখেন।',
  },
  {
    t: 'Orders & Prices',
    bnT: 'অর্ডার ও দাম',
    a: 'All prices are shown in Bangladeshi Taka and may change without notice. An order is confirmed only after our team calls you. If a product becomes unavailable after you order, we cancel it and refund any amount you paid.',
    bnA: 'সব দাম বাংলাদেশি টাকায় দেখানো হয় এবং পূর্ব নোটিশ ছাড়া পরিবর্তন হতে পারে। আমাদের টিম কল করার পরেই অর্ডার নিশ্চিত হয়। অর্ডারের পরে পণ্য সংকটে গেলে অর্ডার বাতিল করে টাকা ফেরত দেওয়া হয়।',
  },
  {
    t: 'Payment',
    bnT: 'পেমেন্ট',
    a: 'We accept Cash on Delivery and manual bKash / Nagad send money. For mobile payments, your order is processed after the payment screenshot is verified. We never ask for your PIN, OTP, or account password.',
    bnA: 'আমরা ক্যাশ অন ডেলিভারি এবং বিকাশ / নগদ সেন্ড মানি গ্রহণ করি। মোবাইল পেমেন্টে স্ক্রিনশট যাচাইয়ের পরে অর্ডার প্রক্রিয়া হয়। আমরা কখনো আপনার PIN, OTP বা পাসওয়ার্ড চাই না।',
  },
  {
    t: 'Delivery',
    bnT: 'ডেলিভারি',
    a: 'Delivery is free across Bangladesh and usually takes 24-72 hours (next day inside Khulna). Deliveries may take longer during holidays or extreme weather. Someone must be available at the address to receive the order.',
    bnA: 'সারা বাংলাদেশে ডেলিভারি ফ্রি এবং সাধারণত ২৪-৭২ ঘণ্টা সময় নেয় (খুলনার ভিতরে পরের দিন)। ছুটি বা প্রতিকূল আবহাওয়ায় সময় বেশি লাগতে পারে। ঠিকানায় অর্ডার বুঝে নেওয়ার জন্য কাউকে থাকতে হবে।',
  },
  {
    t: 'Returns & Refunds',
    bnT: 'রিটার্ন ও রিফান্ড',
    a: 'Returns and refunds follow our Refund Policy. In short: unused products in original condition can be returned within 7 days, and fake or wrong items are refunded 100%.',
    bnA: 'রিটার্ন ও রিফান্ড আমাদের রিফান্ড পলিসি অনুযায়ী হয়। সংক্ষেপে: আসল অবস্থায় থাকা অব্যবহৃত পণ্য ৭ দিনে ফেরত দেওয়া যায়, আর নকল বা ভুল পণ্যে ১০০% টাকা ফেরত।',
  },
  {
    t: 'Fair Use',
    bnT: 'ন্যায্য ব্যবহার',
    a: 'Repeated fake orders, abusive behaviour towards our delivery or support team, or attempts to misuse the platform may lead to order refusal without notice.',
    bnA: 'বারবার ভুয়া অর্ডার, ডেলিভারি বা সাপোর্ট টিমের সাথে দুর্ব্যবহার, বা প্ল্যাটফর্ম অপব্যবহারের চেষ্টা করলে পূর্ব নোটিশ ছাড়াই অর্ডার নিতে অস্বীকার করা হতে পারে।',
  },
];

export function TermsPage() {
  return (
    <PolicyPage
      titleEn="Terms & Conditions"
      titleBn="শর্তাবলী"
      sections={TERMS_SECTIONS}
    />
  );
}

const SOURCING_SECTIONS: Section[] = [
  {
    t: 'Straight from the Factory',
    bnT: 'সোজা কারখানা থেকে',
    a: 'We buy directly from factories and authorised manufacturers — not from third-party agents or middlemen. Removing every middle layer is the single biggest reason our prices stay low.',
    bnA: 'আমরা সরাসরি কারখানা ও অনুমোদিত প্রস্তুতকারকের কাছ থেকে কিনি — কোনো তৃতীয় পক্ষের এজেন্ট বা দালালের মাধ্যমে নয়। মাঝখানের প্রতিটি স্তর বাদ দেওয়াই আমাদের দাম কম রাখার সবচেয়ে বড় কারণ।',
  },
  {
    t: 'Why Our Cost Is So Low',
    bnT: 'আমাদের খরচ কম কেন',
    a: 'A typical product passes through 3-4 agents before reaching a shop, and each one adds a margin. We skip all of them: factory to our warehouse to your door. We also buy in bulk, which unlocks factory-level pricing that small sellers cannot get.',
    bnA: 'সাধারণত একটি পণ্য দোকানে পৌঁছানোর আগে ৩-৪ জন এজেন্টের হাত ঘুরে যায়, প্রত্যেকে নিজের মার্জিন যোগ করে। আমরা সবাইকে বাদ দিই: কারখানা থেকে আমাদের গুদাম, গুদাম থেকে আপনার ঘর। পাশাপাশি পাইকারি কেনায় কারখানার দামে পণ্য আসে, যা ছোট বিক্রেতারা পায় না।',
  },
  {
    t: '100% Authentic, Always',
    bnT: '১০০% আসল, সবসময়',
    a: 'Buying factory-direct means there is no room for counterfeits to sneak in. Every batch is checked at our warehouse before it goes live on the site, and we only work with manufacturers who can prove their products are genuine.',
    bnA: 'কারখানা থেকে সরাসরি কেনায় নকল পণ্য ঢোকার সুযোগই থাকে না। সাইটে আসার আগে প্রতিটি ব্যাচ আমাদের গুদামে পরীক্ষা হয়, এবং আমরা শুধু সেই প্রস্তুতকারকদের সাথে কাজ করি যারা আসল পণ্যের প্রমাণ দিতে পারে।',
  },
  {
    t: 'The Savings Go to You',
    bnT: 'সাশ্রয়টা আপনার',
    a: 'Lower sourcing cost does not go into extra margins — it goes into the price tag you see. Same authentic product, factory-level price. That is the Bazzo promise.',
    bnA: 'কম খরচে পাওয়া সুবিধাটা বাড়তি মার্জিনে যায় না — যায় আপনার দেখা দামের ট্যাগে। একই আসল পণ্য, কারখানার দামে। এটাই ব্যাজোর প্রতিশ্রুতি।',
  },
];

export function SourcingPage() {
  return (
    <PolicyPage
      titleEn="Our Sourcing — Why Prices Are So Low"
      titleBn="আমাদের সোর্সিং — দাম কম কেন"
      sections={SOURCING_SECTIONS}
    />
  );
}

const MARKETING_SECTIONS: Section[] = [
  {
    t: "Advertise With Bazzo",
    bnT: 'ব্যাজোতে বিজ্ঞাপন দিন',
    a: 'Thousands of shoppers from all 64 districts visit Bazzo every month. Put your brand in front of them through homepage banners, sponsored product placements, and featured spots in our offer strips.',
    bnA: 'প্রতি মাসে ৬৪ জেলার হাজারো ক্রেতা ব্যাজোতে আসেন। হোমপেজ ব্যানার, স্পনসর্ড প্রোডাক্ট প্লেসমেন্ট এবং অফার স্ট্রিপে বিশেষ স্থানের মাধ্যমে তাদের সামনে আপনার ব্র্যান্ড তুলে ধরুন।',
  },
  {
    t: 'Sponsorship & Collaboration',
    bnT: 'স্পনসরশিপ ও কোলাবরেশন',
    a: 'We partner with brands, event organisers, content creators, and local businesses for sponsorships, giveaways, and joint campaigns. If your audience matches ours, let us build something together.',
    bnA: 'আমরা ব্র্যান্ড, ইভেন্ট আয়োজক, কনটেন্ট ক্রিয়েটর ও স্থানীয় ব্যবসার সাথে স্পনসরশিপ, গিভঅ্যাওয়ে ও যৌথ ক্যাম্পেইনে অংশীদারত্ব করি। আপনার দর্শক আমাদের সাথে মিললে একসাথে কিছু করি।',
  },
  {
    t: 'What You Get',
    bnT: 'যা পাবেন',
    a: 'Clear placement packages with fixed pricing, visibility reports for every campaign, and a team that treats your budget like our own. Packages are available for every budget size.',
    bnA: 'নির্দিষ্ট মূল্যে স্পষ্ট প্লেসমেন্ট প্যাকেজ, প্রতিটি ক্যাম্পেইনের রিপোর্ট, এবং আপনার বাজেটকে নিজের মতোই যত্ন করা টিম। সব বাজেটের জন্যই প্যাকেজ আছে।',
  },
  {
    t: 'Talk to Us',
    bnT: 'কথা বলুন',
    a: 'Call or WhatsApp +8801344224546, email bazzobd@gmail.com, or message us on Facebook or TikTok @bazzobd. Tell us your goal and budget — we will send a proposal within 48 hours.',
    bnA: 'কল বা WhatsApp করুন +৮৮০১৩৪৪২২৪৫৪৬ নম্বরে, ইমেইল করুন bazzobd@gmail.com এ, অথবা Facebook বা TikTok @bazzobd এ মেসেজ দিন। আপনার লক্ষ্য ও বাজেট জানান — ৪৮ ঘণ্টার মধ্যে প্রস্তাব পাঠাব।',
  },
];

export function MarketingPage() {
  return (
    <PolicyPage
      titleEn="Marketing & Sponsorship"
      titleBn="মার্কেটিং ও স্পনসরশিপ"
      sections={MARKETING_SECTIONS}
    />
  );
}
