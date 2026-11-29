import type {Language} from '../types';

export interface ChannelCopy {
  name: string;
  description: string;
  transmission: string;
}

export interface FragmentCopy {
  location: string;
  title: string;
  message: string;
}

export interface TranslationBundle {
  meta: {
    siteTitle: string;
    homeTagline: string;
    skipToContent: string;
  };
  header: {
    brand: string;
    mute: string;
    unmute: string;
    audioOffLabel: string;
    audioOnLabel: string;
    languageLabel: string;
  };
  home: {
    kicker: string;
    openingLine: string;
    introParagraph: string;
    scrollCue: string;
    enterLostCta: string;
    chapters: {
      archiveLabel: string;
      archiveTitle: string;
      archiveBody: string;
      archiveDetail: string;
      abandonmentLabel: string;
      abandonmentTitle: string;
      abandonmentBody: string;
      abandonmentDetail: string;
      anomalyLabel: string;
      anomalyTitle: string;
      anomalyBody: string;
      anomalyDetail: string;
    };
    closingTitle: string;
    closingBody: string;
    closingAction: string;
    closingHint: string;
  };
  notFound: {
    headingCode: string;
    explanation: string;
    requestedSignalLabel: string;
    audioPrompt: string;
    audioActiveLabel: string;
    returnHome: string;
    getLostFurther: string;
    scrollHint: string;
  };
  radio: {
    unitLabel: string;
    frequencyLabel: string;
    channelLabel: string;
    signalLabel: string;
    prevChannel: string;
    nextChannel: string;
    keyboardHint: string;
    touchHint: string;
    mutedNotice: string;
    channels: [ChannelCopy, ChannelCopy, ChannelCopy, ChannelCopy, ChannelCopy];
    secretChannel: {
      frequency: string;
      name: string;
      warning: string;
      transmission: string;
      countdownPrefix: string;
      stabilizing: string;
      triggerButton: string;
      lockedHint: string;
    };
  };
  fragments: {
    sectionTitle: string;
    sectionSubtitle: string;
    progressLabel: string;
    hintNote: string;
    recoveredTag: string;
    hiddenButtonPrefix: string;
    collectedToast: string;
    alreadyCollected: string;
    closeLog: string;
    items: [FragmentCopy, FragmentCopy, FragmentCopy, FragmentCopy, FragmentCopy];
    finalTransmission: {
      label: string;
      title: string;
      body: string;
      closingQuote: string;
    };
  };
  game: {
    sectionKicker: string;
    tapToEscape: string;
    idleHintDesktop: string;
    idleHintMobile: string;
    controlsDesktop: string;
    controlsMobile: string;
    scoreLabel: string;
    bestLabel: string;
    pausedTitle: string;
    resumeButton: string;
    signalLost: string;
    finalScoreLabel: string;
    newBestLabel: string;
    retryButton: string;
  };
  footer: {
    note: string;
  };
}

export const LANGUAGE_OPTIONS: {code: Language; nativeLabel: string; shortLabel: string}[] = [
  {code: 'en', nativeLabel: 'English', shortLabel: 'EN'},
  {code: 'hi', nativeLabel: 'हिन्दी', shortLabel: 'हिं'},
  {code: 'or', nativeLabel: 'ଓଡ଼ିଆ', shortLabel: 'ଓଡ଼ି'},
];

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    meta: {
      siteTitle: 'THE LAST TRANSMISSION',
      homeTagline: 'Somewhere beyond the last known signal, a station continues to broadcast.',
      skipToContent: 'Skip to main content',
    },
    header: {
      brand: 'THE LAST TRANSMISSION',
      mute: 'Mute audio',
      unmute: 'Unmute audio',
      audioOffLabel: 'Sound Off',
      audioOnLabel: 'Sound On',
      languageLabel: 'Select language',
    },
    home: {
      kicker: 'Relay Outpost 09 · Uncharted Ridge',
      openingLine: 'Somewhere beyond the last known signal, a station continues to broadcast.',
      introParagraph:
        'Long after the road washed out and the engineers signed off their final logbook, the bent steel tower above the fog still draws current from somewhere beneath the rock.',
      scrollCue: 'Scroll to inspect the archive',
      enterLostCta: 'Tune Into a Lost Frequency',
      chapters: {
        archiveLabel: '01. The Outpost',
        archiveTitle: 'Built to listen at the edge of the map',
        archiveBody:
          'Constructed in the late autumn of 1974 as a remote coastal relay, Station 09 bridged maritime weather reports across an empty stretch of hills where normal broadcasts dissolved into noise.',
        archiveDetail:
          'Only three operators lived on the ridge at a time. Supply convoys arrived twice a season—until the winter the fog stopped lifting.',
        abandonmentLabel: '02. The Silence',
        abandonmentTitle: 'Evacuated in a single night, without a shutdown order',
        abandonmentBody:
          'Inspection teams who reached the bunker weeks later found coats still hanging beside the doorway, tea gone cold on the desk, and the main transmitter locked in open-carrier mode.',
        abandonmentDetail:
          'Every log page after November 14 had been torn clean from the binder, leaving only the rhythmic tick of the cooling relays.',
        anomalyLabel: '03. The Broadcast',
        anomalyTitle: 'Every nonexistent address still finds the receiver',
        anomalyBody:
          'The power grid was severed thirty years ago. Yet whenever someone wanders off the charted routes into an address that should not exist, the old shortwave cabinet wakes up and answers.',
        anomalyDetail:
          'Five faint channels continue to cycle through the static. Some listeners claim a sixth hides beneath them, waiting for the scattered fragments to be pieced back together.',
      },
      closingTitle: 'Step beyond the charted frequency',
      closingBody:
        'Follow an unmapped path into the dead zone. The server will report nothing exists there—but the tower is still listening.',
      closingAction: 'Drift Into a Lost Address',
      closingHint: 'Opens a genuine nonexistent URL so the abandoned station intercepts your signal.',
    },
    notFound: {
      headingCode: '404',
      explanation: 'The address you requested does not exist, but the station is still transmitting.',
      requestedSignalLabel: 'Intercepted Path',
      audioPrompt: 'Tap to power receiver audio',
      audioActiveLabel: 'Receiver Live',
      returnHome: 'Return to the Station',
      getLostFurther: 'Get Lost Further',
      scrollHint: 'Search the ridge or scroll lower into the mist',
    },
    radio: {
      unitLabel: 'Shortwave Receiver · MK-IV',
      frequencyLabel: 'Frequency',
      channelLabel: 'Band',
      signalLabel: 'Signal',
      prevChannel: 'Previous frequency',
      nextChannel: 'Next frequency',
      keyboardHint: 'Use Left / Right arrow keys to tune',
      touchHint: 'Tap arrows to switch bands',
      mutedNotice: 'Audio muted — unmute to hear the transmission',
      channels: [
        {
          name: 'The Hollow Carrier',
          description: 'Low sub-harmonic wind resonance humming through the rusted lattice.',
          transmission: 'Carrier open. No operator on watch. Wind shear crossing the ridge at midnight.',
        },
        {
          name: 'Ghost Beacon',
          description: 'Intermittent shortwave telegraph pulses repeating an unanswered callsign.',
          transmission: 'Automated beacon repeating 4-0-4 across empty airwaves. Last acknowledgment: never.',
        },
        {
          name: 'Numbers Broadcast',
          description: 'Distant detuned interval chimes echoing from an automated tape loop.',
          transmission: 'Fourteen... zero... nine... keep the red lamp lit until the fog clears.',
        },
        {
          name: 'Night Ionosphere',
          description: 'High-altitude static drift and faint atmospheric whistler waves.',
          transmission: 'Ionospheric bounce detected. Receiving echoes of addresses that were never built.',
        },
        {
          name: 'Empty Broadcast Room',
          description: 'Analog transformer hum and the slow tick of a mechanical relay clock.',
          transmission: 'Tape reel still turning in an unlocked room. Someone left the microphone switch up.',
        },
      ],
      secretChannel: {
        frequency: '00.0 MHz',
        name: 'Forbidden Override',
        warning: 'Unstable transmission detected — holding carrier for 10 seconds',
        transmission: 'DO NOT FOLLOW THE TOWER LIGHTS. THE SIGNAL DOES NOT COME FROM INSIDE THE BUNKER.',
        countdownPrefix: 'Stabilizing in',
        stabilizing: 'Returning to regular band...',
        triggerButton: 'Tune Secret Frequency 00.0 MHz',
        lockedHint: 'Recover all 5 signal fragments to unlock the hidden sixth frequency.',
      },
    },
    fragments: {
      sectionTitle: 'Recovered Signal Fragments',
      sectionSubtitle: 'Five faint echoes are hidden across this dead ridge. Tap the subtle glints to recover them.',
      progressLabel: 'Recovered',
      hintNote: 'Look carefully near the tower, the radio casing, the mist, and the ridge.',
      recoveredTag: 'Recovered',
      hiddenButtonPrefix: 'Inspect hidden signal fragment',
      collectedToast: 'Fragment recovered',
      alreadyCollected: 'Already recorded in log',
      closeLog: 'Close message',
      items: [
        {
          location: 'Upper Tower Mast',
          title: 'Fragment I · The Red Lamp',
          message: 'The aviation bulb at the crest was shattered in 1989. Whatever glows red up there at night is not wired to the fuse box.',
        },
        {
          location: 'Receiver Chassis',
          title: 'Fragment II · Torn Logbook',
          message: 'Entry 404: The dial keeps turning by itself toward zero. Every time we cut the breakers, the tubes grow warmer.',
        },
        {
          location: 'Buried Conduit',
          title: 'Fragment III · The Under-Ridge Hum',
          message: 'We traced the humming cable forty yards into the stone. It does not lead to the generator. It leads downward.',
        },
        {
          location: 'Mist Line',
          title: 'Fragment IV · Watching From the Fog',
          message: 'Two small ember lights stood beside the east pylon for three hours. When we flashed the floodlamp, they blinked once and vanished.',
        },
        {
          location: 'Lower Bunker Step',
          title: 'Fragment V · The Last Operator',
          message: 'If you drifted onto this frequency by mistake, leave the microphone off and run down the ridge before the static learns your name.',
        },
      ],
      finalTransmission: {
        label: 'Final Recovered Transmission',
        title: 'All five fragments aligned',
        body: 'The bunker was never abandoned because the transmitter failed. It was abandoned because the station began answering before anyone spoke. A sixth, uncalibrated band has surfaced on your receiver.',
        closingQuote: 'You can tune the forbidden frequency below—it will only hold for ten seconds before the hardware trips.',
      },
    },
    game: {
      sectionKicker: 'Deep Ridge · Escape Protocol',
      tapToEscape: 'TAP TO ESCAPE THE STATION',
      idleHintDesktop: 'Click the glowing signal or press to begin running',
      idleHintMobile: 'Tap the glowing signal to begin running',
      controlsDesktop: 'Spacebar — Jump',
      controlsMobile: 'Tap game area — Jump',
      scoreLabel: 'Distance',
      bestLabel: 'Best',
      pausedTitle: 'Transmission Paused',
      resumeButton: 'Resume Run',
      signalLost: 'SIGNAL LOST',
      finalScoreLabel: 'Distance Survived',
      newBestLabel: 'New Personal Best',
      retryButton: 'RETRY',
    },
    footer: {
      note: 'THE LAST TRANSMISSION · Unmapped Shortwave Relay',
    },
  },

  hi: {
    meta: {
      siteTitle: 'द लास्ट ट्रांसमिशन',
      homeTagline: 'आखिरी ज्ञात सिग्नल से भी परे, एक सुनसान स्टेशन अब भी प्रसारण कर रहा है।',
      skipToContent: 'मुख्य सामग्री पर जाएँ',
    },
    header: {
      brand: 'THE LAST TRANSMISSION',
      mute: 'आवाज़ बंद करें',
      unmute: 'आवाज़ चालू करें',
      audioOffLabel: 'ध्वनि बंद',
      audioOnLabel: 'ध्वनि चालू',
      languageLabel: 'भाषा चुनें',
    },
    home: {
      kicker: 'रिले चौकी 09 · अज्ञात पहाड़ी',
      openingLine: 'आखिरी ज्ञात सिग्नल से भी परे, एक सुनसान स्टेशन अब भी प्रसारण कर रहा है।',
      introParagraph:
        'सड़क बह जाने और इंजीनियरों के आखिरी लॉगबुक बंद करने के बहुत बाद भी, कोहरे के ऊपर झुका वह लोहे का टावर चट्टानों के नीचे किसी अज्ञात स्रोत से ऊर्जा खींच रहा है।',
      scrollCue: 'अभिलेख देखने के लिए नीचे स्क्रॉल करें',
      enterLostCta: 'किसी खोई हुई फ़्रीक्वेंसी पर जाएँ',
      chapters: {
        archiveLabel: '01. वह चौकी',
        archiveTitle: 'नक्शे के आखिरी छोर पर सुनने के लिए बनाया गया',
        archiveBody:
          '1974 के अंत में एक दूरस्थ तटीय रिले के रूप में बना स्टेशन 09 उन सुनसान पहाड़ियों के पार समुद्री मौसम के संदेश भेजता था जहाँ सामान्य प्रसारण शोर में खो जाते थे।',
        archiveDetail:
          'पहाड़ी पर एक समय में केवल तीन ऑपरेटर रहते थे। रसद साल में दो बार पहुँचती थी—जब तक वह सर्दी नहीं आई जब कोहरा छँटना बंद हो गया।',
        abandonmentLabel: '02. सन्नाटा',
        abandonmentTitle: 'एक ही रात में खाली हुआ, बिना किसी बंद करने के आदेश के',
        abandonmentBody:
          'हफ़्तों बाद बंकर में पहुँची जाँच टीम को दरवाज़े पर टंगे कोट, मेज़ पर ठंडी पड़ी चाय और खुला हुआ मुख्य ट्रांसमीटर मिला।',
        abandonmentDetail:
          '14 नवंबर के बाद लॉगबुक के हर पन्ने को साफ़ फाड़ दिया गया था; कमरे में बस ठंडे पड़ते रिले की धीमी टिक-टिक गूँज रही थी।',
        anomalyLabel: '03. रहस्यमयी प्रसारण',
        anomalyTitle: 'हर अनजान पता आज भी इसी रिसीवर तक पहुँचता है',
        anomalyBody:
          'तीस साल पहले बिजली की लाइन काट दी गई थी। फिर भी, जब कोई तय रास्तों से भटककर ऐसे पते पर आता है जो मौजूद ही नहीं है, यह पुराना शॉर्टवेव रेडियो जाग उठता है।',
        anomalyDetail:
          'पाँच धुँधले चैनल अब भी स्टैटिक के बीच घूमते रहते हैं। कुछ श्रोताओं का कहना है कि इनके नीचे एक छठी फ़्रीक्वेंसी छिपी है, जो बिखरे हुए संकेतों के जुड़ने का इंतज़ार कर रही है।',
      },
      closingTitle: 'ज्ञात फ़्रीक्वेंसी से आगे क़दम रखें',
      closingBody:
        'किसी अनजान रास्ते पर आगे बढ़ें। सर्वर बताएगा कि वहाँ कुछ भी नहीं है—पर टावर अब भी सुन रहा है।',
      closingAction: 'एक खोए हुए पते पर जाएँ',
      closingHint: 'यह एक वास्तविक अमान्य URL खोलता है जहाँ सुनसान स्टेशन आपका सिग्नल पकड़ लेता है।',
    },
    notFound: {
      headingCode: '404',
      explanation: 'आपके द्वारा खोजा गया पता मौजूद नहीं है, लेकिन स्टेशन अभी भी प्रसारण कर रहा है।',
      requestedSignalLabel: 'पकड़ा गया पता',
      audioPrompt: 'रिसीवर की ध्वनि चालू करने के लिए टैप करें',
      audioActiveLabel: 'रिसीवर सक्रिय',
      returnHome: 'स्टेशन पर लौटें',
      getLostFurther: 'और आगे भटकें',
      scrollHint: 'पहाड़ी पर छिपे संकेत खोजें या कोहरे में नीचे स्क्रॉल करें',
    },
    radio: {
      unitLabel: 'शॉर्टवेव रिसीवर · MK-IV',
      frequencyLabel: 'फ़्रीक्वेंसी',
      channelLabel: 'बैंड',
      signalLabel: 'सिग्नल',
      prevChannel: 'पिछली फ़्रीक्वेंसी',
      nextChannel: 'अगली फ़्रीक्वेंसी',
      keyboardHint: 'बदलने के लिए बाएँ / दाएँ एरो कुंजी दबाएँ',
      touchHint: 'बैंड बदलने के लिए तीर दबाएँ',
      mutedNotice: 'ध्वनि बंद है — प्रसारण सुनने के लिए अनम्यूट करें',
      channels: [
        {
          name: 'खोखला कैरियर',
          description: 'जंग लगे टावर से होकर बहती गहरी हवा और धीमी गूँज।',
          transmission: 'कैरियर खुला है। ड्यूटी पर कोई ऑपरेटर नहीं। आधी रात को पहाड़ी पर तेज़ हवा चल रही है।',
        },
        {
          name: 'भूतिया बीकन',
          description: 'रुक-रुक कर बजते टेलीग्राफ संकेत जो एक अनसुने कॉलसाइन को दोहराते हैं।',
          transmission: 'स्वचालित बीकन सूने आकाश में 4-0-4 दोहरा रहा है। अंतिम उत्तर: कभी नहीं।',
        },
        {
          name: 'संख्या प्रसारण',
          description: 'पुराने टेप लूप से गूँजती रहस्यमयी घंटियाँ और धीमी धुन।',
          transmission: 'चौदह... शून्य... नौ... जब तक कोहरा न छँटे, लाल बत्ती जलती रहने दें।',
        },
        {
          name: 'रात्रि आयनमंडल',
          description: 'ऊपरी आकाश का स्टैटिक और दूर से आती विद्युतीय तरंगें।',
          transmission: 'आयनमंडलीय प्रतिध्वनि मिली। उन पतों की गूँज जो कभी बनाए ही नहीं गए।',
        },
        {
          name: 'खाली प्रसारण कक्ष',
          description: 'एनालॉग ट्रांसफ़ॉर्मर की धीमी भनभनाहट और यांत्रिक रिले की टिक-टिक।',
          transmission: 'खुले कमरे में टेप रील अब भी घूम रही है। किसी ने माइक्रोफ़ोन का स्विच ऊपर छोड़ दिया है।',
        },
      ],
      secretChannel: {
        frequency: '00.0 MHz',
        name: 'वर्जित ओवरराइड',
        warning: 'अस्थिर प्रसारण सक्रिय — 10 सेकंड तक सिग्नल बना रहेगा',
        transmission: 'टावर की लाल रोशनी के पीछे मत जाओ। यह सिग्नल बंकर के भीतर से नहीं आ रहा है।',
        countdownPrefix: 'स्थिर होने में शेष',
        stabilizing: 'सामान्य बैंड पर लौट रहे हैं...',
        triggerButton: 'गुप्त फ़्रीक्वेंसी 00.0 MHz ट्यून करें',
        lockedHint: 'छिपी हुई छठी फ़्रीक्वेंसी खोलने के लिए सभी 5 सिग्नल अंश खोजें।',
      },
    },
    fragments: {
      sectionTitle: 'बरामद सिग्नल अंश',
      sectionSubtitle: 'इस सूनी पहाड़ी पर पाँच हल्के संकेत छिपे हैं। उन्हें पढ़ने के लिए धीमी चमक पर टैप करें।',
      progressLabel: 'बरामद',
      hintNote: 'टावर, रेडियो के किनारे, कोहरे और निचली पहाड़ी के पास ध्यान से देखें।',
      recoveredTag: 'बरामद',
      hiddenButtonPrefix: 'छिपे हुए सिग्नल अंश की जाँच करें',
      collectedToast: 'नया सिग्नल अंश मिला',
      alreadyCollected: 'लॉग में पहले से दर्ज है',
      closeLog: 'संदेश बंद करें',
      items: [
        {
          location: 'ऊपरी टावर शिखर',
          title: 'अंश I · लाल बत्ती',
          message: 'शिखर का चेतावनी बल्ब 1989 में टूट गया था। रात को ऊपर जो लाल रोशनी जलती है, उसका तार फ्यूज़ बॉक्स से नहीं जुड़ा है।',
        },
        {
          location: 'रिसीवर ढाँचा',
          title: 'अंश II · फटी लॉगबुक',
          message: 'प्रविष्टि 404: डायल अपने-आप शून्य की ओर घूमता रहता है। जितनी बार हम ब्रेकर गिराते हैं, वैक्यूम ट्यूब और गर्म हो जाती हैं।',
        },
        {
          location: 'दबी हुई केबल',
          title: 'अंश III · चट्टान के नीचे की गूँज',
          message: 'हमने गूँजती हुई केबल का चालीस गज़ तक पीछा किया। वह जनरेटर तक नहीं जाती—वह सीधे ज़मीन के नीचे उतरती है।',
        },
        {
          location: 'कोहरे की रेखा',
          title: 'अंश IV · धुंध से निगाहें',
          message: 'पूर्वी खंभे के पास तीन घंटे तक अंगारे जैसी दो छोटी रोशनियाँ टिकी रहीं। जब हमने सर्चलाइट जलाई, वे एक बार झपकीं और ओझल हो गईं।',
        },
        {
          location: 'निचली बंकर सीढ़ी',
          title: 'अंश V · अंतिम ऑपरेटर',
          message: 'अगर तुम गलती से इस फ़्रीक्वेंसी पर आ गए हो, तो माइक बंद रखो और इससे पहले कि यह स्टैटिक तुम्हारा नाम सीख ले, पहाड़ी से भाग निकलो।',
        },
      ],
      finalTransmission: {
        label: 'अंतिम बरामद प्रसारण',
        title: 'सभी पाँच सिग्नल अंश जुड़ गए',
        body: 'बंकर इसलिए खाली नहीं किया गया था कि ट्रांसमीटर खराब हो गया था। इसे इसलिए छोड़ा गया क्योंकि किसी के बोलने से पहले ही स्टेशन जवाब देने लगा था। आपके रिसीवर पर अब छठी अनियंत्रित फ़्रीक्वेंसी खुल गई है।',
        closingQuote: 'आप नीचे से वर्जित फ़्रीक्वेंसी ट्यून कर सकते हैं—हार्डवेयर बंद होने से पहले यह केवल दस सेकंड तक चलेगी।',
      },
    },
    game: {
      sectionKicker: 'निचली पहाड़ी · पलायन संकेत',
      tapToEscape: 'स्टेशन से भागने के लिए टैप करें',
      idleHintDesktop: 'दौड़ शुरू करने के लिए चमकते जीव पर क्लिक करें',
      idleHintMobile: 'दौड़ शुरू करने के लिए चमकते जीव पर टैप करें',
      controlsDesktop: 'स्पेसबार — कूदें',
      controlsMobile: 'गेम क्षेत्र पर टैप — कूदें',
      scoreLabel: 'दूरी',
      bestLabel: 'सर्वश्रेष्ठ',
      pausedTitle: 'प्रसारण रुका हुआ है',
      resumeButton: 'दौड़ जारी रखें',
      signalLost: 'सिग्नल टूट गया',
      finalScoreLabel: 'तय की गई दूरी',
      newBestLabel: 'नया व्यक्तिगत रिकॉर्ड',
      retryButton: 'फिर से प्रयास करें',
    },
    footer: {
      note: 'THE LAST TRANSMISSION · अज्ञात शॉर्टवेव रिले',
    },
  },

  or: {
    meta: {
      siteTitle: 'ଦ ଲାଷ୍ଟ ଟ୍ରାନ୍ସମିଶନ୍',
      homeTagline: 'ଶେଷ ଜଣାଶୁଣା ସିଗ୍ନାଲ୍‌ଠାରୁ ବହୁ ଦୂରରେ, ଏକ ପରିତ୍ୟକ୍ତ ଷ୍ଟେସନ୍ ଏବେ ମଧ୍ୟ ପ୍ରସାରଣ କରୁଛି।',
      skipToContent: 'ମୁଖ୍ୟ ବିଷୟବସ୍ତୁକୁ ଯାଆନ୍ତୁ',
    },
    header: {
      brand: 'THE LAST TRANSMISSION',
      mute: 'ଶବ୍ଦ ବନ୍ଦ କରନ୍ତୁ',
      unmute: 'ଶବ୍ଦ ଚାଲୁ କରନ୍ତୁ',
      audioOffLabel: 'ଶବ୍ଦ ବନ୍ଦ',
      audioOnLabel: 'ଶବ୍ଦ ଚାଲୁ',
      languageLabel: 'ଭାଷା ବାଛନ୍ତୁ',
    },
    home: {
      kicker: 'ରିଲେ ଚୌକି 09 · ଅଜଣା ପାହାଡ଼',
      openingLine: 'ଶେଷ ଜଣାଶୁଣା ସିଗ୍ନାଲ୍‌ଠାରୁ ବହୁ ଦୂରରେ, ଏକ ପରିତ୍ୟକ୍ତ ଷ୍ଟେସନ୍ ଏବେ ମଧ୍ୟ ପ୍ରସାରଣ କରୁଛି।',
      introParagraph:
        'ରାସ୍ତା ଧୋଇଯିବା ଓ ଯନ୍ତ୍ରୀମାନେ ଶେଷ ଲଗ୍‌ବୁକ୍ ବନ୍ଦ କରିବାର ବହୁ ବର୍ଷ ପରେ ମଧ୍ୟ, କୁହୁଡ଼ି ଉପରେ ବଙ୍କା ହୋଇ ଠିଆ ହୋଇଥିବା ସେଇ ଲୁହା ଟାୱାର୍ ପଥର ତଳୁ କେଉଁ ଏକ ଅଜଣା ଶକ୍ତି ଟାଣି ଚାଲିଛି।',
      scrollCue: 'ଅଭିଲେଖ ଦେଖିବା ପାଇଁ ତଳକୁ ସ୍କ୍ରୋଲ୍ କରନ୍ତୁ',
      enterLostCta: 'ଏକ ହଜିଯାଇଥିବା ଫ୍ରିକ୍ୱେନ୍ସିକୁ ଯାଆନ୍ତୁ',
      chapters: {
        archiveLabel: '01. ସେଇ ଚୌକି',
        archiveTitle: 'ମାନଚିତ୍ରର ଶେଷ ସୀମାରେ ଶୁଣିବା ପାଇଁ ନିର୍ମିତ',
        archiveBody:
          '1974 ମସିହା ଶେଷ ଭାଗରେ ଏକ ଦୂରବର୍ତ୍ତୀ ଉପକୂଳ ରିଲେ ଭାବରେ ତିଆରି ହୋଇଥିବା ଷ୍ଟେସନ୍ 09 ସେହି ଶୂନଶାନ୍ ପାହାଡ଼ ଦେଇ ସାମୁଦ୍ରିକ ପାଣିପାଗ ସନ୍ଦେଶ ପଠାଉଥିଲା, ଯେଉଁଠି ସାଧାରଣ ପ୍ରସାରଣ ଶବ୍ଦରେ ମିଳାଇ ଯାଉଥିଲା।',
        archiveDetail:
          'ପାହାଡ଼ ଉପରେ ଏକ ସମୟରେ ମାତ୍ର ତିନିଜଣ ଅପରେଟର୍ ରହୁଥିଲେ। ବର୍ଷକୁ ଦୁଇଥର ସାମଗ୍ରୀ ପହଞ୍ଚୁଥିଲା—ଯେପର୍ଯ୍ୟନ୍ତ ସେହି ଶୀତ ନ ଆସିଥିଲା, ଯେଉଁଠି କୁହୁଡ଼ି ଆଉ ଛାଡ଼ିଲା ନାହିଁ।',
        abandonmentLabel: '02. ନିରବତା',
        abandonmentTitle: 'ଗୋଟିଏ ରାତିରେ ଖାଲି ହେଲା, କୌଣସି ବନ୍ଦ ଆଦେଶ ବିନା',
        abandonmentBody:
          'ସପ୍ତାହ ପରେ ବଙ୍କର୍‌ରେ ପହଞ୍ଚିଥିବା ତଦନ୍ତ ଦଳ କବାଟ ପାଖରେ ଝୁଲିଥିବା କୋଟ୍, ଟେବୁଲ୍ ଉପରେ ଥଣ୍ଡା ହୋଇଥିବା ଚା ଏବଂ ଖୋଲା ଥିବା ମୁଖ୍ୟ ଟ୍ରାନ୍ସମିଟର୍ ଦେଖିବାକୁ ପାଇଲେ।',
        abandonmentDetail:
          '14 ନଭେମ୍ବର ପରର ସମସ୍ତ ଲଗ୍‌ବୁକ୍ ପୃଷ୍ଠା ଚିରାଯାଇଥିଲା; ନିରବ ଘରେ କେବଳ ଥଣ୍ଡା ପଡ଼ୁଥିବା ରିଲେର ଧୀର ଟିକ୍-ଟିକ୍ ଶବ୍ଦ ଶୁଭୁଥିଲା।',
        anomalyLabel: '03. ରହସ୍ୟମୟ ପ୍ରସାରଣ',
        anomalyTitle: 'ପ୍ରତ୍ୟେକ ଅଜଣା ଠିକଣା ଆଜି ମଧ୍ୟ ଏହି ରିସିଭର୍ ପାଖରେ ପହଞ୍ଚେ',
        anomalyBody:
          'ତିରିଶ ବର୍ଷ ତଳେ ବିଦ୍ୟୁତ୍ ସଂଯୋଗ କଟାଯାଇଥିଲା। ତଥାପି, ଯେତେବେଳେ କେହି ଚିହ୍ନା ରାସ୍ତାରୁ ଭଟକି ଏପରି ଏକ ଠିକଣାରେ ପହଞ୍ଚନ୍ତି ଯାହା ଅସ୍ତିତ୍ୱରେ ନାହିଁ, ଏହି ପୁରୁଣା ସର୍ଟୱେଭ୍ ରେଡିଓ ପୁଣି ଜାଗି ଉଠେ।',
        anomalyDetail:
          'ପାଞ୍ଚଟି କ୍ଷୀଣ ଚ୍ୟାନେଲ୍ ଏବେ ମଧ୍ୟ ଷ୍ଟାଟିକ୍ ଭିତରେ ଘୂରି ବୁଲୁଛି। କେତେକ ଶ୍ରୋତା କହନ୍ତି ଏହା ତଳେ ଏକ ଷଷ୍ଠ ଫ୍ରିକ୍ୱେନ୍ସି ଲୁଚି ରହିଛି, ଯାହା ବିଖରିତ ଅଂଶଗୁଡ଼ିକ ଯୋଡ଼ି ହେବାକୁ ଅପେକ୍ଷା କରିଛି।',
      },
      closingTitle: 'ଜଣାଶୁଣା ଫ୍ରିକ୍ୱେନ୍ସିରୁ ଆଗକୁ ପାଦ ବଢ଼ାନ୍ତୁ',
      closingBody:
        'ଏକ ଅଜଣା ପଥରେ ଆଗକୁ ବଢ଼ନ୍ତୁ। ସର୍ଭର୍ ଜଣାଇବ ଯେ ସେଠାରେ କିଛି ନାହିଁ—କିନ୍ତୁ ଟାୱାର୍ ଏବେ ମଧ୍ୟ ଶୁଣୁଛି।',
      closingAction: 'ଏକ ହଜିଯାଇଥିବା ଠିକଣାକୁ ଯାଆନ୍ତୁ',
      closingHint: 'ଏହା ଏକ ପ୍ରକୃତ ଅମାନ୍ୟ URL ଖୋଲିବ, ଯେଉଁଠି ପରିତ୍ୟକ୍ତ ଷ୍ଟେସନ୍ ଆପଣଙ୍କ ସିଗ୍ନାଲ୍ ଧରିନେବ।',
    },
    notFound: {
      headingCode: '404',
      explanation: 'ଆପଣ ଖୋଜୁଥିବା ଠିକଣାଟି ଅବସ୍ଥିତ ନାହିଁ, କିନ୍ତୁ ଷ୍ଟେସନ୍ ଏବେ ମଧ୍ୟ ପ୍ରସାରଣ କରୁଛି।',
      requestedSignalLabel: 'ଧରାପଡ଼ିଥିବା ଠିକଣା',
      audioPrompt: 'ରିସିଭର୍ ଶବ୍ଦ ଚାଲୁ କରିବାକୁ ଟ୍ୟାପ୍ କରନ୍ତୁ',
      audioActiveLabel: 'ରିସିଭର୍ ସକ୍ରିୟ',
      returnHome: 'ଷ୍ଟେସନ୍‌କୁ ଫେରନ୍ତୁ',
      getLostFurther: 'ଆହୁରି ଆଗକୁ ହଜିଯାଆନ୍ତୁ',
      scrollHint: 'ପାହାଡ଼ରେ ଲୁଚିଥିବା ସଙ୍କେତ ଖୋଜନ୍ତୁ କିମ୍ବା କୁହୁଡ଼ି ଭିତରକୁ ତଳକୁ ସ୍କ୍ରୋଲ୍ କରନ୍ତୁ',
    },
    radio: {
      unitLabel: 'ସର୍ଟୱେଭ୍ ରିସିଭର୍ · MK-IV',
      frequencyLabel: 'ଫ୍ରିକ୍ୱେନ୍ସି',
      channelLabel: 'ବ୍ୟାଣ୍ଡ୍',
      signalLabel: 'ସିଗ୍ନାଲ୍',
      prevChannel: 'ପୂର୍ବ ଫ୍ରିକ୍ୱେନ୍ସି',
      nextChannel: 'ପରବର୍ତ୍ତୀ ଫ୍ରିକ୍ୱେନ୍ସି',
      keyboardHint: 'ବଦଳାଇବା ପାଇଁ ବାମ / ଡାହାଣ ତୀର କୀ ବ୍ୟବହାର କରନ୍ତୁ',
      touchHint: 'ବ୍ୟାଣ୍ଡ୍ ବଦଳାଇବା ପାଇଁ ତୀର ଟ୍ୟାପ୍ କରନ୍ତୁ',
      mutedNotice: 'ଶବ୍ଦ ବନ୍ଦ ଅଛି — ପ୍ରସାରଣ ଶୁଣିବା ପାଇଁ ଅନ୍‌ମ୍ୟୁଟ୍ କରନ୍ତୁ',
      channels: [
        {
          name: 'ଶୂନ୍ୟ କ୍ୟାରିଅର୍',
          description: 'କଳଙ୍କି ଲାଗିଥିବା ଟାୱାର୍ ଦେଇ ବହୁଥିବା ଗଭୀର ପବନ ଓ ଧୀର ଗୁଞ୍ଜନ।',
          transmission: 'କ୍ୟାରିଅର୍ ଖୋଲା ଅଛି। କୌଣସି ଅପରେଟର୍ ନାହାନ୍ତି। ମଧ୍ୟରାତ୍ରିରେ ପାହାଡ଼ ଉପରେ ଶୀତଳ ପବନ ବହୁଛି।',
        },
        {
          name: 'ଭୂତୁଡ଼ିଆ ବିକନ୍',
          description: 'ଅଟକି ଅଟକି ବାଜୁଥିବା ଟେଲିଗ୍ରାଫ୍ ସଙ୍କେତ ଯାହା ଏକ ଅନୁତ୍ତରିତ ଡାକକୁ ଦୋହରାଉଛି।',
          transmission: 'ସ୍ୱୟଂଚାଳିତ ବିକନ୍ ଶୂନ୍ୟ ଆକାଶରେ 4-0-4 ଦୋହରାଉଛି। ଶେଷ ଉତ୍ତର: କେବେ ନୁହେଁ।',
        },
        {
          name: 'ସଂଖ୍ୟା ପ୍ରସାରଣ',
          description: 'ପୁରୁଣା ଟେପ୍ ଲୁପ୍‌ରୁ ଶୁଭୁଥିବା ରହସ୍ୟମୟ ଘଣ୍ଟି ଓ ଧୀର ସ୍ୱର।',
          transmission: 'ଚଉଦ... ଶୂନ... ନଅ... କୁହୁଡ଼ି ନ ଛାଡ଼ିବା ପର୍ଯ୍ୟନ୍ତ ଲାଲ୍ ବତୀ ଜଳାଇ ରଖ।',
        },
        {
          name: 'ରାତ୍ରି ଆୟନମଣ୍ଡଳ',
          description: 'ଉଚ୍ଚ ଆକାଶର ଷ୍ଟାଟିକ୍ ଓ ଦୂରରୁ ଆସୁଥିବା ବୈଦ୍ୟୁତିକ ତରଙ୍ଗ।',
          transmission: 'ଆୟନମଣ୍ଡଳୀୟ ପ୍ରତିଧ୍ୱନି ମିଳିଲା। ସେହି ଠିକଣାଗୁଡ଼ିକର ଶବ୍ଦ ଯାହା କେବେ ତିଆରି ହୋଇନଥିଲା।',
        },
        {
          name: 'ଖାଲି ପ୍ରସାରଣ କକ୍ଷ',
          description: 'ଏନାଲଗ୍ ଟ୍ରାନ୍ସଫର୍ମର୍‌ର ଧୀର ଗୁଞ୍ଜନ ଓ ଯାନ୍ତ୍ରିକ ରିଲେର ଟିକ୍-ଟିକ୍ ଶବ୍ଦ।',
          transmission: 'ଖୋଲା ଘରେ ଟେପ୍ ରିଲ୍ ଏବେ ମଧ୍ୟ ଘୂରୁଛି। କେହି ମାଇକ୍ରୋଫୋନ୍ ସୁଇଚ୍ ଉପରକୁ ଛାଡ଼ି ଦେଇଛନ୍ତି।',
        },
      ],
      secretChannel: {
        frequency: '00.0 MHz',
        name: 'ନିଷିଦ୍ଧ ଓଭରରାଇଡ୍',
        warning: 'ଅସ୍ଥିର ପ୍ରସାରଣ ସକ୍ରିୟ — 10 ସେକେଣ୍ଡ୍ ପର୍ଯ୍ୟନ୍ତ ସିଗ୍ନାଲ୍ ରହିବ',
        transmission: 'ଟାୱାର୍‌ର ଲାଲ୍ ଆଲୋକକୁ ଅନୁସରଣ କର ନାହିଁ। ଏହି ସିଗ୍ନାଲ୍ ବଙ୍କର୍ ଭିତରୁ ଆସୁନାହିଁ।',
        countdownPrefix: 'ସ୍ଥିର ହେବାକୁ ବାକି',
        stabilizing: 'ସାଧାରଣ ବ୍ୟାଣ୍ଡ୍‌କୁ ଫେରୁଛି...',
        triggerButton: 'ଗୁପ୍ତ ଫ୍ରିକ୍ୱେନ୍ସି 00.0 MHz ଟ୍ୟୁନ୍ କରନ୍ତୁ',
        lockedHint: 'ଲୁଚିଥିବା ଷଷ୍ଠ ଫ୍ରିକ୍ୱେନ୍ସି ଖୋଲିବା ପାଇଁ ସମସ୍ତ 5ଟି ସିଗ୍ନାଲ୍ ଅଂଶ ଖୋଜନ୍ତୁ।',
      },
    },
    fragments: {
      sectionTitle: 'ଉଦ୍ଧାର ହୋଇଥିବା ସିଗ୍ନାଲ୍ ଅଂଶ',
      sectionSubtitle: 'ଏହି ଶୂନଶାନ୍ ପାହାଡ଼ରେ ପାଞ୍ଚଟି କ୍ଷୀଣ ସଙ୍କେତ ଲୁଚି ରହିଛି। ପଢ଼ିବା ପାଇଁ ଧୀର ଚମକ ଉପରେ ଟ୍ୟାପ୍ କରନ୍ତୁ।',
      progressLabel: 'ଉଦ୍ଧାର',
      hintNote: 'ଟାୱାର୍, ରେଡିଓ କଡ଼, କୁହୁଡ଼ି ଏବଂ ତଳ ପାହାଡ଼ ପାଖରେ ଭଲଭାବେ ଦେଖନ୍ତୁ।',
      recoveredTag: 'ଉଦ୍ଧାର ହେଲା',
      hiddenButtonPrefix: 'ଲୁଚିଥିବା ସିଗ୍ନାଲ୍ ଅଂଶ ଦେଖନ୍ତୁ',
      collectedToast: 'ନୂଆ ସିଗ୍ନାଲ୍ ଅଂଶ ମିଳିଲା',
      alreadyCollected: 'ଲଗ୍‌ରେ ପୂର୍ବରୁ ସଞ୍ଚିତ ଅଛି',
      closeLog: 'ସନ୍ଦେଶ ବନ୍ଦ କରନ୍ତୁ',
      items: [
        {
          location: 'ଉପର ଟାୱାର୍ ଶିଖର',
          title: 'ଅଂଶ I · ଲାଲ୍ ବତୀ',
          message: 'ଶିଖରର ଚେତାବନୀ ବଲ୍‌ବ୍ 1989 ରେ ଭାଙ୍ଗିଯାଇଥିଲା। ରାତିରେ ଉପରେ ଯାହା ଲାଲ୍ ଜଳୁଛି, ତାହା ଫ୍ୟୁଜ୍ ବକ୍ସ ସହ ଯୋଡ଼ା ନୁହେଁ।',
        },
        {
          location: 'ରିସିଭର୍ ଢାଞ୍ଚା',
          title: 'ଅଂଶ II · ଚିରା ଲଗ୍‌ବୁକ୍',
          message: 'ଟିପ୍ପଣୀ 404: ଡାଏଲ୍ ଆପେ ଆପେ ଶୂନ ଆଡ଼କୁ ଘୂରୁଛି। ଯେତେଥର ଆମେ ବ୍ରେକର୍ ବନ୍ଦ କରୁ, ଟ୍ୟୁବ୍‌ଗୁଡ଼ିକ ଆହୁରି ଗରମ ହୋଇଯାଏ।',
        },
        {
          location: 'ପୋତାଯାଇଥିବା କେବଲ୍',
          title: 'ଅଂଶ III · ପଥର ତଳର ଗୁଞ୍ଜନ',
          message: 'ଆମେ ଗୁଞ୍ଜୁଥିବା କେବଲ୍‌କୁ ଚାଳିଶ ଗଜ୍ ପର୍ଯ୍ୟନ୍ତ ଅନୁସରଣ କଲୁ। ଏହା ଜେନେରେଟର୍‌କୁ ଯାଏ ନାହିଁ—ଏହା ସିଧା ମାଟି ତଳକୁ ଓହ୍ଲାଇଛି।',
        },
        {
          location: 'କୁହୁଡ଼ି ସୀମା',
          title: 'ଅଂଶ IV · କୁହୁଡ଼ି ଭିତରୁ ଦୃଷ୍ଟି',
          message: 'ପୂର୍ବ ଖୁଣ୍ଟି ପାଖରେ ତିନି ଘଣ୍ଟା ଧରି ଅଙ୍ଗାର ପରି ଦୁଇଟି ଛୋଟ ଆଲୋକ ସ୍ଥିର ରହିଥିଲା। ଆମେ ଫ୍ଲଡ୍‌ଲାଇଟ୍ ମାରିବା ପରେ ସେମାନେ ଥରେ ଆଖି ପିଛୁଳାକେ ଅଦୃଶ୍ୟ ହୋଇଗଲେ।',
        },
        {
          location: 'ତଳ ବଙ୍କର୍ ପାହାଚ',
          title: 'ଅଂଶ V · ଶେଷ ଅପରେଟର୍',
          message: 'ଯଦି ତୁମେ ଭୁଲ୍‌ରେ ଏହି ଫ୍ରିକ୍ୱେନ୍ସିକୁ ଆସିଯାଇଛ, ମାଇକ୍ ବନ୍ଦ ରଖ ଏବଂ ଏହି ଷ୍ଟାଟିକ୍ ତୁମ ନାମ ଶିଖିବା ପୂର୍ବରୁ ପାହାଡ଼ରୁ ଦୌଡ଼ି ପଳାଅ।',
        },
      ],
      finalTransmission: {
        label: 'ଶେଷ ଉଦ୍ଧାର ହୋଇଥିବା ପ୍ରସାରଣ',
        title: 'ସମସ୍ତ ପାଞ୍ଚଟି ଅଂଶ ଯୋଡ଼ି ହୋଇଗଲା',
        body: 'ଟ୍ରାନ୍ସମିଟର୍ ଖରାପ ହୋଇଥିବାରୁ ବଙ୍କର୍ ଛଡ଼ାଯାଇନଥିଲା। ଏହାକୁ ଛଡ଼ାଯାଇଥିଲା କାରଣ କେହି କିଛି କହିବା ପୂର୍ବରୁ ଷ୍ଟେସନ୍ ଉତ୍ତର ଦେବା ଆରମ୍ଭ କରିଥିଲା। ଆପଣଙ୍କ ରିସିଭର୍‌ରେ ଏବେ ଏକ ଷଷ୍ଠ ଅଜଣା ଫ୍ରିକ୍ୱେନ୍ସି ଖୋଲିଯାଇଛି।',
        closingQuote: 'ଆପଣ ତଳୁ ନିଷିଦ୍ଧ ଫ୍ରିକ୍ୱେନ୍ସି ଟ୍ୟୁନ୍ କରିପାରିବେ—ହାର୍ଡୱେର୍ ବନ୍ଦ ହେବା ପୂର୍ବରୁ ଏହା କେବଳ ଦଶ ସେକେଣ୍ଡ୍ ରହିବ।',
      },
    },
    game: {
      sectionKicker: 'ତଳ ପାହାଡ଼ · ପଳାୟନ ପଥ',
      tapToEscape: 'ଷ୍ଟେସନ୍‌ରୁ ପଳାଇବାକୁ ଟ୍ୟାପ୍ କରନ୍ତୁ',
      idleHintDesktop: 'ଦୌଡ଼ ଆରମ୍ଭ କରିବାକୁ ଚମକୁଥିବା ଜୀବ ଉପରେ କ୍ଲିକ୍ କରନ୍ତୁ',
      idleHintMobile: 'ଦୌଡ଼ ଆରମ୍ଭ କରିବାକୁ ଚମକୁଥିବା ଜୀବ ଉପରେ ଟ୍ୟାପ୍ କରନ୍ତୁ',
      controlsDesktop: 'ସ୍ପେସବାର୍ — ଡେଇଁବା',
      controlsMobile: 'ଗେମ୍ କ୍ଷେତ୍ରରେ ଟ୍ୟାପ୍ — ଡେଇଁବା',
      scoreLabel: 'ଦୂରତା',
      bestLabel: 'ସର୍ବଶ୍ରେଷ୍ଠ',
      pausedTitle: 'ପ୍ରସାରଣ ବିରତି',
      resumeButton: 'ପୁଣି ଆରମ୍ଭ କରନ୍ତୁ',
      signalLost: 'ସିଗ୍ନାଲ୍ ବିଚ୍ଛିନ୍ନ',
      finalScoreLabel: 'ଅତିକ୍ରମ କରିଥିବା ଦୂରତା',
      newBestLabel: 'ନୂତନ ବ୍ୟକ୍ତିଗତ ରେକର୍ଡ',
      retryButton: 'ପୁନଃ ପ୍ରୟାସ',
    },
    footer: {
      note: 'THE LAST TRANSMISSION · ଅଜଣା ସର୍ଟୱେଭ୍ ରିଲେ',
    },
  },
};
