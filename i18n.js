// i18n.js: English and Hindi (हिन्दी).
// The app is written in English. When Hindi is chosen, every piece of text that appears on the page is looked up here
// and replaced. A text that is not in this list simply stays in English.
// {1}, {2}, {3} stand for names, numbers and times inside a sentence. {u1} is a time like "45 min" or "1 h 20 min".
var LANG="en";
(function(){
  var KEY="jyot_lang";
  var T=[
    ["House name","घर का नाम"],
    ["Shown above the house.","घर के ऊपर दिखता है।"],
    ["Only the admin can change the house name.","घर का नाम सिर्फ एडमिन बदल सकता है।"],
    ["Example: Sharma Niwas","जैसे: शर्मा निवास"],
    ["House name saved.","घर का नाम सेव हो गया।"],
    ["House name removed.","घर का नाम हटा दिया गया।"],
    ["Could not save the house name.","घर का नाम सेव नहीं हो सका।"],
    ["🔄 Flip camera","🔄 कैमरा बदलें"],
    ["This phone has no other camera.","इस फोन में दूसरा कैमरा नहीं है।"],
    ["Could not switch the camera.","कैमरा बदला नहीं जा सका।"],
    ["Connection check","कनेक्शन जाँच"],
    ["My room door","मेरे कमरे का दरवाज़ा"],
    ["TV","टीवी"],
    ["Choose video","वीडियो चुनो"],
    ["⏸ Pause","⏸ रोको"],
    ["▶ Play","▶ चलाओ"],
    ["⏻ Turn off","⏻ बंद करो"],
    ["Choose a video from your phone to watch it here. It plays only on your phone.","अपने फ़ोन से एक वीडियो चुनो और यहाँ देखो। ये सिर्फ़ आपके फ़ोन पर चलता है।"],
    ["Playing on your TV. It plays only on your phone.","आपके टीवी पर चल रहा है। ये सिर्फ़ आपके फ़ोन पर चलता है।"],
    ["TV is off while you are on a call.","कॉल के दौरान टीवी बंद रहता है।"],
    ["You can only use your own TV.","आप सिर्फ़ अपना टीवी चला सकते हैं।"],
    ["The video could not be played. Try another file.","वीडियो नहीं चल सका। कोई दूसरी फ़ाइल आज़माओ।"],
    ["Please choose a video file.","कृपया कोई वीडियो फ़ाइल चुनो।"],
    ["When someone from the family rings your door bell, what should happen?","जब परिवार का कोई आपके दरवाज़े की घंटी बजाए, तो क्या हो?"],
    ["Ask me","मुझसे पूछो"],
    ["Let family in","परिवार को आने दो"],
    ["Nobody","कोई नहीं"],
    ["Ask me works while your Jyot is open. If it is closed, the visitor stays outside.","\"मुझसे पूछो\" तब चलता है जब आपका ज्योत खुला हो। बंद हो तो आने वाला बाहर ही रहता है।"],
    ["is at your door","आपके दरवाज़े पर है"],
    ["Let in","अंदर आने दो"],
    ["Not now","अभी नहीं"],
    ["If messages or calls do not arrive, tap this. It shows which step is slow or blocked.","अगर मैसेज या कॉल नहीं आ रहे, तो इसे दबाइए। ये बताएगा कि कौन सा कदम धीमा या बंद है।"],
    ["🛰 Check connection","🛰 कनेक्शन जाँचें"],
    ["Checking… this can take up to a minute on a slow network.","जाँच हो रही है… धीमे नेटवर्क पर एक मिनट तक लग सकता है।"],
    ["Cloud is not available right now. Reload the app.","क्लाउड अभी उपलब्ध नहीं है। ऐप दोबारा खोलिए।"],
    ["Network type:","नेटवर्क का प्रकार:"],
    ["Internet: reaches Google","इंटरनेट: गूगल तक पहुँच रहा है"],
    ["Internet: cannot reach Google","इंटरनेट: गूगल तक नहीं पहुँच रहा"],
    ["Login: ok","लॉगिन: ठीक"],
    ["Login: not signed in yet","लॉगिन: अभी साइन-इन नहीं हुआ"],
    ["Login: slow or failed","लॉगिन: धीमा या फेल"],
    ["Family data: skipped (no family yet)","परिवार का डेटा: छोड़ा गया (अभी परिवार नहीं है)"],
    ["Family data: loads","परिवार का डेटा: आ रहा है"],
    ["Family data: slow or failed","परिवार का डेटा: धीमा या फेल"],
    ["Your phone cannot reach Google. The network (signal or data) is the problem, not the app.","आपका फोन गूगल तक नहीं पहुँच पा रहा। दिक्कत नेटवर्क (सिग्नल या डेटा) की है, ऐप की नहीं।"],
    ["Internet works but login is failing or very slow. Try again with better signal.","इंटरनेट चल रहा है पर लॉगिन फेल या बहुत धीमा है। बेहतर सिग्नल में दोबारा कोशिश करो।"],
    ["Google is reachable but the family data is slow or blocked. Try again; if it keeps failing, tell the developer.","गूगल तक पहुँच है पर परिवार का डेटा धीमा या बंद है। दोबारा कोशिश करो; बार-बार फेल हो तो डेवलपर को बताओ।"],
    ["Everything works, but it is slow. Messages may arrive late.","सब चल रहा है, पर धीमा है। मैसेज देर से आ सकते हैं।"],
    ["Everything works ✓","सब ठीक चल रहा है ✓"],
    ["Everything works. You have not created or joined a family yet.","सब ठीक चल रहा है। आपने अभी परिवार बनाया या जॉइन नहीं किया है।"],
    ["The check could not finish.","जाँच पूरी नहीं हो सकी।"],
// ----- people and activities -----
["Mom","मम्मी"],["Dad","पापा"],["Sister","बहन"],["Brother","भाई"],
["cooking dinner 🍳","खाना बना रहे हैं 🍳"],["reading a book 📖","किताब पढ़ रहे हैं 📖"],
  ["enjoying the breeze 🌤","हवा खा रहे हैं 🌤"],
  ["looking at the moon 🌙","चाँद देख रहे हैं 🌙"],
  ["What a lovely day 😊","कितना अच्छा मौसम है 😊"],
  ["Shall we have some tea? ☕","चाय पिएँगे? ☕"],
  ["The view is so nice from here","यहाँ से नज़ारा कितना सुंदर है"],
  ["Look at the birds 🐦","वो चिड़ियाँ देखो 🐦"],
  ["Did you eat? 🍽","खाना खाया? 🍽"],
  ["Look at the stars ✨","तारे देखो ✨"],
  ["The moon is so bright 🌙","चाँद कितना चमक रहा है 🌙"],
  ["The breeze is cool tonight","आज हवा ठंडी है"],
  ["Shall we sit a bit longer?","थोड़ी देर और बैठें?"],
  ["Yes, very nice! 😊","हाँ, बहुत सुंदर! 😊"],
  ["Haha, true 😄","हाहा, सच में 😄"],
  ["Yes, let's 👍","हाँ, चलो 👍"],["Night companion","रात का साथी"],["Breathing","साँसों की आवाज़"],["Heartbeat","दिल की धड़कन"],["Quiet room","शांत कमरा"],["Volume","आवाज़ का स्तर"],["Stop the sound after","आवाज़ बंद करें"],["30 min","30 मिनट"],["All night","सारी रात"],["Keep the screen on","स्क्रीन चालू रखें"],["Start sleep mode","स्लीप मोड शुरू करें"],["Tap a name to say good night 🌙","शुभ रात्रि कहने के लिए नाम दबाएँ 🌙"],["Wake up","जागें"],["Good night","शुभ रात्रि"],["Already said good night.","शुभ रात्रि पहले ही कह चुके हैं।"],["Demo: nobody receives it.","डेमो: यह किसी को नहीं पहुँचता।"],["The sound could not start. Tap the speaker button.","आवाज़ शुरू नहीं हो सकी। स्पीकर का बटन दबाएँ।"],["On most phones the sound keeps playing when the screen is off.","ज़्यादातर फ़ोन में स्क्रीन बंद होने पर भी आवाज़ चलती रहती है।"],["Sound on or off","आवाज़ चालू या बंद"],["watching TV 📺","टीवी देख रहे हैं 📺"],["studying on the laptop 💻","लैपटॉप पर पढ़ रहे हैं 💻"],["dancing to music 🎵","संगीत पर नाच रहे हैं 🎵"],
// ----- main screen -----
["🪔 Jyot 3D","🪔 जोत 3D"],
["Drag to rotate. Tap a person, then tap a room to send them there. Tap the wall switch next to the door to turn a room light on or off.","घुमाने के लिए खींचिए। किसी इंसान पर टैप कीजिए, फिर किसी कमरे पर टैप करके उसे वहाँ भेजिए। कमरे की लाइट जलाने या बुझाने के लिए दरवाज़े के पास का स्विच दबाइए।"],
["Tap another person to call or message them.","कॉल या मैसेज करने के लिए किसी और पर टैप कीजिए।"],
["📞 Call","📞 कॉल"],["🎥 Video","🎥 वीडियो"],["💬 Message","💬 मैसेज"],["❤️ Thinking of you","❤️ आपकी याद आ रही है"],
["📲 Demo: incoming call","📲 डेमो: आती हुई कॉल"],["Demo: hours since the phone was last used:","डेमो: फोन आखिरी बार कितने घंटे पहले चला:"],
["🪔 I am OK","🪔 मैं ठीक हूँ"],["Room light:","कमरे की रोशनी:"],["% (dim ↔ bright)","% (धीमी ↔ तेज़)"],
["Wake-up time (in sleep mode, alerts start 2 hours after this time)","उठने का समय (सोने के मोड में, अलर्ट इस समय के 2 घंटे बाद शुरू होते हैं)"],
["⏩ Demo: morning has come","⏩ डेमो: सुबह हो गई"],
["Status: what are you doing right now?","स्टेटस: आप अभी क्या कर रहे हैं?"],
["1 hour","1 घंटा"],["2 hours","2 घंटे"],["4 hours","4 घंटे"],["8 hours","8 घंटे"],
["Go out","बाहर जाएँ"],["For how long","कितनी देर के लिए"],["for example: I am at work","जैसे: मैं काम पर हूँ"],
["Your cartoon goes outside and does it. Alerts are paused for this time, and your light gets dim.","आपका कार्टून बाहर जाकर वही करेगा। इस समय के लिए अलर्ट रुके रहेंगे और आपकी रोशनी धीमी हो जाएगी।"],
["🏠 I am back","🏠 मैं वापस आ गया"],
["Recent calls","हाल की कॉल"],["Clear all","सब हटाएँ"],["No calls yet.","अभी कोई कॉल नहीं।"],["Delete this call","यह कॉल हटाएँ"],["Delete all recent calls?","सभी हाल की कॉल हटाएँ?"],
["Your location and app usage are never tracked.","आपकी लोकेशन कभी नहीं ली जाती और ऐप का इस्तेमाल ट्रैक नहीं होता।"],
["Choose a person","किसी को चुनिए"],
["You can only switch your own light.","आप सिर्फ अपनी लाइट बदल सकते हैं।"],
["{1} is asleep. Wake them up or press “I am OK” first.","{1} सो रहे हैं। पहले उन्हें जगाइए या “मैं ठीक हूँ” दबाइए।"],
["{1} turned the light on. Sleep mode is off.","{1} ने लाइट जला दी। सोने का मोड बंद है।"],
["{1} is sleeping 😴 Family will see this. Alerts are paused until 2 hours after {2}.","{1} सो रहे हैं 😴 परिवार को यह दिखेगा। {2} के 2 घंटे बाद तक अलर्ट रुके हैं।"],
["The light is back on. Family can see: {1} is OK.","लाइट फिर जल गई। परिवार देख सकता है: {1} ठीक हैं।"],
["Thinking of you ❤️","आपकी याद आ रही है ❤️"],["Call me when you are free","फ्री हों तो मुझे कॉल कीजिए"],["Are you OK?","आप ठीक हैं?"],["Have you eaten?","खाना खा लिया?"],["Good night 🌙","शुभ रात्रि 🌙"],
["Love you too ❤️","आपको भी प्यार ❤️"],["Yes, all good! 😊","हाँ, सब ठीक है! 😊"],["I will call you soon","मैं जल्दी कॉल करूँगा"],["Okay 👍","ठीक है 👍"],["Just finished eating","अभी खाना खाया"],
["❤️ Sent to {1}: Thinking of you.","❤️ {1} को भेजा: आपकी याद आ रही है।"],
["Write what you are doing, for example: I am at work.","लिखिए आप क्या कर रहे हैं, जैसे: मैं काम पर हूँ।"],
["You are out: “{1}”. Alerts are paused for {2} h.","आप बाहर हैं: “{1}”। अलर्ट {2} घंटे के लिए रुके हैं।"],
["You are out: “{1}”. Back by {2}. Alerts are paused until then.","आप बाहर हैं: “{1}”। {2} तक वापस। तब तक अलर्ट रुके हैं।"],
["{1} is out: “{2}” until {3}. Alerts are paused until then.","{1} बाहर हैं: “{2}” ({3} तक)। तब तक अलर्ट रुके हैं।"],
["🏠 Welcome back!","🏠 वापसी पर स्वागत है!"],
["Switch the room light off first to start sleep mode.","सोने का मोड शुरू करने के लिए पहले कमरे की लाइट बंद कीजिए।"],
["Demo: wake-up time has passed and the phone was not used. An alert was sent to the family.","डेमो: उठने का समय निकल गया और फोन नहीं चला। परिवार को अलर्ट भेजा गया।"],
// info lines (each sentence)
["Active right now.","अभी सक्रिय हैं।"],["Moving around the house.","घर में घूम रहे हैं।"],["Moving slower.","धीरे चल रहे हैं।"],["Getting sleepy.","नींद आ रही है।"],
["Last active {u1} ago.","आखिरी बार {u1} पहले सक्रिय थे।"],
["A reminder was sent to {1}.","{1} को याद दिलाने का संदेश भेजा गया।"],
["{1} has not used the phone for 3 hours.","{1} ने 3 घंटे से फोन इस्तेमाल नहीं किया।"],
["⚠️ An alert was sent to the family.","⚠️ परिवार को अलर्ट भेजा गया।"],
["{1} passed the wake-up time ({2}) and has not used the phone for 2 hours.","{1} का उठने का समय ({2}) निकल गया और 2 घंटे से फोन इस्तेमाल नहीं हुआ।"],
["{1} is sleeping 😴 The light is off, and the family will see this.","{1} सो रहे हैं 😴 लाइट बंद है और परिवार को यह दिखेगा।"],
["Alerts are paused until 2 hours after {1}.","{1} के 2 घंटे बाद तक अलर्ट रुके हैं।"],
["Right now: {1}.","अभी: {1}।"],["Their light is on.","उनकी लाइट जल रही है।"],
["📞 Call now","📞 अभी कॉल कीजिए"],
// ----- settings -----
["Settings","सेटिंग"],["Name","नाम"],["Change the name of","नाम बदलिए:"],[". Choose the person on the main screen first.","। पहले मुख्य स्क्रीन पर उस इंसान को चुनिए।"],["Save","सहेजें"],
["You can only change your own name.","आप सिर्फ अपना नाम बदल सकते हैं।"],["Type a name first.","पहले एक नाम लिखिए।"],["Name saved: {1}.","नाम सहेजा गया: {1}।"],
["Screen","स्क्रीन"],["Day, night, or automatic (day from 6 AM to 6 PM).","दिन, रात, या अपने आप (सुबह 6 से शाम 6 बजे तक दिन)।"],["Auto","अपने आप"],["Day","दिन"],["Night","रात"],
["Sound","आवाज़"],["🔊 Sound: on","🔊 आवाज़: चालू"],["🔇 Sound: off","🔇 आवाज़: बंद"],
["Notifications","सूचनाएँ"],["🔔 Turn on notifications","🔔 सूचनाएँ चालू करें"],["🔔 Send a test","🔔 टेस्ट भेजें"],["Not available","उपलब्ध नहीं"],["Blocked","बंद है"],
["Notifications work only on an https site, in a browser that supports them.","सूचनाएँ सिर्फ https वाली साइट पर और ऐसे ब्राउज़र में चलती हैं जो उन्हें सपोर्ट करता है।"],
["On. You get a notification for new messages and calls when the app is in the background. Keep the app open in your browser.","चालू है। ऐप बैकग्राउंड में हो तो नए मैसेज और कॉल की सूचना मिलेगी। ऐप को ब्राउज़र में खुला रखिए।"],
["Blocked. Allow notifications for this site in your browser settings.","बंद है। अपने ब्राउज़र की सेटिंग में इस साइट की सूचनाएँ अनुमति दीजिए।"],
["Get a notification when a message or a call comes in.","मैसेज या कॉल आने पर सूचना पाइए।"],
["A test notification will come in 3 seconds.","3 सेकंड में एक टेस्ट सूचना आएगी।"],["Notifications are working.","सूचनाएँ ठीक से काम कर रही हैं।"],
["Voice alerts","आवाज़ वाले अलर्ट"],["Alerts, missed calls and new messages are also spoken aloud while the app is open.","ऐप खुला हो तो अलर्ट, छूटी कॉल और नए मैसेज बोलकर भी बताए जाते हैं।"],
["🗣️ Voice: on","🗣️ आवाज़ वाले अलर्ट: चालू"],["🔇 Voice: off","🔇 आवाज़ वाले अलर्ट: बंद"],["▶ Test","▶ टेस्ट"],
["🌙 Quiet 10 PM to 7 AM: on","🌙 रात 10 से सुबह 7 तक शांत: चालू"],["🌙 Quiet 10 PM to 7 AM: off","🌙 रात 10 से सुबह 7 तक शांत: बंद"],
["This browser cannot speak aloud.","यह ब्राउज़र बोलकर नहीं बता सकता।"],
["Language","भाषा"],["Choose the language of the whole app.","पूरे ऐप की भाषा चुनिए।"],
["3D model","3D मॉडल"],["Pick a .glb file, or Mixamo .fbx files, for","एक .glb फाइल या Mixamo .fbx फाइलें चुनिए, इनके लिए:"],
["🧍 Load 3D model","🧍 3D मॉडल लगाएँ"],["Remove model","मॉडल हटाएँ"],
["GLB support is not loaded. Check your internet, or put GLTFLoader.js in this folder.","GLB सपोर्ट लोड नहीं हुआ। इंटरनेट जाँचिए, या GLTFLoader.js इसी फोल्डर में रखिए।"],
["Could not read that GLB file.","वह GLB फाइल पढ़ी नहीं जा सकी।"],["Could not read the FBX file.","FBX फाइल पढ़ी नहीं जा सकी।"],
["FBX support could not be loaded. Check your internet, or use a GLB file.","FBX सपोर्ट लोड नहीं हो सका। इंटरनेट जाँचिए, या GLB फाइल इस्तेमाल कीजिए।"],
["{1}: model loaded with {2} animation(s).","{1}: मॉडल {2} एनिमेशन के साथ लग गया।"],
["{1}: model loaded with {2} animation(s) ({3}).","{1}: मॉडल {2} एनिमेशन के साथ लग गया ({3})।"],
["{1}: model loaded with {2} animation(s). No “walk” animation found, so the model will glide.","{1}: मॉडल {2} एनिमेशन के साथ लग गया। “walk” एनिमेशन नहीं मिला, इसलिए मॉडल फिसलकर चलेगा।"],
["{1}: model loaded with {2} animation(s) ({3}). No “walk” animation found, so the model will glide.","{1}: मॉडल {2} एनिमेशन के साथ लग गया ({3})। “walk” एनिमेशन नहीं मिला, इसलिए मॉडल फिसलकर चलेगा।"],
["Reading {1} file(s) for {2}...","{2} के लिए {1} फाइल पढ़ी जा रही हैं..."],["Could not read {1}.","{1} पढ़ी नहीं जा सकी।"],
["{1}: model removed, using the built-in person.","{1}: मॉडल हटा दिया, अब बना-बनाया कार्टून इस्तेमाल हो रहा है।"],
["Family (cloud)","परिवार (क्लाउड)"],["Connecting…","कनेक्ट हो रहा है…"],["Security","सुरक्षा"],["Create or join a family first.","पहले परिवार बनाइए या किसी परिवार से जुड़िए।"],
["App lock","ऐप लॉक"],["Set PIN","पिन लगाएँ"],["Turn off","बंद करें"],["Lock now","अभी लॉक करें"],["New PIN (4 to 8 digits)","नया पिन (4 से 8 अंक)"],["New PIN","नया पिन"],["PIN","पिन"],
["🔒 Jyot is locked","🔒 जोत लॉक है"],["Enter your PIN.","अपना पिन डालिए।"],["Unlock","खोलें"],["Wrong PIN.","गलत पिन।"],
["The PIN must be 4 to 8 digits.","पिन 4 से 8 अंकों का होना चाहिए।"],["App lock is on.","ऐप लॉक चालू है।"],["App lock is off.","ऐप लॉक बंद है।"],
["App lock is on. Jyot locks after 1 minute away.","ऐप लॉक चालू है। जोत से 1 मिनट दूर रहने पर लॉक हो जाता है।"],
["Turn off the app lock?","ऐप लॉक बंद करें?"],["App lock needs https and a recent browser.","ऐप लॉक के लिए https और नया ब्राउज़र चाहिए।"],
["Too many tries. Wait {1} s.","बहुत कोशिशें हो गईं। {1} सेकंड रुकिए।"],
// ----- chat and calls -----
["Send","भेजें"],["Back","वापस"],["Send a message","मैसेज भेजें"],["Write a message","मैसेज लिखिए"],["Delete chat","चैट हटाएँ"],
["Say hello to {1} 👋","{1} को नमस्ते कहिए 👋"],["Delete this whole chat for both of you?","यह पूरी चैट आप दोनों के लिए हटाएँ?"],
["Chat deleted for both of you.","चैट आप दोनों के लिए हट गई।"],["Could not delete the chat.","चैट हटाई नहीं जा सकी।"],
["Sleeping 😴 They will see this later","सो रहे हैं 😴 उन्हें यह बाद में दिखेगा"],["⚠️ No phone use for 3 hours","⚠️ 3 घंटे से फोन इस्तेमाल नहीं हुआ"],["Active now","अभी सक्रिय हैं"],
["Last active {u1} ago","आखिरी बार {u1} पहले सक्रिय थे"],
["Voice call","वॉइस कॉल"],["Video call","वीडियो कॉल"],["Incoming voice call","आती हुई वॉइस कॉल"],["Incoming video call","आती हुई वीडियो कॉल"],["Calling…","कॉल हो रही है…"],
["Decline","काटें"],["Accept","उठाएँ"],["🎤 Mute","🎤 म्यूट"],["🔇 Unmute","🔇 अनम्यूट"],["📷 Camera","📷 कैमरा"],["🚫 Camera off","🚫 कैमरा बंद"],
["🔊 Speaker","🔊 स्पीकर"],["🔈 Earpiece","🔈 इयरपीस"],["🎧 Headset","🎧 हेडसेट"],["👂 Earpiece","👂 इयरपीस"],["This phone’s browser cannot choose the sound output. Earphones and Bluetooth switch on by themselves. Use the volume keys.","इस फ़ोन का ब्राउज़र आवाज़ का रास्ता नहीं चुनने देता। इयरफ़ोन और ब्लूटूथ अपने आप चालू हो जाते हैं। वॉल्यूम बटन इस्तेमाल करो।"],["No Bluetooth or earphones found.","कोई ब्लूटूथ या इयरफ़ोन नहीं मिला।"],["This phone does not offer the earpiece to the browser.","ये फ़ोन ब्राउज़र को इयरपीस नहीं देता।"],["No speaker found.","कोई स्पीकर नहीं मिला।"],["Could not switch the sound.","आवाज़ बदली नहीं जा सकी।"],["End","खत्म करें"],["Demo: the other side is simulated","डेमो: दूसरी तरफ का जवाब नकली है"],
["Call anyway","फिर भी कॉल करें"],["Cancel","रद्द करें"],["No answer","कोई जवाब नहीं"],
["Their light is off. Do you still want to call?","उनकी लाइट बंद है। क्या फिर भी कॉल करना चाहते हैं?"],
["{1} is sleeping 😴","{1} सो रहे हैं 😴"],
["This is a voice call, so the camera is off.","यह वॉइस कॉल है, इसलिए कैमरा बंद है।"],
["Camera or microphone was not allowed, so you will not be heard.","कैमरा या माइक्रोफोन की अनुमति नहीं मिली, इसलिए आपकी आवाज़ नहीं जाएगी।"],
["Call with {1} ended ({2}).","{1} के साथ कॉल खत्म हुई ({2})।"],["Call with {1}: declined.","{1} के साथ कॉल: काट दी गई।"],["Call with {1}: no answer.","{1} के साथ कॉल: कोई जवाब नहीं।"],
["Message from {1}","{1} का मैसेज"],["{1} has not joined yet.","{1} अभी परिवार से जुड़े नहीं हैं।"],
["The message could not be sent.","मैसेज भेजा नहीं जा सका।"],["The connection failed. Try again.","कनेक्शन नहीं बना। फिर कोशिश कीजिए।"],["Could not start the call.","कॉल शुरू नहीं हो सकी।"],["Could not connect the call.","कॉल जुड़ नहीं सकी।"],
["🔒 This message cannot be opened.","🔒 यह मैसेज खोला नहीं जा सकता।"],
["📞 Incoming video call","📞 आती हुई वीडियो कॉल"],["📞 Incoming voice call","📞 आती हुई वॉइस कॉल"],
["📵 Missed video call","📵 छूटी हुई वीडियो कॉल"],["📵 Missed voice call","📵 छूटी हुई वॉइस कॉल"],["Missed call from {1}.","{1} की कॉल छूट गई।"],
// ----- alerts, warnings -----
["⏰ {1} min left. The family gets an alert. Open the app and press I am OK.","⏰ {1} मिनट बचे हैं। फिर परिवार को अलर्ट जाएगा। ऐप खोलकर “मैं ठीक हूँ” दबाइए।"],
["⚠️ The family was alerted. Open the app and press I am OK.","⚠️ परिवार को अलर्ट चला गया है। ऐप खोलकर “मैं ठीक हूँ” दबाइए।"],
["⏰ {1} min left, then the family gets an alert.","⏰ {1} मिनट बचे हैं, फिर परिवार को अलर्ट जाएगा।"],
["⚠️ The family was alerted. Press I am OK.","⚠️ परिवार को अलर्ट चला गया है। “मैं ठीक हूँ” दबाइए।"],
["⚠️ No app use since wake-up time","⚠️ उठने के समय के बाद ऐप नहीं खुला"],
["⚠️ {1}: No phone use for 3 hours","⚠️ {1}: 3 घंटे से फोन इस्तेमाल नहीं हुआ"],
["⚠️ {1}: No app use since wake-up time","⚠️ {1}: उठने के समय के बाद ऐप नहीं खुला"],
["Mute","चुप करें"],
["⚠️ {1}'s security code changed. Check it with them (Settings > Security).","⚠️ {1} का सुरक्षा कोड बदल गया है। उनसे मिलाकर जाँचिए (सेटिंग > सुरक्षा)।"],
["Good morning! Your light is back on.","सुप्रभात! आपकी लाइट फिर जल गई।"],
// ----- cloud: start -----
["Cloud needs a web address (https). Demo mode is on.","क्लाउड के लिए https वेब पता चाहिए। डेमो मोड चालू है।"],
["Firebase did not load. Check your internet. Demo mode is on.","Firebase लोड नहीं हुआ। इंटरनेट जाँचिए। डेमो मोड चालू है।"],
["This browser cannot do secure encryption (it needs https and a recent browser). Cloud is off. Demo mode is on.","यह ब्राउज़र सुरक्षित एन्क्रिप्शन नहीं कर सकता (https और नया ब्राउज़र चाहिए)। क्लाउड बंद है। डेमो मोड चालू है।"],
["Firebase setup failed. Demo mode is on.","Firebase सेटअप नहीं हो सका। डेमो मोड चालू है।"],
["Sign-in failed ({1}). Turn on Anonymous sign-in in the Firebase console. Demo mode is on.","साइन-इन नहीं हुआ ({1})। Firebase कंसोल में Anonymous साइन-इन चालू कीजिए। डेमो मोड चालू है।"],
["This phone is not signed in to your place any more.","यह फोन अब आपकी जगह से साइन-इन नहीं है।"],["This phone has lost its secret keys.","इस फोन की गुप्त चाबियाँ खो गई हैं।"],
["Could not reach the cloud ({1}). Demo mode is on.","क्लाउड तक पहुँच नहीं हुई ({1})। डेमो मोड चालू है।"],["Could not reach the cloud. Check your internet.","क्लाउड तक पहुँच नहीं हुई। इंटरनेट जाँचिए।"],
["Private family cloud. Everything is encrypted on your phone.","निजी परिवार क्लाउड। सब कुछ आपके फोन पर ही एन्क्रिप्ट होता है।"],
["Create family","परिवार बनाएँ"],["Join with invite code","इनवाइट कोड से जुड़ें"],["I lost my phone: recover my place","मेरा फोन खो गया: मेरी जगह वापस पाएँ"],
["Who are you in this family?","इस परिवार में आप कौन हैं?"],["Making your secret keys…","आपकी गुप्त चाबियाँ बन रही हैं…"],
["Could not create the family ({1}). Check that the Firestore rules are published.","परिवार नहीं बन सका ({1})। जाँचिए कि Firestore नियम प्रकाशित हैं।"],
// ----- cloud: recovery code -----
["Save your recovery code. It is the only way to get your old messages back on a new phone.","अपना रिकवरी कोड सँभालकर रखिए। नए फोन पर पुराने मैसेज वापस पाने का यही एकमात्र तरीका है।"],
["Family ID","परिवार ID"],["Recovery code","रिकवरी कोड"],
["Write both on paper, or take a screenshot and keep it safe. Never send the code to anyone you do not trust. Jyot cannot show it again to anyone but you, here in Settings.","दोनों को कागज़ पर लिख लीजिए, या स्क्रीनशॉट लेकर सुरक्षित रखिए। कोड किसी ऐसे को न भेजें जिस पर भरोसा न हो। जोत इसे सिर्फ आपको, सेटिंग में, फिर से दिखा सकता है।"],
["Copy","कॉपी करें"],["Send to myself","खुद को भेजें"],["Copied.","कॉपी हो गया।"],["Could not copy.","कॉपी नहीं हो सका।"],
["To be sure you saved it, type the 3rd and the 9th letter of the recovery code:","पक्का करने के लिए कि आपने कोड सँभाल लिया है, रिकवरी कोड का 3rा और 9वाँ अक्षर लिखिए:"],
["2 letters","2 अक्षर"],["I saved it","मैंने सँभाल लिया"],["Not matching. Look at the code again.","मेल नहीं खाया। कोड फिर से देखिए।"],
// ----- cloud: join -----
["Type the invite code you were given.","आपको मिला हुआ इनवाइट कोड लिखिए।"],["Invite code","इनवाइट कोड"],["Next","आगे"],
["The invite code has 8 letters and numbers.","इनवाइट कोड में 8 अक्षर और अंक होते हैं।"],["Checking…","जाँच हो रही है…"],
["That invite code is wrong or has expired.","वह इनवाइट कोड गलत है या खत्म हो चुका है।"],["That invite code was already used or has expired.","वह इनवाइट कोड पहले ही इस्तेमाल हो चुका है या खत्म हो गया है।"],
["Could not join ({1}).","जुड़ नहीं सके ({1})।"],["Waiting for a family member to approve you…","परिवार के किसी सदस्य की मंज़ूरी का इंतज़ार है…"],
["Your security code:","आपका सुरक्षा कोड:"],
["Call the person who invited you and read this code to them. They approve only if it matches.","जिसने आपको बुलाया है उसे कॉल करके यह कोड पढ़कर सुनाइए। कोड मिलने पर ही वे मंज़ूरी देंगे।"],
["Approved. Setting up your keys…","मंज़ूर हो गया। आपकी चाबियाँ बन रही हैं…"],["Could not finish joining ({1}).","जुड़ना पूरा नहीं हो सका ({1})।"],
["🔐 {1} wants to join","🔐 {1} जुड़ना चाहते हैं"],["Someone used your invite code to join as {1}.","किसी ने आपका इनवाइट कोड इस्तेमाल करके {1} के रूप में जुड़ने की कोशिश की है।"],
["Their security code: {1}","उनका सुरक्षा कोड: {1}"],
["Call them and check that this is the same code that is on their screen. Approve only if it matches.","उन्हें कॉल करके जाँचिए कि यही कोड उनकी स्क्रीन पर है। कोड मिले तभी मंज़ूर कीजिए।"],
["Approve","मंज़ूर करें"],["Reject","मना करें"],["{1} joined the family.","{1} परिवार से जुड़ गए।"],
["Could not approve ({1}). That place may already be taken.","मंज़ूर नहीं हो सका ({1})। हो सकता है वह जगह पहले ही भर गई हो।"],["Could not approve ({1}).","मंज़ूर नहीं हो सका ({1})।"],["Approved.","मंज़ूर हो गया।"],
// ----- cloud: admin -----
["Only the family admin can do this.","यह सिर्फ परिवार का एडमिन कर सकता है।"],["👑 Manage family","👑 परिवार सँभालें"],["Manage family","परिवार सँभालें"],
["You are the admin. You can remove a person, or hand the admin job to someone else.","आप एडमिन हैं। आप किसी को हटा सकते हैं, या एडमिन का काम किसी और को दे सकते हैं।"],
["Make {1} admin","{1} को एडमिन बनाएँ"],["Remove {1}","{1} को हटाएँ"],["There is nobody else in the family yet.","परिवार में अभी कोई और नहीं है।"],["Close","बंद करें"],
["Make {1} the admin? You will not be the admin any more.","{1} को एडमिन बनाएँ? इसके बाद आप एडमिन नहीं रहेंगे।"],["{1} is the admin now.","{1} अब एडमिन हैं।"],
["Could not do that ({1}).","यह नहीं हो सका ({1})।"],
["Remove {1} from the family? Their place becomes free, their chats are deleted and they cannot read anything new.","{1} को परिवार से हटाएँ? उनकी जगह खाली हो जाएगी, उनकी चैट हट जाएँगी और वे कुछ भी नया नहीं पढ़ पाएँगे।"],
["Removing {1}…","{1} को हटाया जा रहा है…"],["{1} was removed. The family key was changed.","{1} को हटा दिया गया। परिवार की चाबी बदल दी गई।"],
["Could not finish removing ({1}). Try again.","हटाना पूरा नहीं हो सका ({1})। फिर कोशिश कीजिए।"],
// ----- cloud: invite -----
["The family is full.","परिवार भरा हुआ है।"],["Invite someone","किसी को बुलाएँ"],["➕ Invite someone","➕ किसी को बुलाएँ"],["Who are you inviting?","आप किसे बुला रहे हैं?"],
["Invite for {1}","{1} के लिए इनवाइट"],["Give this code to them. It works once and expires in 30 minutes.","यह कोड उन्हें दीजिए। यह एक बार चलता है और 30 मिनट में खत्म हो जाता है।"],
["They type it in Jyot > Settings > Join. You will then be asked to approve them.","वे इसे जोत > सेटिंग > जुड़ें में लिखेंगे। फिर आपसे उन्हें मंज़ूर करने को कहा जाएगा।"],
["Share","शेयर करें"],["Done","हो गया"],["Could not make an invite ({1}).","इनवाइट नहीं बन सका ({1})।"],
// ----- cloud: recover -----
["Recover your place on this phone. Your family has to approve it is really you.","इस फोन पर अपनी जगह वापस पाइए। परिवार को मंज़ूर करना होगा कि यह सच में आप हैं।"],
["{1} Your family has to approve it is really you.","{1} परिवार को मंज़ूर करना होगा कि यह सच में आप हैं।"],
["You are: {1}","आप हैं: {1}"],["Pick who you are:","चुनिए कि आप कौन हैं:"],["Recovery code (or leave empty to use your family)","रिकवरी कोड (या खाली छोड़िए और परिवार की मदद लीजिए)"],
["I lost everything: start fresh (old messages are lost)","मेरा सब कुछ खो गया: नए सिरे से शुरू करें (पुराने मैसेज चले जाएँगे)"],
["Send request","अनुरोध भेजें"],["The family ID has 12 letters and numbers.","परिवार ID में 12 अक्षर और अंक होते हैं।"],["Pick who you are.","चुनिए कि आप कौन हैं।"],
["That recovery code is not valid.","वह रिकवरी कोड सही नहीं है।"],["Sending your request…","आपका अनुरोध भेजा जा रहा है…"],
["Could not send the request ({1}). Check the family ID.","अनुरोध नहीं भेजा जा सका ({1})। परिवार ID जाँचिए।"],
["Waiting for your family to approve…","परिवार की मंज़ूरी का इंतज़ार है…"],["Your new security code:","आपका नया सुरक्षा कोड:"],
["Call a family member, read this code to them, and ask them to open Jyot and approve. They approve only if it matches.","परिवार के किसी सदस्य को कॉल करके यह कोड पढ़कर सुनाइए और उनसे जोत खोलकर मंज़ूर करने को कहिए। कोड मिलने पर ही वे मंज़ूर करेंगे।"],
["Approved. Waiting for 2 family members to release their pieces…","मंज़ूर हो गया। परिवार के 2 सदस्यों के अपने टुकड़े देने का इंतज़ार है…"],
["Approved. Pieces received: {1} of 2.","मंज़ूर हो गया। टुकड़े मिले: {1}/2।"],["Approved. Unlocking your keys…","मंज़ूर हो गया। आपकी चाबियाँ खोली जा रही हैं…"],
["Recovery failed ({1}). The recovery code may be wrong.","रिकवरी नहीं हो सकी ({1})। हो सकता है रिकवरी कोड गलत हो।"],
["⚠️ Someone wants to take YOUR place","⚠️ कोई आपकी जगह लेना चाहता है"],
["A new phone asked to take your place ({1}). If this is not you, press Reject. If you lost your old phone and this is your new one, you cannot approve it from here: ask another family member.","एक नए फोन ने आपकी जगह ({1}) लेने को कहा है। अगर यह आप नहीं हैं तो “मना करें” दबाइए। अगर आपका पुराना फोन खो गया है और यह आपका नया फोन है, तो आप यहाँ से मंज़ूर नहीं कर सकते: परिवार के किसी और सदस्य से कहिए।"],
["🔐 {1} is on a new phone","🔐 {1} नए फोन पर हैं"],
["{1} asks to take their place back.","{1} अपनी जगह वापस लेना चाहते हैं।"],["{1} asks to take their place back, with new keys. Their old messages will be lost.","{1} नई चाबियों के साथ अपनी जगह वापस लेना चाहते हैं। उनके पुराने मैसेज चले जाएँगे।"],
["Their new security code: {1}","उनका नया सुरक्षा कोड: {1}"],
["Call {1} and check that this is the same code that is on their screen. If it is not them, or you did not expect this, press Reject.","{1} को कॉल करके जाँचिए कि यही कोड उनकी स्क्रीन पर है। अगर वे नहीं हैं, या आपको यह उम्मीद नहीं थी, तो “मना करें” दबाइए।"],
["Cloud error ({1}). Check your internet and the Firestore rules.","क्लाउड में दिक्कत ({1})। इंटरनेट और Firestore नियम जाँचिए।"],
["This phone is not part of the family any more. You may have been removed, or your place moved to a new phone. If you just changed the rules, tap Try again.","यह फोन अब परिवार का हिस्सा नहीं है। हो सकता है आपको हटा दिया गया हो, या आपकी जगह नए फोन पर चली गई हो। अगर आपने अभी नियम बदले हैं तो “फिर कोशिश करें” दबाइए।"],
["Try again","फिर कोशिश करें"],["Remove the family from this phone","इस फोन से परिवार हटाएँ"],["Remove the family and its secret keys from this phone?","इस फोन से परिवार और उसकी गुप्त चाबियाँ हटाएँ?"],
["You are not in this family any more. Use Recover to get your place back.","अब आप इस परिवार में नहीं हैं। अपनी जगह वापस पाने के लिए रिकवर कीजिए।"],
// ----- cloud: family card, security -----
["not joined yet","अभी जुड़े नहीं"],["sleeping 😴","सो रहे हैं 😴"],["⚠️ no phone use for 3 h","⚠️ 3 घंटे से फोन इस्तेमाल नहीं हुआ"],["last active {u1} ago","आखिरी बार {u1} पहले सक्रिय"],["out: {1}","बाहर: {1}"],
["(you)","(आप)"],["active","सक्रिय"],
["Safe ✓ You are {1}. Everything is end-to-end encrypted.","सुरक्षित ✓ आप {1} हैं। सब कुछ एंड-टू-एंड एन्क्रिप्टेड है।"],
["Your messages, status and call set-up are locked on your phone. The server (and anyone who breaks into it) sees only unreadable data.","आपके मैसेज, स्टेटस और कॉल का सेटअप आपके फोन पर ही बंद (लॉक) होता है। सर्वर (और उसमें घुसने वाला कोई भी) सिर्फ न पढ़ने लायक डेटा देखता है।"],
["Family ID: {1}","परिवार ID: {1}"],["Copy family ID","परिवार ID कॉपी करें"],
["Safety codes. Compare each code with the person (by call or in person). If a code changes later, be careful.","सुरक्षा कोड। हर कोड को उस इंसान से (कॉल पर या मिलकर) मिलाइए। अगर कोई कोड बाद में बदल जाए तो सावधान रहिए।"],
["Recovery","रिकवरी"],["Show recovery code","रिकवरी कोड दिखाएँ"],["Show your recovery code on screen? Make sure nobody is looking.","अपना रिकवरी कोड स्क्रीन पर दिखाएँ? देख लीजिए कि कोई देख नहीं रहा।"],
["Make a new code","नया कोड बनाएँ"],["Make a new recovery code? The old code will stop working.","नया रिकवरी कोड बनाएँ? पुराना कोड काम करना बंद कर देगा।"],
["New recovery code","नया रिकवरी कोड"],["Write it down. The old one no longer works.","इसे लिख लीजिए। पुराना अब काम नहीं करता।"],["Could not make a new code ({1}).","नया कोड नहीं बन सका ({1})।"],
["Delete my messages automatically after:","मेरे मैसेज अपने आप हटाएँ, इतने समय बाद:"],["7 days","7 दिन"],["30 days","30 दिन"],["90 days","90 दिन"],["Never (only when I delete)","कभी नहीं (सिर्फ मैं हटाऊँ तब)"],
["Saved.","सहेजा गया।"],["Auto delete","अपने आप हटाना"],["Delete everything","सब कुछ हटाएँ"],
["Leave the family and delete my data","परिवार छोड़ें और मेरा डेटा हटाएँ"],["Leave the family?","परिवार छोड़ें?"],
["This removes your place, all your chats (for both people), your calls, your recovery pieces and your sign-in from the server, and your keys from this phone. It cannot be undone.","इससे सर्वर से आपकी जगह, आपकी सारी चैट (दोनों लोगों के लिए), आपकी कॉल, आपके रिकवरी टुकड़े और आपका साइन-इन हट जाएगा, और इस फोन से आपकी चाबियाँ भी। इसे वापस नहीं किया जा सकता।"],
["Type DELETE","DELETE लिखिए"],["Not deleted. You must type DELETE.","हटाया नहीं गया। आपको DELETE लिखना होगा।"],["Deleting… please wait.","हटाया जा रहा है… कृपया रुकिए।"],["Deleting your data…","आपका डेटा हटाया जा रहा है…"],
["Delete did not finish ({1}). Nothing on this phone was removed. Try again.","हटाना पूरा नहीं हुआ ({1})। इस फोन से कुछ नहीं हटा। फिर कोशिश कीजिए।"],
["✅ Verified","✅ जाँच लिया"],["Mark as verified","जाँचा हुआ मानें"],
// ----- permissions, mic, calls -----
["Before we start","शुरू करने से पहले"],
["🎤 Microphone: so you can talk in calls.","🎤 माइक: ताकि आप कॉल पर बात कर सकें।"],
["🔔 Notifications: so you know about messages and calls.","🔔 सूचनाएँ: ताकि आपको मैसेज और कॉल की खबर मिले।"],
["Your phone will ask you. Tap Allow each time.","आपका फोन आपसे पूछेगा। हर बार “Allow” (अनुमति दें) दबाइए।"],
["Allow","अनुमति दें"],["Later","बाद में"],
["This link is open inside another app. Open it in Chrome for calls to work.","यह लिंक किसी और ऐप के अंदर खुला है। कॉल चलाने के लिए इसे Chrome में खोलिए।"],
["This link is open inside another app. Open it in Chrome.","यह लिंक किसी और ऐप के अंदर खुला है। इसे Chrome में खोलिए।"],
["This link is open inside another app. Tap ⋮ and choose Open in Chrome.","यह लिंक किसी और ऐप के अंदर खुला है। ⋮ दबाइए और “Chrome में खोलें” चुनिए।"],
["🎤 Microphone: allowed ✓","🎤 माइक: चालू ✓"],["🎤 Microphone: not found on this phone","🎤 माइक: इस फोन में नहीं मिला"],["🎤 Microphone: not allowed ✗","🎤 माइक: अनुमति नहीं मिली ✗"],
["🔔 Notifications: on ✓","🔔 सूचनाएँ: चालू ✓"],["🔔 Notifications: not allowed","🔔 सूचनाएँ: अनुमति नहीं मिली"],
["Tap the 🔒 icon next to the web address.","वेब पते के पास का 🔒 निशान दबाइए।"],
["Tap Permissions, then turn on Microphone.","“अनुमतियाँ” (Permissions) दबाइए, फिर माइक्रोफोन चालू कीजिए।"],
["Reload the page and try again.","पेज को फिर से खोलिए और दोबारा कोशिश कीजिए।"],
["Still blocked? Open the phone Settings > Apps > Chrome > Permissions > Microphone > Allow.","फिर भी बंद है? फोन की सेटिंग > ऐप्स > Chrome > अनुमतियाँ > माइक्रोफोन > अनुमति दें खोलिए।"],
["Calls and microphone","कॉल और माइक"],["🎤 Allow microphone","🎤 माइक की अनुमति दें"],["▶ Test microphone","▶ माइक टेस्ट"],["🔊 Test speaker","🔊 स्पीकर टेस्ट"],
["Microphone: allowed ✓","माइक: चालू ✓"],["Microphone: blocked ✗ (see the steps below)","माइक: बंद है ✗ (नीचे के कदम देखिए)"],
["Microphone: not asked yet. Tap Allow microphone.","माइक: अभी पूछा नहीं गया। “माइक की अनुमति दें” दबाइए।"],
["Microphone: tap Test microphone to check.","माइक: जाँचने के लिए “माइक टेस्ट” दबाइए।"],
["Microphone is on.","माइक चालू हो गया।"],["No microphone was found on this phone.","इस फोन में माइक नहीं मिला।"],
["The microphone is blocked. Follow the steps below.","माइक बंद है। नीचे दिए कदम अपनाइए।"],
["This browser cannot record a test.","यह ब्राउज़र टेस्ट रिकॉर्ड नहीं कर सकता।"],["Speak now… (3 seconds)","अब बोलिए… (3 सेकंड)"],["Playing back…","सुनाया जा रहा है…"],
["If you heard yourself, the microphone and speaker work.","अगर आपको अपनी आवाज़ सुनाई दी, तो माइक और स्पीकर ठीक हैं।"],["Could not play the test.","टेस्ट चलाया नहीं जा सका।"],
["Sound is off. Turn it on in Settings first.","आवाज़ बंद है। पहले सेटिंग में इसे चालू कीजिए।"],["Did you hear the beep? If not, turn up the media volume.","क्या बीप सुनाई दी? नहीं तो मीडिया वॉल्यूम बढ़ाइए।"],
["The microphone is on now. Calling again.","माइक अब चालू है। फिर से कॉल हो रही है।"],
["🎤 Speak, and the green bar moves.","🎤 बोलिए, हरी पट्टी हिलेगी।"],["⚠️ The other person cannot hear you.","⚠️ सामने वाले को आपकी आवाज़ नहीं जा रही।"],
["The microphone is not allowed for this site.","इस साइट के लिए माइक की अनुमति नहीं है।"],["How to fix","कैसे ठीक करें"],
["Weak network…","नेटवर्क कमज़ोर है…"],["{1}'s microphone seems off.","{1} का माइक बंद लगता है।"],
["The camera was not allowed, so only voice works.","कैमरा की अनुमति नहीं मिली, इसलिए सिर्फ आवाज़ चलेगी।"],
// ----- settings menu -----
["My name","मेरा नाम"],["Family","परिवार"],["Notifications and sound","सूचनाएँ और आवाज़"],["Appearance","दिखावट"],
["{1} of 4 joined","4 में से {1} जुड़े"],["Not joined","जुड़े नहीं"],["App lock: on","ऐप लॉक: चालू"],["App lock: off","ऐप लॉक: बंद"],
["On","चालू"],["Off","बंद"],["Mic ✓","माइक ✓"],["Mic blocked","माइक बंद है"],["Mic: not asked","माइक: अभी पूछा नहीं"],
// ----- intro screens -----
["Skip","छोड़ें"],["Start","शुरू करें"],
["The light of home, close to the heart","घर की रोशनी, दिल के पास"],
["Welcome to Jyot","जोत में आपका स्वागत है"],
["A little 3D house for your family. Everyone has their own room.","आपके परिवार का एक छोटा सा 3D घर। हर इंसान का अपना कमरा है।"],
["The room light shows if they are fine, asleep, or have not used the phone for a long time.","कमरे की रोशनी बताती है कि वह ठीक है, सो रहा है, या बहुत देर से फोन नहीं चलाया।"],
["The whole family at a glance","पूरा परिवार एक नज़र में"],
["Tap a cartoon to call, video call or message.","किसी के कार्टून पर टैप करके कॉल, वीडियो कॉल या मैसेज कीजिए।"],
["Write a status like “I am at work”, and your cartoon goes outside to work.","“मैं काम पर हूँ” जैसा स्टेटस लिखिए, तो आपका कार्टून बाहर जाकर काम करेगा।"],
["If Jyot is not opened for 3 hours, the family gets an alert. You get a warning 5 minutes before.","3 घंटे तक जोत न खुले तो परिवार को अलर्ट जाता है। उससे 5 मिनट पहले आपको चेतावनी मिलती है।"],
["Your words stay yours","आपकी बातें सिर्फ आपकी"],
["Messages and names are locked so only you and the other person can read them. Not the server, not others.","मैसेज और नाम इस तरह बंद होते हैं कि सिर्फ आप और सामने वाला पढ़ सकता है। सर्वर और बाकी लोग नहीं।"],
["Your location is never taken. The family only sees when you last opened Jyot.","आपकी लोकेशन कभी नहीं ली जाती। परिवार को सिर्फ यह दिखता है कि आपने जोत कब खोला।"],
["If you delete your account, your data is removed from the server.","अकाउंट हटाने पर आपका डेटा सर्वर से हट जाता है।"],
["Let us begin","शुरू करते हैं"],
["Create a family: you go first and become the admin.","परिवार बनाइए: आप पहले हैं और एडमिन बनेंगे।"],
["Join with a code: enter the invite code someone in your family sent you.","कोड से जुड़िए: परिवार के किसी ने जो इनवाइट कोड भेजा हो, वह डालिए।"],
["You will get a recovery code. Write it on paper. It is the way to get your old messages back if you lose your phone.","आपको एक रिकवरी कोड मिलेगा। उसे कागज़ पर लिख लीजिए। फोन खो जाए तो पुराने मैसेज वापस पाने का यही तरीका है।"],
["About Jyot","जोत के बारे में"],["📤 Share Jyot","📤 जोत शेयर करें"],["How will you go?","कैसे जाओगे?"],
["Contact","संपर्क"],
["is not your contact any more.","अब आपका संपर्क नहीं है।"],
["Not available.","उपलब्ध नहीं।"],
["You blocked this contact.","आपने इस संपर्क को ब्लॉक किया है।"],
["Say hello 👋","नमस्ते कहो 👋"],
["This contact is not available.","यह संपर्क उपलब्ध नहीं है।"],
["Contacts need your family cloud. Create or join a family first.","संपर्क के लिए फैमिली क्लाउड चाहिए। पहले फैमिली बनाओ या जुड़ो।"],
["Contacts are not ready. Check the internet, and that the new firestore.rules are published.","संपर्क तैयार नहीं हैं। इंटरनेट देखो, और ये भी कि नए firestore.rules पब्लिश हो गए हैं।"],
["You can have up to 5 contacts.","आप 5 संपर्क तक रख सकते हो।"],
["Could not make a code.","कोड नहीं बन सका।"],
["Jyot: add me as a contact. Open this in Chrome:","ज्योत: मुझे संपर्क में जोड़ो। इसे Chrome में खोलो:"],
["Your contact code","आपका संपर्क कोड"],
["Give this code or link to the person. It works once, for 30 minutes. You must accept their request.","यह कोड या लिंक उस व्यक्ति को दो। यह एक बार और 30 मिनट तक चलेगा। आपको उनकी रिक्वेस्ट स्वीकार करनी होगी।"],
["Copy code","कोड कॉपी करो"],
["New contact request","नई संपर्क रिक्वेस्ट"],
["wants to be your contact. They can send you messages, nothing else. They will not see your family.","आपका संपर्क बनना चाहते हैं। वे सिर्फ मैसेज भेज सकते हैं, और कुछ नहीं। उन्हें आपका परिवार नहीं दिखेगा।"],
["Safety code (compare it with them):","सुरक्षा कोड (उनसे मिलाओ):"],
["That person is already your contact.","वह व्यक्ति पहले से आपका संपर्क है।"],
["Contact added.","संपर्क जुड़ गया।"],
["Could not add the contact.","संपर्क नहीं जुड़ सका।"],
["Add with a code","कोड से जोड़ो"],
["Code, for example ABCD-EFGH","कोड, जैसे ABCD-EFGH"],
["Type the code the person gave you.","उस व्यक्ति का दिया कोड लिखो।"],
["That code is not right.","यह कोड सही नहीं है।"],
["This code is wrong, used or expired.","यह कोड गलत है, इस्तेमाल हो चुका है या खत्म हो गया।"],
["That is your own code.","यह आपका अपना कोड है।"],
["Connect with this person?","इस व्यक्ति से जुड़ें?"],
["They must accept before you are connected.","जुड़ने से पहले उन्हें स्वीकार करना होगा।"],
["Connect","जुड़ो"],
["Request sent. Waiting for them to accept.","रिक्वेस्ट भेज दी। उनके स्वीकार करने का इंतज़ार है।"],
["Could not send the request. The code may be used or expired.","रिक्वेस्ट नहीं जा सकी। कोड इस्तेमाल हो चुका या खत्म हो गया हो सकता है।"],
["The contact request was not accepted.","संपर्क रिक्वेस्ट स्वीकार नहीं हुई।"],
["Could not check the code.","कोड जाँचा नहीं जा सका।"],
["You blocked this contact. They cannot send you messages.","आपने इस संपर्क को ब्लॉक किया है। वे आपको मैसेज नहीं भेज सकते।"],
["You can message this contact.","आप इस संपर्क को मैसेज कर सकते हो।"],
["Rename","नाम बदलो"],
["Unblock","अनब्लॉक करो"],
["Block","ब्लॉक करो"],
["Remove contact","संपर्क हटाओ"],
["Only you see this name.","यह नाम सिर्फ आपको दिखता है।"],
["Blocked.","ब्लॉक किया।"],
["Unblocked.","अनब्लॉक किया।"],
["Could not change this.","यह बदला नहीं जा सका।"],
["Remove this contact?","यह संपर्क हटाएँ?"],
["The chat is deleted for both of you. It cannot be undone.","चैट दोनों की तरफ से मिट जाएगी। यह वापस नहीं होगा।"],
["Contact removed.","संपर्क हटा दिया।"],
["Could not remove the contact.","संपर्क हटाया नहीं जा सका।"],
["Add a contact","संपर्क जोड़ो"],
["A contact can send you messages. They do not see your family or your house.","संपर्क आपको मैसेज भेज सकता है। उसे आपका परिवार या घर नहीं दिखता।"],
["Make a code","कोड बनाओ"],
["I have a code","मेरे पास कोड है"],
["No contacts yet. Tap ➕ to add a person outside the family.","अभी कोई संपर्क नहीं। परिवार के बाहर के व्यक्ति को जोड़ने के लिए ➕ दबाओ।"],
["Contacts","संपर्क"],
["Contact details","संपर्क की जानकारी"],
["Minimize the call","कॉल छोटी करो"],
["Open the call","कॉल खोलो"],
["Picture in picture","पिक्चर इन पिक्चर"],
["End call","कॉल खत्म करो"],
["You are already on a call.","आप पहले से एक कॉल पर हो।"],
["Picture in picture is not available on this phone.","इस फोन पर पिक्चर इन पिक्चर उपलब्ध नहीं है।"],["Shown on the house. Empty means ZOYA HAVEN.","घर पर दिखता है। खाली छोड़ने पर ZOYA HAVEN रहेगा।"],["🚶 On foot","🚶 पैदल"],["🏍 Motorbike","🏍 बाइक"],["🚲 Cycle","🚲 साइकिल"],["🚗 Car","🚗 कार"],["On foot","पैदल"],["Motorbike","बाइक"],["Cycle","साइकिल"],["Car","कार"],["is out with","बाहर है:"],["Choose another.","कोई और चुनें।"],["Jyot: a small 3D home where the family keeps in touch and sees that everyone is fine. Open it in Chrome:","जोत: एक छोटा 3D घर, जहाँ परिवार जुड़ा रहता है और सबकी ख़ैर-ख़बर मिलती है। Chrome में खोलें:"],["Link copied. Paste it in a message.","लिंक कॉपी हो गया। इसे किसी संदेश में चिपकाएँ।"],["Could not share. Copy the address from the browser.","शेयर नहीं हो सका। ब्राउज़र से पता कॉपी करें।"],["Updating Jyot… one moment","जोत अपडेट हो रहा है… एक पल"],["Read the introduction again","परिचय फिर से देखें"],["Version {1}","संस्करण {1}"],
["Jyot is a small private app for families. It shows who is fine, lets you call and message, and tells the family if someone has not used their phone for 3 hours.","जोत परिवारों के लिए एक छोटा निजी ऐप है। यह दिखाता है कि कौन ठीक है, कॉल और मैसेज करने देता है, और अगर कोई 3 घंटे तक फोन न चलाए तो परिवार को बताता है।"],
["Next","आगे"],["Weak network. Video is smaller to keep the voice clear.","नेटवर्क कमज़ोर है। आवाज़ साफ रखने के लिए वीडियो छोटा किया गया है।"],["Very weak network. Voice only.","नेटवर्क बहुत कमज़ोर है। सिर्फ आवाज़ चल रही है।"],["Network is better. Video is back.","नेटवर्क बेहतर है। वीडियो वापस आ गया।"],["📉 Low data mode: on","📉 कम डेटा मोड: चालू"],["📉 Low data mode: off","📉 कम डेटा मोड: बंद"],["For 2G or a weak network: video is smaller and calls use less data. It turns on by itself on a 2G network.","2G या कमज़ोर नेटवर्क के लिए: वीडियो छोटा होता है और कॉल में कम डेटा लगता है। 2G नेटवर्क पर ये अपने आप चालू हो जाता है।"],["📲 Install app","📲 ऐप इंस्टॉल करें"],["To install: tap ⋮ in Chrome, then Install app or Add to Home screen.","इंस्टॉल करने के लिए: Chrome में ⋮ दबाइए, फिर “ऐप इंस्टॉल करें” या “होम स्क्रीन पर जोड़ें” चुनिए।"],["On iPhone: tap Share, then Add to Home Screen.","iPhone पर: शेयर दबाइए, फिर “होम स्क्रीन पर जोड़ें” चुनिए।"],["Slow network. Trying again…","नेटवर्क धीमा है। फिर कोशिश हो रही है…"],["Slow network. Still connecting…","नेटवर्क धीमा है। अब भी कनेक्ट हो रहा है…"],["🧪 Test call connection","🧪 कॉल कनेक्शन टेस्ट करें"],["Testing… (up to 15 seconds)","टेस्ट हो रहा है… (15 सेकंड तक)"],["Call connection works ✓ (the TURN server answered).","कॉल कनेक्शन ठीक है ✓ (TURN सर्वर ने जवाब दिया)।"],["The TURN server did not accept the username or password. Check turn-config.js.","TURN सर्वर ने यूज़रनेम या पासवर्ड नहीं माना। turn-config.js जाँचिए।"],["No answer from the TURN server. Check the internet and try again.","TURN सर्वर से जवाब नहीं मिला। इंटरनेट जाँचिए और फिर कोशिश कीजिए।"],["No TURN server is set up.","कोई TURN सर्वर सेट नहीं है।"],["✓✓ Read receipts: on","✓✓ पढ़ लिया का निशान: चालू"],["✓✓ Read receipts: off","✓✓ पढ़ लिया का निशान: बंद"],["Read receipts","पढ़ लिया का निशान"],["Let the other person see ✓✓ when you have read their message.","जब आप किसी का मैसेज पढ़ लें, तो उन्हें ✓✓ दिखे।"]
  ];
  // ---- one table per language: the English text is the key ----
  var SPOKEN=[   // sentences that are spoken aloud (English wording); Hindi has its own spoken texts in script.js
    "Your phone has not been used for 3 hours. The family gets an alert in {1} minutes. Open the app and press I am OK.",
    "The family has been alerted. Open the app and press I am OK.",
    "{1} has not opened the app since waking-up time. Please call once.",
    "{1} has not used the phone for 3 hours. Please call once.",
    "Message from {1}: {2}",
    "This is a voice test. Dad has not used the phone for 3 hours."
  ];
  var MAPS={hi:{}},TABS={},UNITS={hi:["घंटे","मिनट"]};
  var KEYS=[];
  var PK=window.JYOT_PACKS||{};for(var pc in PK){if(PK.hasOwnProperty(pc))MAPS[pc]=PK[pc];}   // extra language files (none right now) load first
  T.forEach(function(p){MAPS.hi[p[0]]=p[1];KEYS.push(p[0]);});
  SPOKEN.forEach(function(k){KEYS.push(k);});
  window.LANGS={
    en:{name:"English",speech:"en-IN",rtl:false},
    hi:{name:"हिन्दी",speech:"hi-IN",rtl:false}
  };
  window.JYOT_KEYS=KEYS;
  window.jyotLang=function(code,map){MAPS[code]=map;delete TABS[code];};   // other language files call this
  function esc(s){return s.replace(/[.*+?^$|()\[\]\\]/g,"\\$&");}
  function build(code){
    if(TABS[code])return TABS[code];
    var m=MAPS[code]||{},D={},P=[];
    KEYS.forEach(function(en){
      var tr=m[en];if(typeof tr!=="string")return;
      if(en.indexOf("{")<0){D[en]=tr;return;}
      var re=esc(en).replace(/\\?\{(u?)(\d)\\?\}/g,function(){return "(.+?)";});
      var idx=[],mm,r=/\{(u?)(\d)\}/g;
      while((mm=r.exec(en)))idx.push({u:!!mm[1],n:+mm[2]});
      P.push({re:new RegExp("^"+re+"$"),hi:tr,src:en,idx:idx});
    });
    P.sort(function(a,b){return b.src.length-a.src.length;});   // the most specific sentence first
    return (TABS[code]={D:D,P:P,u:UNITS[code]||UNITS.hi});
  }
  function unit(s,u){return s.replace(/(\d+)\s*h\b/g,"$1 "+u[0]).replace(/(\d+)\s*min\b/g,"$1 "+u[1]);}
  function X(s){var D=build(LANG).D;return (D[s]!==undefined)?D[s]:s;}
  function trCore(core){
    var B=build(LANG),D=B.D,P=B.P;
    if(D[core]!==undefined)return D[core];
    for(var i=0;i<P.length;i++){
      var m=P[i].re.exec(core);
      if(!m)continue;
      var vals={};   // placeholder -> text
      P[i].idx.forEach(function(d,k){vals[(d.u?"u":"")+d.n]=d.u?unit(m[k+1],B.u):X(m[k+1]);});
      return P[i].hi.replace(/\{(u?\d)\}/g,function(a,k){return vals[k]!==undefined?vals[k]:a;});
    }
    return null;
  }
  var cache={},cacheN=0;
  function lookup(core){
    if(cache.hasOwnProperty(core))return cache[core];
    var r=trCore(core);
    if(r===null&&/[.!?]\s+\S/.test(core)){   // a text made of several sentences: translate each one
      var parts=core.split(/(?<=[.!?])\s+/),got=0;
      var out=parts.map(function(s){var t=trCore(s);if(t!==null){got++;return t;}return s;});
      if(got)r=out.join(" ");
    }
    if(r===null)r=core;
    if(cacheN>1500){cache={};cacheN=0;}
    cache[core]=r;cacheN++;
    return r;
  }
  // TR: translate any text. TX: translate only a fixed word or phrase (names, labels).
  window.TR=function(s){
    if(LANG==="en"||typeof s!=="string"||!s)return s;
    var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);if(!m[2])return s;
    return m[1]+lookup(m[2])+m[3];
  };
  window.TX=function(s){if(LANG==="en"||typeof s!=="string")return s;var D=build(LANG).D;return (D[s]!==undefined)?D[s]:s;};

  // ---- keep the page translated: new text, changed text and changed attributes ----
  var tRec=new WeakMap(),aRec=new WeakMap(),ATTR=["placeholder","aria-label","title"];
  function skip(n){
    for(var p=n.parentNode;p;p=p.parentNode){
      if(p.id==="msgs"||p.nodeName==="SCRIPT"||p.nodeName==="STYLE"||p.nodeName==="TEXTAREA")return true;
    }
    return false;
  }
  function doText(n){
    if(skip(n))return;
    var v=n.nodeValue,r=tRec.get(n);
    if(r&&v===r.hi&&r.hi!==r.en)return;   // this is our own change
    var t=(LANG!=="en")?window.TR(v):v;
    tRec.set(n,{en:v,hi:t});
    if(t!==v)n.nodeValue=t;
  }
  function doAttr(e,a){
    var v=e.getAttribute(a);if(v===null)return;
    var rec=aRec.get(e)||{};aRec.set(e,rec);
    var r=rec[a];
    if(r&&v===r.hi&&r.hi!==r.en)return;
    var t=(LANG!=="en")?window.TR(v):v;
    rec[a]={en:v,hi:t};
    if(t!==v)e.setAttribute(a,t);
  }
  function walk(root){
    if(!root)return;
    if(root.nodeType===3){doText(root);return;}
    if(root.nodeType!==1)return;
    ATTR.forEach(function(a){if(root.hasAttribute&&root.hasAttribute(a))doAttr(root,a);});
    for(var c=root.firstChild;c;c=c.nextSibling)walk(c);
  }
  function restore(root){   // back to English
    if(!root)return;
    if(root.nodeType===3){var r=tRec.get(root);if(r&&r.hi!==r.en&&root.nodeValue===r.hi){root.nodeValue=r.en;}return;}
    if(root.nodeType!==1)return;
    var ar=aRec.get(root);
    if(ar)ATTR.forEach(function(a){var x=ar[a];if(x&&x.hi!==x.en&&root.getAttribute(a)===x.hi)root.setAttribute(a,x.en);});
    for(var c=root.firstChild;c;c=c.nextSibling)restore(c);
  }
  var obs=null;
  function startObs(){
    if(obs||typeof MutationObserver==="undefined"||!document.body)return;
    obs=new MutationObserver(function(ms){
      ms.forEach(function(m){
        if(m.type==="characterData")doText(m.target);
        else if(m.type==="attributes")doAttr(m.target,m.attributeName);
        else m.addedNodes.forEach(function(n){walk(n);});
      });
    });
    obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
  }
  function detect(){
    try{var s=localStorage.getItem(KEY);if(s&&window.LANGS[s]&&(s==="en"||MAPS[s]))return s;}catch(e){}
    var l=((navigator.language||navigator.userLanguage||"en")+"").slice(0,2).toLowerCase();
    return (MAPS[l]&&window.LANGS[l])?l:"en";
  }
  function setDir(l){
    var de=document.documentElement;if(!de)return;
    de.lang=l;
    try{de.dir=(window.LANGS[l]&&window.LANGS[l].rtl)?"rtl":"ltr";}catch(e){}
  }
  window.setLang=function(l,quiet){
    if(!window.LANGS[l]||(l!=="en"&&!MAPS[l]))l="en";
    if(!quiet){try{localStorage.setItem(KEY,l);}catch(e){}}
    var was=LANG;LANG=l;cache={};cacheN=0;
    setDir(l);
    if(document.body){
      if(was!=="en")restore(document.body);   // back to the English original first, then into the new language
      if(l!=="en")walk(document.body);
    }
    langUi();
    if(typeof afterLang==="function")afterLang();
  };
  function langUi(){
    ["en","hi"].forEach(function(c){
      var b=document.getElementById("lang"+c.charAt(0).toUpperCase()+c.slice(1));
      if(b)b.classList.toggle("alt",LANG!==c);
    });
  }
  function bindLang(){
    ["en","hi"].forEach(function(c){
      var b=document.getElementById("lang"+c.charAt(0).toUpperCase()+c.slice(1));
      if(b)b.onclick=function(){window.setLang(c);};
    });
  }
  window.confirm=(function(c){return function(m){return c.call(window,window.TR(m));};})(window.confirm?window.confirm.bind(window):function(){return true;});
  // start up (the other language files are loaded before this runs its first translation)
  LANG=detect();setDir(LANG);
  window.addEventListener("DOMContentLoaded",function(){
    bindLang();
    if(LANG!=="en")walk(document.body);
    startObs();langUi();
    if(typeof afterLang==="function")afterLang();
  });
  if(document.readyState!=="loading"&&document.body){
    bindLang();
    if(LANG!=="en")walk(document.body);
    startObs();
  }
})();
