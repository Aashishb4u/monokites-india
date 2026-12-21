export const languages = [
  { code: "hi", short: "हिं", label: "हिन्दी" },
  { code: "en", short: "EN", label: "English" },
  { code: "mr", short: "मरा", label: "मराठी" },
] as const;
export type Lang = (typeof languages)[number]["code"];

type Pair = { q: string; a: string };
export type Dict = {
  announce: string;
  nav: { home: string; products: string; about: string; why: string; contact: string };
  bookCta: string;
  hero: { title: string; sub: string; primary: string; secondary: string; chips: string[] };
  products: {
    title: string; sub: string; price: string; advance: string; remaining: string;
    delivery: string; details: string; purchase: string; book: string; bookTelegram: string; back: string; notFoundImage: string;
    bookingTitle: string; bookingText: string;
  };
  about: { title: string; p1: string; p2: string; supplier: string };
  why: { title: string; sub: string; items: { t: string; d: string }[] };
  order: { title: string; sub: string; steps: { t: string; d: string }[] };
  faq: { title: string; items: Pair[] };
  contact: { title: string; sub: string; name: string; phone: string; email: string; instagram: string };
  footer: { tagline: string; links: string; language: string; rights: string };
  floating: { instagram: string; telegram: string };
  menu: string;
  form: {
    title: string; intro: string; name: string; phone: string; email: string; house: string;
    landmark: string; street: string; city: string; district: string; pin: string;
    items: string; product: string; qty: string; add: string; remove: string;
    total: string; advance: string; rest: string; submit: string; sending: string;
    successTitle: string; successText: string; error: string; invalid: string; close: string;
  };
};

const hi: Dict = {
  announce: "Fixed Rates • All India Delivery • डिलीवरी शामिल • आसान Advance Booking",
  nav: { home: "होम", products: "प्रोडक्ट्स", about: "हमारे बारे में", why: "क्यों चुनें", contact: "संपर्क" },
  bookCta: "खरीदें",
  hero: {
    title: "ओरिजिनल प्रोडक्ट्स, अब सीधे आपके घर तक!",
    sub: "Fixed Rates, All India Delivery और आसान Advance Booking के साथ अपना पसंदीदा प्रोडक्ट ऑर्डर करें।",
    primary: "अभी प्रोडक्ट देखें",
    secondary: "Instagram पर संपर्क करें",
    chips: ["ओरिजिनल प्रोडक्ट्स", "पूरे भारत में डिलीवरी", "तय कीमत", "डिलीवरी शामिल"],
  },
  products: {
    title: "हमारे प्रोडक्ट्स",
    sub: "सभी कीमतों में डिलीवरी शामिल है।",
    price: "कीमत",
    advance: "एडवांस",
    remaining: "बाकी (डिलीवरी के बाद)",
    delivery: "डिलीवरी शामिल",
    details: "प्रोडक्ट डिटेल्स",
    purchase: "खरीदें",
    book: "Instagram पर मैसेज करें",
    bookTelegram: "Telegram पर मैसेज करें",
    back: "सभी प्रोडक्ट्स",
    notFoundImage: "फोटो जल्द",
    bookingTitle: "बुकिंग कैसे करें",
    bookingText: "खरीदें दबाकर फॉर्म भरें, हमारे संपर्क करने पर एडवांस राशि का पेमेंट करें और प्रोडक्ट मिलने के बाद बाकी राशि दें।",
  },
  about: {
    title: "Monokite India के बारे में",
    p1: "Monokite India पर आप Monokite के ओरिजिनल प्रोडक्ट्स सीधे ऑर्डर कर सकते हैं — तय कीमत पर और पूरे भारत में डिलीवरी के साथ।",
    p2: "अपना प्रोडक्ट चुनें, फॉर्म भरकर ऑर्डर रिक्वेस्ट भेजें, थोड़ी एडवांस राशि दें और बाकी रकम डिलीवरी के बाद दें।",
    supplier: "सप्लायर",
  },
  why: {
    title: "हमें क्यों चुनें?",
    sub: "सीधा, साफ़ और भरोसेमंद ऑर्डर अनुभव।",
    items: [
      { t: "ओरिजिनल प्रोडक्ट्स", d: "Monokite के ओरिजिनल प्रोडक्ट्स सीधे आप तक।" },
      { t: "पूरे भारत में डिलीवरी", d: "भारत में कहीं भी डिलीवरी उपलब्ध।" },
      { t: "तय कीमत", d: "हर प्रोडक्ट की कीमत पहले से तय और साफ़ दिखाई गई है।" },
      { t: "डिलीवरी शामिल", d: "बताई गई कीमत में डिलीवरी का खर्च शामिल है।" },
      { t: "एडवांस बुकिंग", d: "थोड़ी-सी एडवांस राशि देकर अपना ऑर्डर बुक करें।" },
      { t: "बाकी भुगतान डिलीवरी के बाद", d: "बाकी रकम प्रोडक्ट मिलने के बाद दें।" },
    ],
  },
  order: {
    title: "ऑर्डर कैसे करें",
    sub: "सिर्फ़ 4 आसान स्टेप्स।",
    steps: [
      { t: "प्रोडक्ट चुनें", d: "अपना पसंदीदा प्रोडक्ट चुनें और “खरीदें” दबाएँ।" },
      { t: "डिलीवरी फॉर्म भरें", d: "फॉर्म में अपना पूरा पता और प्रोडक्ट-मात्रा भरकर भेजें।" },
      { t: "एडवांस पेमेंट करें", d: "हम आपसे संपर्क करेंगे और एडवांस पेमेंट की डिटेल्स भेजेंगे।" },
      { t: "प्रोडक्ट पाएँ, बाकी राशि दें", d: "प्रोडक्ट मिलने के बाद बाकी राशि का भुगतान करें।" },
    ],
  },
  faq: {
    title: "अक्सर पूछे जाने वाले सवाल",
    items: [
      { q: "क्या पूरे भारत में डिलीवरी उपलब्ध है?", a: "जी हाँ, हम पूरे भारत में डिलीवरी करते हैं।" },
      { q: "कितनी एडवांस राशि देनी होती है?", a: "Monokite, Monokite Fighter और Monofill Gold के लिए ₹100, तथा Monofield Gold Ultra के लिए ₹150 एडवांस देना होता है।" },
      { q: "बाकी राशि कब देनी होती है?", a: "बाकी राशि प्रोडक्ट की डिलीवरी मिलने के बाद देनी होती है।" },
      { q: "क्या डिलीवरी चार्ज शामिल है?", a: "जी हाँ, वेबसाइट पर दिखाई गई कीमत में डिलीवरी शामिल है।" },
      { q: "मैं अपना ऑर्डर कैसे कन्फर्म करूँ?", a: "प्रोडक्ट पर “खरीदें” दबाएँ और फॉर्म भरकर भेजें। हम आपसे संपर्क करके एडवांस पेमेंट की डिटेल्स भेजेंगे। एडवांस मिलने के बाद आपका ऑर्डर प्रोसेस किया जाता है।" },
    ],
  },
  contact: { title: "संपर्क करें", sub: "बुकिंग या सवाल के लिए सीधे हमसे बात करें।", name: "सप्लायर", phone: "फ़ोन", email: "ईमेल", instagram: "Instagram" },
  footer: { tagline: "ओरिजिनल Monokite प्रोडक्ट्स — तय कीमत, पूरे भारत में डिलीवरी।", links: "लिंक्स", language: "भाषा", rights: "सर्वाधिकार सुरक्षित।" },
  floating: { instagram: "Instagram पर फ़ॉलो करें", telegram: "Telegram पर जुड़ें" },
  menu: "मेनू",
  form: {
    title: "डिलीवरी डिटेल्स भरें",
    intro: "ऑर्डर रिक्वेस्ट भेजने के लिए नीचे का फॉर्म भरें। हम आपसे संपर्क करके एडवांस पेमेंट की डिटेल्स भेजेंगे।",
    name: "नाम", phone: "मोबाइल नंबर", email: "ईमेल (वैकल्पिक)", house: "मकान / फ्लैट नं.",
    landmark: "लैंडमार्क (वैकल्पिक)", street: "गली / सड़क", city: "शहर", district: "ज़िला", pin: "पिन कोड",
    items: "प्रोडक्ट और मात्रा", product: "प्रोडक्ट", qty: "मात्रा", add: "+ और प्रोडक्ट जोड़ें", remove: "हटाएँ",
    total: "कुल कीमत", advance: "कुल एडवांस", rest: "बाकी (डिलीवरी के बाद)",
    submit: "ऑर्डर रिक्वेस्ट भेजें", sending: "भेजा जा रहा है…",
    successTitle: "धन्यवाद! आपकी रिक्वेस्ट मिल गई",
    successText: "हम जल्द ही आपके मोबाइल नंबर पर संपर्क करके एडवांस पेमेंट की डिटेल्स भेजेंगे।",
    error: "कुछ गड़बड़ हुई। कृपया दोबारा कोशिश करें।", invalid: "कृपया सभी ज़रूरी जानकारी सही भरें।", close: "बंद करें",
  },
};

const en: Dict = {
  announce: "Fixed Rates • All India Delivery • Delivery Included • Easy Advance Booking",
  nav: { home: "Home", products: "Products", about: "About Us", why: "Why Choose Us", contact: "Contact" },
  bookCta: "Purchase",
  hero: {
    title: "Original products, now delivered straight to your home!",
    sub: "Order your favourite product with Fixed Rates, All India Delivery and easy Advance Booking.",
    primary: "View Products Now",
    secondary: "Contact on Instagram",
    chips: ["Original Products", "All India Delivery", "Fixed Pricing", "Delivery Included"],
  },
  products: {
    title: "Our Products",
    sub: "Delivery is included in every price.",
    price: "Price",
    advance: "Advance",
    remaining: "Remaining (after delivery)",
    delivery: "Delivery included",
    details: "Product Details",
    purchase: "Purchase",
    book: "Message on Instagram",
    bookTelegram: "Message on Telegram",
    back: "All products",
    notFoundImage: "Photo coming soon",
    bookingTitle: "How to book",
    bookingText: "Tap Purchase and fill in the form, pay the advance when we contact you, and pay the remaining amount after you receive the product.",
  },
  about: {
    title: "About Monokite India",
    p1: "At Monokite India you can order original Monokite products directly — at fixed prices, with delivery across India.",
    p2: "Choose your product, send an order request through the form, pay a small advance, and pay the remaining amount after delivery.",
    supplier: "Supplier",
  },
  why: {
    title: "Why Choose Us?",
    sub: "A simple, clear and dependable ordering experience.",
    items: [
      { t: "Original Products", d: "Original Monokite products, straight to you." },
      { t: "All India Delivery", d: "Delivery is available anywhere in India." },
      { t: "Fixed Pricing", d: "Every product has a fixed, clearly shown price." },
      { t: "Delivery Included", d: "The listed price already includes delivery." },
      { t: "Advance Booking", d: "Book your order with a small advance payment." },
      { t: "Remaining Payment After Delivery", d: "Pay the rest once you receive the product." },
    ],
  },
  order: {
    title: "How to Order",
    sub: "Just 4 easy steps.",
    steps: [
      { t: "Select your product", d: "Pick your product and tap “Purchase”." },
      { t: "Fill the delivery form", d: "Enter your full address, products and quantity, then send the form." },
      { t: "Pay the advance", d: "We contact you and share the advance payment details." },
      { t: "Receive & pay the rest", d: "Receive your product and pay the remaining amount after delivery." },
    ],
  },
  faq: {
    title: "Frequently Asked Questions",
    items: [
      { q: "Is All India Delivery available?", a: "Yes, we deliver across India." },
      { q: "How much advance payment is required?", a: "₹100 for Monokite, Monokite Fighter and Monofill Gold, and ₹150 for Monofield Gold Ultra." },
      { q: "When is the remaining payment due?", a: "The remaining amount is paid after you receive the product." },
      { q: "Are delivery charges included?", a: "Yes, the price shown on the website includes delivery." },
      { q: "How do I confirm my order?", a: "Tap “Purchase” on a product and send the form. We will contact you with the advance payment details. Your order is processed once the advance is received." },
    ],
  },
  contact: { title: "Contact Us", sub: "Talk to us directly for bookings or questions.", name: "Supplier", phone: "Phone", email: "Email", instagram: "Instagram" },
  footer: { tagline: "Original Monokite products — fixed prices, delivery across India.", links: "Links", language: "Language", rights: "All rights reserved." },
  floating: { instagram: "Follow on Instagram", telegram: "Join on Telegram" },
  menu: "Menu",
  form: {
    title: "Fill in delivery details",
    intro: "Fill in the form below to send your order request. We will contact you with the advance payment details.",
    name: "Name", phone: "Mobile number", email: "Email (optional)", house: "House / Flat no.",
    landmark: "Landmark (optional)", street: "Street / Galli", city: "City", district: "District", pin: "Pin code",
    items: "Products and quantity", product: "Product", qty: "Quantity", add: "+ Add another product", remove: "Remove",
    total: "Total price", advance: "Total advance", rest: "Remaining (after delivery)",
    submit: "Send order request", sending: "Sending…",
    successTitle: "Thank you! We got your request",
    successText: "We will contact you on your mobile number shortly with the advance payment details.",
    error: "Something went wrong. Please try again.", invalid: "Please fill in all required details correctly.", close: "Close",
  },
};

const mr: Dict = {
  announce: "Fixed Rates • संपूर्ण भारतात डिलिव्हरी • डिलिव्हरी समाविष्ट • सोपी Advance Booking",
  nav: { home: "मुख्यपृष्ठ", products: "प्रॉडक्ट्स", about: "आमच्याबद्दल", why: "आम्हाला का निवडावे", contact: "संपर्क" },
  bookCta: "खरेदी करा",
  hero: {
    title: "ओरिजिनल प्रॉडक्ट्स, आता थेट तुमच्या घरापर्यंत!",
    sub: "Fixed Rates, संपूर्ण भारतात डिलिव्हरी आणि सोप्या Advance Booking सह तुमचे आवडते प्रॉडक्ट ऑर्डर करा.",
    primary: "आत्ताच प्रॉडक्ट्स पहा",
    secondary: "Instagram वर संपर्क करा",
    chips: ["ओरिजिनल प्रॉडक्ट्स", "संपूर्ण भारतात डिलिव्हरी", "ठरलेली किंमत", "डिलिव्हरी समाविष्ट"],
  },
  products: {
    title: "आमची प्रॉडक्ट्स",
    sub: "सर्व किमतींमध्ये डिलिव्हरी समाविष्ट आहे.",
    price: "किंमत",
    advance: "अॅडव्हान्स",
    remaining: "उर्वरित (डिलिव्हरीनंतर)",
    delivery: "डिलिव्हरी समाविष्ट",
    details: "प्रॉडक्ट डिटेल्स",
    purchase: "खरेदी करा",
    book: "Instagram वर मेसेज करा",
    bookTelegram: "Telegram वर मेसेज करा",
    back: "सर्व प्रॉडक्ट्स",
    notFoundImage: "फोटो लवकरच",
    bookingTitle: "बुकिंग कशी करावी",
    bookingText: "खरेदी करा दाबून फॉर्म भरा, आम्ही संपर्क केल्यावर अॅडव्हान्स रक्कम भरा आणि प्रॉडक्ट मिळाल्यानंतर उर्वरित रक्कम द्या.",
  },
  about: {
    title: "Monokite India बद्दल",
    p1: "Monokite India वर तुम्ही Monokite ची ओरिजिनल प्रॉडक्ट्स थेट ऑर्डर करू शकता — ठरलेल्या किमतीत आणि संपूर्ण भारतात डिलिव्हरीसह.",
    p2: "तुमचे प्रॉडक्ट निवडा, फॉर्म भरून ऑर्डर रिक्वेस्ट पाठवा, थोडी अॅडव्हान्स रक्कम द्या आणि उर्वरित रक्कम डिलिव्हरीनंतर द्या.",
    supplier: "सप्लायर",
  },
  why: {
    title: "आम्हाला का निवडावे?",
    sub: "सोपा, स्पष्ट आणि विश्वासार्ह ऑर्डर अनुभव.",
    items: [
      { t: "ओरिजिनल प्रॉडक्ट्स", d: "Monokite ची ओरिजिनल प्रॉडक्ट्स थेट तुमच्यापर्यंत." },
      { t: "संपूर्ण भारतात डिलिव्हरी", d: "भारतात कुठेही डिलिव्हरी उपलब्ध." },
      { t: "ठरलेली किंमत", d: "प्रत्येक प्रॉडक्टची किंमत ठरलेली आणि स्पष्ट दाखवलेली आहे." },
      { t: "डिलिव्हरी समाविष्ट", d: "दाखवलेल्या किमतीत डिलिव्हरीचा खर्च समाविष्ट आहे." },
      { t: "अॅडव्हान्स बुकिंग", d: "थोडी अॅडव्हान्स रक्कम देऊन तुमची ऑर्डर बुक करा." },
      { t: "उर्वरित पेमेंट डिलिव्हरीनंतर", d: "प्रॉडक्ट मिळाल्यानंतर उर्वरित रक्कम द्या." },
    ],
  },
  order: {
    title: "ऑर्डर कशी करावी",
    sub: "फक्त ४ सोप्या स्टेप्स.",
    steps: [
      { t: "प्रॉडक्ट निवडा", d: "तुमचे आवडते प्रॉडक्ट निवडा आणि “खरेदी करा” दाबा." },
      { t: "डिलिव्हरी फॉर्म भरा", d: "फॉर्ममध्ये तुमचा पूर्ण पत्ता, प्रॉडक्ट आणि संख्या भरून पाठवा." },
      { t: "अॅडव्हान्स पेमेंट करा", d: "आम्ही तुमच्याशी संपर्क करून अॅडव्हान्स पेमेंटचे डिटेल्स पाठवू." },
      { t: "प्रॉडक्ट मिळवा, उर्वरित रक्कम द्या", d: "प्रॉडक्ट मिळाल्यानंतर उर्वरित रक्कम भरा." },
    ],
  },
  faq: {
    title: "नेहमी विचारले जाणारे प्रश्न",
    items: [
      { q: "संपूर्ण भारतात डिलिव्हरी उपलब्ध आहे का?", a: "हो, आम्ही संपूर्ण भारतात डिलिव्हरी करतो." },
      { q: "किती अॅडव्हान्स रक्कम द्यावी लागते?", a: "Monokite, Monokite Fighter आणि Monofill Gold साठी ₹100, तर Monofield Gold Ultra साठी ₹150 अॅडव्हान्स द्यावा लागतो." },
      { q: "उर्वरित रक्कम कधी द्यायची?", a: "प्रॉडक्ट मिळाल्यानंतर, म्हणजे डिलिव्हरीनंतर उर्वरित रक्कम द्यायची आहे." },
      { q: "डिलिव्हरी चार्ज समाविष्ट आहे का?", a: "हो, वेबसाइटवर दाखवलेल्या किमतीत डिलिव्हरी समाविष्ट आहे." },
      { q: "माझी ऑर्डर कशी कन्फर्म करू?", a: "प्रॉडक्टवरील “खरेदी करा” दाबा आणि फॉर्म भरून पाठवा. आम्ही संपर्क करून अॅडव्हान्स पेमेंटचे डिटेल्स पाठवू. अॅडव्हान्स मिळाल्यानंतर तुमची ऑर्डर प्रोसेस केली जाते." },
    ],
  },
  contact: { title: "संपर्क करा", sub: "बुकिंग किंवा प्रश्नांसाठी थेट आमच्याशी बोला.", name: "सप्लायर", phone: "फोन", email: "ईमेल", instagram: "Instagram" },
  footer: { tagline: "ओरिजिनल Monokite प्रॉडक्ट्स — ठरलेली किंमत, संपूर्ण भारतात डिलिव्हरी.", links: "लिंक्स", language: "भाषा", rights: "सर्व हक्क राखीव." },
  floating: { instagram: "Instagram वर फॉलो करा", telegram: "Telegram वर जोडा" },
  menu: "मेनू",
  form: {
    title: "डिलिव्हरी डिटेल्स भरा",
    intro: "ऑर्डर रिक्वेस्ट पाठवण्यासाठी खालील फॉर्म भरा. आम्ही तुमच्याशी संपर्क करून अॅडव्हान्स पेमेंटचे डिटेल्स पाठवू.",
    name: "नाव", phone: "मोबाइल नंबर", email: "ईमेल (ऐच्छिक)", house: "घर / फ्लॅट नं.",
    landmark: "लँडमार्क (ऐच्छिक)", street: "गल्ली / रस्ता", city: "शहर", district: "जिल्हा", pin: "पिन कोड",
    items: "प्रॉडक्ट आणि संख्या", product: "प्रॉडक्ट", qty: "संख्या", add: "+ आणखी प्रॉडक्ट जोडा", remove: "काढा",
    total: "एकूण किंमत", advance: "एकूण अॅडव्हान्स", rest: "उर्वरित (डिलिव्हरीनंतर)",
    submit: "ऑर्डर रिक्वेस्ट पाठवा", sending: "पाठवत आहे…",
    successTitle: "धन्यवाद! तुमची रिक्वेस्ट मिळाली",
    successText: "आम्ही लवकरच तुमच्या मोबाइल नंबरवर संपर्क करून अॅडव्हान्स पेमेंटचे डिटेल्स पाठवू.",
    error: "काहीतरी चूक झाली. कृपया पुन्हा प्रयत्न करा.", invalid: "कृपया सर्व आवश्यक माहिती योग्य भरा.", close: "बंद करा",
  },
};

export const dictionaries: Record<Lang, Dict> = { hi, en, mr };
