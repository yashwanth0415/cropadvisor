'use strict';

(() => {
  const app = document.getElementById('app');
  const toastRegion = document.getElementById('toast-region');
  const LANG = {
    en: { home:'Home', advisor:'Crop Advisor', weather:'Weather', chat:'Ask Saathi', farm:'My Farm', profile:'Profile', calendar:'Crop Calendar', climate:'Climate Insights', notifications:'Notifications', welcome:'Good day, Farmer', welcomeSub:'Let’s plan a better growing season.', findCrop:'Find suitable crops', recommended:'Recommended crops for your land', viewAll:'View all', today:'Today', seasonal:'Seasonal outlook', quickActions:'Quick actions', quickCrop:'Find best crop', quickWeather:'Check weather', quickCalendar:'Crop calendar', quickTips:'Farming tips', water:'Water needs', duration:'Growing period', risk:'Climate risk', save:'Save crop', saved:'Saved', details:'View details', compare:'Compare', signIn:'Sign in', register:'Create account', email:'Email address', password:'Password', name:'Your name', signOut:'Sign out', language:'Language', darkMode:'Dark theme', lightMode:'Light theme', location:'Farm location', district:'District', state:'State', village:'Village / town', acres:'Farm size (acres)', soil:'Soil type', irrigation:'Water availability', season:'Growing season', rainfall:'Expected seasonal rainfall (mm)', findSuitable:'Find suitable crops', myCrops:'My crops', savedCrops:'Saved crops', addActivity:'Add activity', markRead:'Mark as read', markAllRead:'Mark all as read', settings:'Preferences', forecast:'5-day forecast', climateRisk:'Seasonal climate context', offline:'Some information may be unavailable offline.' },
    te: { home:'హోమ్', advisor:'పంట సలహా', weather:'వాతావరణం', chat:'సాథిని అడగండి', farm:'నా పొలం', profile:'ప్రొఫైల్', calendar:'పంట క్యాలెండర్', climate:'వాతావరణ విశ్లేషణ', notifications:'నోటిఫికేషన్లు', welcome:'నమస్కారం రైతు గారూ', welcomeSub:'మంచి పంట కాలం కోసం కలిసి ప్రణాళిక చేద్దాం.', findCrop:'తగిన పంటలను కనుగొనండి', recommended:'మీ పొలానికి తగిన పంటలు', viewAll:'అన్నీ చూడండి', today:'ఈ రోజు', seasonal:'సీజన్ అంచనా', quickActions:'త్వరిత చర్యలు', quickCrop:'మంచి పంటను కనుగొనండి', quickWeather:'వాతావరణం చూడండి', quickCalendar:'పంట క్యాలెండర్', quickTips:'వ్యవసాయ సూచనలు', water:'నీటి అవసరం', duration:'పంట కాలం', risk:'వాతావరణ ప్రమాదం', save:'పంటను సేవ్ చేయండి', saved:'సేవ్ అయింది', details:'వివరాలు చూడండి', compare:'పోల్చండి', signIn:'లాగిన్', register:'ఖాతా సృష్టించండి', email:'ఈమెయిల్', password:'పాస్‌వర్డ్', name:'మీ పేరు', signOut:'లాగౌట్', language:'భాష', darkMode:'డార్క్ థీమ్', lightMode:'లైట్ థీమ్', location:'పొలం ప్రాంతం', district:'జిల్లా', state:'రాష్ట్రం', village:'గ్రామం / పట్టణం', acres:'పొలం విస్తీర్ణం (ఎకరాలు)', soil:'నేల రకం', irrigation:'నీటి లభ్యత', season:'పంట కాలం', rainfall:'అంచనా వర్షపాతం (మి.మీ.)', findSuitable:'తగిన పంటలను కనుగొనండి', myCrops:'నా పంటలు', savedCrops:'సేవ్ చేసిన పంటలు', addActivity:'పని జోడించండి', markRead:'చదివినట్లు గుర్తించండి', markAllRead:'అన్నింటినీ చదివినట్లు గుర్తించండి', settings:'అభిరుచులు', forecast:'5 రోజుల అంచనా', climateRisk:'సీజన్ వాతావరణ సమాచారం', offline:'కొన్ని వివరాలు ఆఫ్‌లైన్‌లో అందుబాటులో ఉండకపోవచ్చు.' },
    hi: { home:'होम', advisor:'फसल सलाह', weather:'मौसम', chat:'साथी से पूछें', farm:'मेरा खेत', profile:'प्रोफ़ाइल', calendar:'फसल कैलेंडर', climate:'जलवायु जानकारी', notifications:'सूचनाएँ', welcome:'नमस्ते किसान', welcomeSub:'बेहतर खेती के मौसम की योजना बनाएं।', findCrop:'उपयुक्त फसल खोजें', recommended:'आपके खेत के लिए सुझाई गई फसलें', viewAll:'सभी देखें', today:'आज', seasonal:'मौसमी जानकारी', quickActions:'त्वरित विकल्प', quickCrop:'अच्छी फसल खोजें', quickWeather:'मौसम देखें', quickCalendar:'फसल कैलेंडर', quickTips:'खेती के सुझाव', water:'पानी की आवश्यकता', duration:'फसल अवधि', risk:'जलवायु जोखिम', save:'फसल सहेजें', saved:'सहेजा गया', details:'विवरण देखें', compare:'तुलना करें', signIn:'लॉग इन', register:'खाता बनाएं', email:'ईमेल पता', password:'पासवर्ड', name:'आपका नाम', signOut:'लॉग आउट', language:'भाषा', darkMode:'डार्क थीम', lightMode:'लाइट थीम', location:'खेत का स्थान', district:'जिला', state:'राज्य', village:'गाँव / शहर', acres:'खेत का आकार (एकड़)', soil:'मिट्टी का प्रकार', irrigation:'पानी की उपलब्धता', season:'फसल का मौसम', rainfall:'अनुमानित मौसमी वर्षा (मिमी)', findSuitable:'उपयुक्त फसलें खोजें', myCrops:'मेरी फसलें', savedCrops:'सहेजी गई फसलें', addActivity:'गतिविधि जोड़ें', markRead:'पढ़ा हुआ चिह्नित करें', markAllRead:'सभी को पढ़ा हुआ चिह्नित करें', settings:'प्राथमिकताएँ', forecast:'5-दिन का पूर्वानुमान', climateRisk:'मौसमी जलवायु संदर्भ', offline:'कुछ जानकारी ऑफ़लाइन उपलब्ध नहीं हो सकती।' },
    ta: { home:'முகப்பு', advisor:'பயிர் ஆலோசகர்', weather:'வானிலை', chat:'சாத்தியிடம் கேளுங்கள்', farm:'என் பண்ணை', profile:'சுயவிவரம்', calendar:'பயிர் காலண்டர்', climate:'காலநிலை தகவல்', notifications:'அறிவிப்புகள்', welcome:'வணக்கம் விவசாயி', welcomeSub:'சிறந்த பருவத்திற்குத் திட்டமிடுவோம்.', findCrop:'பொருத்தமான பயிர்களைக் கண்டறியவும்', recommended:'உங்கள் நிலத்திற்கான பரிந்துரைகள்', viewAll:'அனைத்தையும் காண்க', today:'இன்று', seasonal:'பருவ முன்னோட்டம்', quickActions:'விரைவு செயல்கள்', quickCrop:'சிறந்த பயிரைக் கண்டறி', quickWeather:'வானிலையைப் பார்', quickCalendar:'பயிர் காலண்டர்', quickTips:'விவசாயக் குறிப்புகள்', water:'நீர் தேவை', duration:'பயிர் காலம்', risk:'காலநிலை அபாயம்', save:'பயிரைச் சேமி', saved:'சேமிக்கப்பட்டது', details:'விவரங்களைக் காண்க', compare:'ஒப்பிடு', signIn:'உள்நுழை', register:'கணக்கை உருவாக்கு', email:'மின்னஞ்சல்', password:'கடவுச்சொல்', name:'உங்கள் பெயர்', signOut:'வெளியேறு', language:'மொழி', darkMode:'இருண்ட தோற்றம்', lightMode:'ஒளி தோற்றம்', location:'பண்ணை இடம்', district:'மாவட்டம்', state:'மாநிலம்', village:'கிராமம் / நகரம்', acres:'நில அளவு (ஏக்கர்)', soil:'மண் வகை', irrigation:'நீர் கிடைக்கும் நிலை', season:'பயிர் பருவம்', rainfall:'எதிர்பார்க்கும் மழை (மிமீ)', findSuitable:'பொருத்தமான பயிர்களைக் கண்டறி', myCrops:'என் பயிர்கள்', savedCrops:'சேமித்த பயிர்கள்', addActivity:'செயலைச் சேர்', markRead:'படித்ததாகக் குறி', markAllRead:'அனைத்தையும் படித்ததாகக் குறி', settings:'விருப்பங்கள்', forecast:'5 நாள் முன்னறிவிப்பு', climateRisk:'பருவ காலநிலை சூழல்', offline:'சில தகவல்கள் இணையமின்றி கிடைக்காமல் இருக்கலாம்.' },
    kn: { home:'ಮುಖಪುಟ', advisor:'ಬೆಳೆ ಸಲಹೆ', weather:'ಹವಾಮಾನ', chat:'ಸಾಥಿಯನ್ನು ಕೇಳಿ', farm:'ನನ್ನ ಹೊಲ', profile:'ಪ್ರೊಫೈಲ್', calendar:'ಬೆಳೆ ಕ್ಯಾಲೆಂಡರ್', climate:'ಹವಾಮಾನ ಮಾಹಿತಿ', notifications:'ಅಧಿಸೂಚನೆಗಳು', welcome:'ನಮಸ್ಕಾರ ರೈತರೇ', welcomeSub:'ಉತ್ತಮ ಬೆಳೆ ಹಂಗಾಮಿಗೆ ಯೋಜಿಸೋಣ.', findCrop:'ಸೂಕ್ತ ಬೆಳೆಗಳನ್ನು ಹುಡುಕಿ', recommended:'ನಿಮ್ಮ ಹೊಲಕ್ಕೆ ಸೂಕ್ತ ಬೆಳೆಗಳು', viewAll:'ಎಲ್ಲವನ್ನೂ ನೋಡಿ', today:'ಇಂದು', seasonal:'ಹಂಗಾಮಿನ ಮುನ್ಸೂಚನೆ', quickActions:'ತ್ವರಿತ ಆಯ್ಕೆಗಳು', quickCrop:'ಉತ್ತಮ ಬೆಳೆ ಹುಡುಕಿ', quickWeather:'ಹವಾಮಾನ ನೋಡಿ', quickCalendar:'ಬೆಳೆ ಕ್ಯಾಲೆಂಡರ್', quickTips:'ಕೃಷಿ ಸಲಹೆಗಳು', water:'ನೀರಿನ ಅಗತ್ಯ', duration:'ಬೆಳೆ ಅವಧಿ', risk:'ಹವಾಮಾನ ಅಪಾಯ', save:'ಬೆಳೆ ಉಳಿಸಿ', saved:'ಉಳಿಸಲಾಗಿದೆ', details:'ವಿವರಗಳನ್ನು ನೋಡಿ', compare:'ಹೋಲಿಸಿ', signIn:'ಲಾಗಿನ್', register:'ಖಾತೆ ರಚಿಸಿ', email:'ಇಮೇಲ್', password:'ಪಾಸ್‌ವರ್ಡ್', name:'ನಿಮ್ಮ ಹೆಸರು', signOut:'ಲಾಗ್‌ಔಟ್', language:'ಭಾಷೆ', darkMode:'ಡಾರ್ಕ್ ಥೀಮ್', lightMode:'ಲೈಟ್ ಥೀಮ್', location:'ಹೊಲದ ಸ್ಥಳ', district:'ಜಿಲ್ಲೆ', state:'ರಾಜ್ಯ', village:'ಗ್ರಾಮ / ಪಟ್ಟಣ', acres:'ಹೊಲದ ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)', soil:'ಮಣ್ಣಿನ ವಿಧ', irrigation:'ನೀರಿನ ಲಭ್ಯತೆ', season:'ಬೆಳೆ ಹಂಗಾಮು', rainfall:'ಋತುಮಾನದ ಮಳೆ (ಮಿಮೀ)', findSuitable:'ಸೂಕ್ತ ಬೆಳೆಗಳನ್ನು ಹುಡುಕಿ', myCrops:'ನನ್ನ ಬೆಳೆಗಳು', savedCrops:'ಉಳಿಸಿದ ಬೆಳೆಗಳು', addActivity:'ಚಟುವಟಿಕೆ ಸೇರಿಸಿ', markRead:'ಓದಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ', markAllRead:'ಎಲ್ಲವನ್ನೂ ಓದಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ', settings:'ಆದ್ಯತೆಗಳು', forecast:'5 ದಿನಗಳ ಮುನ್ಸೂಚನೆ', climateRisk:'ಹಂಗಾಮಿನ ಹವಾಮಾನ ಸಂದರ್ಭ', offline:'ಕೆಲವು ಮಾಹಿತಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಲಭ್ಯವಿರದಿರಬಹುದು.' },
    mr: { home:'मुख्यपृष्ठ', advisor:'पीक सल्ला', weather:'हवामान', chat:'साथीला विचारा', farm:'माझे शेत', profile:'प्रोफाइल', calendar:'पीक दिनदर्शिका', climate:'हवामान माहिती', notifications:'सूचना', welcome:'नमस्कार शेतकरी', welcomeSub:'चांगल्या हंगामाचे नियोजन करूया.', findCrop:'योग्य पिके शोधा', recommended:'तुमच्या शेतासाठी शिफारस केलेली पिके', viewAll:'सर्व पहा', today:'आज', seasonal:'हंगामी अंदाज', quickActions:'जलद पर्याय', quickCrop:'योग्य पीक शोधा', quickWeather:'हवामान पहा', quickCalendar:'पीक दिनदर्शिका', quickTips:'शेतीविषयक टिप्स', water:'पाण्याची गरज', duration:'पीक कालावधी', risk:'हवामान धोका', save:'पीक जतन करा', saved:'जतन केले', details:'तपशील पहा', compare:'तुलना करा', signIn:'लॉग इन', register:'खाते तयार करा', email:'ईमेल पत्ता', password:'पासवर्ड', name:'तुमचे नाव', signOut:'लॉग आउट', language:'भाषा', darkMode:'डार्क थीम', lightMode:'लाईट थीम', location:'शेताचे ठिकाण', district:'जिल्हा', state:'राज्य', village:'गाव / शहर', acres:'शेताचे क्षेत्र (एकर)', soil:'मातीचा प्रकार', irrigation:'पाण्याची उपलब्धता', season:'पीक हंगाम', rainfall:'अपेक्षित हंगामी पाऊस (मिमी)', findSuitable:'योग्य पिके शोधा', myCrops:'माझी पिके', savedCrops:'जतन केलेली पिके', addActivity:'काम जोडा', markRead:'वाचले असे चिन्हांकित करा', markAllRead:'सर्व वाचले असे चिन्हांकित करा', settings:'प्राधान्ये', forecast:'5 दिवसांचा अंदाज', climateRisk:'हंगामी हवामान संदर्भ', offline:'काही माहिती ऑफलाइन उपलब्ध नसू शकते.' }
  };


  Object.assign(LANG.en, { suitableLand:'Suitable crops on your land', suitableLandSub:'ClimateSaathi checks your location, current weather and the crop growing period. You do not need a soil report to begin.', irrigationGuidance:'Irrigation guidance', irrigationGuidanceSub:'A simple estimate of extra water needs and the crop stages that need attention.', cropCycleOutlook:'90–120 day growing-period outlook', cropCycleSub:'Seasonal model guidance is grouped into periods. It is not an exact day-by-day forecast.', listenAdvice:'Listen', searchLocation:'Search your village or district', useMyLocation:'Use my location', previewCrops:'Preview crops for this location', optionalSoil:'Soil report (optional)', noSoilNeeded:'No soil report needed to get started.' });
  Object.assign(LANG.te, { suitableLand:'మీ పొలానికి సరిపోయే పంటలు', suitableLandSub:'మీ ప్రాంతం, ప్రస్తుత వాతావరణం, పంట కాలాన్ని బట్టి ClimateSaathi పంటలను సూచిస్తుంది. మొదట నేల పరీక్ష అవసరం లేదు.', irrigationGuidance:'నీటి పారుదల సూచనలు', irrigationGuidanceSub:'పంటకు అదనంగా ఎంత నీరు అవసరం కావచ్చు, ఏ దశల్లో జాగ్రత్త అవసరమో చూడండి.', cropCycleOutlook:'90–120 రోజుల పంట కాల అంచనా', cropCycleSub:'సీజనల్ మోడల్ అంచనాలు కాలాల వారీగా చూపిస్తాం. ఇవి రోజువారీ ఖచ్చితమైన వాతావరణ అంచనాలు కావు.', listenAdvice:'వినండి', searchLocation:'మీ గ్రామం లేదా జిల్లాను వెతకండి', useMyLocation:'నా ప్రస్తుత ప్రాంతం', previewCrops:'ఈ ప్రాంతానికి పంటలు చూడండి', optionalSoil:'నేల పరీక్ష వివరాలు (ఐచ్చికం)', noSoilNeeded:'మొదట పంట సూచనల కోసం నేల పరీక్ష అవసరం లేదు.' });
  Object.assign(LANG.hi, { suitableLand:'आपकी जमीन के लिए उपयुक्त फसलें', suitableLandSub:'ClimateSaathi आपके स्थान, मौसम और फसल अवधि के आधार पर सुझाव देता है। शुरुआत के लिए मिट्टी की रिपोर्ट जरूरी नहीं है।', irrigationGuidance:'सिंचाई संबंधी सलाह', irrigationGuidanceSub:'अनुमानित अतिरिक्त पानी और फसल के महत्वपूर्ण चरण देखें।', cropCycleOutlook:'90–120 दिन की फसल अवधि का अनुमान', cropCycleSub:'मौसमी मॉडल का अनुमान अवधि के अनुसार दिखाया गया है, यह रोज़ाना का निश्चित पूर्वानुमान नहीं है।', listenAdvice:'सुनें', searchLocation:'अपना गांव या जिला खोजें', useMyLocation:'मेरी लोकेशन इस्तेमाल करें', previewCrops:'इस जगह के लिए फसलें देखें', optionalSoil:'मिट्टी की रिपोर्ट (वैकल्पिक)', noSoilNeeded:'शुरू करने के लिए मिट्टी की रिपोर्ट जरूरी नहीं है।' });
  Object.assign(LANG.ta, { suitableLand:'உங்கள் நிலத்திற்கு ஏற்ற பயிர்கள்', suitableLandSub:'உங்கள் இடம், தற்போதைய வானிலை மற்றும் பயிர் காலத்தை வைத்து ClimateSaathi பரிந்துரைக்கும். தொடங்க மண் பரிசோதனை தேவையில்லை.', irrigationGuidance:'பாசன வழிகாட்டுதல்', irrigationGuidanceSub:'கூடுதல் நீர் தேவை மற்றும் கவனிக்க வேண்டிய பயிர் நிலைகளைப் பாருங்கள்.', cropCycleOutlook:'90–120 நாள் பயிர் காலக் கணிப்பு', cropCycleSub:'பருவகால மாதிரி கணிப்பு காலப் பகுதிகளாகக் காட்டப்படுகிறது; இது தினசரி உறுதியான கணிப்பு அல்ல.', listenAdvice:'கேளுங்கள்', searchLocation:'உங்கள் கிராமம் அல்லது மாவட்டத்தைத் தேடுங்கள்', useMyLocation:'எனது இடத்தைப் பயன்படுத்து', previewCrops:'இந்த இடத்திற்கான பயிர்களைப் பாருங்கள்', optionalSoil:'மண் அறிக்கை (விருப்பம்)', noSoilNeeded:'தொடங்க மண் அறிக்கை தேவையில்லை.' });
  Object.assign(LANG.kn, { suitableLand:'ನಿಮ್ಮ ಜಮೀನಿಗೆ ಸೂಕ್ತ ಬೆಳೆಗಳು', suitableLandSub:'ನಿಮ್ಮ ಸ್ಥಳ, ಹವಾಮಾನ ಮತ್ತು ಬೆಳೆಯ ಅವಧಿಯನ್ನು ಆಧರಿಸಿ ClimateSaathi ಬೆಳೆಗಳನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಆರಂಭಕ್ಕೆ ಮಣ್ಣಿನ ವರದಿ ಅಗತ್ಯವಿಲ್ಲ.', irrigationGuidance:'ನೀರಾವರಿ ಮಾರ್ಗದರ್ಶನ', irrigationGuidanceSub:'ಹೆಚ್ಚುವರಿ ನೀರಿನ ಅಂದಾಜು ಮತ್ತು ಗಮನಿಸಬೇಕಾದ ಬೆಳೆಯ ಹಂತಗಳನ್ನು ನೋಡಿ.', cropCycleOutlook:'90–120 ದಿನಗಳ ಬೆಳೆ ಅವಧಿಯ ಅಂದಾಜು', cropCycleSub:'ಋತುಮಾನದ ಮಾದರಿ ಅಂದಾಜನ್ನು ಅವಧಿಗಳಾಗಿ ತೋರಿಸಲಾಗುತ್ತದೆ; ಇದು ಪ್ರತಿದಿನದ ಖಚಿತ ಮುನ್ಸೂಚನೆ ಅಲ್ಲ.', listenAdvice:'ಕೇಳಿ', searchLocation:'ನಿಮ್ಮ ಗ್ರಾಮ ಅಥವಾ ಜಿಲ್ಲೆಯನ್ನು ಹುಡುಕಿ', useMyLocation:'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ', previewCrops:'ಈ ಸ್ಥಳಕ್ಕೆ ಬೆಳೆಗಳನ್ನು ನೋಡಿ', optionalSoil:'ಮಣ್ಣಿನ ವರದಿ (ಐಚ್ಛಿಕ)', noSoilNeeded:'ಪ್ರಾರಂಭಿಸಲು ಮಣ್ಣಿನ ವರದಿ ಅಗತ್ಯವಿಲ್ಲ.' });
  Object.assign(LANG.mr, { suitableLand:'तुमच्या जमिनीसाठी योग्य पिके', suitableLandSub:'तुमचे ठिकाण, सध्याचे हवामान आणि पीक कालावधी पाहून ClimateSaathi सूचना देते. सुरुवातीला मातीचा अहवाल आवश्यक नाही.', irrigationGuidance:'सिंचन मार्गदर्शन', irrigationGuidanceSub:'अतिरिक्त पाण्याचा अंदाज आणि लक्ष द्यावयाच्या पीक अवस्था पाहा.', cropCycleOutlook:'90–120 दिवसांचा पीक कालावधी अंदाज', cropCycleSub:'हंगामी मॉडेलचा अंदाज कालावधीनुसार दाखवला जातो; तो दररोजचा खात्रीशीर अंदाज नाही.', listenAdvice:'ऐका', searchLocation:'तुमचे गाव किंवा जिल्हा शोधा', useMyLocation:'माझे स्थान वापरा', previewCrops:'या ठिकाणासाठी पिके पाहा', optionalSoil:'मातीचा अहवाल (ऐच्छिक)', noSoilNeeded:'सुरुवात करण्यासाठी मातीचा अहवाल आवश्यक नाही.' });

  Object.assign(LANG.te, {"wxTitle":"మీ ప్రణాళికకు తోడ్పడే వాతావరణ సమాచారం.","wxDesc":"ప్రత్యక్ష వాతావరణ సేవ ప్రస్తుతం అందుబాటులో లేదు. చూపిస్తున్న విలువలు ప్రస్తుత పరిశీలనలు లేదా అంచనాలు కావు.","wxReload":"వాతావరణ సమాచారాన్ని మళ్లీ లోడ్ చేయండి","wxOverview":"వాతావరణ సమాచారం","wxStatus":"డేటా స్థితి","wxSelected":"మీరు ఎంచుకున్న ప్రాంతానికి వాతావరణ సమాచారం","wxNote":"ప్రత్యక్ష వాతావరణ వివరాలు అందుబాటులో లేవు. ఈ విలువలు మీ ప్రాంతానికి ఖచ్చితంగా సరిపోవు; వ్యవసాయ నిర్ణయాలకు వీటిపై ఆధారపడవద్దు.","wxFive":"5 రోజుల వాతావరణ అంచనా","wxFeed":"వాతావరణ సమాచారం అందుబాటులో లేదు · చూపిస్తున్న అంచనాలు ప్రత్యక్షమైనవి కావు.","wxHumidity":"తేమ","wxRain":"వర్షపాతం","wxWind":"గాలి వేగం","wxLiveOff":"ప్రత్యక్ష వాతావరణ సమాచారం లేదు · చూపిస్తున్న విలువలు ప్రత్యక్షమైనవి కావు","wxSeasonOff":"సీజన్ అంచనా నిలిపివేయబడింది","wxNoSeason":"ప్రత్యక్ష లేదా సీజన్ అంచనా డేటా అనుసంధానించబడలేదు.","wxForecastOff":"ప్రత్యక్ష వాతావరణ అంచనా ప్రస్తుతం అందుబాటులో లేదు."});
  Object.assign(LANG.hi, {"wxTitle":"योजना बनाने में मदद करने वाला मौसम।","wxDesc":"लाइव मौसम सेवा अभी उपलब्ध नहीं है। दिखाए गए मान वर्तमान अवलोकन या पूर्वानुमान नहीं हैं।","wxReload":"मौसम जानकारी फिर से लोड करें","wxOverview":"मौसम विवरण","wxStatus":"डेटा स्थिति","wxSelected":"आपके चुने हुए क्षेत्र का मौसम विवरण","wxNote":"लाइव मौसम जानकारी उपलब्ध नहीं है। ये मान आपके स्थान के अनुसार सत्यापित नहीं हैं; खेती के निर्णयों के लिए इन पर भरोसा न करें।","wxFive":"5-दिन का मौसम पूर्वानुमान","wxFeed":"मौसम डेटा उपलब्ध नहीं · दिखाए गए मान लाइव नहीं हैं।","wxHumidity":"नमी","wxRain":"वर्षा","wxWind":"हवा","wxLiveOff":"लाइव मौसम डेटा उपलब्ध नहीं · दिखाए गए मान लाइव नहीं हैं","wxSeasonOff":"मौसमी पूर्वानुमान बंद है","wxNoSeason":"लाइव या मौसमी पूर्वानुमान डेटा जुड़ा नहीं है।","wxForecastOff":"लाइव मौसम पूर्वानुमान अभी उपलब्ध नहीं है।"});
  Object.assign(LANG.ta, {"wxTitle":"திட்டமிட உதவும் வானிலை.","wxDesc":"நேரடி வானிலை சேவை தற்போது கிடைக்கவில்லை. காட்டப்படும் மதிப்புகள் தற்போதைய பதிவுகளோ முன்னறிவிப்புகளோ அல்ல.","wxReload":"வானிலை விவரங்களை மீண்டும் ஏற்றவும்","wxOverview":"வானிலை விவரம்","wxStatus":"தரவு நிலை","wxSelected":"நீங்கள் தேர்ந்தெடுத்த இடத்திற்கான வானிலை","wxNote":"நேரடி வானிலை விவரங்கள் கிடைக்கவில்லை. இந்த மதிப்புகள் உங்கள் இடத்திற்கானவை அல்ல; விவசாய முடிவுகளுக்கு இவற்றை நம்ப வேண்டாம்.","wxFive":"5 நாள் வானிலை முன்னறிவிப்பு","wxFeed":"வானிலைத் தரவு இல்லை · காட்டப்படும் மதிப்புகள் நேரடியானவை அல்ல.","wxHumidity":"ஈரப்பதம்","wxRain":"மழைப்பொழிவு","wxWind":"காற்று","wxLiveOff":"நேரடி வானிலைத் தரவு இல்லை · காட்டப்படும் மதிப்புகள் நேரடியானவை அல்ல","wxSeasonOff":"பருவ முன்னறிவிப்பு முடக்கப்பட்டுள்ளது","wxNoSeason":"நேரடி அல்லது பருவத் தரவு இணைக்கப்படவில்லை.","wxForecastOff":"நேரடி வானிலை முன்னறிவிப்பு தற்போது கிடைக்கவில்லை."});
  Object.assign(LANG.kn, {"wxTitle":"ಯೋಜನೆಗೆ ಸಹಾಯ ಮಾಡುವ ಹವಾಮಾನ.","wxDesc":"ನೇರ ಹವಾಮಾನ ಸೇವೆ ಈಗ ಲಭ್ಯವಿಲ್ಲ. ತೋರಿಸಲಾದ ಮೌಲ್ಯಗಳು ಪ್ರಸ್ತುತ ವೀಕ್ಷಣೆಗಳು ಅಥವಾ ಮುನ್ಸೂಚನೆಗಳಲ್ಲ.","wxReload":"ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ","wxOverview":"ಹವಾಮಾನ ವಿವರ","wxStatus":"ಡೇಟಾ ಸ್ಥಿತಿ","wxSelected":"ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಪ್ರದೇಶದ ಹವಾಮಾನ ವಿವರ","wxNote":"ನೇರ ಹವಾಮಾನ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ. ಈ ಮೌಲ್ಯಗಳು ನಿಮ್ಮ ಸ್ಥಳಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಿಲ್ಲ; ಕೃಷಿ ನಿರ್ಧಾರಗಳಿಗೆ ಅವುಗಳನ್ನು ಅವಲಂಬಿಸಬೇಡಿ.","wxFive":"5 ದಿನಗಳ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ","wxFeed":"ಹವಾಮಾನ ಡೇಟಾ ಲಭ್ಯವಿಲ್ಲ · ತೋರಿಸಿದ ಮೌಲ್ಯಗಳು ನೇರವಲ್ಲ.","wxHumidity":"ಆರ್ದ್ರತೆ","wxRain":"ಮಳೆ","wxWind":"ಗಾಳಿ","wxLiveOff":"ನೇರ ಹವಾಮಾನ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ · ತೋರಿಸಿದ ಮೌಲ್ಯಗಳು ನೇರವಲ್ಲ","wxSeasonOff":"ಋತುಮಾನದ ಮುನ್ಸೂಚನೆ ನಿಷ್ಕ್ರಿಯವಾಗಿದೆ","wxNoSeason":"ನೇರ ಅಥವಾ ಋತುಮಾನದ ಡೇಟಾ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ.","wxForecastOff":"ನೇರ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಈಗ ಲಭ್ಯವಿಲ್ಲ."});
  Object.assign(LANG.mr, {"wxTitle":"नियोजनास मदत करणारी हवामान माहिती.","wxDesc":"थेट हवामान सेवा सध्या उपलब्ध नाही. दाखवलेली मूल्ये सध्याची निरीक्षणे किंवा अंदाज नाहीत.","wxReload":"हवामान माहिती पुन्हा लोड करा","wxOverview":"हवामान आढावा","wxStatus":"माहितीची स्थिती","wxSelected":"तुम्ही निवडलेल्या भागाचा हवामान आढावा","wxNote":"थेट हवामान माहिती उपलब्ध नाही. ही मूल्ये तुमच्या ठिकाणासाठी अचूक नाहीत; शेतीच्या निर्णयांसाठी त्यांवर अवलंबून राहू नका.","wxFive":"5 दिवसांचा हवामान अंदाज","wxFeed":"हवामान माहिती उपलब्ध नाही · दाखवलेली मूल्ये थेट नाहीत.","wxHumidity":"आर्द्रता","wxRain":"पर्जन्य","wxWind":"वारा","wxLiveOff":"थेट हवामान माहिती उपलब्ध नाही · दाखवलेली मूल्ये थेट नाहीत","wxSeasonOff":"हंगामी अंदाज बंद आहे","wxNoSeason":"थेट किंवा हंगामी अंदाजाचा डेटा जोडलेला नाही.","wxForecastOff":"थेट हवामान अंदाज सध्या उपलब्ध नाही."});

  Object.assign(LANG.te, {"wxAdvisory":"ప్రత్యక్ష వాతావరణ పరిశీలనలు, అంచనాలు ప్రస్తుతం అందుబాటులో లేవు. చూపిస్తున్న వివరాలు ప్రస్తుతమైనవి కావు లేదా మీ ప్రాంతానికి ఖచ్చితంగా సరిపోవు. విత్తడం, నీటిపారుదల, మందుల పిచికారీ లేదా ఇతర వ్యవసాయ పనుల నిర్ణయాలకు వీటిని ఉపయోగించవద్దు.","wxRainNA":"వర్షం పడే అవకాశం అందుబాటులో లేదు","wxRainfallNA":"వర్షపాతం వివరాలు అందుబాటులో లేవు","wxForecastNA":"వాతావరణ అంచనా అందుబాటులో లేదు","wxService":"వాతావరణ సేవ","wxCurrentNA":"ప్రస్తుత వాతావరణం అందుబాటులో లేదు","wxReloadBtn":"వాతావరణ సమాచారాన్ని మళ్లీ లోడ్ చేయండి"});
  Object.assign(LANG.hi, {"wxAdvisory":"लाइव मौसम अवलोकन और पूर्वानुमान अभी उपलब्ध नहीं हैं। दिखाए गए मान वर्तमान या स्थान के अनुसार सत्यापित नहीं हैं। बुवाई, सिंचाई, छिड़काव या अन्य कृषि कार्यों का निर्णय इनके आधार पर न लें।","wxRainNA":"बारिश की संभावना उपलब्ध नहीं","wxRainfallNA":"वर्षा की जानकारी उपलब्ध नहीं","wxForecastNA":"पूर्वानुमान उपलब्ध नहीं","wxService":"मौसम सेवा","wxCurrentNA":"वर्तमान मौसम उपलब्ध नहीं","wxReloadBtn":"मौसम जानकारी फिर से लोड करें"});
  Object.assign(LANG.ta, {"wxAdvisory":"நேரடி வானிலை பதிவுகளும் முன்னறிவிப்புகளும் தற்போது கிடைக்கவில்லை. காட்டப்படும் மதிப்புகள் தற்போதையவை அல்ல; உங்கள் இடத்திற்கும் துல்லியமாகப் பொருந்தாது. விதைத்தல், நீர்ப்பாசனம், தெளித்தல் அல்லது பிற விவசாய முடிவுகளுக்கு இவற்றைப் பயன்படுத்த வேண்டாம்.","wxRainNA":"மழை வாய்ப்பு கிடைக்கவில்லை","wxRainfallNA":"மழை அளவு கிடைக்கவில்லை","wxForecastNA":"முன்னறிவிப்பு கிடைக்கவில்லை","wxService":"வானிலை சேவை","wxCurrentNA":"தற்போதைய வானிலை கிடைக்கவில்லை","wxReloadBtn":"வானிலை விவரங்களை மீண்டும் ஏற்றவும்"});
  Object.assign(LANG.kn, {"wxAdvisory":"ನೇರ ಹವಾಮಾನ ವೀಕ್ಷಣೆಗಳು ಮತ್ತು ಮುನ್ಸೂಚನೆಗಳು ಈಗ ಲಭ್ಯವಿಲ್ಲ. ತೋರಿಸಲಾದ ಮೌಲ್ಯಗಳು ಪ್ರಸ್ತುತವಲ್ಲ ಅಥವಾ ಸ್ಥಳಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಿಲ್ಲ. ಬಿತ್ತನೆ, ನೀರಾವರಿ, ಸಿಂಪಡಣೆ ಅಥವಾ ಇತರ ಕೃಷಿ ನಿರ್ಧಾರಗಳಿಗೆ ಇವುಗಳನ್ನು ಬಳಸಬೇಡಿ.","wxRainNA":"ಮಳೆಯ ಸಾಧ್ಯತೆ ಲಭ್ಯವಿಲ್ಲ","wxRainfallNA":"ಮಳೆಯ ಪ್ರಮಾಣ ಲಭ್ಯವಿಲ್ಲ","wxForecastNA":"ಮುನ್ಸೂಚನೆ ಲಭ್ಯವಿಲ್ಲ","wxService":"ಹವಾಮಾನ ಸೇವೆ","wxCurrentNA":"ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಲಭ್ಯವಿಲ್ಲ","wxReloadBtn":"ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ"});
  Object.assign(LANG.mr, {"wxAdvisory":"थेट हवामान निरीक्षणे आणि अंदाज सध्या उपलब्ध नाहीत. दाखवलेली मूल्ये सध्याची किंवा स्थानानुसार अचूक नाहीत. पेरणी, सिंचन, फवारणी किंवा इतर शेतीच्या निर्णयांसाठी त्यांचा वापर करू नका.","wxRainNA":"पावसाची शक्यता उपलब्ध नाही","wxRainfallNA":"पावसाची माहिती उपलब्ध नाही","wxForecastNA":"अंदाज उपलब्ध नाही","wxService":"हवामान सेवा","wxCurrentNA":"सध्याचे हवामान उपलब्ध नाही","wxReloadBtn":"हवामान माहिती पुन्हा लोड करा"});
  const state = { user: null, farm: null, csrf: null, language: 'en', unread: 0, compareIds: [], currentPath: '/dashboard', cachedRecommendations: [], landingLocation: null, demoAvailable: false, aiEnabled: false, landingChatMessages: [], chatMessages: [], chatSending: false };
  const navItems = [
    { path: '/dashboard', key: 'home', icon: '⌂' }, { path: '/advisor', key: 'advisor', icon: '✳' },
    { path: '/weather', key: 'weather', icon: '☼' }, { path: '/chat', key: 'chat', icon: '✦' }, { path: '/farm', key: 'farm', icon: '♧' },
    { path: '/profile', key: 'profile', icon: '◎' }, { path: '/calendar', key: 'calendar', icon: '▦' },
    { path: '/climate', key: 'climate', icon: '◉' }, { path: '/notifications', key: 'notifications', icon: '♢' }
  ];
  const t = (key) => (LANG[state.language] && LANG[state.language][key]) || LANG.en[key] || key;
  // Translate catalog-backed UI text after every render, including dynamically inserted components.
  // Only exact catalog phrases are translated; farmer-entered data, crop names and measurements stay intact.
  const translateRenderedUi = (root = app) => {
    const language = LANG[state.language] ? state.language : 'en';
    if (language === 'en' || !root) return;
    const phraseMap = new Map();
    Object.keys(LANG.en).forEach((key) => {
      const source = LANG.en[key];
      const translated = LANG[language]?.[key];
      if (typeof source === 'string' && translated && source !== translated) phraseMap.set(source.trim(), translated);
    });
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach((node) => {
      const original = node.nodeValue;
      const trimmed = original.trim();
      const translated = phraseMap.get(trimmed);
      if (translated) node.nodeValue = original.replace(trimmed, translated);
    });
    root.querySelectorAll('[placeholder], [aria-label], [title], input[type="submit"], input[type="button"]').forEach((element) => {
      ['placeholder', 'aria-label', 'title', 'value'].forEach((attribute) => {
        if (!element.hasAttribute(attribute)) return;
        const translated = phraseMap.get(element.getAttribute(attribute).trim());
        if (translated) element.setAttribute(attribute, translated);
      });
    });
  };

  if (typeof MutationObserver !== 'undefined' && app) {
    const uiTranslationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === 'childList') record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) translateRenderedUi(node);
          else if (node.nodeType === Node.TEXT_NODE) translateRenderedUi(node.parentElement || app);
        });
        else if (record.type === 'characterData') translateRenderedUi(record.target.parentElement || app);
      });
    });
    uiTranslationObserver.observe(app, { childList: true, subtree: true, characterData: true });
  }

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const number = (value, digits = 0) => value == null || value === '' || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString(undefined, { maximumFractionDigits: digits });
  const dateText = (value, options = { day: 'numeric', month: 'short' }) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? esc(value) : date.toLocaleDateString(locale(), options);
  };
  const locale = () => ({ en: 'en-IN', te: 'te-IN', hi: 'hi-IN', ta: 'ta-IN', kn: 'kn-IN', mr: 'mr-IN' }[state.language] || 'en-IN');
  const initials = (name) => String(name || 'F').trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
  const currentTheme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

  function speakAdvice(text) {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) { toast('Voice playback is not supported in this browser.', 'error'); return; }
    const spoken = new SpeechSynthesisUtterance(String(text || ''));
    spoken.lang = ({ en:'en-IN', te:'te-IN', hi:'hi-IN', ta:'ta-IN', kn:'kn-IN', mr:'mr-IN' })[state.language] || 'en-IN';
    spoken.rate = 0.88; spoken.pitch = 1; window.speechSynthesis.cancel(); window.speechSynthesis.speak(spoken);
  }

  function toast(message, type = 'success') {
    const item = document.createElement('div');
    item.className = `pp-toast ${type === 'error' ? 'error' : ''}`;
    item.innerHTML = `<span>${esc(message)}</span><button type="button" aria-label="Dismiss">×</button>`;
    toastRegion.appendChild(item);
    item.querySelector('button').addEventListener('click', () => item.remove());
    window.setTimeout(() => item.remove(), 4300);
  }

  async function api(path, options = {}) {
    const method = String(options.method || 'GET').toUpperCase();
    const headers = { Accept: 'application/json', ...(options.headers || {}) };
    let body = options.body;
    if (body && typeof body !== 'string' && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && state.csrf) headers['X-CSRF-Token'] = state.csrf;
    const response = await fetch(path, { ...options, method, headers, body, credentials: 'same-origin' });
    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await response.json() : { error: await response.text() };
    if (!response.ok) {
      if (response.status === 401 && state.user && !path.startsWith('/api/auth/')) {
        state.user = null; state.csrf = null; state.farm = null;
        navigate('/login');
      }
      throw new Error(data.error || 'The request could not be completed.');
    }
    return data;
  }

  function navigate(path) {
    const next = `#${path.startsWith('/') ? path : `/${path}`}`;
    if (location.hash === next) renderRoute();
    else location.hash = next;
  }

  function setTheme(theme) {
    const selected = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = selected;
    try { localStorage.setItem('plantpulse-theme', selected); } catch (_) {}
    const meta = document.getElementById('theme-color-meta');
    if (meta) meta.content = selected === 'dark' ? '#111b15' : '#173f32';
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      button.setAttribute('aria-pressed', String(selected === 'dark'));
      button.setAttribute('aria-label', selected === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      button.title = selected === 'dark' ? t('lightMode') : t('darkMode');
      button.querySelector('.theme-icon')?.replaceChildren(document.createTextNode(selected === 'dark' ? '☀' : '☾'));
    });
  }

  function renderAuth(mode = 'login') {
    document.documentElement.lang = state.language || 'en';
    const isRegister = mode === 'register';
    app.innerHTML = `
      <div class="pp-auth">
        <section class="pp-auth-art">
          <a class="pp-auth-logo" href="#/welcome"><span class="brand-mark">C<span>S</span></span>ClimateSaathi</a>
          <div><div class="pp-auth-plant">🌱</div><h1>Grow smarter.<br>Plant with confidence.</h1><p>Simple, climate-aware crop guidance to help you plan your next growing season with more clarity.</p></div>
          <small style="color:#b9d1bd">A farmer’s climate and crop planning companion.</small>
        </section>
        <section class="pp-auth-panel">
          <div class="pp-auth-form">
            <div class="row" style="justify-content:flex-end;margin-bottom:20px"><button class="icon-button theme-toggle" type="button" data-theme-toggle><span class="theme-icon">${currentTheme() === 'dark' ? '☀' : '☾'}</span></button></div>
            <span class="pp-eyebrow">${isRegister ? 'START YOUR JOURNEY' : 'WELCOME BACK'}</span>
            <h2>${isRegister ? 'Create your account' : 'Good to see you again'}</h2>
            <p>${isRegister ? 'Set up your farmer profile and make your land easier to plan for.' : 'Sign in to continue to your farm dashboard.'}</p>
            <form id="${isRegister ? 'register-form' : 'login-form'}">
              ${isRegister ? `<div class="pp-field"><label for="auth-name">${t('name')}</label><input id="auth-name" name="name" autocomplete="name" required minlength="2" placeholder="Enter your name"></div>` : ''}
              <div class="pp-field"><label for="auth-email">${t('email')}</label><input id="auth-email" type="email" name="email" autocomplete="email" required placeholder="you@example.com"></div>
              <div class="pp-field"><label for="auth-password">${t('password')}</label><input id="auth-password" type="password" name="password" autocomplete="${isRegister ? 'new-password' : 'current-password'}" required minlength="${isRegister ? '8' : '1'}" placeholder="${isRegister ? 'At least 8 characters' : 'Enter your password'}"></div>
              <button class="btn btn-primary btn-lg btn-wide" type="submit">${isRegister ? 'Create account' : 'Sign in'} <span>→</span></button>
            </form>
            <div class="pp-auth-foot"><a href="#/welcome">← Explore ClimateSaathi</a><br>${isRegister ? 'Already have an account?' : 'New to ClimateSaathi?'} <a href="#/${isRegister ? 'login' : 'register'}">${isRegister ? 'Sign in' : 'Create an account'}</a></div>
            ${(!isRegister && state.demoAvailable) ? `<div class="pp-demo-note"><strong>Local demo access</strong><br>Email: <b>demo@plantpulse.in</b><br>Password: <b>ClimateSaathi@123</b><br><small>Sample account for local evaluation only.</small></div>` : ''}
          </div>
        </section>
      </div>`;
    setTheme(currentTheme());
    app.querySelector('.pp-auth')?.classList.add('pp-enter');
  }

  function shell(content, title, active) {
    document.documentElement.lang = state.language || 'en';
    const locationName = [state.farm?.village, state.farm?.district].filter(Boolean).join(', ') || 'Set your farm location';
    const sidebar = navItems.map((item) => `<a class="nav-link pp-nav-link ${active === item.path ? 'active' : ''}" href="#${item.path}"><span class="nav-icon">${item.icon}</span><span>${t(item.key)}</span>${item.path === '/notifications' && state.unread ? `<b class="pp-nav-count">${state.unread}</b>` : ''}</a>`).join('');
    app.innerHTML = `
      <div class="app-shell">
        <aside class="sidebar" id="plantpulse-sidebar">
          <a class="brand" href="#/dashboard"><span class="brand-mark">C<span>S</span></span><span class="brand-copy"><strong>ClimateSaathi</strong><small>GROW WITH CONFIDENCE</small></span></a>
          <div class="pp-sidebar-scroll">
            <div class="pp-nav-section"><div class="pp-nav-label">WORKSPACE</div><nav class="side-nav">${sidebar}</nav></div>
          </div>
          <div class="sidebar-bottom">
            <div class="help-card"><span class="help-icon">✦</span><strong>Growing together</strong><p>Small, timely insights can make a big difference.</p><a href="#/climate">Explore insights <span>↗</span></a></div>
            <a class="user-mini" href="#/profile"><span class="avatar">${esc(initials(state.user?.name))}</span><span><strong class="pp-user-name">${esc(state.user?.name || 'Farmer')}</strong><small>${esc(state.user?.email || '')}</small></span><span class="mini-more">···</span></a>
          </div>
        </aside>
        <div class="main-area">
          <header class="topbar">
            <button class="mobile-menu pp-mobile-menu-button" type="button" data-action="menu-toggle" aria-label="Toggle navigation" aria-controls="plantpulse-sidebar">☰</button>
            <div class="topbar-context"><span class="eyebrow">YOUR FARMING COMPANION</span><strong class="pp-top-title">${esc(title)}</strong></div>
            <div class="topbar-actions">
              <span class="top-location">⌖ <span>${esc(locationName)}</span></span>
              <button class="icon-button theme-toggle" type="button" data-theme-toggle aria-label="Switch theme"><span class="theme-icon">${currentTheme() === 'dark' ? '☀' : '☾'}</span></button>
              <a class="icon-button notification-button" href="#/notifications" aria-label="Notifications">♢${state.unread ? '<i></i>' : ''}</a>
              <a class="avatar avatar-top" href="#/profile" aria-label="Open profile">${esc(initials(state.user?.name))}</a>
            </div>
          </header>
          <main class="content-wrap"><div class="pp-page">${content}</div></main>
          <footer class="app-footer"><span>© ${new Date().getFullYear()} ClimateSaathi</span><span>Grow smarter. Plant with confidence.</span><a href="#/climate">Climate insights</a></footer>
        </div>
        <nav class="mobile-bottom-nav" aria-label="Primary navigation">
          ${navItems.slice(0, 5).map((item) => `<a class="${active === item.path ? 'active' : ''}" href="#${item.path}"><span>${item.icon}</span><small>${t(item.key)}</small></a>`).join('')}
        </nav>
      </div>`;
    setTheme(currentTheme());
    app.querySelector('.pp-page')?.classList.add('pp-enter');
  }

  function intro(eyebrow, title, description, action = '') {
    return `<section class="pp-page-intro"><div><span class="pp-eyebrow">${esc(eyebrow)}</span><h1>${title}</h1><p>${description}</p></div>${action}</section>`;
  }

  function sectionHead(title, description = '', action = '') {
    return `<div class="pp-section-head"><div><h2>${title}</h2>${description ? `<p>${description}</p>` : ''}</div>${action}</div>`;
  }

  function riskClass(risk) { return String(risk || '').toLowerCase() === 'low' ? 'low' : String(risk || '').toLowerCase() === 'high' ? 'high' : 'moderate'; }
  function cropImage(crop) {
    if (crop.image_url) return crop.image_url;
    const name = String(crop.name || '').toLowerCase();
    const images = {
      'cotton': 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=82',
      'green gram': 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=82',
      'maize': 'https://images.unsplash.com/photo-1601593768794-8c4f6a9a6d77?auto=format&fit=crop&w=900&q=82',
      'rice': 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=900&q=82',
      'groundnut': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=82',
      'sorghum': 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=82',
      'chickpea': 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=900&q=82',
      'red gram': 'https://images.unsplash.com/photo-1499529112087-3cb3b73cec95?auto=format&fit=crop&w=900&q=82'
    };
    return images[name] || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=82';
  }
  function cropArt(crop, index = 0) {
    const emoji = crop.icon || '🌱';
    return `<div class="pp-crop-art crop-tone-${(index % 3) + 1} has-image"><img src="${esc(cropImage(crop))}" alt="${esc(crop.name || 'Farm crop')} growing in a field" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='/assets/images/farm-landscape.svg'"><span>${esc(emoji)}</span></div>`;
  }
  function cropCard(crop, index = 0, recommendation = false) {
    const score = Number(crop.suitability_score ?? crop.score ?? 0);
    const risk = crop.risk_level || crop.risk || 'Moderate';
    const name = state.language === 'te' && crop.local_name ? crop.local_name : crop.name;
    const waterEstimate = crop.advisory?.estimatedSupplementalIrrigationMm != null
      ? `${number(crop.advisory.estimatedSupplementalIrrigationMm)} mm estimated water gap for this crop period · about ${number((crop.advisory.estimatedSupplementalLitresPerAcre || 0) / 100000, 1)} lakh litres/acre before field efficiency`
      : 'Seasonal rainfall outlook unavailable. No crop-period water gap is estimated; review reliable water access and local rainfall before planting.';
    return `<article class="pp-crop-card">
      ${cropArt(crop, index)}
      <div class="pp-crop-content">
        <div class="pp-crop-topline"><h3>${esc(name)}</h3>${recommendation ? `<span class="pp-risk-pill ${riskClass(risk)}">${esc(risk)} risk</span>` : ''}</div>
        ${recommendation ? `<div class="pp-score" style="margin-top:10px">${number(score)}/100 <small>Crop planning score · not a yield guarantee</small></div>` : `<p>${esc(crop.description || 'Explore the growing season, water requirements and practical crop guidance.')}</p>`}
        ${recommendation ? `<p>${esc(crop.reason || crop.description || '')}</p>${crop.advisory ? `<div class="pp-irrigation-mini"><strong>💧 ${esc(crop.advisory.irrigationLevel || 'Review')} irrigation</strong><small>${esc(waterEstimate)}</small></div>` : ''}` : ''}
        <div class="pp-facts"><span class="pp-fact">💧 ${esc(crop.water_need || 'Variable')}</span><span class="pp-fact">⌛ ${number(crop.duration_days)} days</span><span class="pp-fact">🌾 ${esc(crop.season || '')}</span></div>
        <div class="pp-card-actions">
          ${recommendation ? `<button class="btn btn-quiet btn-small pp-listen-button" type="button" data-action="speak-advice" data-speech="${esc(`${crop.name}. ${crop.reason || ''} ${crop.advisory?.irrigationAdvice || ''}`)}" aria-label="${t('listenAdvice')} ${esc(crop.name)}">🔊 ${t('listenAdvice')}</button>` : ''}
          <a class="btn btn-outline btn-small" href="#/crop/${Number(crop.id)}">${t('details')}</a>
          ${recommendation ? `<button class="btn ${crop.saved ? 'btn-quiet' : 'btn-primary'} btn-small" type="button" data-action="save-crop" data-id="${Number(crop.id)}">${crop.saved ? '✓ Saved' : t('save')}</button><label class="pp-checkline" title="Select for comparison"><input type="checkbox" data-compare-id="${Number(crop.id)}" ${state.compareIds.includes(Number(crop.id)) ? 'checked' : ''}> Compare</label>` : `<button class="btn ${crop.saved ? 'btn-quiet' : 'btn-primary'} btn-small" type="button" data-action="${crop.saved ? 'unsave-crop' : 'save-crop'}" data-id="${Number(crop.id)}">${crop.saved ? '✓ Saved' : t('save')}</button>`}
        </div>
      </div>
    </article>`;
  }

  function emptyState(icon, title, message, action = '') {
    return `<div class="pp-empty"><div class="pp-empty-icon">${icon}</div><strong>${title}</strong><p>${message}</p>${action}</div>`;
  }

  function renderLanding(content) {
    document.documentElement.lang = state.language || 'en';
    app.innerHTML = content;
    setTheme(currentTheme());
    app.querySelector('.pp-landing')?.classList.add('pp-enter');
  }

  function seasonalPeriodCards(weather) {
    const periods = weather?.seasonal?.periods || [];
    if (!periods.length) return `<div class="pp-data-note">A long-range seasonal outlook is currently unavailable. Use official local advisories for field decisions.</div>`;
    return `<div class="pp-horizon-grid">${periods.map((period, index) => `<article class="pp-horizon-card" style="--horizon-index:${index}"><span>${esc(period.label)}</span><strong>${number(period.rainfallMm)} <small>mm rain</small></strong><p>${number(period.meanTemperatureC,1)}°C average · ET₀ ${number(period.et0Mm)} mm</p><div class="pp-horizon-track"><i style="width:${Math.max(6, Math.min(100, period.rainfallMm / Math.max(1, ...periods.map((p) => p.rainfallMm)) * 100))}%"></i></div></article>`).join('')}</div>`;
  }

  function landingCropCards(crops, isDemo = false) {
    if (!crops?.length) return `<div class="pp-data-note">Crop options will appear when the local weather service is available. You can still explore ClimateSaathi.</div>`;
    return crops.map((crop, i) => `<article class="pp-landing-crop"><div class="pp-landing-crop-image"><img src="${esc(cropImage(crop))}" alt="${esc(crop.name)} crop" loading="lazy"><span>${esc(crop.icon || '🌱')}</span></div><div><small>${isDemo ? 'WEATHER NOT AVAILABLE · PROVISIONAL' : (i === 0 ? 'TOP LOCAL MATCH' : 'ANOTHER OPTION')}</small><strong>${esc(state.language === 'te' && crop.local_name ? crop.local_name : crop.name)}</strong><span>${number(crop.score || crop.suitability_score)}/100 ${isDemo ? 'catalogue / season score only' : 'planning score'}</span></div></article>`).join('');
  }

  function pageWelcome() {
    const selected = state.landingLocation;
    const startLabel = selected?.label || 'Warangal, Telangana';
    return `<div class="pp-landing">
      <header class="pp-landing-nav"><a class="pp-landing-brand" href="#/welcome"><span class="brand-mark">C<span>S</span></span><span><strong>ClimateSaathi</strong><small>GROW WITH CONFIDENCE</small></span></a><nav><a href="#landing-how">How it works</a><a href="#landing-benefits">For farmers</a><a href="#landing-outlook">120-day outlook</a></nav><div class="pp-landing-actions"><select aria-label="Choose language" data-language-quick><option value="en" ${state.language==='en'?'selected':''}>English</option><option value="te" ${state.language==='te'?'selected':''}>తెలుగు</option><option value="hi" ${state.language==='hi'?'selected':''}>हिंदी</option><option value="ta" ${state.language==='ta'?'selected':''}>தமிழ்</option><option value="kn" ${state.language==='kn'?'selected':''}>ಕನ್ನಡ</option><option value="mr" ${state.language==='mr'?'selected':''}>मराठी</option></select><button class="theme-toggle" type="button" data-theme-toggle aria-label="Toggle dark theme"><span class="theme-icon">${currentTheme()==='dark'?'☀':'☾'}</span></button><a class="btn btn-outline" href="#/login">Sign in</a></div></header>
      <section class="pp-landing-hero"><div class="pp-landing-copy"><span class="pp-landing-kicker"><i></i> WEATHER-LED CROP PLANNING FOR INDIA</span><h1>Know what to grow.<br><em>Before the season</em> begins.</h1><p>ClimateSaathi looks at your location, live weather and the next 90–120 days of seasonal outlook to help you compare crops and plan irrigation.</p><form class="pp-landing-location-form" id="landing-location-form"><label for="landing-location-input">${t('searchLocation')}</label><div class="pp-landing-location-row"><div class="pp-location-search"><input id="landing-location-input" name="location" autocomplete="off" placeholder="e.g. Warangal, Hanamkonda, Karimnagar" value="${esc(selected?.label || '')}"><div class="pp-location-suggestions" id="landing-location-suggestions" hidden></div></div><button type="submit" class="btn btn-primary">${t('previewCrops')} →</button></div><button type="button" class="pp-landing-gps" data-action="landing-detect-location">⌖ ${t('useMyLocation')}</button></form><div class="pp-landing-cta"><a class="btn btn-primary btn-lg" href="#/register">Find crops for my land <span>→</span></a><a class="pp-watch-link" href="#landing-how"><span>▶</span> See how it works</a></div><div class="pp-location-preview"><span>⌖</span><div><small>STARTING LOCATION</small><strong id="landing-location-name">${esc(startLabel)}</strong></div><span class="pp-live-status" id="landing-live-status">CHECKING WEATHER</span></div><p class="pp-landing-note">${t('noSoilNeeded')} Add soil pH or a soil test later for a more refined recommendation.</p></div><div class="pp-landing-visual"><div class="pp-hero-photo"><img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1500&q=88" alt="Green cultivated farmland under a bright sky" fetchpriority="high" onerror="this.onerror=null;this.src='/assets/images/farm-landscape.svg'"><div class="pp-photo-shade"></div><div class="pp-photo-caption"><span>🌱</span><div><strong>Every field has a better-fit crop</strong><small>Start with your location</small></div></div></div><div class="pp-floating-weather"><span class="pp-weather-symbol" id="landing-weather-icon">🌤️</span><div><small id="landing-weather-location">${esc((selected?.name || 'WARANGAL').toUpperCase())} WEATHER</small><strong id="landing-weather-label">Checking local weather…</strong><span id="landing-weather-source">Fetching current conditions</span></div><i class="pp-pulse-dot"></i></div><div class="pp-floating-score"><small>YOUR CROP PLAN</small><strong>90–120 <span>days</span></strong><span>Seasonal outlook</span></div></div></section>
      <section class="pp-landing-trust"><div><strong>Location first</strong><span>One simple starting point</span></div><div><strong>Weather aware</strong><span>Current + forecast conditions</span></div><div><strong>Crop-cycle view</strong><span>90–120 day planning horizon</span></div><div><strong>Farmer friendly</strong><span>Six Indian languages</span></div></section>
      <section class="pp-landing-section" id="landing-benefits"><div class="pp-landing-section-heading"><span class="pp-eyebrow">A CLEARER WAY TO PLAN</span><h2>Suitable crops on your land.<br><em>Without a complicated form.</em></h2><p>ClimateSaathi begins with your village or district. Soil reports are optional—not a barrier to useful first guidance.</p></div><div class="pp-landing-feature-grid"><article><span>⌖</span><h3>1. Choose your location</h3><p>Search for your village, district or use your phone's location. That's enough to begin.</p></article><article><span>☀</span><h3>2. Read the weather</h3><p>See today's conditions, short-range rain forecast and longer seasonal model signals.</p></article><article><span>🌾</span><h3>3. Compare suitable crops</h3><p>Review a planning score, crop duration, water need, climate risk and stage-wise guidance.</p></article><article><span>💧</span><h3>4. Plan irrigation</h3><p>Understand likely supplemental water demand and the growth stages that need attention.</p></article></div></section>
      <section class="pp-landing-outlook" id="landing-outlook"><div class="pp-outlook-image"><img src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=86" alt="Farmer tending green crops" loading="lazy" onerror="this.onerror=null;this.src='/assets/images/farm-landscape.svg'"></div><div class="pp-outlook-copy"><span class="pp-eyebrow">LOOK BEYOND TODAY</span><h2>Plan for the crop cycle,<br><em>not just this afternoon.</em></h2><p>Many crops need 90–120 days or more. ClimateSaathi compares seasonal temperature, rainfall and atmospheric water demand across the crop's assessed growing period.</p><div class="pp-outlook-points"><span>✓ 16-day weather forecast</span><span>✓ Up to 120-day seasonal outlook view</span><span>✓ Increasing uncertainty shown clearly</span><span>✓ Irrigation guidance by growth stage</span></div><a class="btn btn-primary" href="#/register">Create my crop plan →</a><small>Long-range outlooks are model guidance, not guaranteed daily weather.</small></div></section>
      <section class="pp-landing-live" id="landing-how"><div><span class="pp-eyebrow" id="landing-section-location">${esc(startLabel.toUpperCase())}</span><h2>What could grow well<br>around your location?</h2><p>Preview the kind of crop comparison ClimateSaathi prepares. Sign in to save crops and build your farm calendar.</p><a class="btn btn-primary" href="#/register">Get my crop recommendations →</a></div><div class="pp-landing-crops" id="landing-crop-preview"><article class="pp-landing-crop pp-crop-loading"><div class="pp-landing-crop-image">🌱</div><div><small>LOCATION PREVIEW</small><strong>Checking suitable crops…</strong><span>Reading weather and crop season</span></div></article></div></section>
      <section class="pp-landing-enso"><div><span class="pp-eyebrow">CLIMATE OUTLOOK</span><strong>ENSO · <span id="landing-enso-phase">Loading ENSO outlook…</span></strong><small id="landing-enso-date">Official ENSO bulletin currently unavailable</small></div><a href="https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml" target="_blank" rel="noopener noreferrer">NOAA CPC source ↗</a></section>
      <section class="pp-landing-chat pp-panel"><div><span class="pp-eyebrow">MEET YOUR FARMING COMPANION</span><h2>Questions about ClimateSaathi?</h2><p>Ask about crop planning, daily tracking, soil, irrigation, seeds, pest awareness or how to use the platform. The assistant replies in your selected language.</p><label class="cs-language-picker">Language <select data-language-quick aria-label="Choose assistant language"><option value="en" ${state.language==='en'?'selected':''}>English</option><option value="te" ${state.language==='te'?'selected':''}>తెలుగు</option><option value="hi" ${state.language==='hi'?'selected':''}>हिंदी</option><option value="ta" ${state.language==='ta'?'selected':''}>தமிழ்</option><option value="kn" ${state.language==='kn'?'selected':''}>ಕನ್ನಡ</option><option value="mr" ${state.language==='mr'?'selected':''}>मराठी</option></select></label></div><div class="cs-public-chat-thread" id="landing-chat-thread">${state.landingChatMessages.map(item=>'<p class="cs-public-chat-line '+(item.role==='user'?'is-user':'')+'"><strong>'+(item.role==='user'?'You':'ClimateSaathi')+':</strong> '+esc(item.text)+'</p>').join('') || '<p class="pp-muted">Try asking: “How does ClimateSaathi help me plan a crop cycle?”</p>'}</div><form id="landing-chat-form" class="cs-public-chat-form"><label class="sr-only" for="landing-chat-message">Ask ClimateSaathi</label><input id="landing-chat-message" name="message" maxlength="1200" placeholder="Ask how ClimateSaathi works…" required ${state.aiEnabled?'':'disabled'}><button class="btn btn-primary" type="submit" ${state.aiEnabled?'':'disabled'}>Ask Saathi →</button></form>${state.aiEnabled?'':'<small class="pp-data-note">Offline agriculture guide · answers only supported farming topics.</small>'}</section>
      <footer class="pp-landing-footer"><a class="pp-landing-brand" href="#/welcome"><span class="brand-mark">C<span>S</span></span><span><strong>ClimateSaathi</strong><small>GROW WITH CONFIDENCE</small></span></a><span>Grow smarter. Plant with confidence.</span><a href="#/login">Farmer sign in</a></footer>
    </div>`;
  }

  async function loadLandingOverview(renderId) {
    const selected = state.landingLocation;
    const query = selected ? `?${new URLSearchParams({ latitude:String(selected.latitude), longitude:String(selected.longitude), location:selected.name || selected.label, state:selected.admin1 || 'Telangana' }).toString()}` : '';
    try {
      const overview = await api(`/api/public/overview${query}`, { signal: AbortSignal.timeout(24000) });
      if (renderId !== state.renderId || state.currentPath !== '/welcome') return;
      const weather = overview.weather;
      const climate = overview.climate || {};
      const set = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };
      set('landing-enso-phase', climate.available ? climate.phase : 'ENSO information unavailable');
      set('landing-enso-date', climate.available ? `ENSO bulletin · ${climate.date || 'not available'}` : 'Official ENSO bulletin currently unavailable');
      set('landing-location-name', selected?.label || `${overview.farm?.district || 'Warangal'}, ${overview.farm?.state || 'Telangana'}`);
      set('landing-live-status', weather?.isDemo ? 'WEATHER OVERVIEW' : weather?.available ? 'LIVE MODEL DATA' : 'WEATHER UNAVAILABLE');
      set('landing-weather-icon', weather?.current?.icon || '🌤️');
      set('landing-weather-location', `${(selected?.name || overview.farm?.district || 'WARANGAL').toUpperCase()} WEATHER`);
      set('landing-weather-label', weather?.available ? `${number(weather?.current?.temp)}°C · ${weather?.current?.condition || 'Local model estimate'}` : 'Weather information unavailable');
      set('landing-weather-source', weather?.isDemo ? 'Weather feed unavailable · readings are not live' : weather?.available ? 'Open-Meteo model · selected coordinates' : 'Weather feed unavailable');
      set('landing-section-location', `${selected?.name || overview.farm?.district || 'WARANGAL'} · ${selected?.admin1 || overview.farm?.state || 'TELANGANA'}`.toUpperCase());
      const cropPreview = document.getElementById('landing-crop-preview');
      if (cropPreview) cropPreview.innerHTML = landingCropCards(overview.recommendations || [], Boolean(weather?.isDemo || !weather?.available));
    } catch (error) {
      if (renderId !== state.renderId || state.currentPath !== '/welcome') return;
      const set = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };
      set('landing-live-status', 'OFFLINE PREVIEW');
      set('landing-weather-label', 'Weather preview unavailable');
      set('landing-weather-source', 'Check your internet connection and retry');
      const cropPreview = document.getElementById('landing-crop-preview');
      if (cropPreview) cropPreview.innerHTML = `<div class="pp-data-note">We could not reach the local weather service. Try Preview crops again when your connection is available.</div>`;
    }
  }

  async function pageDashboard() {
    const data = await api('/api/dashboard');
    const chatStatus = await api('/api/chat/status').catch(() => ({ enabled: false }));
    state.farm = data.farm; state.unread = data.unreadCount; state.cachedRecommendations = data.recommendations;
    const w = data.weather; const c = data.climate;
    const recommendationCards = data.recommendations.map((r, i) => cropCard(r, i, true)).join('');
    const alerts = data.notifications.length ? data.notifications.slice(0, 2).map((n) => `<div class="pp-list-item"><div class="pp-quick-icon">${n.type === 'weather' ? '🌦️' : n.type === 'climate' ? '🌍' : '🌱'}</div><div class="pp-list-item-main"><strong>${esc(n.title)}</strong><p>${esc(n.message)}</p><small>${dateText(n.created_at, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></div>${n.is_read ? '' : '<span class="pp-risk-pill moderate">New</span>'}</div>`).join('') : emptyState('🔔', 'No recent alerts', 'Important farm and weather alerts will appear here.');
    const periods = seasonalPeriodCards(w);
    const weatherChip = w.available
      ? '<div class="pp-dashboard-weather-chip"><span>' + esc(w.current.icon) + '</span><div><small>MODEL ESTIMATE · ' + esc(w.location || data.farm?.district || 'YOUR AREA') + '</small><strong>' + number(w.current.temp) + '°C · ' + esc(w.current.condition) + '</strong></div></div>'
      : '<div class="pp-dashboard-weather-chip"><span>—</span><div><small>WEATHER CONNECTION</small><strong>Weather information unavailable</strong></div></div>';
    const weatherCard = w.available
      ? '<article class="weather-card pp-weather-hero"><div class="weather-card-top"><div><span class="pp-weather-label">WEATHER OVERVIEW · ' + esc((w.location || data.farm?.district || 'YOUR AREA').toUpperCase()) + '</span><h2>' + number(w.current.temp) + '°<small>C</small></h2><p class="pp-weather-line">' + esc(w.current.condition) + ' · Feels like ' + number(w.current.feels) + '°</p></div><div class="pp-weather-hero-icon">' + esc(w.current.icon) + '</div></div><div class="pp-weather-stats"><div><small>Humidity</small><strong>' + number(w.current.humidity) + '%</strong></div><div><small>Precipitation</small><strong>' + number(w.current.rain,1) + ' mm</strong></div><div><small>Wind</small><strong>' + number(w.current.wind) + ' km/h</strong></div></div><div class="weather-card-foot"><small>Live weather feed unavailable · displayed readings are not live</small><a href="#/weather">Weather details ↗</a></div></article>'
      : '<article class="pp-panel pp-weather-unavailable"><span class="pp-eyebrow">WEATHER SERVICE</span><h2>Weather unavailable</h2><p>' + esc(w.advisory || 'Live weather readings are currently unavailable.') + '</p><button class="btn btn-outline" data-action="refresh-weather">View weather overview</button></article>';
    return `<section class="pp-dashboard-hero"><div class="pp-dashboard-hero-copy"><span class="pp-eyebrow">YOUR LOCAL FARMING COMPANION</span><h1>${t('welcome')} <span>🌱</span></h1><p>${t('welcomeSub')} Start with your location—soil details can be added later.</p><div class="pp-location-chip">⌖ ${esc([data.farm?.village, data.farm?.district, data.farm?.state].filter(Boolean).join(', '))}</div><a class="btn btn-primary btn-lg" href="#/advisor">Find suitable crops <span>→</span></a><a class="pp-inline-link" href="#/farm">Change location / farm details</a></div><div class="pp-dashboard-hero-art"><img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1100&q=86" alt="Cultivated green farmland" loading="lazy" onerror="this.onerror=null;this.src='/assets/images/farm-landscape.svg'">${weatherChip}</div></section>
      <section class="pp-section cs-home-assistant pp-panel"><div class="cs-home-assistant-copy"><span class="pp-eyebrow">YOUR MULTILINGUAL FARMING COMPANION</span><h2>Ask ClimateSaathi <span>✦</span></h2><p>Get clear guidance about crop selection, soil, irrigation, pests, weather and your crop journey—in your saved language.</p><div class="cs-home-assistant-meta"><span class="cs-chat-status ${chatStatus.enabled?'is-ready':''}">${chatStatus.enabled?'Offline guide ready':'AI setup required'}</span><label class="cs-language-picker">Chat language <select data-language-setting aria-label="Chat language"><option value="en" ${state.language==='en'?'selected':''}>English</option><option value="te" ${state.language==='te'?'selected':''}>తెలుగు</option><option value="hi" ${state.language==='hi'?'selected':''}>हिंदी</option><option value="ta" ${state.language==='ta'?'selected':''}>தமிழ்</option><option value="kn" ${state.language==='kn'?'selected':''}>ಕನ್ನಡ</option><option value="mr" ${state.language==='mr'?'selected':''}>मराठी</option></select></label></div></div><form id="home-chat-form" class="cs-home-chat-form"><label class="sr-only" for="home-chat-message">Ask a farming question</label><textarea id="home-chat-message" name="message" rows="2" maxlength="2000" placeholder="${state.language==='te'?'మీ పంట గురించి అడగండి…':state.language==='hi'?'अपनी फसल के बारे में पूछें…':'Ask about supported agriculture topics…'}" ${chatStatus.enabled?'':'disabled'} required></textarea><div><button class="btn btn-primary" type="submit" ${chatStatus.enabled?'':'disabled'}>Ask Saathi ↑</button><a class="text-link" href="#/chat">Open full assistant →</a></div>${chatStatus.enabled?'':'<small class="pp-data-note">Offline agriculture guide · no external AI API key required.</small>'}</form></section>
      <section class="pp-grid-2 pp-dashboard-top">${weatherCard}
      <article class="pp-panel pp-season-summary"><div class="pp-season-heading"><span class="pp-season-icon">🌦️</span><div><span class="pp-eyebrow">${esc(data.season || 'SEASON')} · OUTLOOK</span><h3>Next ${number(w.seasonal?.horizonDays || 120)} days</h3></div></div><strong class="pp-season-number">${w.seasonal?.available ? number(w.seasonal.totalRainfallMm) + ' mm' : 'Not available'}</strong><p>${w.seasonal?.available ? `Seasonal model rainfall indication over ${number(w.seasonal.horizonDays)} days. Model uncertainty increases further into the season.` : 'Waiting for the regional seasonal model feed. Recommendations show a limited-confidence label until then.'}</p><div class="pp-season-meta"><span>🌡 ${w.seasonal?.averageTemperatureC != null ? number(w.seasonal.averageTemperatureC,1) + '°C average' : 'Temperature outlook pending'}</span><span>Source: ${esc(w.seasonal?.source || 'Not available')}</span></div><a href="#/weather" class="text-link">Explore the 120-day outlook →</a></article></section>
      <section class="pp-section pp-panel cs-enso-dashboard"><div><span class="pp-eyebrow">OFFICIAL CLIMATE SIGNAL</span><h3>ENSO · ${esc(c && c.available ? c.phase : 'Unavailable')}</h3><p>${esc(c && c.available ? c.status : 'NOAA bulletin could not be loaded. No phase has been assumed.')}</p><small>Bulletin date: ${esc(c && c.date ? c.date : 'Not available')}</small></div><a class="btn btn-outline btn-small" href="#/climate">View probabilities →</a></section>
      <section class="pp-section">${sectionHead(t('suitableLand'), `${t('suitableLandSub')} · ${esc(data.farm?.district || 'your location')}.`, `<a class="text-link" href="#/recommendations">View all crops →</a>`)}<div class="pp-grid-3">${recommendationCards}</div><div class="pp-data-note">Suitability scores are transparent planning indicators—not yield probabilities. Optional soil information can refine the ranking. Confirm local sowing dates and seed varieties with your agriculture extension officer.</div></section>
      <section class="pp-section pp-panel pp-horizon-panel">${sectionHead(t('cropCycleOutlook'), t('cropCycleSub'))} ${periods}<div class="pp-confidence-note"><span>ⓘ</span><p>${esc(w.seasonal?.confidenceNote || w.seasonal?.summary || 'Seasonal model outlook is unavailable. Use current district advisories.')}</p></div></section>
      <section class="pp-section pp-irrigation-section">${sectionHead(t('irrigationGuidance'), t('irrigationGuidanceSub'))}<div class="pp-grid-3">${data.recommendations.slice(0,3).map((crop) => `<article class="pp-panel pp-irrigation-card"><span class="pp-irrigation-icon">💧</span><small>${esc(crop.name)}</small><strong>${esc(crop.advisory?.irrigationLevel || 'Review')} irrigation</strong><p>${esc(crop.advisory?.irrigationAdvice || 'Review local soil moisture and water access before deciding.')}</p><span class="pp-irrigation-estimate">${crop.advisory?.estimatedSupplementalIrrigationMm != null ? `~${number(crop.advisory.estimatedSupplementalIrrigationMm)} mm indicative gap` : 'Seasonal water gap not available'}</span></article>`).join('')}</div></section>
      <section class="pp-section">${sectionHead(t('quickActions'), 'Simple tools for your next farm decision.')}<div class="pp-quick-grid"><a class="pp-quick-action" href="#/advisor"><span class="pp-quick-icon">🌱</span><span><strong>Find best crop</strong><small>Location-first advice</small></span></a><a class="pp-quick-action" href="#/weather"><span class="pp-quick-icon">☀️</span><span><strong>Check weather</strong><small>16-day forecast</small></span></a><a class="pp-quick-action" href="#/chat"><span class="pp-quick-icon">✦</span><span><strong>Ask Saathi</strong><small>AI farming assistant</small></span></a><a class="pp-quick-action" href="#/calendar"><span class="pp-quick-icon">🗓️</span><span><strong>Crop calendar</strong><small>Plan farm activities</small></span></a><a class="pp-quick-action" href="#/climate"><span class="pp-quick-icon">🌍</span><span><strong>Climate outlook</strong><small>Understand seasonal risk</small></span></a></div></section>
      <section class="pp-section">${sectionHead('Recent farm updates', 'Weather and crop updates connected to your location.')}<div class="pp-list">${alerts}</div></section>`;
  }

  async function pageAdvisor() {
    const farm = await api('/api/farm').then((x) => x.farm).catch(() => state.farm);
    state.farm = farm;
    return `${intro('LOCATION-FIRST CROP ADVISORY', 'What should you grow on your land?', 'Start with your village or district. ClimateSaathi checks local weather and the 90–120 day seasonal outlook. Soil values are optional.', '<a class="btn btn-outline" href="#/farm">My farm details</a>')}
      <form id="advisor-form" class="pp-advisor-form">
        <section class="pp-panel pp-location-panel"><div class="pp-location-panel-icon">⌖</div><div class="pp-location-panel-copy"><span class="pp-eyebrow">STEP 1 · YOUR LOCATION</span><h2>Where is your farm?</h2><p>We will use this location to check weather and find suitable crops in your area.</p></div><div class="pp-location-search-row"><div class="pp-field pp-location-search"><label for="advisor-location">Village / town / district</label><input id="advisor-location" name="location_name" value="${esc([farm?.village || farm?.district || 'Warangal', farm?.district && farm.district !== farm.village ? farm.district : '', farm?.state || 'Telangana'].filter(Boolean).join(', '))}" autocomplete="off" required placeholder="Search Warangal, Hanamkonda..."/><div class="pp-location-suggestions" id="advisor-location-suggestions" hidden></div></div><button class="btn btn-outline pp-detect-button" type="button" data-action="detect-location">⌖ Use my location</button></div><input type="hidden" name="latitude" value="${farm?.latitude ?? 17.9689}"><input type="hidden" name="longitude" value="${farm?.longitude ?? 79.5941}"><input type="hidden" name="district" value="${esc(farm?.district || 'Warangal')}"><input type="hidden" name="state" value="${esc(farm?.state || 'Telangana')}"><div class="pp-location-selected"><span class="pp-live-dot"></span> Current farm area: <strong>${esc(farm?.district || 'Warangal')}, ${esc(farm?.state || 'Telangana')}</strong></div></section>
        <section class="pp-panel pp-advisor-auto"><span class="pp-auto-badge">AUTOMATIC ANALYSIS</span><div class="pp-auto-grid"><div><span>☀️</span><strong>Live local weather</strong><small>Current conditions + up to 16 days</small></div><div><span>📅</span><strong>90–120 day outlook</strong><small>Seasonal model and crop duration</small></div><div><span>💧</span><strong>Water planning</strong><small>Estimated irrigation gap and key stages</small></div></div></section>
        <details class="pp-soil-optional"><summary><span><b>＋</b> Add soil report (optional)</span><small>Skip this if you don't know your soil values</small></summary><div class="pp-form-grid"><div class="pp-field"><label for="advisor-soil">Soil type</label><select id="advisor-soil" name="soil_type"><option value="unknown">Not sure / Skip</option><option value="loamy" ${farm?.soil_type === 'loamy' ? 'selected' : ''}>Loamy</option><option value="clay" ${farm?.soil_type === 'clay' ? 'selected' : ''}>Clay</option><option value="sandy" ${farm?.soil_type === 'sandy' ? 'selected' : ''}>Sandy</option><option value="black" ${farm?.soil_type === 'black' ? 'selected' : ''}>Black soil</option><option value="red" ${farm?.soil_type === 'red' ? 'selected' : ''}>Red soil</option></select></div><div class="pp-field"><label for="advisor-ph">Soil pH</label><input id="advisor-ph" type="number" name="soil_ph" min="3" max="11" step="0.1" value="${farm?.soil_ph ?? ''}" placeholder="Example: 6.8"></div><div class="pp-field"><label for="advisor-n">Nitrogen (N)</label><input id="advisor-n" type="number" name="nitrogen" min="0" max="500" value="${farm?.nitrogen ?? ''}" placeholder="Soil report value"></div><div class="pp-field"><label for="advisor-p">Phosphorus (P)</label><input id="advisor-p" type="number" name="phosphorus" min="0" max="500" value="${farm?.phosphorus ?? ''}" placeholder="Soil report value"></div><div class="pp-field"><label for="advisor-k">Potassium (K)</label><input id="advisor-k" type="number" name="potassium" min="0" max="500" value="${farm?.potassium ?? ''}" placeholder="Soil report value"></div></div><p class="pp-soil-note">Soil values refine the suitability ranking. Your location-based recommendation still works without them.</p></details>
        <div class="pp-advisor-submit"><div><strong>Ready to see suitable crops?</strong><small>Only your location is needed to start.</small></div><button class="btn btn-primary btn-lg" type="submit">Analyse my area <span>→</span></button></div>
      </form><div class="pp-data-note">The 90–120 day view uses seasonal ensemble guidance. It is not a promise of rainfall on a particular day. Crop scores are planning indicators, not yield predictions.</div>`;
  }

  async function pageRecommendations() {
    const data = await api('/api/recommendations');
    state.cachedRecommendations = data.recommendations;
    const cards = data.recommendations.map((crop, i) => cropCard(crop, i, true)).join('');
    const compareBar = `<div class="compare-bar"><span><strong>${state.compareIds.length}</strong> crop(s) selected for comparison</span><small>Select 2 or 3 crops.</small><button class="btn btn-primary btn-small" data-action="open-compare" ${state.compareIds.length < 2 ? 'disabled' : ''}>Compare selected →</button></div>`;
    const seasonalReady = data.recommendations.some((crop) => crop.advisory?.outlookType === 'seasonal-ensemble');
    const advisoryMessage = seasonalReady ? 'Crop scores are planning aids. Seasonal rainfall guidance has uncertainty; check district-level sowing advisories, seed availability and dependable water access before planting.' : 'A reliable 90–120 day seasonal rainfall outlook is unavailable. These are provisional location and season matches; no crop-period irrigation gap has been estimated. Retry when seasonal data is reachable before deciding.';
    return `${intro('YOUR LOCAL CROP SHORTLIST', 'Suitable crops for your land.', 'Ranked using your location, current weather and the assessed crop growing period. Soil report values remain optional.', '<a class="btn btn-outline" href="#/advisor">↻ Update farm inputs</a>')}
      <div class="pp-alert" style="margin-bottom:18px"><div class="pp-alert-icon">🌦️</div><div><strong>${seasonalReady ? 'Seasonal outlook is available' : 'Seasonal data needs a refresh'}</strong><p>${esc(advisoryMessage)}</p></div></div>
      <div class="pp-grid-3">${cards}</div>${compareBar}
      <div class="pp-data-note">The score compares season match, temperature suitability, estimated water demand, seasonal rainfall outlook and optional soil inputs. It is a planning score—not a calibrated yield or success probability.</div>`;
  }

  async function pageCropDetails(id) {
    const data = await api(`/api/crops/${Number(id)}`);
    const crop = data.crop;
    return `${intro('CROP GUIDE', crop.name, esc(crop.description || 'Explore crop requirements and practical guidance.'), '<a href="#/recommendations" class="btn btn-outline">← Back to recommendations</a>')}
      <section class="pp-panel pp-detail-hero"><div class="pp-detail-art pp-detail-image"><img src="${esc(cropImage(crop))}" alt="${esc(crop.name)} crop" loading="lazy"><span>${esc(crop.icon || '🌱')}</span></div><div><span class="pp-eyebrow">${esc(crop.season)} SEASON</span><h1>${esc(crop.name)} <span class="pp-muted" style="font-size:20px">${esc(crop.local_name || '')}</span></h1><p>${esc(crop.description)}</p><div class="pp-facts"><span class="pp-fact">💧 ${esc(crop.water_need)} water need</span><span class="pp-fact">⌛ ${number(crop.duration_days)} days</span><span class="pp-fact">🌡 ${esc(crop.temp_range || 'Varies by variety')}</span></div><button class="btn ${crop.saved ? 'btn-quiet' : 'btn-primary'}" data-action="${crop.saved ? 'unsave-crop' : 'save-crop'}" data-id="${crop.id}">${crop.saved ? '✓ Saved to My Farm' : '＋ Save this crop'}</button></div></section>
      <section class="pp-section pp-grid-2"><article class="pp-panel"><span class="pp-eyebrow">WHY IT MAY BE SUITABLE</span><h2>Crop overview</h2><p class="pp-muted">${esc(crop.reason || crop.description)}</p><div class="pp-facts"><span class="pp-fact">Preferred soil: ${esc(crop.preferred_soil || 'Varies')}</span><span class="pp-fact">Season: ${esc(crop.season)}</span></div>${crop.suitability_score != null ? `<div class="pp-detail-score"><strong>${number(crop.suitability_score)}/100</strong><span>Location and crop-cycle planning score · ${esc(crop.risk_level || 'Review')} risk</span></div>` : ''}<button class="btn btn-quiet btn-small pp-listen-button" data-action="speak-advice" data-speech="${esc(`${crop.name}. ${crop.reason || crop.description || ''} ${crop.advisory?.irrigationAdvice || ''}`)}">🔊 ${t('listenAdvice')}</button></article><article class="pp-panel"><span class="pp-eyebrow">WATER & IMPORTANT PRECAUTIONS</span><h2>${esc(crop.advisory?.irrigationLevel || crop.water_need || 'Water')} irrigation need</h2><p class="pp-muted">${esc(crop.advisory?.irrigationAdvice || crop.guidance || 'Confirm region-specific agronomic practices with your local extension officer.')}</p>${crop.advisory ? `<div class="pp-irrigation-mini pp-detail-water"><strong>${crop.advisory.estimatedSupplementalIrrigationMm != null ? 'Indicative crop-period water gap' : 'Crop-period water gap not calculated'}</strong><small>${crop.advisory.estimatedSupplementalIrrigationMm != null ? `${number(crop.advisory.estimatedSupplementalIrrigationMm)} mm · approximately ${number((crop.advisory.estimatedSupplementalLitresPerAcre || 0)/100000,1)} lakh litres per acre, before irrigation efficiency and field losses.` : 'A validated long-range rainfall outlook is not available. Check local rainfall, soil moisture and dependable water access; do not use a zero-water assumption.'}</small></div><p class="pp-muted pp-small">Outlook assessed: ${number(crop.advisory.assessedDays)} days of ${number(crop.advisory.cropDurationDays)} crop days. ${crop.advisory.fullCycleCovered ? 'The listed crop duration fits the assessed outlook.' : 'The complete crop cycle is not covered by the available outlook.'}</p>` : ''}<div class="pp-alert" style="margin-top:14px"><div class="pp-alert-icon">⚠️</div><div><strong>Local confirmation matters</strong><p>Check field soil moisture, canal/borewell availability and local agricultural advice before setting an irrigation schedule.</p></div></div></article></section>
      <section class="pp-section">${sectionHead('Crop growth stages', 'Approximate day ranges based on the crop duration in the catalogue; actual stages vary by variety and conditions.')}<div class="pp-timeline">${(crop.advisory?.stages || []).map((stage,index)=>`<div class="pp-timeline-item"><span>${index+1}</span><strong>Day ${number(stage.fromDay)}–${number(stage.toDay)} · ${esc(stage.stage)}</strong><p>Check crop condition and soil moisture. Follow locally validated stage-specific guidance.</p>${stage.irrigationFocus ? '<small class="pp-stage-irrigation">💧 Important moisture-sensitive stage</small>' : ''}</div>`).join('') || `<div class="pp-timeline-item"><span>1</span><strong>Land preparation and sowing</strong><p>Use a locally recommended variety and sowing window.</p></div><div class="pp-timeline-item"><span>2</span><strong>Crop growth and harvest</strong><p>Monitor soil moisture and confirm practical advice with your local extension officer.</p></div>`}</div></section>`;
  }

  async function pageWeather() {
    let w;
    try { w = await api('/api/weather'); }
    catch (error) {
      return intro('WEATHER FOR YOUR FARM',t('wxTitle'),t('wxDesc'),'<button class="btn btn-outline" data-action="refresh-weather">View weather overview</button>') + '<section class="pp-panel pp-weather-unavailable"><span class="pp-eyebrow">WEATHER SERVICE CONNECTION</span><h2>Weather data could not be loaded</h2><p>' + esc(error.message || 'Weather information could not be loaded from the app server.') + '</p><p class="pp-muted pp-small">Check your saved farm location and try again. If this continues, the server weather request needs attention.</p><button class="btn btn-primary" data-action="refresh-weather">View weather overview</button></section>';
    }
    const forecasts = (w.forecastDaily || []).map((day) => '<div class="pp-forecast-day"><strong>' + esc(day.day) + '</strong><span class="pp-ficon">' + esc(day.icon) + '</span><small>' + esc(day.condition) + '</small><strong>' + number(day.high) + '° / ' + number(day.low) + '°</strong><small>' + (day.rain == null ? '+t('wxRainNA')+' : 'Rain chance ' + number(day.rain) + '%') + '</small><small>' + (day.rainfallMm == null ? '+t('wxRainfallNA')+' : number(day.rainfallMm,1) + ' mm rain') + '</small></div>').join('');
    const current = w.available
      ? '<section class="pp-grid-2"><article class="weather-card pp-weather-hero"><div class="weather-card-top"><div><span class="pp-weather-label">'+t('wxOverview')+' · ' + esc(w.location).toUpperCase() + '</span><h2>' + number(w.current.temp) + '°<small>C</small></h2><p class="pp-weather-line">' + esc(w.current.condition) + ' · feels like ' + number(w.current.feels) + '°</p></div><div class="pp-weather-hero-icon">' + esc(w.current.icon) + '</div></div><div class="pp-weather-stats"><div><small>'+t('wxHumidity')+'</small><strong>' + number(w.current.humidity) + '%</strong></div><div><small>'+t('wxRain')+'</small><strong>' + number(w.current.rain,1) + ' mm</strong></div><div><small>'+t('wxWind')+'</small><strong>' + number(w.current.wind) + ' km/h</strong></div></div><div class="weather-card-foot"><small>'+t('wxLiveOff')+'</small></div></article>' + '<article class="pp-panel"><span class="pp-eyebrow">'+t('wxStatus')+'</span><h2>'+t('wxSelected')+'</h2><p class="pp-muted">' + esc(w.advisory === 'Live weather observations and forecasts are currently unavailable. Displayed readings are not current or location-calibrated; do not use them to decide sowing, irrigation, spraying or other farm operations.' ? t('wxAdvisory') : w.advisory) + '</p><p class="pp-muted pp-small">'+t('wxNote')+'</p></article></section>'
      : '<section class="pp-panel pp-weather-unavailable"><span class="pp-eyebrow">WEATHER SERVICE</span><h2>Current weather is unavailable</h2><p>' + esc(w.advisory || t('wxForecastOff')) + '</p><p class="pp-muted pp-small">Location: ' + esc(w.location || 'Selected farm') + '</p>' + (w.error ? '<p class="pp-muted pp-small">Provider detail: ' + esc(w.error) + '</p>' : '') + '<button class="btn btn-primary" data-action="refresh-weather">View weather overview</button></section>';
    const forecastsPanel = w.available
      ? '<section class="pp-section">' + sectionHead(''+t('wxFive')+'',''+t('wxFeed')+'') + '<div class="pp-weather-forecast">' + (forecasts || emptyState('☁️','+t('wxForecastNA')+','Live forecast is currently unavailable.')) + '</div></section><section class="pp-section pp-panel pp-horizon-panel">' + sectionHead(''+t('wxSeasonOff')+'',''+t('wxNoSeason')+'') + seasonalPeriodCards(w) + '<div class="pp-confidence-note"><p>' + esc((w.seasonal && (w.seasonal.confidenceNote || w.seasonal.summary)) || 'Seasonal outlook unavailable.') + '</p></div></section><div class="pp-data-note">Live weather and seasonal forecast services are currently unavailable. Displayed readings are not live and should not guide farm decisions.</div>'
      : '<div class="pp-data-note">Weather-based crop scoring is not reliable until valid weather data is available. Check your farm location and retry. No live weather readings are available.</div>';
    return intro('WEATHER FOR YOUR FARM',t('wxTitle'),t('wxDesc'),'<button class="btn btn-outline" data-action="refresh-weather">'+t('wxReload')+'</button>') + current + forecastsPanel;
  }

    async function pageClimate() {
    let c;
    try { c = await api('/api/climate'); }
    catch (error) {
      return intro('CLIMATE INTELLIGENCE','Understand the season, not just today.','Official ENSO updates are currently unavailable. Displayed climate values are not official probabilities or current Pacific conditions.','<button class="btn btn-outline" data-action="refresh-enso">Reload ENSO overview</button>') + '<section class="pp-panel pp-weather-unavailable"><span class="pp-eyebrow">ENSO SERVICE</span><h2>ENSO information could not be loaded</h2><p>' + esc(error.message || 'The ENSO information service is currently unavailable.') + '</p><p class="pp-muted pp-small">Your saved farm information is safe. Retry in a moment.</p><button class="btn btn-primary" data-action="refresh-enso">Reload ENSO overview</button></section>';
    }
    const rows = (c.probabilities || []).map((row) => '<tr><td><strong>' + esc(row.season) + '</strong></td><td>' + number(row.laNina) + '%</td><td>' + number(row.neutral) + '%</td><td>' + number(row.elNino) + '%</td></tr>').join('');
    const available = Boolean(c.available);
    const status = '<section class="pp-panel pp-grid-2"><div><span class="pp-eyebrow">ENSO STATUS</span><h2 style="font-size:34px;margin-top:8px">' + esc(available ? c.phase : 'Unavailable') + '</h2><p class="pp-muted">' + esc(available ? c.status : c.summary) + '</p><span class="pp-tag-demo">' + (available ? (c.isDemo ? 'OFFICIAL UPDATE UNAVAILABLE' : c.isStale ? 'CACHED BULLETIN · REFRESH FAILED' : 'OFFICIAL CPC BULLETIN') : (c.isDemo ? 'UPDATE UNAVAILABLE' : 'OFFICIAL FEED UNAVAILABLE')) + '</span><p class="pp-muted pp-small" style="margin-top:12px">Dataset: ' + esc(c.date || 'Not available') + '</p>' + (c.nextDiscussionDate ? '<p class="pp-muted pp-small">Next scheduled discussion: ' + esc(c.nextDiscussionDate) + '</p>' : '') + '<a href="' + esc(c.source) + '" target="_blank" rel="noopener noreferrer" class="text-link">ENSO information</a></div><div class="pp-panel" style="background:var(--cream);box-shadow:none"><div class="pp-eyebrow">REGIONAL INTERPRETATION</div><strong>' + (available ? 'Climate context — not a local forecast' : 'No ENSO phase is being assumed') + '</strong><p class="pp-muted pp-small">' + esc(c.note || 'ENSO alone does not provide district-level rainfall predictions.') + '</p>' + (available ? '<p class="pp-muted">' + esc(c.summary) + '</p>' : '') + '</div></section>';
    const probabilities = '<section class="pp-section pp-panel">' + sectionHead('ENSO probability outlook','Official probability update unavailable. Each row represents an overlapping three-month season.') + (rows ? '<div class="cs-enso-table-wrap"><table class="cs-enso-table"><thead><tr><th>Season</th><th>La Niña</th><th>Neutral</th><th>El Niño</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<div class="pp-data-note">No ENSO probability rows are currently available.</div>') + (c.isDemo ? '<span class="text-link">Official probability update unavailable</span>' : '<a href="' + esc(c.probabilitiesSource || 'https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/roni/probabilities/') + '" target="_blank" rel="noopener noreferrer" class="text-link">NOAA CPC probabilities ↗</a>') + '</section>';
    return intro('CLIMATE INTELLIGENCE','Understand the season, not just today.','Official ENSO updates are currently unavailable. Displayed climate values are not official probabilities or current Pacific conditions.','<button class="btn btn-outline" data-action="refresh-enso">Reload ENSO overview</button>') + status + probabilities + '<section class="pp-section pp-panel"><span class="pp-eyebrow">IMPORTANT LIMITATION</span><h2>ENSO does not forecast your village’s weather</h2><p class="pp-muted">El Niño, La Niña and Neutral describe large-scale ocean-atmosphere conditions in the tropical Pacific. Their effects vary by season and region. Do not use the phase alone to decide sowing, irrigation, spraying or disaster response. Use local forecasts and official district advisories.</p></section><div class="pp-data-note">' + (c.isDemo ? 'Official ENSO update unavailable · displayed probabilities are not current or official' : c.isStale ? 'Showing the last successfully retrieved NOAA bulletin; refresh failed: ' + esc(c.refreshError || 'unknown error') : available ? 'Source date: ' + esc(c.date) + ' · Retrieved: ' + esc(c.updatedAt || 'not available') : 'NOAA feed error: ' + esc(c.error || 'not available')) + '</div>';
  }

    async function pageChat() {
    const status = await api('/api/chat/status');
    const messages = state.chatMessages.length
      ? state.chatMessages.map((item) => '<article class="cs-chat-message ' + (item.role === 'user' ? 'is-user' : 'is-assistant') + '"><span class="cs-chat-avatar">' + (item.role === 'user' ? esc(initials(state.user && state.user.name)) : '✦') + '</span><div class="cs-chat-bubble"><small>' + (item.role === 'user' ? 'You' : 'ClimateSaathi') + '</small><p>' + esc(item.text).replace(/\n/g,'<br>') + '</p></div></article>').join('')
      : '<div class="cs-chat-welcome"><span>🌱</span><h2>Ask your farming question</h2><p>Ask about crop planning, soil, irrigation, seeds, pest awareness or fertilizer basics. Include your crop and growth stage where relevant.</p><div class="cs-chat-suggestions"><button type="button" class="btn btn-outline btn-small" data-action="chat-prompt" data-prompt="My crop leaves are turning yellow. What should I check first?">Yellow leaves</button><button type="button" class="btn btn-outline btn-small" data-action="chat-prompt" data-prompt="How should I plan irrigation for my crop this week?">Irrigation plan</button><button type="button" class="btn btn-outline btn-small" data-action="chat-prompt" data-prompt="What should I monitor before sowing this season?">Before sowing</button></div></div>';
    return intro('FARMER HELP DESK','Ask Saathi about farming.','Predefined practical guidance for crop planning, soil, irrigation, seeds, pest awareness, fertilizer basics and ClimateSaathi features. Unsupported questions receive a scope reminder.') +
      (!status.enabled ? '<section class="pp-alert"><div class="pp-alert-icon">⚙️</div><div><strong>Agriculture guide is ready</strong><p>This assistant works without an external AI API key and answers only supported agriculture topics.</p></div></section>' : '') +
      '<section class="pp-panel cs-chat-panel"><div class="cs-chat-header"><div><span class="pp-eyebrow">OFFLINE FARMING GUIDE</span><strong>Farmer support · ' + esc((state.farm && state.farm.district) || 'Your farm') + '</strong></div><span class="cs-chat-status ' + (status.enabled ? 'is-ready' : '') + '">' + (status.enabled ? 'Offline guide ready' : 'Setup required') + '</span></div><div class="cs-chat-thread" id="chat-thread">' + messages + (state.chatSending ? '<article class="cs-chat-message is-assistant"><span class="cs-chat-avatar">✦</span><div class="cs-chat-bubble"><small>ClimateSaathi</small><p>Thinking…</p></div></article>' : '') + '</div><form id="chat-form" class="cs-chat-form"><label class="sr-only" for="chat-message">Your farming question</label><textarea id="chat-message" name="message" rows="2" maxlength="2000" placeholder="Type your farming question…" required ' + (!status.enabled || state.chatSending ? 'disabled' : '') + '></textarea><button class="btn btn-primary" type="submit" ' + (!status.enabled || state.chatSending ? 'disabled' : '') + '>Send ↑</button></form><p class="pp-data-note">This is a rule-based agriculture guide, not a general-purpose AI. Verify pesticide, fertilizer and crop-protection decisions with your KVK or agriculture department. Live weather observations are not connected in this version.</p></section>';
  }

  async function pageFarm() {
    const result = await api('/api/farm'); const farm = result.farm || {}; state.farm = farm;
    const saved = await api('/api/saved-crops');
    const planData = await api('/api/crop-plans');
    const activePlans = planData.plans.filter((p) => p.status === 'active');
    const savedHtml = saved.crops.length ? `<div class="pp-grid-3">${saved.crops.map((c, i) => `<div class="cs-saved-crop">${cropCard({ ...c, saved: true }, i, false)}<button class="btn btn-primary cs-start-button" data-action="start-farming" data-id="${c.id}">▶ Start Farming</button></div>`).join('')}</div>` : emptyState('🌱', 'No saved crops yet', 'Save crops from recommendations to keep them here.', '<a class="btn btn-primary" href="#/recommendations">Explore recommendations</a>');
    const plansHtml = activePlans.length ? activePlans.map((p) => { const done=p.tasks.filter((task)=>task.is_completed).length; const pct=Math.round(done/Math.max(1,p.tasks.length)*100); const logs=p.dailyLogs||[]; return `<article class="pp-panel cs-plan-card"><div class="cs-plan-head"><div><span class="pp-eyebrow">ACTIVE CROP PLAN · DAILY TRACKING</span><h3>${esc(p.crop_name)} ${esc(p.icon||'🌱')}</h3><p>Sowing date: ${dateText(p.sowing_date)} · ${p.duration_days} day crop</p></div><strong class="cs-progress-value">${pct}%</strong></div><div class="cs-progress"><span style="width:${pct}%"></span></div><div class="cs-daily-log-wrap"><div><span class="pp-eyebrow">TODAY'S FIELD CHECK-IN</span><h4>Record crop condition</h4><p class="pp-muted pp-small">Add an observation each day. Your entries are saved against this crop journey.</p></div><form id="crop-daily-log-${p.id}" class="cs-daily-log-form"><input type="hidden" name="log_date" value="${new Date().toISOString().slice(0,10)}"><label>Growth stage<select name="growth_stage"><option value="">Select stage</option>${['Sowing','Germination','Seedling','Vegetative growth','Flowering','Fruiting / grain filling','Maturity','Harvest'].map(x=>`<option>${x}</option>`).join('')}</select></label><label>Plant condition<select name="plant_condition"><option value="">Select condition</option>${['Healthy','Yellowing','Wilting','Pest symptoms','Disease symptoms','Physical damage','Other'].map(x=>`<option>${x}</option>`).join('')}</select></label><label>Soil moisture<select name="soil_moisture"><option value="">Select moisture</option>${['Dry','Slightly moist','Moist','Waterlogged','Not checked'].map(x=>`<option>${x}</option>`).join('')}</select></label><label>Rainfall today (mm)<input name="rainfall_mm" type="number" min="0" max="1000" step="0.1" placeholder="Optional"></label><label class="cs-log-notes">Field notes<textarea name="notes" rows="2" maxlength="1200" placeholder="Leaf colour, pest signs, irrigation, growth changes…"></textarea></label><button class="btn btn-primary" type="submit">Save today's observation</button></form><div class="cs-daily-history"><h4>Recent daily observations <span>${logs.length}</span></h4>${logs.length?logs.slice(0,10).map(log=>`<article class="cs-daily-entry"><div><strong>${dateText(log.log_date,{day:'numeric',month:'short',year:'numeric'})}</strong><small>${esc(log.growth_stage||'Stage not recorded')} · ${esc(log.plant_condition||'Condition not recorded')}</small></div><p>${esc([log.soil_moisture,log.rainfall_mm!=null?number(log.rainfall_mm,1)+' mm rain':'',log.notes].filter(Boolean).join(' · ')||'No additional notes.')}</p></article>`).join(''):'<p class="pp-data-note">No daily observations recorded yet. Add the first check-in above.</p>'}</div></div><div class="cs-task-list">${p.tasks.map((task)=>`<label class="cs-task ${task.is_completed?'is-done':''}"><input type="checkbox" data-action="complete-crop-task" data-id="${task.id}" ${task.is_completed?'checked':''}><span><strong>${esc(task.title)}</strong><small>${dateText(task.due_date)} · ${esc(task.stage)}</small><span>${esc(task.instructions)}</span></span></label>`).join('')}</div></article>`; }).join('') : emptyState('🗓️','No active crop plans','Save a recommended crop, then press Start Farming to create its dated cultivation checklist.');
    return `${intro('YOUR FARM PROFILE', 'A little about your land.', 'Keep your farm details updated so crop suggestions can reflect your soil and water access.')}
      <section class="pp-panel"><div class="row" style="justify-content:flex-end;margin-bottom:14px"><button type="button" class="btn btn-outline btn-small" data-action="detect-location">⌖ Use my current location</button></div><form id="farm-form"><div class="pp-form-grid">
        <div class="pp-field"><label for="farm-name">Farm name (optional)</label><input id="farm-name" name="farm_name" value="${esc(farm.farm_name || '')}" placeholder="e.g. Green Valley Farm"></div>
        <div class="pp-field"><label for="farm-acres">${t('acres')}</label><input id="farm-acres" name="farm_size_acres" type="number" min="0" step="0.1" value="${farm.farm_size_acres ?? ''}" placeholder="e.g. 3.5"></div>
        <div class="pp-field"><label for="farm-state">${t('state')}</label><input id="farm-state" name="state" value="${esc(farm.state || '')}" required></div>
        <div class="pp-field"><label for="farm-district">${t('district')}</label><input id="farm-district" name="district" value="${esc(farm.district || '')}" required></div>
        <div class="pp-field"><label for="farm-village">${t('village')}</label><input id="farm-village" name="village" value="${esc(farm.village || '')}"></div>
        <div class="pp-field"><label for="farm-soil">${t('soil')}</label><select id="farm-soil" name="soil_type">${[['unknown','Not sure'],['loamy','Loamy'],['clay','Clay'],['sandy','Sandy'],['black','Black soil'],['red','Red soil']].map(([v,l]) => `<option value="${v}" ${farm.soil_type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="pp-field"><label for="farm-water">${t('irrigation')}</label><select id="farm-water" name="irrigation_type">${[['rainfed','Rain-fed'],['limited','Limited irrigation'],['good','Good irrigation']].map(([v,l]) => `<option value="${v}" ${farm.irrigation_type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="pp-field"><label for="farm-lat">Latitude <span class="pp-muted">(optional)</span></label><input id="farm-lat" name="latitude" type="number" step="any" value="${farm.latitude ?? ''}" placeholder="17.9689"></div>
        <div class="pp-field"><label for="farm-lon">Longitude <span class="pp-muted">(optional)</span></label><input id="farm-lon" name="longitude" type="number" step="any" value="${farm.longitude ?? ''}" placeholder="79.5941"></div>
        <div class="pp-field"><label for="farm-n">Soil nitrogen (N) <span class="pp-muted">(optional)</span></label><input id="farm-n" name="nitrogen" type="number" value="${farm.nitrogen ?? ''}" min="0" max="500"></div>
        <div class="pp-field"><label for="farm-p">Soil phosphorus (P) <span class="pp-muted">(optional)</span></label><input id="farm-p" name="phosphorus" type="number" value="${farm.phosphorus ?? ''}" min="0" max="500"></div>
        <div class="pp-field"><label for="farm-k">Soil potassium (K) <span class="pp-muted">(optional)</span></label><input id="farm-k" name="potassium" type="number" value="${farm.potassium ?? ''}" min="0" max="500"></div>
        <div class="pp-field"><label for="farm-ph">Soil pH <span class="pp-muted">(optional)</span></label><input id="farm-ph" name="soil_ph" type="number" value="${farm.soil_ph ?? ''}" min="3" max="11" step="0.1"></div>
      </div><div class="pp-form-footer"><button type="submit" class="btn btn-primary">Save farm details</button></div></form></section>
      <section class="pp-section">${sectionHead(t('savedCrops'), 'Your crop shortlist. Press Start Farming to create a dated action plan.')} ${savedHtml}</section>
      <section class="pp-section">${sectionHead('Your crop journeys','A dated checklist from sowing to harvest. Complete each task as you do it.')}<div class="cs-plan-stack">${plansHtml}</div><p class="pp-data-note">These are planning prompts. Variety, soil, rainfall and local agricultural recommendations can change timing and input needs. Confirm fertilizer and pesticide decisions with a qualified local extension officer.</p></section>`;
  }

  async function pageCalendar() {
    const result = await api('/api/calendar');
    const events = result.events;
    const eventsHtml = events.length ? `<div class="pp-list">${events.map((event) => `<div class="pp-list-item"><div class="pp-event-date"><strong>${dateText(event.event_date, { day: 'numeric' })}</strong><small>${dateText(event.event_date, { month: 'short' })}</small></div><div class="pp-list-item-main"><strong>${esc(event.title)}</strong><p>${esc(event.description || 'Farm activity reminder')}${event.crop_name ? ` · ${esc(event.crop_name)}` : ''}</p><small>${event.is_completed ? 'Completed' : 'Upcoming'} ${event.reminder_enabled ? '· Reminder enabled' : ''}</small></div><label class="pp-checkline"><input type="checkbox" data-action="calendar-toggle" data-id="${event.id}" ${event.is_completed ? 'checked' : ''}> Done</label><button class="btn btn-outline btn-small" data-action="calendar-delete" data-id="${event.id}" aria-label="Delete activity">×</button></div>`).join('')}</div>` : emptyState('🗓️', 'Your calendar is clear', 'Add a sowing, field preparation or crop monitoring activity.');
    return `${intro('PLAN YOUR FARM ACTIVITIES', 'A simple calendar for your season.', 'Add reminders for important farm activities and keep your next steps in one place.')}
      <section class="pp-grid-2"><div class="pp-panel"><span class="pp-eyebrow">UPCOMING ACTIVITIES</span><h2>Farm calendar</h2>${eventsHtml}</div>
        <div class="pp-panel"><span class="pp-eyebrow">CREATE A REMINDER</span><h2>${t('addActivity')}</h2><form id="calendar-form" class="pp-form-grid" style="grid-template-columns:1fr"><div class="pp-field"><label for="event-title">Activity name</label><input id="event-title" name="title" required minlength="2" placeholder="e.g. Check seed availability"></div><div class="pp-field"><label for="event-date">Date</label><input id="event-date" type="date" name="event_date" min="${new Date().toISOString().slice(0, 10)}" value="${new Date(Date.now() + 86400000).toISOString().slice(0, 10)}" required></div><div class="pp-field"><label for="event-description">Notes (optional)</label><textarea id="event-description" name="description" placeholder="What should you remember?"></textarea></div><label class="pp-checkline"><input name="reminder_enabled" type="checkbox" checked> Enable in-app reminder</label><button class="btn btn-primary" type="submit">＋ Add to calendar</button></form></div></section>
      <section class="pp-section pp-panel"><span class="pp-eyebrow">A HELPFUL SEQUENCE</span><h2>Common seasonal activities</h2><div class="pp-timeline"><div class="pp-timeline-item"><span>1</span><strong>Prepare land</strong><p>Check soil condition and drainage.</p></div><div class="pp-timeline-item"><span>2</span><strong>Select seed</strong><p>Choose a locally recommended variety.</p></div><div class="pp-timeline-item"><span>3</span><strong>Plan sowing</strong><p>Use current local rainfall advice.</p></div></div></section>`;
  }

  async function pageNotifications() {
    const result = await api('/api/notifications'); state.unread = result.unreadCount;
    const items = result.notifications.length ? result.notifications.map((item) => `<article class="pp-notification ${item.is_read ? '' : 'unread'}"><div class="pp-notification-icon">${item.type === 'weather' ? '🌦️' : item.type === 'climate' ? '🌍' : item.type === 'crop' ? '🌱' : '🔔'}</div><div class="pp-notification-content"><div class="row" style="justify-content:space-between;gap:8px"><strong>${esc(item.title)}</strong><span class="pp-risk-pill ${item.severity === 'high' ? 'high' : item.severity === 'medium' ? 'moderate' : 'low'}">${esc(item.severity)}</span></div><p>${esc(item.message)}</p><small>${dateText(item.created_at, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</small><div class="pp-notification-actions" style="margin-top:9px">${!item.is_read ? `<button class="btn btn-outline btn-small" data-action="mark-read" data-id="${item.id}">${t('markRead')}</button>` : ''}<button class="btn btn-quiet btn-small" data-action="delete-notification" data-id="${item.id}">Remove</button></div></div></article>`).join('') : emptyState('🔔', 'You’re all caught up!', 'We’ll show important weather alerts and crop advisories here.');
    return `${intro('STAY INFORMED', t('notifications'), 'Important weather notices, crop guidance and farm reminders in one place.', `<button class="btn btn-outline" data-action="read-all" ${result.unreadCount ? '' : 'disabled'}>${t('markAllRead')}</button>`)}<div class="pp-list">${items}</div>`;
  }

  async function pageProfile() {
    const result = await api('/api/profile');
    const user = result.user; const farm = result.farm;
    return `${intro('YOUR ACCOUNT', 'Profile and preferences.', 'Choose the language and appearance that make ClimateSaathi comfortable for you to use.')}
      <section class="pp-grid-2"><article class="pp-panel"><span class="pp-eyebrow">PERSONAL DETAILS</span><h2>Profile</h2><form id="profile-form"><div class="pp-field" style="margin-top:15px"><label for="profile-name">${t('name')}</label><input id="profile-name" name="name" required minlength="2" value="${esc(user.name)}"></div><div class="pp-field" style="margin-top:14px"><label>${t('email')}</label><input value="${esc(user.email)}" disabled></div><div class="pp-field" style="margin-top:14px"><label for="profile-phone">Mobile number for SMS alerts (include country code)</label><input id="profile-phone" name="phone" type="tel" inputmode="tel" placeholder="+919876543210" value="${esc(user.phone||'')}"><small>Example: +91 followed by your 10-digit mobile number.</small></div><label class="cs-sms-optin"><input type="checkbox" name="sms_enabled" value="1" ${user.sms_enabled?'checked':''}> I agree to receive crop reminders and important climate alerts by SMS.</label><div class="pp-field" style="margin-top:14px"><label for="profile-language">${t('language')}</label><select id="profile-language" name="language">${[['en','English'],['te','తెలుగు'],['hi','हिंदी'],['ta','தமிழ்'],['kn','ಕನ್ನಡ'],['mr','मराठी']].map(([v,l]) => `<option value="${v}" ${state.language === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="pp-form-footer"><button class="btn btn-primary" type="submit">Save preferences</button></div></form></article>
        <article class="pp-panel"><span class="pp-eyebrow">DISPLAY & ACCESS</span><h2>${t('settings')}</h2><div class="pp-list-item" style="margin-top:16px"><div class="pp-quick-icon">${currentTheme() === 'dark' ? '🌙' : '☀️'}</div><div class="pp-list-item-main"><strong>Appearance</strong><p>Switch between a light or dark interface.</p></div><button class="btn btn-outline btn-small" data-theme-toggle>${currentTheme() === 'dark' ? t('lightMode') : t('darkMode')}</button></div><div class="pp-list-item" style="margin-top:10px"><div class="pp-quick-icon">🔔</div><div class="pp-list-item-main"><strong>Browser notifications</strong><p>Receive weather and crop alerts. Background push also needs VAPID server keys.</p></div><button class="btn btn-outline btn-small" data-action="enable-notifications">Enable</button></div><div class="pp-list-item" style="margin-top:10px"><div class="pp-quick-icon">📍</div><div class="pp-list-item-main"><strong>${t('location')}</strong><p>${esc([farm?.village, farm?.district, farm?.state].filter(Boolean).join(', ') || 'Not set')}</p></div><a class="btn btn-outline btn-small" href="#/farm">Edit</a></div><div class="pp-data-note">Theme and language preferences are saved on this device. Background push needs HTTPS plus VAPID keys configured by the site owner.</div></article></section>
      <section class="pp-section"><button class="btn btn-outline" data-action="logout">${t('signOut')}</button></section>`;
  }

  async function pageOnboarding() {
    const farm = state.farm || {};
    return `${intro('LET’S SET UP YOUR FARM', 'A few details to get started.', 'You can update these details any time. Soil test values are optional.')}
      <section class="pp-panel"><div class="row" style="justify-content:flex-end;margin-bottom:14px"><button type="button" class="btn btn-outline btn-small" data-action="detect-location">⌖ Use my current location</button></div><form id="onboarding-form"><div class="pp-form-grid">
        <input type="hidden" name="latitude" value="${farm.latitude ?? ''}"><input type="hidden" name="longitude" value="${farm.longitude ?? ''}">
        <div class="pp-field"><label for="on-state">${t('state')}</label><input id="on-state" name="state" required value="${esc(farm.state || 'Telangana')}"></div>
        <div class="pp-field"><label for="on-district">${t('district')}</label><input id="on-district" name="district" required value="${esc(farm.district || '')}"></div>
        <div class="pp-field"><label for="on-village">${t('village')}</label><input id="on-village" name="village" value="${esc(farm.village || '')}"></div>
        <div class="pp-field"><label for="on-acres">${t('acres')}</label><input id="on-acres" name="farm_size_acres" type="number" min="0" step="0.1" value="${farm.farm_size_acres ?? ''}"></div>
        <div class="pp-field"><label for="on-language">${t('language')}</label><select id="on-language" name="language">${[['en','English'],['te','తెలుగు'],['hi','हिंदी'],['ta','தமிழ்'],['kn','ಕನ್ನಡ'],['mr','मराठी']].map(([v,l]) => `<option value="${v}" ${state.language === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="pp-field"><label for="on-soil">${t('soil')}</label><select id="on-soil" name="soil_type"><option value="unknown">Not sure</option><option value="loamy">Loamy</option><option value="clay">Clay</option><option value="sandy">Sandy</option><option value="black">Black soil</option><option value="red">Red soil</option></select></div>
      </div><div class="pp-form-footer"><button type="button" class="btn btn-outline" data-action="skip-onboarding">Skip for now</button><button class="btn btn-primary" type="submit">Save and continue →</button></div></form><div class="pp-alert" style="margin-top:18px"><div class="pp-alert-icon">🔔</div><div><strong>Stay updated</strong><p>You can enable browser notifications from your profile. You can also skip this and continue.</p><button class="btn btn-outline btn-small" data-action="enable-notifications" style="margin-top:7px">Enable notifications</button></div></div></section>`;
  }

  async function pageCompare() {
    const items = state.cachedRecommendations.length ? state.cachedRecommendations : (await api('/api/recommendations')).recommendations;
    const crops = items.filter((item) => state.compareIds.includes(Number(item.id)));
    if (crops.length < 2) return `${intro('CROP COMPARISON', 'Choose crops to compare.', 'Select at least two recommended crops before opening this view.')}<div class="pp-panel">${emptyState('⚖️', 'Select two or three crops', 'Return to recommendations and check the Compare box on the crops you want to review.', '<a href="#/recommendations" class="btn btn-primary">Back to recommendations</a>')}</div>`;
    const rows = [
      ['Suitability score', (c) => `${number(c.suitability_score)}%`], ['Climate risk', (c) => c.risk_level], ['Water requirement', (c) => c.water_need], ['Growing duration', (c) => `${c.duration_days} days`], ['Season', (c) => c.season], ['Preferred soil', (c) => c.preferred_soil || 'Varies']
    ];
    return `${intro('CROP COMPARISON', 'Compare your shortlisted crops.', 'Use this comparison as a planning aid. Actual performance depends on variety, local conditions and management.', '<a class="btn btn-outline" href="#/recommendations">← Back to crop list</a>')}
      <div class="pp-panel" style="overflow-x:auto"><table class="pp-compare-table"><thead><tr><th>What to compare</th>${crops.map((c) => `<th>${esc(c.name)}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, getter]) => `<tr><th>${label}</th>${crops.map((c) => `<td>${esc(getter(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="pp-data-note">A higher suitability score in this demo is not a higher chance of yield. Validate options with district-specific agricultural guidance.</div>`;
  }

  async function renderRoute() {
    state.renderId = (state.renderId || 0) + 1;
    const myRenderId = state.renderId;
    const raw = location.hash.replace(/^#/, '') || '/dashboard';
    const pathParts = raw.split('/').filter(Boolean);
    const path = `/${pathParts[0] || 'dashboard'}`;
    state.currentPath = raw;
    if (path === '/login' || path === '/register') { renderAuth(path.slice(1)); return; }
    if (path === '/welcome') { const content = pageWelcome(); if (myRenderId === state.renderId) { renderLanding(content); loadLandingOverview(myRenderId); } return; }
    if (!state.user) { navigate('/welcome'); return; }
    let content = ''; let title = 'Home'; let active = path;
    try {
      switch (path) {
        case '/dashboard': title = t('home'); content = await pageDashboard(); break;
        case '/advisor': title = t('advisor'); content = await pageAdvisor(); active = path; break;
        case '/recommendations': title = t('recommended'); content = await pageRecommendations(); active = '/advisor'; break;
        case '/crop': title = 'Crop details'; content = await pageCropDetails(pathParts[1]); active = '/advisor'; break;
        case '/compare': title = 'Crop comparison'; content = await pageCompare(); active = '/advisor'; break;
        case '/weather': title = t('weather'); content = await pageWeather(); break;
        case '/chat': title = t('chat'); content = await pageChat(); break;
        case '/climate': title = t('climate'); content = await pageClimate(); break;
        case '/farm': title = t('farm'); content = await pageFarm(); break;
        case '/calendar': title = t('calendar'); content = await pageCalendar(); break;
        case '/notifications': title = t('notifications'); content = await pageNotifications(); break;
        case '/profile': title = t('profile'); content = await pageProfile(); break;
        case '/onboarding': title = 'Set up your farm'; content = await pageOnboarding(); break;
        default: title = t('home'); content = await pageDashboard(); active = '/dashboard';
      }
      if (myRenderId !== state.renderId) return;
      shell(content, title, active);
    } catch (error) {
      if (myRenderId !== state.renderId) return;
      if (error.message) toast(error.message, 'error');
      shell(`${intro('PAGE ERROR', 'We could not load this view.', esc(error.message || 'Please check your connection and try again.'))}<div class="pp-panel">${emptyState('🌱', 'Your saved information is safe', 'Retry the page. If the problem continues, share the error shown above.', '<button class="btn btn-primary" data-action="retry-page">Try again</button>')}</div>`, 'ClimateSaathi', active);
    }
  }

  async function formObject(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    for (const key of ['farm_size_acres', 'rainfall', 'rainfall_mm', 'soil_ph', 'nitrogen', 'phosphorus', 'potassium', 'latitude', 'longitude']) {
      if (data[key] === '') data[key] = null;
      else if (data[key] !== undefined) data[key] = Number(data[key]);
    }
    return data;
  }

  async function handleSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    event.preventDefault();
    const submitButton = form.querySelector('[type="submit"]');
    const previousText = submitButton?.innerHTML;
    if (submitButton) { submitButton.disabled = true; submitButton.textContent = 'Please wait…'; }
    try {
      if (form.id === 'landing-chat-form') {
        const message = String(new FormData(form).get('message') || '').trim();
        if (message.length < 2) throw new Error('Type your question first.');
        const history = state.landingChatMessages.slice(-4).map(item => ({ role: item.role === 'assistant' ? 'model' : 'user', text: item.text }));
        state.landingChatMessages.push({ role: 'user', text: message });
        try { const result = await api('/api/public/chat', { method: 'POST', body: { message, language: state.language, history } }); state.landingChatMessages.push({ role: 'assistant', text: result.reply }); }
        catch (error) { state.landingChatMessages.push({ role: 'assistant', text: error.message || 'I could not answer just now.' }); }
        renderRoute();
      } else if (form.id === 'landing-location-form') {
        const query = String(new FormData(form).get('location') || '').trim();
        if (query.length < 2) throw new Error('Enter your village or district first.');
        if (!state.landingLocation || !state.landingLocation.label.toLowerCase().includes(query.toLowerCase())) {
          const matches = await api(`/api/locations/search?q=${encodeURIComponent(query)}`);
          if (!matches.results?.length) throw new Error('Choose a matching village or district from the suggestions.');
          state.landingLocation = matches.results[0];
        }
        try { localStorage.setItem('plantpulse-pending-location', JSON.stringify(state.landingLocation)); } catch (_) {}
        toast('Location selected. Crop preview updated for your area.');
        renderRoute();
      } else if (form.id === 'login-form' || form.id === 'register-form') {
        const data = await formObject(form);
        const result = await api(form.id === 'login-form' ? '/api/auth/login' : '/api/auth/register', { method: 'POST', body: data });
        state.user = result.user; state.farm = result.farm; state.csrf = result.csrf; state.language = result.user.language || 'en';
        // Preserve the location a farmer previewed on the landing page for both
        // new registrations and existing-account sign-ins.
        if (state.landingLocation) {
          const selected = state.landingLocation;
          const farmResult = await api('/api/farm', { method: 'PUT', body: { state: selected.admin1 || 'Telangana', district: selected.admin2 || selected.name, village: selected.name, latitude: selected.latitude, longitude: selected.longitude, soil_type: 'unknown', irrigation_type: 'unknown' } });
          state.farm = farmResult.farm;
          state.landingLocation = null;
          try { localStorage.removeItem('plantpulse-pending-location'); } catch (_) {}
        }
        toast(form.id === 'login-form' ? 'Welcome back to ClimateSaathi.' : 'Your ClimateSaathi account is ready.');
        navigate(form.id === 'login-form' ? '/dashboard' : '/onboarding');
      } else if (form.id === 'advisor-form') {
        const data = await formObject(form);
        data.soil_type = data.soil_type || state.farm?.soil_type || 'unknown';
        data.irrigation = state.farm?.irrigation_type || 'unknown';
        const result = await api('/api/advisory/recommend', { method: 'POST', body: data });
        state.farm = await api('/api/farm').then((x) => x.farm);
        state.cachedRecommendations = result.recommendations; state.compareIds = [];
        toast('Your location-based crop plan is ready.'); navigate('/recommendations');
      } else if (form.id === 'chat-form' || form.id === 'home-chat-form') {
        const message = String(new FormData(form).get('message') || '').trim();
        if (message.length < 2) throw new Error('Type your farming question first.');
        const history = state.chatMessages.slice(-8).map(item => ({ role: item.role === 'assistant' ? 'model' : 'user', text: item.text }));
        state.chatMessages.push({ role: 'user', text: message });
        state.chatSending = true; renderRoute();
        try { const result = await api('/api/chat', { method: 'POST', body: { message, history } }); state.chatMessages.push({ role: 'assistant', text: result.reply }); }
        catch (error) { state.chatMessages.push({ role: 'assistant', text: error.message || 'I could not answer just now. Please try again.' }); }
        finally { state.chatSending = false; if (form.id === 'home-chat-form') navigate('/chat'); else renderRoute(); }
      } else if (form.id.startsWith('crop-daily-log-')) {
        const planId = Number(form.id.replace('crop-daily-log-',''));
        if (!Number.isInteger(planId) || planId < 1) throw new Error('Invalid crop plan.');
        const data = await formObject(form); data.log_date = new FormData(form).get('log_date');
        await api(`/api/crop-plans/${planId}/logs`, { method: 'POST', body: data });
        toast('Daily crop observation saved.'); renderRoute();
      } else if (form.id === 'farm-form') {
        const data = await formObject(form);
        const result = await api('/api/farm', { method: 'PUT', body: data });
        state.farm = result.farm; toast('Farm details saved.'); renderRoute();
      } else if (form.id === 'calendar-form') {
        const data = await formObject(form); data.reminder_enabled = new FormData(form).has('reminder_enabled');
        await api('/api/calendar', { method: 'POST', body: data }); toast('Activity added to your calendar.'); renderRoute();
      } else if (form.id === 'profile-form') {
        const data = await formObject(form); const result = await api('/api/profile', { method: 'PUT', body: data });
        state.user = result.user; state.language = result.user.language || 'en'; toast('Your preferences are saved.'); renderRoute();
      } else if (form.id === 'onboarding-form') {
        const data = await formObject(form); const language = data.language || 'en'; delete data.language;
        const result = await api('/api/farm', { method: 'PUT', body: data });
        const profile = await api('/api/profile', { method: 'PUT', body: { name: state.user.name, language } });
        state.farm = result.farm; state.user = profile.user; state.language = language;
        toast('Your farm profile is ready.'); navigate('/dashboard');
      }
    } catch (error) { toast(error.message || 'Unable to complete this action.', 'error'); }
    finally { if (submitButton && submitButton.isConnected) { submitButton.disabled = false; submitButton.innerHTML = previousText || 'Submit'; } }
  }

  async function doAction(action, element) {
    const id = Number(element.dataset.id || 0);
    try {
      switch (action) {
        case 'speak-advice': speakAdvice(element.dataset.speech || 'ClimateSaathi crop advisory'); break;
        case 'landing-location-select': {
          state.landingLocation = { name: element.dataset.name, label: element.dataset.label, admin1: element.dataset.state, admin2: element.dataset.district, latitude: Number(element.dataset.lat), longitude: Number(element.dataset.lon) };
          try { localStorage.setItem('plantpulse-pending-location', JSON.stringify(state.landingLocation)); } catch (_) {}
          const input = document.getElementById('landing-location-input'); if (input) input.value = state.landingLocation.label;
          document.getElementById('landing-location-suggestions')?.setAttribute('hidden','');
          toast('Location selected. Press Preview crops to view your local options.');
          break;
        }
        case 'landing-detect-location':
          if (!navigator.geolocation) { toast('Location detection is not available in this browser.', 'error'); break; }
          navigator.geolocation.getCurrentPosition((position) => {
            state.landingLocation = { name:'My GPS location', label:'My current GPS location', admin1:'Telangana', admin2:'Your area', latitude:position.coords.latitude, longitude:position.coords.longitude };
            try { localStorage.setItem('plantpulse-pending-location', JSON.stringify(state.landingLocation)); } catch (_) {}
            renderRoute(); toast('Your current location is ready for crop preview.');
          }, (error) => toast(error.code === 1 ? 'Location permission was denied.' : 'Unable to detect your location.', 'error'), { enableHighAccuracy:false, timeout:10000, maximumAge:300000 });
          break;
        case 'menu-toggle': document.getElementById('plantpulse-sidebar')?.classList.toggle('open'); break;
        case 'refresh-weather': await api('/api/weather?refresh=1'); toast('Weather overview refreshed.'); navigate('/weather'); break;
        case 'refresh-enso': await api('/api/climate?refresh=1'); toast('ENSO overview refreshed.'); navigate('/climate'); break;
        case 'chat-prompt': { const input = document.getElementById('chat-message'); if (input) { input.value = element.dataset.prompt || ''; input.focus(); } break; }
        case 'location-select': { const input = document.getElementById('advisor-location'); const lat = document.querySelector('#advisor-form input[name=latitude]'); const lon = document.querySelector('#advisor-form input[name=longitude]'); const district = document.querySelector('#advisor-form input[name=district]'); const stateInput = document.querySelector('#advisor-form input[name=state]'); if (input) input.value = element.dataset.label || element.dataset.name || '';  if (lat) lat.value = element.dataset.lat || ''; if (lon) lon.value = element.dataset.lon || ''; if (district) district.value = element.dataset.district || element.dataset.name || ''; if (stateInput) stateInput.value = element.dataset.state || 'Telangana'; document.getElementById('advisor-location-suggestions')?.setAttribute('hidden',''); break; }
        case 'save-crop': await api(`/api/saved-crops/${id}`, { method: 'POST', body: {} }); toast('Crop saved to My Farm.'); renderRoute(); break;
        case 'start-farming': { const today=new Date().toISOString().slice(0,10); const sowingDate=window.prompt('Enter your actual or planned sowing date (YYYY-MM-DD):',today); if(!sowingDate)break; await api(`/api/crop-plans/${id}/start`,{method:'POST',body:{sowing_date:sowingDate}}); toast('Your crop journey has started. Follow the dated checklist in My Farm.'); renderRoute(); break; }
        case 'unsave-crop': await api(`/api/saved-crops/${id}`, { method: 'DELETE' }); toast('Crop removed from your saved list.'); renderRoute(); break;
        case 'open-compare': navigate('/compare'); break;
        case 'mark-read': await api(`/api/notifications/${id}/read`, { method: 'PATCH', body: {} }); toast('Notification marked as read.'); renderRoute(); break;
        case 'read-all': await api('/api/notifications/read-all', { method: 'POST', body: {} }); toast('All notifications marked as read.'); renderRoute(); break;
        case 'delete-notification': await api(`/api/notifications/${id}`, { method: 'DELETE' }); toast('Notification removed.'); renderRoute(); break;
        case 'calendar-delete': if (window.confirm('Remove this calendar activity?')) { await api(`/api/calendar/${id}`, { method: 'DELETE' }); toast('Activity removed.'); renderRoute(); } break;
        case 'enable-notifications':
          if (!('Notification' in window)) { toast('This browser does not support notifications.', 'error'); break; }
          { const permission = await Notification.requestPermission(); if (permission !== 'granted') { toast('Notification permission was not granted.', 'error'); break; }
            let registration = null; if ('serviceWorker' in navigator) registration = await navigator.serviceWorker.ready;
            const config = await api('/api/push/config');
            if (registration?.pushManager && config.supported && config.publicKey) {
              const appKey = Uint8Array.from(atob(config.publicKey.replace(/-/g,'+').replace(/_/g,'/')), (c) => c.charCodeAt(0));
              let subscription = await registration.pushManager.getSubscription();
              if (!subscription) subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: appKey });
              await api('/api/push/subscribe', { method: 'POST', body: { subscription: subscription.toJSON() } });
              toast('Background push notifications are enabled on this device.');
              registration.showNotification('ClimateSaathi is ready', { body: 'You will receive crop and weather alerts for your saved location.', icon: '/assets/images/plantpulse-mark.svg' });
            } else {
              toast('Browser notifications are enabled. Add VAPID keys to turn on background push delivery.');
              if (registration) registration.showNotification('ClimateSaathi notifications enabled', { body: 'You can receive alerts while ClimateSaathi is open. Configure VAPID keys for background delivery.', icon: '/assets/images/plantpulse-mark.svg' });
              else new Notification('ClimateSaathi', { body: 'Browser notifications are enabled while this app is open.' });
            }
          }
          break;
        case 'skip-onboarding': navigate('/dashboard'); break;
        case 'detect-location':
          if (!navigator.geolocation) { toast('Location detection is not available in this browser.', 'error'); break; }
          navigator.geolocation.getCurrentPosition((position) => {
            const lat = document.querySelector('input[name=latitude]'); const lon = document.querySelector('input[name=longitude]');
            const district = document.querySelector('#advisor-form input[name=district]');
            const stateInput = document.querySelector('#advisor-form input[name=state]');
            if (lat) lat.value = position.coords.latitude.toFixed(6);
            if (lon) lon.value = position.coords.longitude.toFixed(6);
            if (district) district.value = 'GPS area';
            if (stateInput) stateInput.value = 'India';
            const locationInput = document.getElementById('advisor-location');
            if (locationInput) locationInput.value = 'My current GPS location';
            toast('Your exact GPS coordinates are ready. Continue to generate your crop plan.');
          }, (error) => toast(error.code === 1 ? 'Location permission was denied.' : 'Unable to detect your location.', 'error'), { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
          break;
        case 'retry-page': renderRoute(); break;
        case 'logout':
          if (!window.confirm('Sign out of ClimateSaathi?')) break;
          await api('/api/auth/logout', { method: 'POST', body: {} });
          state.user = null; state.csrf = null; state.farm = null; state.unread = 0; toast('You have signed out.'); navigate('/login'); break;
      }
    } catch (error) { toast(error.message || 'This action could not be completed.', 'error'); }
  }

  document.addEventListener('click', (event) => {
    const themeButton = event.target.closest('[data-theme-toggle]');
    if (themeButton) { setTheme(currentTheme() === 'dark' ? 'light' : 'dark'); return; }
    const actionButton = event.target.closest('[data-action]');
    if (actionButton && actionButton.dataset.action !== 'calendar-toggle') doAction(actionButton.dataset.action, actionButton);
  });
  document.addEventListener('change', (event) => {
    const quickLanguage = event.target.closest('[data-language-quick]');
    if (quickLanguage) {
      state.language = ['en','te','hi','ta','kn','mr'].includes(quickLanguage.value) ? quickLanguage.value : 'en';
      try { localStorage.setItem('plantpulse-language', state.language); } catch (_) {}
      renderRoute();
      return;
    }
    const languagePicker = event.target.closest('[data-language-setting]');
    if (languagePicker && state.user) {
      const nextLanguage = ['en','te','hi','ta','kn','mr'].includes(languagePicker.value) ? languagePicker.value : 'en';
      api('/api/profile', { method: 'PUT', body: { name: state.user.name, language: nextLanguage, phone: state.user.phone || '', sms_enabled: Boolean(state.user.sms_enabled) } })
        .then((result) => { state.user = result.user; state.language = result.user.language || 'en'; toast('Assistant language updated.'); renderRoute(); })
        .catch((error) => { toast(error.message || 'Language could not be saved.', 'error'); renderRoute(); });
    }
    const cropTaskToggle=event.target.closest('[data-action=complete-crop-task]');
    if(cropTaskToggle){const taskId=Number(cropTaskToggle.dataset.id);api(`/api/crop-plan-tasks/${taskId}`,{method:'PATCH',body:{is_completed:cropTaskToggle.checked}}).then(()=>{toast(cropTaskToggle.checked?'Crop task completed.':'Crop task reopened.');renderRoute();}).catch((error)=>{cropTaskToggle.checked=!cropTaskToggle.checked;toast(error.message,'error');});}
    const calendarToggle = event.target.closest('[data-action=calendar-toggle]');
    if (calendarToggle) {
      const eventId = Number(calendarToggle.dataset.id);
      api(`/api/calendar/${eventId}`, { method: 'PATCH', body: { is_completed: calendarToggle.checked } })
        .then(() => { toast(calendarToggle.checked ? 'Activity marked complete.' : 'Activity moved back to upcoming.'); renderRoute(); })
        .catch((error) => toast(error.message, 'error'));
    }
    const compare = event.target.closest('[data-compare-id]');
    if (compare) {
      const id = Number(compare.dataset.compareId);
      if (compare.checked) {
        if (state.compareIds.length >= 3) { compare.checked = false; toast('You can compare up to three crops.', 'error'); return; }
        if (!state.compareIds.includes(id)) state.compareIds.push(id);
      } else state.compareIds = state.compareIds.filter((x) => x !== id);
      const bar = document.querySelector('.compare-bar');
      if (bar) { bar.querySelector('strong').textContent = String(state.compareIds.length); bar.querySelector('button').disabled = state.compareIds.length < 2; }
    }
    if (event.target.id === 'profile-language') state.language = event.target.value;
    if (event.target.matches('[data-language-quick]')) { state.language = event.target.value; try { localStorage.setItem('plantpulse-language', state.language); } catch (_) {} if (!state.user) renderRoute(); }
  });
  let locationSearchTimer = null;
  document.addEventListener('input', (event) => {
    const targetId = event.target.id;
    if (['advisor-location','farm-state','farm-district','farm-village','on-state','on-district','on-village'].includes(targetId)) {
      const form = event.target.closest('form');
      if (form) { const lat = form.querySelector('input[name=latitude]'); const lon = form.querySelector('input[name=longitude]'); if (lat) lat.value = ''; if (lon) lon.value = ''; }
    }
    if (!['advisor-location','landing-location-input'].includes(targetId)) return;
    if (targetId === 'landing-location-input') state.landingLocation = null;
    const query = event.target.value.trim();
    const panel = document.getElementById(targetId === 'landing-location-input' ? 'landing-location-suggestions' : 'advisor-location-suggestions');
    window.clearTimeout(locationSearchTimer);
    if (!panel || query.length < 2) { if (panel) panel.hidden = true; return; }
    locationSearchTimer = window.setTimeout(async () => {
      try {
        const result = await api(`/api/locations/search?q=${encodeURIComponent(query)}`);
        const action = targetId === 'landing-location-input' ? 'landing-location-select' : 'location-select';
        panel.innerHTML = result.results.length ? result.results.map((item) => `<button type="button" data-action="${action}" data-label="${esc(item.label)}" data-name="${esc(item.name)}" data-district="${esc(item.admin2 || item.name)}" data-state="${esc(item.admin1 || 'Telangana')}" data-lat="${item.latitude}" data-lon="${item.longitude}"><strong>${esc(item.name)}</strong><small>${esc([item.admin2,item.admin1,item.country].filter(Boolean).join(', '))}</small></button>`).join('') : '<p>No matching location found. Please try another village or district.</p>';
        panel.hidden = false;
      } catch (_) { panel.hidden = true; }
    }, 320);
  });
  document.addEventListener('submit', handleSubmit);
  window.addEventListener('hashchange', () => {
    document.getElementById('plantpulse-sidebar')?.classList.remove('open');
    renderRoute();
  });

  async function boot() {
    try {
      const savedLanguage = localStorage.getItem('plantpulse-language'); if (['en','te','hi','ta','kn','mr'].includes(savedLanguage)) state.language = savedLanguage;
      const pending = localStorage.getItem('plantpulse-pending-location'); if (pending) { const parsed = JSON.parse(pending); if (Number.isFinite(Number(parsed.latitude)) && Number.isFinite(Number(parsed.longitude))) state.landingLocation = parsed; }
    } catch (_) {}
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    try { const config = await api('/api/public/config'); state.demoAvailable = Boolean(config.demoAvailable); state.aiEnabled = Boolean(config.aiEnabled); } catch (_) { state.demoAvailable = false; state.aiEnabled = false; }
    try {
      const session = await api('/api/session');
      if (session.authenticated) {
        state.user = session.user; state.csrf = session.csrf; state.farm = session.farm; state.language = (['en','te','hi','ta','kn','mr'].includes(savedLanguage) ? savedLanguage : (['en','te','hi','ta','kn','mr'].includes(session.user.language) ? session.user.language : 'en'));
        if (!location.hash) location.hash = '#/dashboard';
      } else if (!location.hash) location.hash = '#/welcome';
    } catch (_) {
      if (!location.hash || location.hash === '#/dashboard') location.hash = '#/welcome';
      renderRoute(); toast('ClimateSaathi could not connect to its local server.', 'error'); return;
    }
    renderRoute();
  }

  boot();
})();
