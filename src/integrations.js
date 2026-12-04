'use strict';

const ENSO_DISCUSSION_URL = 'https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml';
const ENSO_PROBABILITIES_URL = 'https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/roni/probabilities/';
const ensoCache = { savedAt: 0, value: null };
const ENSO_CACHE_MS = 30 * 60 * 1000;

function htmlText(html) {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(?:p|div|h[1-6]|li|tr|section|br)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s+/g, '\n')
    .replace(/\n{2,}/g, '\n\n')
    .trim();
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: { Accept: 'text/html,application/xhtml+xml', 'User-Agent': 'ClimateSaathi/2.2 (official climate bulletin reader)' },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error('Official NOAA feed returned HTTP ' + response.status);
  return response.text();
}

function phaseFromStatus(status, synopsis) {
  const text = (status + ' ' + synopsis).toLowerCase();
  if (/el\s*ni[ñn]o/.test(text)) return 'El Niño';
  if (/la\s*ni[ñn]a/.test(text)) return 'La Niña';
  if (/enso[- ]neutral|neutral conditions/.test(text)) return 'Neutral';
  return 'Unknown';
}

function parseProbabilities(html, plainText) {
  const rows = [];
  const seasonCodes = new Set(['OND','NDJ','DJF','JFM','FMA','MAM','AMJ','MJJ','JJA','JAS','ASO','SON']);
  const tr = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let match;
  while ((match = tr.exec(html))) {
    const cells = [...match[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)]
      .map(cell => htmlText(cell[1]).replace(/\s+/g, ' ').trim());
    if (!cells.length) continue;
    const season = String(cells[0] || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0,3);
    if (!seasonCodes.has(season)) continue;
    const values = cells.slice(1).map(value => Number(value)).filter(value => Number.isInteger(value) && value >= 0 && value <= 100);
    if (values.length >= 3) rows.push({ season, laNina: values[values.length-3], neutral: values[values.length-2], elNino: values[values.length-1] });
  }
  if (rows.length) return rows;
  const lines = String(plainText || '').split(/\n/).map(line => line.trim()).filter(Boolean);
  for (const line of lines) {
    const season = line.match(/\b(OND|NDJ|DJF|JFM|FMA|MAM|AMJ|MJJ|JJA|JAS|ASO|SON)\b/i);
    if (!season) continue;
    const values = [...line.matchAll(/\b(100|[1-9]?\d)\b/g)].map(item => Number(item[1]));
    if (values.length >= 3) rows.push({ season: season[1].toUpperCase(), laNina: values[values.length-3], neutral: values[values.length-2], elNino: values[values.length-1] });
  }
  return rows;
}

async function getLiveEnso(forceRefresh = false) {
  if (!forceRefresh && ensoCache.value && Date.now() - ensoCache.savedAt < ENSO_CACHE_MS) return ensoCache.value;
  try {
    const [discussionHtml, probabilityHtml] = await Promise.all([fetchText(ENSO_DISCUSSION_URL), fetchText(ENSO_PROBABILITIES_URL)]);
    const discussionText = htmlText(discussionHtml);
    const probabilityText = htmlText(probabilityHtml);
    const issued = discussionText.match(/(\d{1,2}\s+[A-Za-z]+\s+\d{4})\s+ENSO Alert System Status/i);
    const statusMatch = discussionText.match(/ENSO Alert System Status\s*:\s*([^\n]+)/i);
    const synopsisMatch = discussionText.match(/Synopsis\s*:\s*([\s\S]*?)(?:\nDiscussion\b|\nCompared to last month|\nThe CPC Official ENSO outlook)/i);
    const nextMatch = discussionText.match(/next ENSO Diagnostics Discussion is scheduled for\s+(\d{1,2}\s+[A-Za-z]+\s+\d{4})/i);
    const status = statusMatch ? statusMatch[1].trim() : '';
    const synopsis = synopsisMatch ? synopsisMatch[1].replace(/\s+/g, ' ').trim() : '';
    const probabilityIssued = probabilityText.match(/Issued\s+([A-Za-z]+\s+\d{4})/i);
    const probabilities = parseProbabilities(probabilityHtml, probabilityText);
    if (!issued || !status || !synopsis) throw new Error('NOAA bulletin could not be parsed; no unverified phase will be displayed.');
    const phase = phaseFromStatus(status, synopsis);
    if (phase === 'Unknown') throw new Error('NOAA bulletin did not contain a recognized ENSO phase.');
    const value = {
      available: true,
      isDemo: false,
      isStale: false,
      phase,
      status,
      date: issued[1],
      probabilityIssued: probabilityIssued ? probabilityIssued[1] : issued[1],
      nextDiscussionDate: nextMatch ? nextMatch[1] : null,
      summary: synopsis,
      probabilities,
      probabilitiesAvailable: probabilities.length > 0,
      source: ENSO_DISCUSSION_URL,
      probabilitiesSource: ENSO_PROBABILITIES_URL,
      updatedAt: new Date().toISOString(),
      note: 'ENSO is a global Pacific climate pattern. Its probabilities are not a village-level rainfall or disaster forecast.'
    };
    ensoCache.savedAt = Date.now();
    ensoCache.value = value;
    return value;
  } catch (error) {
    if (ensoCache.value) {
      return { ...ensoCache.value, isStale: true, refreshError: String(error.message || 'NOAA refresh failed').slice(0,180) };
    }
    return {
      available: false, isDemo: false, isStale: false, phase: 'Unavailable', status: 'Official NOAA bulletin unavailable',
      date: null, probabilityIssued: null, nextDiscussionDate: null, summary: 'The official NOAA ENSO bulletin could not be retrieved or parsed. No phase or probability has been guessed.',
      probabilities: [], probabilitiesAvailable: false, source: ENSO_DISCUSSION_URL, probabilitiesSource: ENSO_PROBABILITIES_URL,
      updatedAt: null, note: 'Try refreshing later. Do not use an unavailable ENSO feed to make a farm decision.',
      error: String(error.message || 'NOAA refresh failed').slice(0,180)
    };
  }
}

function generateFarmerAnswer({ message, language = 'en' }) {
  const question = String(message || '').trim();
  const q = question.toLowerCase();
  const patterns = {
    crop: /crop|which crop|what to grow|sowing|planting|season|పంట|ఏ పంట|విత్త|खेती|फसल|बुवाई|பயிர்|விதை|ಬೆಳೆ|ಬಿತ್ತನೆ|पीक|पेरणी/,
    soil: /soil| मिट्टी|మట్టి|నేల|మృత్తిక|மண்|ಮಣ್ಣು|माती|ph value|soil test/,
    water: /water|irrigat|drip|sprinkler|నీరు|నీటిపారుదల|సేద్యం|सिंचाई|पानी|நீர்|பாசனம்|ನೀರು|ನೀರಾವರಿ|पाणी|सिंचन/,
    pest: /pest|insect|disease|yellow leaves|spots|fungus|worm|పురుగు|తెగులు|ఆకు పసుపు|कीट|रोग|पीले पत्ते|பூச்சி|நோய்|ಹುಳು|ರೋಗ|कीड|रोग/,
    seed: /seed|variety|spacing|seed treatment|విత్తనం|విత్తనాలు|రకం|बीज|किस्म|விதை|வகை|ಬೀಜ|ತಳಿ|बियाणे|जात/,
    fertilizer: /fertiliz|manure|nutrient|urea|dap|npk|ఎరువు|పోషక|खाद|उर्वरक|உரமிட|உரம்|சத்து|ಗೊಬ್ಬರ|ಪೋಷಕ|खत|बियाणे खत/,
    app: /climatesaathi|app|website|track|log|dashboard|calendar|క్లైమేట్|యాప్|ऐप|தளம்|பயன்பாடு|ಅಪ್ಲಿಕೇಶನ್|ॲप/
  };
  const priority = ['pest','water','fertilizer','soil','seed','app','crop'];
  const topic = priority.find(key => patterns[key].test(q));
  const lang = ['en','te','hi','ta','kn','mr'].includes(language) ? language : 'en';
  const replies = {
    en: {
      crop: 'Crop planning: choose a crop only after checking your local sowing window, soil type, water availability, seed suitability and expected crop duration. For a useful shortlist, share your district, soil type and irrigation source. This assistant does not use live weather or market data.',
      soil: 'Soil preparation: start with a soil test for pH and available nutrients. Remove weeds, ensure suitable drainage, and prepare a fine seedbed appropriate for the crop. Avoid adding lime, gypsum or fertilizers without a soil-test recommendation. Share your soil type and test results for more specific general guidance.',
      water: 'Irrigation: check soil moisture before watering, use drip or other efficient methods where suitable, and avoid waterlogging. Critical moisture-sensitive stages often include flowering and grain or pod filling. The app currently has no live weather feed, so do not use its sample weather values to schedule irrigation.',
      pest: 'Pest and disease check: inspect both sides of leaves and stems, note the affected plant part, crop age, spread pattern and how quickly symptoms are increasing. Remove heavily affected plant material only when locally recommended. Do not spray an unidentified chemical or mix products. Confirm diagnosis and any treatment with your KVK or agriculture officer.',
      seed: 'Seed and sowing: select a locally recommended, certified variety suited to your season and water availability. Check the label for germination percentage and expiry, use the recommended seed rate and spacing for that crop, and follow official seed-treatment instructions. Tell me the crop and district for more focused guidance.',
      fertilizer: 'Fertilizer basics: use a recent soil test and crop-specific recommendation to decide nutrients and quantities. Apply only products labelled for the crop and follow the label and local agriculture-department advice. I will not guess chemical doses or mixing instructions. Share crop, growth stage and soil-test values for general interpretation.',
      app: 'ClimateSaathi helps you record farm details, explore crop suitability, maintain crop plans and daily observations, and review farming guidance. Weather on this version is a fixed demonstration dataset, not live information. Use the crop journal to track what you observe in your field.',
      out: 'I can help only with these agriculture topics: crop selection and seasonal planning, soil preparation, irrigation, seeds and sowing, pest and disease awareness, fertilizer basics, and ClimateSaathi app guidance. Please ask a question within one of these topics.'
    },
    te: {
      crop: 'పంట ప్రణాళిక: మీ ప్రాంతంలోని విత్తే సమయం, నేల రకం, నీటి లభ్యత, విత్తనాల అనుకూలత, పంట కాలాన్ని పరిశీలించి పంటను ఎంచుకోండి. సరైన సూచన కోసం మీ జిల్లా, నేల రకం, నీటి వనరును చెప్పండి. ఈ సహాయకుడు ప్రత్యక్ష వాతావరణ లేదా మార్కెట్ డేటాను ఉపయోగించదు.',
      soil: 'నేల సిద్ధం: ముందుగా నేల pH మరియు పోషకాల కోసం మట్టి పరీక్ష చేయించండి. కలుపు తొలగించి, నీరు నిల్వ కాకుండా డ్రైనేజీ చూసి, పంటకు తగిన విధంగా నేలను సిద్ధం చేయండి. మట్టి పరీక్ష సూచన లేకుండా సున్నం, జిప్సం లేదా ఎరువులు వేయవద్దు.',
      water: 'నీటి నిర్వహణ: నీరు పెట్టే ముందు నేల తేమను పరిశీలించండి. సాధ్యమైన చోట డ్రిప్ వంటి సమర్థవంతమైన పద్ధతులు ఉపయోగించండి; నీరు నిల్వ కాకుండా చూడండి. పూత మరియు గింజ/కాయ నిండే దశల్లో తేమ ముఖ్యం. యాప్‌లో ప్రత్యక్ష వాతావరణ సమాచారం లేదు; నమూనా విలువల ఆధారంగా నీరు పెట్టే సమయం నిర్ణయించవద్దు.',
      pest: 'పురుగు/తెగులు పరిశీలన: ఆకుల రెండు వైపులా, కాండంపై లక్షణాలు చూడండి. ఏ భాగం దెబ్బతింది, పంట వయస్సు, సమస్య వ్యాప్తి ఎంత ఉందో నమోదు చేయండి. తెలియని మందు పిచికారీ చేయవద్దు; మందులు కలపవద్దు. చికిత్సకు ముందు KVK లేదా వ్యవసాయ అధికారితో నిర్ధారించండి.',
      seed: 'విత్తనాలు: మీ సీజన్ మరియు నీటి లభ్యతకు సరిపోయే స్థానికంగా సిఫార్సు చేసిన ధృవీకరించిన రకాన్ని ఎంచుకోండి. మొలక శాతం, గడువు, విత్తన మోతాదు, దూరం లేబుల్/అధికారిక సూచనల ప్రకారం పాటించండి. పంట పేరు, జిల్లా చెబితే మరింత స్పష్టంగా సహాయం చేస్తాను.',
      fertilizer: 'ఎరువులు: నేల పరీక్ష మరియు పంటకు సంబంధించిన సిఫార్సుల ఆధారంగా మాత్రమే పోషకాలు, మోతాదులు నిర్ణయించండి. లేబుల్ సూచనలు, వ్యవసాయ శాఖ సలహా పాటించండి. రసాయన మోతాదులు లేదా కలపే విధానాన్ని నేను ఊహించి చెప్పను. పంట, దశ, నేల పరీక్ష వివరాలు పంపండి.',
      app: 'ClimateSaathiలో మీ పొలం వివరాలు నమోదు చేయవచ్చు, పంటల అనుకూలత చూడవచ్చు, పంట ప్రణాళికలు మరియు రోజువారీ పరిశీలనలు నిర్వహించవచ్చు. ఈ వెర్షన్‌లో వాతావరణం స్థిరమైన డెమో డేటా మాత్రమే; ప్రత్యక్ష సమాచారం కాదు.',
      out: 'నేను ఈ వ్యవసాయ అంశాలకే సహాయం చేస్తాను: పంట ఎంపిక/సీజన్ ప్రణాళిక, నేల సిద్ధం, నీటి నిర్వహణ, విత్తనాలు/విత్తడం, పురుగులు/తెగుళ్ల అవగాహన, ఎరువుల ప్రాథమిక సమాచారం, ClimateSaathi యాప్. వీటిలో ఒక అంశంపై అడగండి.'
    },
    hi: {
      crop: 'फसल योजना: फसल चुनने से पहले स्थानीय बुवाई का समय, मिट्टी, पानी की उपलब्धता, बीज की उपयुक्तता और फसल अवधि देखें। बेहतर सुझाव के लिए जिला, मिट्टी का प्रकार और सिंचाई स्रोत बताएं। यह सहायक लाइव मौसम या बाजार डेटा इस्तेमाल नहीं करता।',
      soil: 'मिट्टी की तैयारी: pH और पोषक तत्वों के लिए मिट्टी की जांच कराएं। खरपतवार हटाएं और उचित जल निकासी रखें। मिट्टी जांच की सलाह के बिना चूना, जिप्सम या उर्वरक न डालें।',
      water: 'सिंचाई: पानी देने से पहले मिट्टी की नमी जांचें, जहां संभव हो ड्रिप जैसी कुशल विधि अपनाएं और जलभराव से बचें। फूल आने और दाना/फल भरने के समय नमी महत्वपूर्ण होती है। ऐप का मौसम डेटा केवल नमूना है; इससे सिंचाई तय न करें।',
      pest: 'कीट/रोग जांच: पत्तियों के दोनों तरफ और तने को देखें। प्रभावित भाग, फसल की उम्र और लक्षणों के फैलाव को नोट करें। अज्ञात दवा का छिड़काव या दवाओं का मिश्रण न करें। उपचार से पहले KVK या कृषि अधिकारी से पुष्टि करें।',
      seed: 'बीज और बुवाई: मौसम और पानी के अनुसार स्थानीय रूप से अनुशंसित प्रमाणित किस्म चुनें। अंकुरण प्रतिशत, समाप्ति तिथि, बीज दर और दूरी के लिए लेबल तथा आधिकारिक सलाह मानें। फसल और जिला बताएं।',
      fertilizer: 'उर्वरक: मिट्टी जांच और फसल-विशिष्ट सलाह के आधार पर ही पोषक तत्व और मात्रा तय करें। उत्पाद का लेबल और कृषि विभाग की सलाह मानें। मैं रासायनिक मात्रा या मिश्रण का अनुमान नहीं लगाऊंगा।',
      app: 'ClimateSaathi में खेत का विवरण, फसल उपयुक्तता, फसल योजना और दैनिक निरीक्षण दर्ज कर सकते हैं। इस संस्करण में मौसम केवल स्थिर डेमो डेटा है, लाइव जानकारी नहीं।',
      out: 'मैं इन कृषि विषयों में मदद कर सकता हूं: फसल चयन, मिट्टी, सिंचाई, बीज और बुवाई, कीट/रोग जागरूकता, उर्वरक की मूल बातें और ClimateSaathi ऐप। कृपया इन्हीं में से पूछें।'
    },
    ta: {
      crop: 'பயிர் திட்டமிடல்: உள்ளூர் விதைப்பு காலம், மண் வகை, நீர் கிடைக்கும் நிலை, விதை பொருத்தம் மற்றும் பயிர் காலத்தைப் பார்த்து தேர்வு செய்யுங்கள். மாவட்டம், மண் வகை, நீர்ப்பாசன வசதியைப் பகிருங்கள். நேரடி வானிலை அல்லது சந்தைத் தரவு இங்கு பயன்படுத்தப்படவில்லை.',
      soil: 'மண் தயாரிப்பு: pH மற்றும் ஊட்டச்சத்துகளுக்காக மண் பரிசோதனை செய்யுங்கள். களைகளை அகற்றி நல்ல வடிகால் வசதி ஏற்படுத்துங்கள். பரிசோதனை பரிந்துரை இல்லாமல் சுண்ணாம்பு, ஜிப்சம் அல்லது உரம் இட வேண்டாம்.',
      water: 'நீர்ப்பாசனம்: நீர் பாய்ச்சுவதற்கு முன் மண் ஈரப்பதத்தைச் சரிபார்க்கவும். பொருத்தமான இடங்களில் சொட்டு நீர்ப்பாசனம் பயன்படுத்தி நீர் தேங்குவதைத் தவிர்க்கவும். பூக்கும் மற்றும் கதிர்/காய் நிரம்பும் நிலையில் ஈரப்பதம் முக்கியம். வானிலை மதிப்புகள் மாதிரி தரவு மட்டுமே.',
      pest: 'பூச்சி/நோய் கண்காணிப்பு: இலைகளின் இருபுறமும் தண்டையும் பாருங்கள். பாதிக்கப்பட்ட பகுதி, பயிரின் வயது, அறிகுறிகள் பரவும் விதத்தைப் பதிவு செய்யுங்கள். தெரியாத மருந்தைத் தெளிக்கவோ மருந்துகளை கலக்கவோ வேண்டாம். KVK அல்லது வேளாண்மை அலுவலரிடம் உறுதி செய்யுங்கள்.',
      seed: 'விதைப்பு: பருவத்திற்கும் நீர் வசதிக்கும் ஏற்ற உள்ளூர் பரிந்துரைக்கப்பட்ட சான்றளிக்கப்பட்ட விதையைத் தேர்ந்தெடுக்கவும். முளைப்பு விகிதம், காலாவதி, விதை அளவு மற்றும் இடைவெளியை லேபிள்/அதிகாரப்பூர்வ வழிகாட்டுதல்படி பின்பற்றவும்.',
      fertilizer: 'உரம்: மண் பரிசோதனை மற்றும் பயிர் சார்ந்த பரிந்துரையின்படி ஊட்டச்சத்து மற்றும் அளவைத் தீர்மானிக்கவும். லேபிளைப் பின்பற்றவும். உர அளவு அல்லது கலவை முறையை நான் ஊகித்துச் சொல்லமாட்டேன்.',
      app: 'ClimateSaathi-ல் பண்ணை விவரங்கள், பயிர் பொருத்தம், பயிர் திட்டங்கள் மற்றும் தினசரி கண்காணிப்பைப் பதிவு செய்யலாம். இந்த பதிப்பின் வானிலை நிலையான மாதிரி தரவு மட்டுமே; நேரடி தகவல் அல்ல.',
      out: 'பயிர் தேர்வு, மண் தயாரிப்பு, நீர்ப்பாசனம், விதைப்பு, பூச்சி/நோய் விழிப்புணர்வு, உரத்தின் அடிப்படைகள் மற்றும் ClimateSaathi பயன்பாடு ஆகிய வேளாண் தலைப்புகளில் மட்டுமே உதவ முடியும். இவற்றில் ஒன்றைக் கேளுங்கள்.'
    },
    kn: {
      crop: 'ಬೆಳೆ ಯೋಜನೆ: ಸ್ಥಳೀಯ ಬಿತ್ತನೆ ಸಮಯ, ಮಣ್ಣಿನ ಪ್ರಕಾರ, ನೀರಿನ ಲಭ್ಯತೆ, ಬೀಜದ ಹೊಂದಾಣಿಕೆ ಮತ್ತು ಬೆಳೆ ಅವಧಿಯನ್ನು ಪರಿಶೀಲಿಸಿ. ಜಿಲ್ಲೆ, ಮಣ್ಣಿನ ಪ್ರಕಾರ ಮತ್ತು ನೀರಾವರಿ ಮೂಲ ತಿಳಿಸಿ. ಇಲ್ಲಿ ನೇರ ಹವಾಮಾನ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ ಬಳಸುವುದಿಲ್ಲ.',
      soil: 'ಮಣ್ಣಿನ ಸಿದ್ಧತೆ: pH ಮತ್ತು ಪೋಷಕಾಂಶಗಳಿಗಾಗಿ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ. ಕಳೆ ತೆಗೆದು ಉತ್ತಮ ನೀರು ಹರಿವು ಖಚಿತಪಡಿಸಿ. ಪರೀಕ್ಷೆಯ ಶಿಫಾರಸು ಇಲ್ಲದೆ ಸುಣ್ಣ, ಜಿಪ್ಸಮ್ ಅಥವಾ ಗೊಬ್ಬರ ಹಾಕಬೇಡಿ.',
      water: 'ನೀರಾವರಿ: ನೀರು ಹಾಕುವ ಮೊದಲು ಮಣ್ಣಿನ ತೇವಾಂಶ ಪರಿಶೀಲಿಸಿ. ಸಾಧ್ಯವಾದಲ್ಲಿ ಹನಿ ನೀರಾವರಿ ಬಳಸಿ ಮತ್ತು ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ. ಹೂ ಬಿಡುವ ಹಾಗೂ ಕಾಳು/ಕಾಯಿ ತುಂಬುವ ಹಂತದಲ್ಲಿ ತೇವಾಂಶ ಮುಖ್ಯ. ಹವಾಮಾನ ಮೌಲ್ಯಗಳು ಮಾದರಿ ಮಾತ್ರ.',
      pest: 'ಕೀಟ/ರೋಗ ಪರಿಶೀಲನೆ: ಎಲೆಗಳ ಎರಡೂ ಬದಿಗಳು ಮತ್ತು ಕಾಂಡವನ್ನು ನೋಡಿ. ಹಾನಿಯಾದ ಭಾಗ, ಬೆಳೆಯ ವಯಸ್ಸು ಮತ್ತು ಲಕ್ಷಣಗಳ ಹರಡುವಿಕೆಯನ್ನು ದಾಖಲಿಸಿ. ತಿಳಿಯದ ಔಷಧ ಸಿಂಪಡಿಸಬೇಡಿ ಅಥವಾ ಮಿಶ್ರಣ ಮಾಡಬೇಡಿ. KVK ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಯಿಂದ ದೃಢಪಡಿಸಿ.',
      seed: 'ಬೀಜ ಮತ್ತು ಬಿತ್ತನೆ: ಋತು ಮತ್ತು ನೀರಿನ ಲಭ್ಯತೆಗೆ ಸೂಕ್ತವಾದ ಸ್ಥಳೀಯವಾಗಿ ಶಿಫಾರಸು ಮಾಡಿದ ಪ್ರಮಾಣಿತ ಬೀಜ ಆರಿಸಿ. ಮೊಳಕೆ ಪ್ರಮಾಣ, ಅವಧಿ, ಬೀಜದ ಪ್ರಮಾಣ ಮತ್ತು ಅಂತರವನ್ನು ಲೇಬಲ್/ಅಧಿಕೃತ ಸಲಹೆಯಂತೆ ಅನುಸರಿಸಿ.',
      fertilizer: 'ಗೊಬ್ಬರ: ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮತ್ತು ಬೆಳೆ ಆಧಾರಿತ ಶಿಫಾರಸಿನಂತೆ ಪೋಷಕಾಂಶ ಮತ್ತು ಪ್ರಮಾಣ ನಿರ್ಧರಿಸಿ. ಉತ್ಪನ್ನದ ಲೇಬಲ್ ಅನುಸರಿಸಿ. ರಾಸಾಯನಿಕ ಪ್ರಮಾಣ ಅಥವಾ ಮಿಶ್ರಣವನ್ನು ನಾನು ಊಹಿಸುವುದಿಲ್ಲ.',
      app: 'ClimateSaathi ನಲ್ಲಿ ಹೊಲದ ವಿವರ, ಬೆಳೆ ಸೂಕ್ತತೆ, ಬೆಳೆ ಯೋಜನೆ ಮತ್ತು ದೈನಂದಿನ ಗಮನಿಕೆಗಳನ್ನು ದಾಖಲಿಸಬಹುದು. ಈ ಆವೃತ್ತಿಯ ಹವಾಮಾನ ಸ್ಥಿರ ಮಾದರಿ ಮಾಹಿತಿ ಮಾತ್ರ; ನೇರ ಮಾಹಿತಿ ಅಲ್ಲ.',
      out: 'ಬೆಳೆ ಆಯ್ಕೆ, ಮಣ್ಣು, ನೀರಾವರಿ, ಬೀಜ/ಬಿತ್ತನೆ, ಕೀಟ/ರೋಗ ಅರಿವು, ಗೊಬ್ಬರದ ಮೂಲಭೂತ ಮಾಹಿತಿ ಮತ್ತು ClimateSaathi ಆಪ್ ವಿಷಯಗಳಲ್ಲಿ ಮಾತ್ರ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಇವುಗಳಲ್ಲಿ ಕೇಳಿ.'
    },
    mr: {
      crop: 'पीक नियोजन: स्थानिक पेरणीचा कालावधी, मातीचा प्रकार, पाण्याची उपलब्धता, बियाण्याची योग्यत आणि पीक कालावधी तपासून पीक निवडा. जिल्हा, मातीचा प्रकार आणि सिंचनाचा स्रोत सांगा. येथे थेट हवामान किंवा बाजार डेटा वापरला जात नाही.',
      soil: 'मातीची तयारी: pH आणि अन्नद्रव्यांसाठी माती परीक्षण करा. तण काढा आणि योग्य निचरा ठेवा. माती परीक्षणाच्या शिफारशीशिवाय चुना, जिप्सम किंवा खते टाकू नका.',
      water: 'सिंचन: पाणी देण्यापूर्वी मातीतील ओलावा तपासा. शक्य असल्यास ठिबक सिंचन वापरा आणि पाणी साचू देऊ नका. फुलोरा आणि दाणे/शेंगा भरण्याच्या अवस्थेत ओलावा महत्त्वाचा असतो. हवामान मूल्ये केवळ नमुना आहेत.',
      pest: 'कीड/रोग तपासणी: पानांच्या दोन्ही बाजू आणि खोड तपासा. बाधित भाग, पिकाचे वय आणि लक्षणांचा प्रसार नोंदवा. अज्ञात औषध फवारू नका किंवा औषधे मिसळू नका. KVK किंवा कृषी अधिकाऱ्याकडून खात्री करा.',
      seed: 'बियाणे आणि पेरणी: हंगाम व पाण्याच्या उपलब्धतेनुसार स्थानिक शिफारस केलेले प्रमाणित बियाणे निवडा. उगवण टक्केवारी, अंतिम तारीख, बियाणे प्रमाण आणि अंतर यासाठी लेबल व अधिकृत सल्ला पाळा.',
      fertilizer: 'खते: माती परीक्षण आणि पीक-विशिष्ट शिफारशीनुसारच अन्नद्रव्ये व मात्रा ठरवा. उत्पादनाचे लेबल पाळा. रासायनिक मात्रा किंवा मिश्रण मी अंदाजाने सांगणार नाही.',
      app: 'ClimateSaathi मध्ये शेताची माहिती, पीक योग्यता, पीक योजना आणि दररोजची निरीक्षणे नोंदवता येतात. या आवृत्तीतील हवामान स्थिर डेमो डेटा आहे; थेट माहिती नाही.',
      out: 'पीक निवड, माती, सिंचन, बियाणे/पेरणी, कीड/रोग जागरूकता, खतांची मूलभूत माहिती आणि ClimateSaathi ॲप या कृषी विषयांवरच मदत करू शकतो. यापैकी प्रश्न विचारा.'
    }
  };
  const reply = (replies[lang] || replies.en)[topic || 'out'];
  return { reply, model: 'ClimateSaathi offline agriculture guide' };
}

module.exports = { getLiveEnso, generateFarmerAnswer };
