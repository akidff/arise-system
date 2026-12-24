(() => {
  const STATUS_LIST = [
    ['not_started', 'শুরু হয়নি'],
    ['in_progress', 'চলমান'],
    ['done', 'সম্পন্ন'],
    ['revision', 'রিভিশন']
  ];
  const PRIO_LIST = [
    ['weak', 'দুর্বল / অগ্রাধিকার'],
    ['normal', 'সাধারণ'],
    ['confident', 'আত্মবিশ্বাসী']
  ];
  const PALETTE = ['#3B82F6', '#22D3EE', '#818CF8', '#34D399', '#FBBF24', '#F472B6', '#FB923C', '#2DD4BF', '#60A5FA', '#A78BFA', '#F87171', '#38BDF8', '#4ADE80'];

  // Complete Official Bangladesh NCTB HSC Science Syllabus (Bengali)
  const HSC_SCIENCE_BN = [
    ['পদার্থবিজ্ঞান ১ম পত্র', [
      'অধ্যায় ১: ভৌত জগৎ ও পরিমাপ',
      'অধ্যায় ২: ভেক্টর',
      'অধ্যায় ৩: গতিবিদ্যা',
      'অধ্যায় ৪: নিউটনিয়ান বলবিদ্যা',
      'অধ্যায় ৫: কাজ, শক্তি ও ক্ষমতা',
      'অধ্যায় ৬: মহাকর্ষ ও অভিকর্ষ',
      'অধ্যায় ৭: পদার্থের গাঠনিক ধর্ম',
      'অধ্যায় ৮: পর্যাবৃত্ত গতি',
      'অধ্যায় ৯: তরঙ্গ',
      'অধ্যায় ১০: আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব'
    ]],
    ['পদার্থবিজ্ঞান ২য় পত্র', [
      'অধ্যায় ১: তাপগতিবিদ্যা',
      'অধ্যায় ২: স্থির তড়িৎ',
      'অধ্যায় ৩: চল তড়িৎ',
      'অধ্যায় ৪: তড়িৎ প্রবাহের চৌম্বক ক্রিয়া ও চুম্বকত্ব',
      'অধ্যায় ৫: তড়িৎচৌম্বকীয় আবেশ ও পরিবর্তী প্রবাহ',
      'অধ্যায় ৬: জ্যামিতিক আলোকবিজ্ঞান',
      'অধ্যায় ৭: ভৌত আলোকবিজ্ঞান',
      'অধ্যায় ৮: আধুনিক পদার্থবিজ্ঞানের সূচনা',
      'অধ্যায় ৯: পরমাণুর মডেল ও নিউক্লিয়ার পদার্থবিজ্ঞান',
      'অধ্যায় ১০: সেমিকন্ডাক্টর ও ইলেকট্রনিক্স',
      'অধ্যায় ১১: জ্যোতির্বিজ্ঞান'
    ]],
    ['রসায়ন ১ম পত্র', [
      'অধ্যায় ১: ল্যাবরেটরির নিরাপদ ব্যবহার',
      'অধ্যায় ২: গুণগত রসায়ন',
      'অধ্যায় ৩: মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন',
      'অধ্যায় ৪: রাসায়নিক পরিবর্তন',
      'অধ্যায় ৫: কর্মমুখী রসায়ন'
    ]],
    ['রসায়ন ২য় পত্র', [
      'অধ্যায় ১: পরিবেশ রসায়ন',
      'অধ্যায় ২: জৈব রসায়ন',
      'অধ্যায় ৩: পরিমাণগত রসায়ন',
      'অধ্যায় ৪: তড়িৎ রসায়ন',
      'অধ্যায় ৫: অর্থনৈতিক রসায়ন'
    ]],
    ['উচ্চতর গণিত ১ম পত্র', [
      'অধ্যায় ১: ম্যাট্রিক্স ও নির্ণায়ক',
      'অধ্যায় ২: ভেক্টর',
      'অধ্যায় ৩: সরলরেখা',
      'অধ্যায় ৪: বৃত্ত',
      'অধ্যায় ৫: বিন্যাস ও সমাবেশ',
      'অধ্যায় ৬: ত্রিকোণমিতিক অনুপাত',
      'অধ্যায় ৭: সংযুক্ত কোণের ত্রিকোণমিতিক অনুপাত',
      'অধ্যায় ৮: ফাংশন ও ফাংশনের লেখচিত্র',
      'অধ্যায় ৯: অন্তরীকরণ',
      'অধ্যায় ১০: যোগজীকরণ'
    ]],
    ['উচ্চতর গণিত ২য় পত্র', [
      'অধ্যায় ১: বাস্তব সংখ্যা ও অসমতা',
      'অধ্যায় ২: যোগাশ্রয়ী প্রোগ্রাম',
      'অধ্যায় ৩: জটিল সংখ্যা',
      'অধ্যায় ৪: বহুপদী ও বহুপদী সমীকরণ',
      'অধ্যায় ৫: দ্বিপদী বিস্তৃতি',
      'অধ্যায় ৬: কনিক',
      'অধ্যায় ৭: বিপরীত ত্রিকোণমিতিক ফাংশন ও ত্রিকোণমিতিক সমীকরণ',
      'অধ্যায় ৮: স্থিতিবিদ্যা',
      'অধ্যায় ৯: সমতলে বস্তুকণার গতি',
      'অধ্যায় ১০: বিস্তার পরিমাপ ও সম্ভাবনা'
    ]],
    ['জীববিজ্ঞান ১ম পত্র', [
      'অধ্যায় ১: কোষ ও এর গঠন',
      'অধ্যায় ২: কোষ বিভাজন',
      'অধ্যায় ৩: কোষ রসায়ন',
      'অধ্যায় ৪: অণুজীব',
      'অধ্যায় ৫: শৈবাল ও ছত্রাক',
      'অধ্যায় ৬: ব্রায়োফাইটা ও টেরিডোফাইটা',
      'অধ্যায় ৭: নগ্নবীজী ও আবৃতবীজী উদ্ভিদ',
      'অধ্যায় ৮: টিস্যু ও টিস্যুতন্ত্র',
      'অধ্যায় ৯: উদ্ভিদ শারীরতত্ত্ব',
      'অধ্যায় ১০: উদ্ভিদ প্রজনন',
      'অধ্যায় ১১: জীবপ্রযুক্তি',
      'অধ্যায় ১২: জীবের পরিবেশ, বিস্তার ও সংরক্ষণ'
    ]],
    ['জীববিজ্ঞান ২য় পত্র', [
      'অধ্যায় ১: প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস',
      'অধ্যায় ২: প্রাণীর পরিচিতি (হাইড্রা, ঘাসফড়িং, রুইমাছ)',
      'অধ্যায় ৩: মানব শারীরতত্ত্ব: পরিপাক ও শোষণ',
      'অধ্যায় ৪: মানব শারীরতত্ত্ব: রক্ত ও সঞ্চালন',
      'অধ্যায় ৫: মানব শারীরতত্ত্ব: শ্বসন ও শ্বাসক্রিয়া',
      'অধ্যায় ৬: মানব শারীরতত্ত্ব: বর্জ্য ও নিষ্কাশন',
      'অধ্যায় ৭: মানব শারীরতত্ত্ব: চলন ও অঙ্গচালনা',
      'অধ্যায় ৮: মানব শারীরতত্ত্ব: সমন্বয় ও নিয়ন্ত্রণ',
      'অধ্যায় ৯: মানব জীবনের ধারাবাহিকতা',
      'অধ্যায় ১০: মানবদেহের প্রতিরক্ষা',
      'অধ্যায় ১১: জিনতত্ত্ব ও বিবর্তন',
      'অধ্যায় ১২: প্রাণীর আচরণ'
    ]],
    ['তথ্য ও যোগাযোগ প্রযুক্তি', [
      'অধ্যায় ১: বিশ্ব ও বাংলাদেশ প্রেক্ষিত',
      'অধ্যায় ২: কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং',
      'অধ্যায় ৩: সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস',
      'অধ্যায় ৪: ওয়েব ডিজাইন পরিচিতি এবং HTML',
      'অধ্যায় ৫: প্রোগ্রামিং ভাষা',
      'অধ্যায় ৬: ডেটাবেজ ম্যানেজমেন্ট সিস্টেম'
    ]],
    ['বাংলা ১ম পত্র', [
      'গদ্য',
      'পদ্য',
      'উপন্যাস (লালসালু)',
      'নাটক (সিরাজউদ্দৌলা)'
    ]],
    ['বাংলা ২য় পত্র', [
      'বাংলা উচ্চারণের নিয়ম',
      'বাংলা বানানের নিয়ম',
      'বাংলা ভাষার ব্যাকরণিক শব্দশ্রেণি',
      'সমাস ও উপসর্গ',
      'বাক্যতত্ত্ব',
      'বাংলা ভাষার অপপ্রয়োগ ও শুদ্ধ প্রয়োগ',
      'পারিভাষিক শব্দ ও অনুবাদ',
      'দিনলিপি ও প্রতিবেদন',
      'বৈদ্যুতিন চিঠি ও আবেদনপত্র',
      'সারাংশ ও ভাব-সম্প্রসারণ',
      'সংলাপ ও খুদে গল্প',
      'প্রবন্ধ রচনা'
    ]],
    ['ইংরেজি ১ম পত্র', [
      'Seen Passages (Units 1–12)',
      'Unseen & Information Transfer',
      'Flow Chart & Summary',
      'Cloze Test (With & Without Clues)',
      'Rearranging',
      'Writing Part (Paragraph, Story, Graph/Chart, Informal Letter)'
    ]],
    ['ইংরেজি ২য় পত্র', [
      'Preposition',
      'Special Uses of Words/Phrases',
      'Completing Sentences',
      'Right Form of Verbs',
      'Narrative Style',
      'Modifiers',
      'Sentence Connectors',
      'Synonym & Antonym',
      'Punctuation',
      'Formal Letter / Email',
      'Paragraph Writing'
    ]]
  ];

  // Common Compulsory Subjects (shared by both Science & Commerce)
  const HSC_COMMON_BN = [
    ['তথ্য ও যোগাযোগ প্রযুক্তি', [
      'অধ্যায় ১: বিশ্ব ও বাংলাদেশ প্রেক্ষিত',
      'অধ্যায় ২: কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং',
      'অধ্যায় ৩: সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস',
      'অধ্যায় ৪: ওয়েব ডিজাইন পরিচিতি এবং HTML',
      'অধ্যায় ৫: প্রোগ্রামিং ভাষা',
      'অধ্যায় ৬: ডেটাবেজ ম্যানেজমেন্ট সিস্টেম'
    ]],
    ['বাংলা ১ম পত্র', [
      'গদ্য',
      'পদ্য',
      'উপন্যাস (লালসালু)',
      'নাটক (সিরাজউদ্দৌলা)'
    ]],
    ['বাংলা ২য় পত্র', [
      'বাংলা উচ্চারণের নিয়ম',
      'বাংলা বানানের নিয়ম',
      'বাংলা ভাষার ব্যাকরণিক শব্দশ্রেণি',
      'সমাস ও উপসর্গ',
      'বাক্যতত্ত্ব',
      'বাংলা ভাষার অপপ্রয়োগ ও শুদ্ধ প্রয়োগ',
      'পারিভাষিক শব্দ ও অনুবাদ',
      'দিনলিপি ও প্রতিবেদন',
      'বৈদ্যুতিন চিঠি ও আবেদনপত্র',
      'সারাংশ ও ভাব-সম্প্রসারণ',
      'সংলাপ ও খুদে গল্প',
      'প্রবন্ধ রচনা'
    ]],
    ['ইংরেজি ১ম পত্র', [
      'Seen Passages (Units 1–12)',
      'Unseen & Information Transfer',
      'Flow Chart & Summary',
      'Cloze Test (With & Without Clues)',
      'Rearranging',
      'Writing Part (Paragraph, Story, Graph/Chart, Informal Letter)'
    ]],
    ['ইংরেজি ২য় পত্র', [
      'Preposition',
      'Special Uses of Words/Phrases',
      'Completing Sentences',
      'Right Form of Verbs',
      'Narrative Style',
      'Modifiers',
      'Sentence Connectors',
      'Synonym & Antonym',
      'Punctuation',
      'Formal Letter / Email',
      'Paragraph Writing'
    ]]
  ];

  // Complete Official Bangladesh NCTB HSC ব্যবসায় শিক্ষা (Commerce) Syllabus (Bengali)
  const HSC_COMMERCE_BN = [
    ['হিসাববিজ্ঞান ১ম পত্র', [
      'অধ্যায় ১: হিসাববিজ্ঞান পরিচিতি',
      'অধ্যায় ২: হিসাবের বইসমূহ',
      'অধ্যায় ৩: ব্যাংক সমন্বয় বিবরণী',
      'অধ্যায় ৪: রেওয়ামিল',
      'অধ্যায় ৫: হিসাববিজ্ঞানের নীতিমালা',
      'অধ্যায় ৬: প্রাপ্য হিসাবসমূহের হিসাবরক্ষণ',
      'অধ্যায় ৭: কার্যপত্র',
      'অধ্যায় ৮: দৃশ্যমান ও অদৃশ্যমান সম্পদের হিসাবরক্ষণ',
      'অধ্যায় ৯: আর্থিক বিবরণী',
      'অধ্যায় ১০: একতরফা দাখিলা পদ্ধতি'
    ]],
    ['হিসাববিজ্ঞান ২য় পত্র', [
      'অধ্যায় ১: অব্যবসায়ী প্রতিষ্ঠানের হিসাব',
      'অধ্যায় ২: অংশীদারি ব্যবসায়ের হিসাব',
      'অধ্যায় ৩: নগদ প্রবাহ বিবরণী',
      'অধ্যায় ৪: যৌথমূলধনী কোম্পানির মূলধন',
      'অধ্যায় ৫: যৌথমূলধনী কোম্পানির আর্থিক বিবরণী',
      'অধ্যায় ৬: আর্থিক বিবরণী বিশ্লেষণ',
      'অধ্যায় ৭: উৎপাদন ব্যয় হিসাব',
      'অধ্যায় ৮: মজুদ পণ্যের হিসাবরক্ষণ পদ্ধতি',
      'অধ্যায় ৯: ব্যয় ও ব্যয়ের শ্রেণিবিভাগ',
      'অধ্যায় ১০: ব্যবস্থাপনা হিসাববিজ্ঞান পরিচিতি'
    ]],
    ['ব্যবসায় সংগঠন ও ব্যবস্থাপনা ১ম পত্র', [
      'অধ্যায় ১: ব্যবসায়ের মৌলিক ধারণা',
      'অধ্যায় ২: ব্যবসায় পরিবেশ',
      'অধ্যায় ৩: একমালিকানা ব্যবসায়',
      'অধ্যায় ৪: অংশীদারি ব্যবসায়',
      'অধ্যায় ৫: যৌথ মূলধনী ব্যবসায়',
      'অধ্যায় ৬: সমবায় সমিতি',
      'অধ্যায় ৭: রাষ্ট্রীয় ব্যবসায়',
      'অধ্যায় ৮: ব্যবসায়ের আইনগত দিক',
      'অধ্যায় ৯: ব্যবসায়ে সহায়ক সেবা',
      'অধ্যায় ১০: ব্যবসায় উদ্যোগ',
      'অধ্যায় ১১: ব্যবসায়ে তথ্য ও যোগাযোগ প্রযুক্তি',
      'অধ্যায় ১২: ব্যবসায়ের নৈতিকতা ও সামাজিক দায়বদ্ধতা'
    ]],
    ['ব্যবসায় সংগঠন ও ব্যবস্থাপনা ২য় পত্র', [
      'অধ্যায় ১: ব্যবস্থাপনার ধারণা',
      'অধ্যায় ২: ব্যবস্থাপনার নীতি',
      'অধ্যায় ৩: পরিকল্পনা প্রণয়ন ও সিদ্ধান্ত গ্রহণ',
      'অধ্যায় ৪: সংগঠিতকরণ',
      'অধ্যায় ৫: কর্মীসংস্থান',
      'অধ্যায় ৬: নেতৃত্ব',
      'অধ্যায় ৭: প্রেষণা',
      'অধ্যায় ৮: যোগাযোগ',
      'অধ্যায় ৯: সমন্বয়সাধন',
      'অধ্যায় ১০: নিয়ন্ত্রণ'
    ]],
    ['ফিন্যান্স, ব্যাংকিং ও বিমা ১ম পত্র', [
      'অধ্যায় ১: অর্থায়নের সূচনা',
      'অধ্যায় ২: আর্থিক বাজারের আইনগত দিকসমূহ',
      'অধ্যায় ৩: অর্থের সময়মূল্য',
      'অধ্যায় ৪: আর্থিক বিশ্লেষণ',
      'অধ্যায় ৫: স্বল্প ও মধ্যমেয়াদি অর্থায়ন',
      'অধ্যায় ৬: দীর্ঘমেয়াদি অর্থায়ন',
      'অধ্যায় ৭: মূলধন ব্যয়',
      'অধ্যায় ৮: মূলধন বাজেটিং ও বিনিয়োগ সিদ্ধান্ত',
      'অধ্যায় ৯: ঝুঁকি ও মুনাফার হার'
    ]],
    ['ফিন্যান্স, ব্যাংকিং ও বিমা ২য় পত্র', [
      'অধ্যায় ১: ব্যাংক ব্যবস্থার প্রাথমিক ধারণা',
      'অধ্যায় ২: কেন্দ্রীয় ব্যাংক',
      'অধ্যায় ৩: বাণিজ্যিক ব্যাংক',
      'অধ্যায় ৪: ব্যাংক হিসাব',
      'অধ্যায় ৫: হস্তান্তরযোগ্য ঋণের দলিল',
      'অধ্যায় ৬: চেক, বিনিময় বিল ও অঙ্গীকারপত্র',
      'অধ্যায় ৭: ব্যাংক তহবিলের উৎস ও ব্যবহার',
      'অধ্যায় ৮: বৈদেশিক বিনিময় ও বৈদেশিক মুদ্রা',
      'অধ্যায় ৯: ইলেকট্রনিক ও আধুনিক ব্যাংকিং',
      'অধ্যায় ১০: বিমা সম্পর্কে মৌলিক ধারণা',
      'অধ্যায় ১১: জীবন বিমা'
    ]],
    ['উৎপাদন ব্যবস্থাপনা ও বিপণন ১ম পত্র', [
      'অধ্যায় ১: উৎপাদন',
      'অধ্যায় ২: উৎপাদনের উপকরণ',
      'অধ্যায় ৩: উৎপাদনের মাত্রা',
      'অধ্যায় ৪: সামষ্টিক পর্যায় উৎপাদন',
      'অধ্যায় ৫: উৎপাদন ব্যবস্থাপনা',
      'অধ্যায় ৬: পণ্য ডিজাইন',
      'অধ্যায় ৭: মান ব্যবস্থাপনা',
      'অধ্যায় ৮: উৎপাদন ক্ষমতা',
      'অধ্যায় ৯: ব্যবসায় অবস্থান',
      'অধ্যায় ১০: লে-আউট বা বিন্যাস'
    ]],
    ['উৎপাদন ব্যবস্থাপনা ও বিপণন ২য় পত্র', [
      'অধ্যায় ১: বিপণন পরিচিতি',
      'অধ্যায় ২: বিপণন পরিবেশ',
      'অধ্যায় ৩: বিপণন কার্যাবলি',
      'অধ্যায় ৪: বাজার বিভক্তিকরণ ও বিপণন মিশ্রণ',
      'অধ্যায় ৫: পণ্য ও পণ্যের মূল্য নির্ধারণ',
      'অধ্যায় ৬: পণ্য বণ্টন প্রণালি',
      'অধ্যায় ৭: পাইকারি ব্যবসা ও খুচরা ব্যবসা',
      'অধ্যায় ৮: বিক্রয় প্রসার ও বিজ্ঞাপন',
      'অধ্যায় ৯: ব্যক্তিক বিক্রয় ও বিক্রয়িকতা',
      'অধ্যায় ১০: বিপণনের সমসাময়িক বিষয়াবলি'
    ]],
    ...HSC_COMMON_BN
  ];

  // Starter templates tailored to Study Track + Group
  const STARTERS = {
    'HSC:Science': HSC_SCIENCE_BN,
    'HSC:Business Studies': HSC_COMMERCE_BN,
    'HSC:Humanities': [
      ['ইতিহাস', ['প্রাচীন বাংলা', 'মুঘল শাসনামল', 'ভাষা আন্দোলন', 'মুক্তিযুদ্ধ ১৯৭১']],
      ['পৌরনীতি ও সুশাসন', ['পৌরনীতি পরিচিতি', 'সুশাসন', 'সংবিধান', 'জনমত ও রাজনৈতিক সংস্কৃতি']],
      ['অর্থনীতি', ['মৌলিক অর্থনৈতিক সমস্যা', 'চাহিদা ও যোগান', 'জাতীয় আয়', 'আন্তর্জাতিক বাণিজ্য']],
      ['ভূগোল', ['পৃথিবীর গঠন', 'বায়ুমণ্ডল ও জলবায়ু', 'জনসংখ্যা ও বসতি', 'মানচিত্র ও GIS']],
      HSC_SCIENCE_BN[8], HSC_SCIENCE_BN[9], HSC_SCIENCE_BN[10], HSC_SCIENCE_BN[11], HSC_SCIENCE_BN[12]
    ],
    'SSC:Science': [
      ['পদার্থবিজ্ঞান', ['ভৌত রাশি ও পরিমাপ', 'গতি', 'বল', 'কাজ, ক্ষমতা ও শক্তি', 'পদার্থের অবস্থা ও চাপ', 'তরঙ্গ ও শব্দ', 'আলোর প্রতিফলন ও প্রতিসরণ', 'স্থির ও চল বিদ্যুৎ']],
      ['রসায়ন', ['রসায়নের ধারণা', 'পদার্থের অবস্থা ও গঠন', 'পর্যায় সারণি', 'রাসায়নিক বন্ধন', 'মোলের ধারণা', 'রাসায়নিক বিক্রিয়া', 'এসিড-ক্ষারক সমতা', 'খনিজ সম্পদ']],
      ['উচ্চতর গণিত', ['সেট ও ফাংশন', 'বীজগাণিতিক রাশি', 'জ্যামিতি', 'ত্রিকোণমিতি', 'সমতলীয় ভেক্টর', 'সম্ভাবনা']],
      ['সাধারণ গণিত', ['বাস্তব সংখ্যা', 'সেট ও ফাংশন', 'বীজগাণিতিক রাশি', 'সূচক ও লগারিদম', 'জ্যামিতি', 'ত্রিকোণমিতি', 'পরিসংখ্যান']],
      ['জীববিজ্ঞান', ['জীবন পাঠ', 'জীবকোষ ও টিস্যু', 'কোষ বিভাজন', 'জীবনীশক্তি', 'জীবে পরিবহন', 'জীবের প্রজনন', 'জীবের বংশগতি ও বিবর্তন']],
      ['তথ্য ও যোগাযোগ প্রযুক্তি', ['তথ্য ও যোগাযোগ প্রযুক্তি', 'কম্পিউটার নিরাপত্তা', 'ইন্টারনেট ও ওয়েব', 'মাল্টিমিডিয়া ও ডেটাবেজ']],
      ['ইংরেজি', ['Grammar', 'Reading Comprehension', 'Writing & Essays']],
      ['বাংলা', ['গদ্য', 'পদ্য', 'ব্যাকরণ ও নির্মিতি']]
    ],
    'SSC:Business Studies': [
      ['হিসাববিজ্ঞান', ['পরিচিতি', 'লেনদেন', 'জাবেদা ও খতিয়ান', 'রেওয়ামিল', 'আর্থিক বিবরণী']],
      ['ফিন্যান্স ও ব্যাংকিং', ['অর্থায়নের ধারণা', 'অর্থের সময়মূল্য', 'ঝুঁকি ও অনিশ্চয়তা', 'ব্যাংকিং']],
      ['ব্যবসায় উদ্যোগ', ['উদ্যোগ পরিচিতি', 'ব্যবসায় পরিকল্পনা', 'বিপণন', 'ব্যবসায়িক নৈতিকতা']],
      ['সাধারণ গণিত', ['বাস্তব সংখ্যা', 'সেট', 'বীজগণিত', 'ত্রিকোণমিতি', 'পরিসংখ্যান']],
      ['তথ্য ও যোগাযোগ প্রযুক্তি', ['ICT পরিচিতি', 'নিরাপত্তা', 'ইন্টারনেট', 'স্প্রেডশিট ও ডেটাবেজ']],
      ['ইংরেজি', ['Grammar', 'Comprehension', 'Writing']],
      ['বাংলা', ['গদ্য', 'পদ্য', 'ব্যাকরণ ও নির্মিতি']]
    ],
    'SSC:Humanities': [
      ['ইতিহাস ও বিশ্বসভ্যতা', ['ইতিহাস পরিচিতি', 'প্রাচীন বাংলা', 'ব্রিটিশ শাসন', '১৯৭১ মুক্তিযুদ্ধ']],
      ['পৌরনীতি ও নাগরিকতা', ['পৌরনীতি ও নাগরিক', 'আইন ও স্বাধীনতা', 'সংবিধান', 'স্থানীয় সরকার']],
      ['ভূগোল ও পরিবেশ', ['সৌরজগৎ', 'ভূমিরূপ', 'বায়ুমণ্ডল', 'বাংলাদেশের ভূগোল']],
      ['সাধারণ গণিত', ['সেট', 'বীজগণিত', 'জ্যামিতি', 'পরিসংখ্যান']],
      ['সাধারণ বিজ্ঞান', ['খাদ্য ও পুষ্টি', 'রক্ত ও হৃদযন্ত্র', 'আলো', 'বিদ্যুৎ']],
      ['তথ্য ও যোগাযোগ প্রযুক্তি', ['ICT পরিচিতি', 'নিরাপত্তা', 'ইন্টারনেট', 'স্প্রেডশিট']],
      ['ইংরেজি', ['Grammar', 'Comprehension', 'Writing']],
      ['বাংলা', ['গদ্য', 'পদ্য', 'ব্যাকরণ ও নির্মিতি']]
    ],
    'Admission': [
      ['পদার্থবিজ্ঞান', ['বলবিদ্যা', 'স্থির ও চল তড়িৎ', 'আলোকবিজ্ঞান', 'আধুনিক পদার্থবিজ্ঞান']],
      ['রসায়ন', ['জৈব রসায়ন', 'পরিমাণগত রসায়ন', 'তাপরসায়ন', 'পর্যায়বৃত্ত ধর্ম']],
      ['গণিত', ['ক্যালকুলাস', 'কনিক', 'ম্যাট্রিক্স', 'ত্রিকোণমিতি', 'সম্ভাবনা']],
      ['জীববিজ্ঞান', ['উদ্ভিদবিজ্ঞান', 'প্রাণিবিজ্ঞান', 'জিনতত্ত্ব']],
      ['ইংরেজি', ['Vocabulary & Analogy', 'Grammar Traps', 'Comprehension']],
      ['সাধারণ জ্ঞান', ['বাংলাদেশ বিষয়াবলি', 'আন্তর্জাতিক বিষয়াবলি', 'সাম্প্রতিক']]
    ],
    'University': [
      ['Core Course 1', ['মডিউল ১: ভিত্তি', 'মডিউল ২: মূল তত্ত্ব', 'মডিউল ৩: প্রয়োগ', 'চূড়ান্ত রিভিশন']],
      ['Core Course 2', ['লেকচার সেট ১', 'লেকচার সেট ২', 'সমস্যা সমাধান', 'পূর্ববর্তী প্রশ্ন']],
      ['Lab & Projects', ['প্রস্তাবনা', 'মূল বাস্তবায়ন', 'টেস্টিং ও রিপোর্ট']]
    ],
    'Job Prep': [
      ['গাণিতিক যুক্তি', ['সংখ্যা পদ্ধতি', 'শতকরা ও লাভ-ক্ষতি', 'বীজগণিত ও অনুপাত', 'উপাত্ত বিশ্লেষণ']],
      ['ইংরেজি', ['Vocabulary', 'Reading Comprehension', 'Grammar & Corrections']],
      ['সাধারণ জ্ঞান', ['বাংলাদেশ বিষয়াবলি', 'আন্তর্জাতিক বিষয়াবলি', 'বিজ্ঞান ও প্রযুক্তি']],
      ['মানসিক দক্ষতা ও আইটি', ['যৌক্তিক বিশ্লেষণ', 'কম্পিউটার মৌলিক', 'নেটওয়ার্কিং ও SQL']]
    ],
    'Self-Study': [
      ['মূল ধারণা', ['মৌলিক বিষয়', 'মধ্যম পর্যায়', 'উন্নত বিষয়']],
      ['প্র্যাকটিস প্রজেক্ট', ['মিনি প্রজেক্ট ১', 'মিনি প্রজেক্ট ২', 'ক্যাপস্টোন প্রজেক্ট']]
    ]
  };

  const todayStr = () => (typeof localToday === 'function' ? localToday() : iso(new Date()));
  const safeColor = c => /^#[0-9a-fA-F]{3,8}$/.test(String(c || '')) ? c : '#3B82F6';
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 86400000);
  const addDays = (s, n) => shift(s, n);
  const fmtShort = s => new Date(s + 'T12:00').toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' });
  const toast = (m, err) => window.ARISE_TOAST ? window.ARISE_TOAST(m, err) : console.log(m);

  const getSyl = () => {
    const s = store.setup?.syllabus || {};
    return {
      subjects: Array.isArray(s.subjects) ? s.subjects : [],
      awardedCh: (s.awardedCh && typeof s.awardedCh === 'object') ? s.awardedCh : {}
    };
  };
  const getExams = () => Array.isArray(store.setup?.exams) ? store.setup.exams : [];
  const getPlan = () => store.setup?.plan || null;
  const updateSetup = fn => { if (typeof editSetup === 'function') editSetup(fn); };

  // Public helper for Focus Timer Bengali Subject/Chapter dropdowns
  window.ARISE_SYLLABUS = {
    getSubjects: () => getSyl().subjects,
    getHscBn: () => selectedGroup === 'commerce' ? HSC_COMMERCE_BN : HSC_SCIENCE_BN,
    getGroup: () => selectedGroup
  };

  let selectedGroup = (() => {
    const g = window.ARISE_PROFILE?.get()?.study_group || store.setup?.profileMeta?.study_group || '';
    return g === 'Business Studies' ? 'commerce' : 'science';
  })();

  const openSubjects = new Set();
  const bulkOpen = new Set();
  const recallHistOpen = new Set();
  const openExamCards = new Set();
  const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBnNum = n => String(n).replace(/\d/g, d => BN_DIGITS[+d] || d);

  // Resolves an exam's exact scoped chapters & custom topics (backward-compatible with legacy subjectIds-only exams)
  function resolveExamItems(exam, syl = getSyl()) {
    if (!exam) return [];
    const subMap = new Map((syl.subjects || []).map(s => [s.id, s]));
    if (Array.isArray(exam.selectedChapters) && exam.selectedChapters.length > 0) {
      const items = [];
      exam.selectedChapters.forEach(entry => {
        if (!entry) return;
        if (entry.isCustom && entry.customTitle) {
          const sub = entry.subjectId ? subMap.get(entry.subjectId) : null;
          const cid = entry.id || ('cu_' + String(entry.customTitle).slice(0, 20));
          items.push({
            key: `cu:${cid}`,
            customId: cid,
            subjectId: entry.subjectId || '',
            subjName: sub?.name || 'কাস্টম টপিক',
            color: sub?.color || '#38BDF8',
            chapterId: '',
            title: String(entry.customTitle),
            status: entry.done ? 'done' : 'not_started',
            prio: 'normal',
            done: !!entry.done,
            isCustom: true
          });
        } else if (entry.chapterId) {
          const sub = subMap.get(entry.subjectId);
          const ch = sub?.chapters?.find(x => x.id === entry.chapterId);
          if (sub && ch) {
            items.push({
              key: `ch:${sub.id}:${ch.id}`,
              customId: '',
              subjectId: sub.id,
              subjName: sub.name,
              color: sub.color || '#3B82F6',
              chapterId: ch.id,
              title: ch.title,
              status: ch.status || 'not_started',
              prio: ch.prio || 'normal',
              done: ch.status === 'done',
              isCustom: false
            });
          }
        }
      });
      return items;
    }

    // Legacy fallback: exams created without selectedChapters use all chapters of subjectIds (or all subjects)
    const inc = Array.isArray(exam.subjectIds) && exam.subjectIds.length
      ? (syl.subjects || []).filter(s => exam.subjectIds.includes(s.id))
      : (syl.subjects || []);
    const fallback = [];
    inc.forEach(sub => {
      (sub.chapters || []).forEach(ch => {
        fallback.push({
          key: `ch:${sub.id}:${ch.id}`,
          customId: '',
          subjectId: sub.id,
          subjName: sub.name,
          color: sub.color || '#3B82F6',
          chapterId: ch.id,
          title: ch.title,
          status: ch.status || 'not_started',
          prio: ch.prio || 'normal',
          done: ch.status === 'done',
          isCustom: false
        });
      });
    });
    return fallback;
  }

  function toggleExamCustomTopic(examId, customId, isDone) {
    updateSetup(c => {
      const ex = (c.exams || []).find(x => x.id === examId);
      if (!ex || !Array.isArray(ex.selectedChapters)) return;
      const item = ex.selectedChapters.find(t => t && t.isCustom && t.id === customId);
      if (item) item.done = !!isDone;
    });
  }

  function calcStats() {
    const syl = getSyl();
    let total = 0, done = 0;
    const perSubj = new Map();
    syl.subjects.forEach(sub => {
      const chs = Array.isArray(sub.chapters) ? sub.chapters : [];
      const d = chs.filter(c => c.status === 'done').length;
      total += chs.length; done += d;
      perSubj.set(sub.id, { total: chs.length, done: d, pct: chs.length ? Math.round((d / chs.length) * 100) : 0 });
    });
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { total, done, remaining: total - done, pct, perSubj };
  }

  function nextUpcomingExam() {
    const t = todayStr();
    const exams = getExams().filter(e => e.date >= t).sort((a, b) => a.date.localeCompare(b.date));
    return exams[0] || getExams().sort((a, b) => b.date.localeCompare(a.date))[0] || null;
  }

  function examMetrics(exam) {
    if (!exam) return null;
    const t = todayStr();
    const dLeft = daysBetween(t, exam.date);
    const syl = getSyl();
    const items = resolveExamItems(exam, syl);
    const total = items.length;
    const done = items.filter(it => it.done).length;
    const rem = total - done;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const subjCount = new Set(items.map(it => it.subjectId || '__custom__')).size;
    const bufferDays = dLeft >= 5 ? Math.max(1, Math.round(dLeft * 0.18)) : 0;
    const studyDays = Math.max(1, dLeft - bufferDays);
    const needed = rem > 0 ? +(rem / studyDays).toFixed(1) : 0;
    const cap = Number(exam.capPerDay) || 2;
    let health = 'On Track', cls = 'pace-ok';
    if (rem === 0 && total > 0) { health = 'Ready'; cls = 'pace-ok'; }
    else if (dLeft < 0 || needed > cap * 1.35 || (dLeft === 0 && rem > 0)) { health = 'Urgent'; cls = 'pace-bad'; }
    else if (needed > cap) { health = 'Pick Up Pace'; cls = 'pace-warn'; }
    return { dLeft, total, done, rem, pct, subjCount, bufferDays, studyDays, needed, cap, health, cls, items };
  }

  function getRecommendations(limit = 3) {
    const syl = getSyl();
    const stats = calcStats();
    const t = todayStr();
    const upcoming = getExams().filter(e => e.date >= t).sort((a, b) => a.date.localeCompare(b.date));
    const list = [];
    const seenKeys = new Set();

    // Prioritize unfinished chapters & custom topics explicitly scoped inside nearest upcoming exams first
    upcoming.forEach(ex => {
      const dLeft = daysBetween(t, ex.date);
      const items = resolveExamItems(ex, syl);
      items.forEach(it => {
        if (it.done || seenKeys.has(it.key)) return;
        seenKeys.add(it.key);
        const sp = it.subjectId ? (stats.perSubj.get(it.subjectId) || { pct: 0 }) : { pct: 0 };
        let score = 150 + Math.max(0, 120 - Math.min(dLeft, 120));
        score += (100 - sp.pct) * 0.4;
        if (it.status === 'in_progress') score += 45;
        else if (it.status === 'revision') score += 25;
        if (it.prio === 'weak') score += 35;
        else if (it.prio === 'normal') score += 10;
        list.push({
          subId: it.subjectId,
          subName: it.subjName,
          color: it.color || '#3B82F6',
          chId: it.chapterId,
          title: it.title,
          status: it.status,
          prio: it.prio,
          subjPct: sp.pct,
          examTitle: ex.title,
          dLeft,
          isCustom: it.isCustom,
          score
        });
      });
    });

    // Fill remaining slots from general syllabus if fewer than limit
    syl.subjects.forEach(sub => {
      const sp = stats.perSubj.get(sub.id) || { pct: 0 };
      (sub.chapters || []).forEach(ch => {
        const key = `ch:${sub.id}:${ch.id}`;
        if (ch.status === 'done' || seenKeys.has(key)) return;
        seenKeys.add(key);
        let score = (100 - sp.pct) * 0.6;
        if (ch.status === 'in_progress') score += 45;
        else if (ch.status === 'revision') score += 25;
        if (ch.prio === 'weak') score += 35;
        else if (ch.prio === 'normal') score += 10;
        list.push({
          subId: sub.id,
          subName: sub.name,
          color: sub.color || '#3B82F6',
          chId: ch.id,
          title: ch.title,
          status: ch.status,
          prio: ch.prio,
          subjPct: sp.pct,
          examTitle: '',
          dLeft: null,
          isCustom: false,
          score
        });
      });
    });

    return list.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  function setChapterStatus(subId, chId, newStatus, anchorEl) {
    let earned = false;
    updateSetup(c => {
      if (!c.syllabus) c.syllabus = { subjects: [], awardedCh: {} };
      if (!c.syllabus.awardedCh) c.syllabus.awardedCh = {};
      const sub = (c.syllabus.subjects || []).find(s => s.id === subId);
      const ch = sub?.chapters?.find(x => x.id === chId);
      if (!ch) return;
      ch.status = newStatus;
      if (newStatus === 'done' && !c.syllabus.awardedCh[chId]) {
        c.syllabus.awardedCh[chId] = todayStr();
        earned = true;
      }
    });
    if (earned) {
      toast('অধ্যায় সম্পন্ন! +25 XP পেয়েছ — চাইলে 2m Recall করে নাও।');
      if (anchorEl) {
        const r = anchorEl.getBoundingClientRect();
        const chip = document.createElement('span');
        chip.className = 'xp-float';
        chip.textContent = '+25 XP';
        chip.style.left = (r.left + r.width / 2) + 'px';
        chip.style.top = (r.top - 4) + 'px';
        document.body.appendChild(chip);
        chip.addEventListener('animationend', () => chip.remove(), { once: true });
        setTimeout(() => chip.remove(), 1100);
      }
    }
  }

  function studyNow(subName, chTitle) {
    const label = `${subName} — ${chTitle}`;
    const tabs = document.getElementById('tabs');
    const timerBtn = tabs ? [...tabs.querySelectorAll('button')].find(b => b.textContent.trim() === 'Focus Timer') : null;
    if (timerBtn) timerBtn.click();
    if (typeof window.ARISE_SYNC_TIMER_PICKER === 'function') {
      window.ARISE_SYNC_TIMER_PICKER(subName, chTitle);
    } else {
      const tsub = document.getElementById('tsub');
      if (tsub) {
        tsub.value = label;
        tsub.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    toast(`টাইমার প্রস্তুত: ${subName}`);
    setTimeout(() => document.getElementById('tgo')?.focus(), 80);
  }

  function generatePlan(examId) {
    const exams = getExams();
    const exam = exams.find(e => e.id === examId) || nextUpcomingExam();
    if (!exam) return toast('আগে একটি আসন্ন পরীক্ষা যোগ করো।', true);
    const t = todayStr();
    const dLeft = daysBetween(t, exam.date);
    if (dLeft <= 0) return toast('প্ল্যান বানানোর জন্য ভবিষ্যতের পরীক্ষার তারিখ দাও।', true);

    const syl = getSyl();
    const stats = calcStats();
    const scoped = resolveExamItems(exam, syl).filter(it => !it.done);
    if (!scoped.length) return toast('এই পরীক্ষার সব নির্বাচিত অধ্যায়/টপিক সম্পন্ন!');

    // Group strictly by subject to interleave evenly, sorting Weak / In Progress items first
    const bySubj = new Map();
    scoped.forEach(it => {
      const k = it.subjectId || '__custom__';
      if (!bySubj.has(k)) {
        const sp = it.subjectId ? (stats.perSubj.get(it.subjectId) || { pct: 0 }) : { pct: 0 };
        bySubj.set(k, { pct: sp.pct, chs: [] });
      }
      bySubj.get(k).chs.push(it);
    });

    const rankWeight = c => (c.status === 'in_progress' ? 0 : c.status === 'revision' ? 1 : 2) * 10 + (c.prio === 'weak' ? 0 : c.prio === 'normal' ? 1 : 2);
    const queues = [...bySubj.values()].map(q => ({
      pct: q.pct,
      chs: q.chs
        .sort((a, b) => rankWeight(a) - rankWeight(b))
        .map(it => ({
          subjId: it.subjectId,
          subjName: it.subjName,
          color: it.color || '#3B82F6',
          chId: it.chapterId || '',
          customId: it.customId || '',
          isCustom: !!it.isCustom,
          title: it.title
        }))
    })).sort((a, b) => a.pct - b.pct);

    const flat = [];
    let added = true;
    while (added) {
      added = false;
      for (const q of queues) {
        if (q.chs.length) { flat.push(q.chs.shift()); added = true; }
      }
    }

    const bufferDays = dLeft >= 5 ? Math.max(1, Math.round(dLeft * 0.18)) : 0;
    const studyDays = Math.max(1, dLeft - bufferDays);
    const days = [];
    for (let i = 0; i < dLeft; i++) {
      days.push({ date: addDays(t, i), items: [], isBuffer: i >= studyDays });
    }
    flat.forEach((item, idx) => {
      const dayIdx = Math.min(studyDays - 1, Math.floor((idx * studyDays) / flat.length));
      days[dayIdx].items.push(item);
    });

    updateSetup(c => {
      c.plan = {
        examId: exam.id,
        examTitle: exam.title,
        generatedOn: t,
        bufferDays,
        days
      };
    });
    toast(`প্ল্যান তৈরি: ${flat.length}টি অধ্যায়/টপিক, ${studyDays} দিন (+${bufferDays} দিন রিভিশন বাফার)।`);
  }

  function rescheduleMissed() {
    const plan = getPlan();
    if (!plan?.days?.length) return;
    const t = todayStr();
    const syl = getSyl();
    const doneSet = new Set();
    syl.subjects.forEach(s => (s.chapters || []).forEach(ch => { if (ch.status === 'done') doneSet.add(ch.id); }));
    const customDoneSet = new Set();
    const linkedExam = getExams().find(e => e.id === plan.examId);
    if (linkedExam && Array.isArray(linkedExam.selectedChapters)) {
      linkedExam.selectedChapters.forEach(sc => { if (sc?.isCustom && sc.done && sc.id) customDoneSet.add(sc.id); });
    }

    const missed = [];
    plan.days.forEach(d => {
      if (d.date < t && !d.isBuffer) {
        const keep = [];
        d.items.forEach(it => {
          const isDone = it.isCustom ? customDoneSet.has(it.customId) : doneSet.has(it.chId);
          if (isDone) keep.push(it);
          else missed.push(it);
        });
        d.items = keep;
      }
    });
    if (!missed.length) return toast('কোনো মিসড অধ্যায় বা টপিক নেই!');
    const targets = plan.days.filter(d => d.date >= t && !d.isBuffer);
    if (!targets.length) return toast('কোনো সক্রিয় দিন বাকি নেই — প্ল্যান রিফ্রেশ করো।', true);
    missed.forEach((it, idx) => { targets[idx % targets.length].items.push(it); });
    updateSetup(c => { c.plan = plan; });
    toast(`${missed.length}টি মিসড অধ্যায়/টপিক সামনে সরানো হয়েছে।`);
  }

  function loadGroupSyllabus(groupKey, replaceAll) {
    const template = groupKey === 'commerce' ? HSC_COMMERCE_BN : HSC_SCIENCE_BN;
    const label = groupKey === 'commerce' ? 'HSC ব্যবসায় শিক্ষা (Commerce)' : 'HSC বিজ্ঞান (Science)';
    let added = 0;
    updateSetup(c => {
      if (!c.syllabus) c.syllabus = { subjects: [], awardedCh: {} };
      if (replaceAll) {
        c.syllabus.subjects = template.map(([name, chs], idx) => ({
          id: uid(),
          name,
          color: PALETTE[idx % PALETTE.length],
          chapters: chs.map(t => ({ id: uid(), title: t, status: 'not_started', prio: 'normal' }))
        }));
        // Clear old plan referencing deleted subject/chapter IDs safely
        c.plan = null;
        added = template.length;
      } else {
        const existing = new Set((c.syllabus.subjects || []).map(s => s.name.toLowerCase()));
        template.forEach(([name, chs], idx) => {
          if (existing.has(name.toLowerCase())) return;
          c.syllabus.subjects.push({
            id: uid(),
            name,
            color: PALETTE[(c.syllabus.subjects.length + idx) % PALETTE.length],
            chapters: chs.map(t => ({ id: uid(), title: t, status: 'not_started', prio: 'normal' }))
          });
          added++;
        });
      }
    });
    window.ARISE_REFRESH_TIMER_PICKER?.();
    toast(replaceAll
      ? `সম্পূর্ণ ${label} বাংলা সিলেবাস (${added}টি বিষয়) লোড হয়েছে!`
      : (added ? `${added}টি নতুন বিষয় লোড হয়েছে।` : 'সব বিষয় আগেই লোড করা আছে।'));
  }

  function showReplaceConfirm(groupKey) {
    const label = groupKey === 'commerce' ? 'ব্যবসায় শিক্ষা (Commerce)' : 'বিজ্ঞান (Science)';
    const existing = document.getElementById('syl-confirm-modal');
    if (existing) existing.remove();
    const modal = document.createElement('div');
    modal.id = 'syl-confirm-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="syl-modal-card">
        <h3>সিলেবাস পরিবর্তন নিশ্চিত করো</h3>
        <p>বর্তমান সিলেবাস পরিবর্তন করে সম্পূর্ণ <b>HSC ${esc(label)}</b> বাংলা সিলেবাস (১৩টি বিষয়) লোড করবে? আগের অধ্যায়ের টিক/প্রোগ্রেস রিসেট হবে, তবে তোমার অর্জিত <b>XP নিরাপদ থাকবে</b>।</p>
        <div class="syl-modal-actions">
          <button type="button" id="syl-cf-cancel">বাতিল</button>
          <button type="button" class="go" id="syl-cf-ok">হ্যাঁ, লোড করো</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    requestAnimationFrame(() => modal.classList.add('open'));
    const close = () => {
      modal.classList.remove('open');
      setTimeout(() => modal.remove(), 220);
    };
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    modal.querySelector('#syl-cf-cancel').onclick = close;
    modal.querySelector('#syl-cf-ok').onclick = () => {
      close();
      loadGroupSyllabus(groupKey, true);
    };
    const onEsc = e => {
      if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onEsc); }
    };
    document.addEventListener('keydown', onEsc);
  }

  const loadFullHscBn = replaceAll => loadGroupSyllabus(selectedGroup, replaceAll);

  const app = document.getElementById('app');
  const tabs = document.getElementById('tabs');
  if (!app || !tabs) return;

  const dashWidget = document.createElement('div');
  dashWidget.className = 'dash-syl-grid';
  dashWidget.dataset.page = 'Dashboard';
  dashWidget.id = 'dash-syl-widget';
  const liveCard = document.getElementById('live')?.closest('section');
  if (liveCard) liveCard.after(dashWidget);
  else app.prepend(dashWidget);

  const page = document.createElement('div');
  page.dataset.page = 'Syllabus';
  page.id = 'syl-page';
  page.style.display = 'none';
  page.innerHTML = `
    <section>
      <div class="syl-subbar" style="justify-content:space-between">
        <h2>সিলেবাস ও অগ্রগতি (Syllabus)</h2>
        <div id="syl-group-seg" role="tablist" aria-label="HSC Group">
          <button type="button" role="tab" data-syl-grp="science" class="${selectedGroup === 'science' ? 'seg-on' : ''}" aria-selected="${selectedGroup === 'science'}">বিজ্ঞান (Science)</button>
          <button type="button" role="tab" data-syl-grp="commerce" class="${selectedGroup === 'commerce' ? 'seg-on' : ''}" aria-selected="${selectedGroup === 'commerce'}">ব্যবসায় শিক্ষা (Commerce)</button>
        </div>
      </div>
      <div class="syl-subbar" style="justify-content:flex-end;margin-top:-4px">
        <button type="button" id="syl-starter">মিসিং বিষয় যোগ করো</button>
        <button type="button" class="go" id="syl-reset-hsc">রিসেট / সম্পূর্ণ HSC সিলেবাস লোড করুন</button>
      </div>
      <div class="syl-kpis" id="syl-kpis"></div>
      <form id="syl-add-subj" class="row" style="margin-top:8px">
        <input id="syl-subj-name" placeholder="নতুন বিষয় যোগ করো (যেমন: পদার্থবিজ্ঞান ১ম পত্র)" required>
        <button class="go" type="submit">Add Subject</button>
      </form>
      <div id="syl-subjects" class="subj-list"></div>
    </section>

    <section>
      <h2>পরবর্তী পড়ার পরামর্শ (What to Study Next)</h2>
      <div id="syl-next" class="dash-next-list"></div>
    </section>

    <section>
      <div class="syl-subbar" style="justify-content:space-between;align-items:center">
        <h2 style="margin:0">আসন্ন পরীক্ষা ও কাউন্টডাউন (Upcoming Exams)</h2>
        <button type="button" class="go" id="open-exam-modal">+ Add Exam</button>
      </div>
      <div id="exam-list" class="exam-grid"></div>
    </section>

    <section>
      <div class="syl-subbar" style="justify-content:space-between">
        <h2>অটো স্টাডি প্ল্যান (Auto Study Plan)</h2>
        <div class="row" style="margin:0">
          <select id="plan-exam-sel" aria-label="Select exam for study plan"></select>
          <button type="button" class="go" id="plan-gen">Generate / Refresh Plan</button>
          <button type="button" id="plan-resched">Reschedule Missed</button>
        </div>
      </div>
      <small id="plan-meta"></small>
      <div id="plan-roadmap" class="plan-roadmap"></div>
    </section>
  `;
  app.appendChild(page);

  const sylTab = document.createElement('button');
  sylTab.type = 'button';
  sylTab.textContent = 'Syllabus';
  const lbTabBtn = [...tabs.querySelectorAll('button')].find(b => b.textContent.trim() === 'Leaderboard');
  if (lbTabBtn) lbTabBtn.after(sylTab);
  else tabs.appendChild(sylTab);

  sylTab.onclick = () => {
    app.querySelectorAll('[data-page]').forEach(el => el.style.display = el.dataset.page === 'Syllabus' ? '' : 'none');
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('go', b === sylTab));
    renderSyllabus();
  };
  tabs.addEventListener('click', e => {
    if (e.target !== sylTab && e.target.closest('button')) sylTab.classList.remove('go');
  });

  const grpSeg = document.getElementById('syl-group-seg');
  const setGroupUI = g => {
    selectedGroup = g === 'commerce' ? 'commerce' : 'science';
    grpSeg.querySelectorAll('button').forEach(b => {
      const on = b.dataset.sylGrp === selectedGroup;
      b.classList.toggle('seg-on', on);
      b.setAttribute('aria-selected', String(on));
    });
    window.ARISE_REFRESH_TIMER_PICKER?.();
    renderSyllabus();
  };
  grpSeg.addEventListener('click', e => {
    const b = e.target.closest('[data-syl-grp]');
    if (!b) return;
    setGroupUI(b.dataset.sylGrp);
  });
  window.addEventListener('arise:profile-updated', e => {
    const g = e.detail?.study_group;
    if (g === 'Business Studies') setGroupUI('commerce');
    else if (g === 'Science') setGroupUI('science');
  });

  document.getElementById('syl-starter').onclick = () => loadFullHscBn(false);
  document.getElementById('syl-reset-hsc').onclick = () => {
    if (getSyl().subjects.length > 0) showReplaceConfirm(selectedGroup);
    else loadGroupSyllabus(selectedGroup, true);
  };

  const PRIO_SET = new Set(['weak', 'normal', 'confident']);
  const safePrio = p => PRIO_SET.has(p) ? p : 'normal';
  const safeSel = v => (window.CSS && CSS.escape) ? CSS.escape(String(v)) : String(v).replace(/["\\]/g, '\\$&');
  let addSubjLock = false, addExamLock = false, planGenLock = false;

  document.getElementById('syl-add-subj').onsubmit = e => {
    e.preventDefault();
    if (addSubjLock) return;
    const name = document.getElementById('syl-subj-name').value.trim().slice(0, 80);
    if (!name) return;
    addSubjLock = true;
    const id = uid();
    updateSetup(c => {
      if (!c.syllabus) c.syllabus = { subjects: [], awardedCh: {} };
      c.syllabus.subjects.push({
        id,
        name,
        color: PALETTE[c.syllabus.subjects.length % PALETTE.length],
        chapters: []
      });
    });
    openSubjects.add(id);
    e.target.reset();
    window.ARISE_REFRESH_TIMER_PICKER?.();
    toast(`${name} যোগ করা হয়েছে।`);
    setTimeout(() => { addSubjLock = false; }, 300);
  };

  page.addEventListener('click', e => {
    const head = e.target.closest('[data-toggle-sub]');
    if (head) {
      const id = head.dataset.toggleSub;
      if (openSubjects.has(id)) openSubjects.delete(id); else openSubjects.add(id);
      renderSyllabus();
      return;
    }
    const ren = e.target.closest('[data-ren-sub]');
    if (ren) {
      const id = ren.dataset.renSub;
      const cur = getSyl().subjects.find(s => s.id === id);
      if (!cur) return;
      const nv = prompt('বিষয়ের নতুন নাম:', cur.name)?.trim();
      if (nv) updateSetup(c => { const s = c.syllabus.subjects.find(x => x.id === id); if (s) s.name = nv; });
      window.ARISE_REFRESH_TIMER_PICKER?.();
      return;
    }
    const delS = e.target.closest('[data-del-sub]');
    if (delS) {
      const id = delS.dataset.delSub;
      const cur = getSyl().subjects.find(s => s.id === id);
      if (!cur || !confirm(`"${cur.name}" ও এর সব অধ্যায় মুছে ফেলবে?`)) return;
      updateSetup(c => { c.syllabus.subjects = c.syllabus.subjects.filter(x => x.id !== id); });
      window.ARISE_REFRESH_TIMER_PICKER?.();
      return;
    }
    const bToggle = e.target.closest('[data-bulk-toggle]');
    if (bToggle) {
      const id = bToggle.dataset.bulkToggle;
      if (bulkOpen.has(id)) bulkOpen.delete(id); else bulkOpen.add(id);
      renderSyllabus();
      return;
    }
    const bAdd = e.target.closest('[data-bulk-add]');
    if (bAdd) {
      const id = bAdd.dataset.bulkAdd;
      const ta = page.querySelector(`[data-bulk-ta="${safeSel(id)}"]`);
      const lines = (ta?.value || '').split(/\r?\n/).map(l => l.trim().slice(0, 120)).filter(Boolean).slice(0, 60);
      if (!lines.length) return;
      bAdd.disabled = true;
      updateSetup(c => {
        const sub = c.syllabus.subjects.find(x => x.id === id);
        if (!sub) return;
        lines.forEach(t => sub.chapters.push({ id: uid(), title: t, status: 'not_started', prio: 'normal' }));
      });
      bulkOpen.delete(id);
      window.ARISE_REFRESH_TIMER_PICKER?.();
      toast(`${lines.length}টি অধ্যায় যোগ করা হয়েছে।`);
      return;
    }
    const edCh = e.target.closest('[data-edit-ch]');
    if (edCh) {
      const [sid, cid] = edCh.dataset.editCh.split(':');
      const ch = getSyl().subjects.find(s => s.id === sid)?.chapters?.find(x => x.id === cid);
      if (!ch) return;
      const nv = prompt('অধ্যায়ের নতুন নাম:', ch.title)?.trim();
      if (nv) updateSetup(c => { const x = c.syllabus.subjects.find(s => s.id === sid)?.chapters?.find(k => k.id === cid); if (x) x.title = nv; });
      window.ARISE_REFRESH_TIMER_PICKER?.();
      return;
    }
    const delCh = e.target.closest('[data-del-ch]');
    if (delCh) {
      const [sid, cid] = delCh.dataset.delCh.split(':');
      updateSetup(c => {
        const s = c.syllabus.subjects.find(x => x.id === sid);
        if (s) s.chapters = s.chapters.filter(k => k.id !== cid);
      });
      window.ARISE_REFRESH_TIMER_PICKER?.();
      return;
    }
    const sn = e.target.closest('[data-study-now]');
    if (sn) {
      studyNow(sn.dataset.snSub, sn.dataset.snCh);
      return;
    }
    const rcBtn = e.target.closest('[data-open-recall]');
    if (rcBtn) {
      window.ARISE_RECALL?.open(rcBtn.dataset.rcSub, rcBtn.dataset.rcCh, rcBtn.dataset.rcSid, rcBtn.dataset.rcCid, false);
      return;
    }
    const rcHistBtn = e.target.closest('[data-toggle-rchist]');
    if (rcHistBtn) {
      const k = rcHistBtn.dataset.toggleRchist;
      if (recallHistOpen.has(k)) recallHistOpen.delete(k); else recallHistOpen.add(k);
      renderSyllabus();
      return;
    }
    const editEx = e.target.closest('[data-edit-exam]');
    if (editEx) {
      const ex = getExams().find(x => x.id === editEx.dataset.editExam);
      if (ex) openExamModal(ex);
      return;
    }
    const togEx = e.target.closest('[data-toggle-exam]');
    if (togEx) {
      const id = togEx.dataset.toggleExam;
      if (openExamCards.has(id)) openExamCards.delete(id); else openExamCards.add(id);
      renderSyllabus();
      return;
    }
    const genEx = e.target.closest('[data-gen-exam]');
    if (genEx) {
      if (planGenLock) return;
      planGenLock = true;
      const eid = genEx.dataset.genExam;
      const sel = document.getElementById('plan-exam-sel');
      if (sel) sel.value = eid;
      generatePlan(eid);
      setTimeout(() => { planGenLock = false; }, 400);
      return;
    }
    const delEx = e.target.closest('[data-del-exam]');
    if (delEx) {
      const id = delEx.dataset.delExam;
      openExamCards.delete(id);
      updateSetup(c => {
        c.exams = (c.exams || []).filter(x => x.id !== id);
        if (c.plan && (!c.plan.examId || c.plan.examId === id || c.exams.length === 0)) {
          c.plan = null;
        }
      });
      toast('পরীক্ষা ও সংশ্লিষ্ট স্টাডি প্ল্যান মুছে ফেলা হয়েছে।');
      return;
    }
    if (e.target.closest('[data-go-syl]')) sylTab.click();
  });

  dashWidget.addEventListener('click', e => {
    const sn = e.target.closest('[data-study-now]');
    if (sn) studyNow(sn.dataset.snSub, sn.dataset.snCh);
    if (e.target.closest('[data-go-syl]')) sylTab.click();
  });

  page.addEventListener('submit', e => {
    const f = e.target.closest('[data-add-ch]');
    if (f) {
      e.preventDefault();
      const sid = f.dataset.addCh;
      const inp = f.querySelector('input');
      const title = inp?.value.trim();
      if (!title) return;
      updateSetup(c => {
        const sub = c.syllabus.subjects.find(x => x.id === sid);
        if (sub) sub.chapters.push({ id: uid(), title, status: 'not_started', prio: 'normal' });
      });
      inp.value = '';
      window.ARISE_REFRESH_TIMER_PICKER?.();
    }
  });

  page.addEventListener('change', e => {
    const st = e.target.dataset.chStatus;
    if (st) {
      const [sid, cid] = st.split(':');
      setChapterStatus(sid, cid, e.target.value, e.target);
      return;
    }
    const pr = e.target.dataset.chPrio;
    if (pr) {
      const [sid, cid] = pr.split(':');
      updateSetup(c => {
        const ch = c.syllabus.subjects.find(s => s.id === sid)?.chapters?.find(k => k.id === cid);
        if (ch) ch.prio = e.target.value;
      });
      return;
    }
    const pc = e.target.dataset.planDone;
    if (pc) {
      const [sid, cid] = pc.split(':');
      setChapterStatus(sid, cid, e.target.checked ? 'done' : 'in_progress', e.target);
      return;
    }
    const pcu = e.target.dataset.planCustomDone;
    if (pcu) {
      const [eid, cid] = pcu.split(':');
      toggleExamCustomTopic(eid, cid, e.target.checked);
      return;
    }
    const ec = e.target.dataset.examChDone;
    if (ec) {
      const [sid, cid] = ec.split(':');
      setChapterStatus(sid, cid, e.target.checked ? 'done' : 'in_progress', e.target);
      return;
    }
    const ecu = e.target.dataset.examCustomDone;
    if (ecu) {
      const [eid, cid] = ecu.split(':');
      toggleExamCustomTopic(eid, cid, e.target.checked);
    }
  });

  // === Add / Edit Upcoming Exam Modal (Expandable Subject -> Chapter Picker + Custom Topics) ===
  function openExamModal(editingExam = null) {
    document.getElementById('exam-modal')?.remove();
    const syl = getSyl();
    const isEdit = !!editingExam;

    // Draft selection state (preserves existing completed flags on edit!)
    const pickedChapters = new Map(); // key "sid:cid" -> { subjectId, chapterId }
    const customTopics = [];          // { id, subjectId, customTitle, done }
    const expandedSubjs = new Set();

    if (editingExam) {
      if (Array.isArray(editingExam.selectedChapters) && editingExam.selectedChapters.length > 0) {
        editingExam.selectedChapters.forEach(sc => {
          if (!sc) return;
          if (sc.isCustom && sc.customTitle) {
            customTopics.push({
              id: sc.id || uid(),
              subjectId: sc.subjectId || '',
              customTitle: String(sc.customTitle),
              done: !!sc.done
            });
            if (sc.subjectId) expandedSubjs.add(sc.subjectId);
          } else if (sc.subjectId && sc.chapterId) {
            pickedChapters.set(`${sc.subjectId}:${sc.chapterId}`, { subjectId: sc.subjectId, chapterId: sc.chapterId });
            expandedSubjs.add(sc.subjectId);
          }
        });
      } else {
        // Legacy exam fallback: pre-check all chapters of its subjectIds
        const inc = (editingExam.subjectIds?.length)
          ? syl.subjects.filter(s => editingExam.subjectIds.includes(s.id))
          : [];
        inc.forEach(s => {
          expandedSubjs.add(s.id);
          (s.chapters || []).forEach(ch => pickedChapters.set(`${s.id}:${ch.id}`, { subjectId: s.id, chapterId: ch.id }));
        });
      }
    }

    const modal = document.createElement('div');
    modal.id = 'exam-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', isEdit ? 'Edit Upcoming Exam' : 'Add Upcoming Exam');
    modal.innerHTML = `
      <div class="exm-card">
        <div class="exm-head">
          <div class="exm-head-title">
            <h3>${isEdit ? 'পরীক্ষা এডিট করো' : 'নতুন পরীক্ষা যোগ করো'}</h3>
            <span class="exm-summary-pill" id="exm-summary">০টি বিষয় · ০টি অধ্যায়/টপিক নির্বাচিত</span>
          </div>
          <button type="button" class="x" id="exm-close" aria-label="Close">✕</button>
        </div>

        <form id="exm-form" class="exm-body">
          <div class="prof-grid">
            <div class="prof-field">
              <label for="exm-title">পরীক্ষার নাম</label>
              <input id="exm-title" maxlength="80" placeholder="যেমন: পদার্থবিজ্ঞান ক্লাস টেস্ট" value="${esc(editingExam?.title || '')}" required>
            </div>
            <div class="prof-field">
              <label for="exm-date">পরীক্ষার তারিখ</label>
              <input id="exm-date" type="date" value="${esc(editingExam?.date || '')}" required>
            </div>
            <div class="prof-field">
              <label for="exm-cap">দৈনিক লক্ষ্য (অধ্যায়/দিন)</label>
              <input id="exm-cap" type="number" min="0.5" max="20" step="0.5" value="${esc(editingExam?.capPerDay ?? 2)}" required>
            </div>
          </div>

          <div class="exm-section-label">
            <span>বিষয় ও অধ্যায় নির্বাচন করো (Expandable Subject → Chapter Picker)</span>
            <small>সিলেবাসে নেই এমন টপিক প্রতিটি বিষয়ের ভেতরে বা নিচে আলাদা করে যোগ করতে পারবে।</small>
          </div>

          <div id="exm-picker" class="exm-picker"></div>

          <div class="exm-custom-global">
            <div class="exm-custom-row">
              <input id="exm-global-custom" maxlength="120" placeholder="কাস্টম টপিক যোগ করুন... (যেমন: নদী-নৌকা ম্যাথ, সৃজনশীল প্র্যাকটিস)">
              <button type="button" id="exm-global-add">Add</button>
            </div>
            <div id="exm-global-chips" class="exm-chips"></div>
          </div>

          <div class="exm-foot">
            <button type="button" id="exm-cancel">বাতিল</button>
            <button type="submit" class="go" id="exm-save">${isEdit ? 'Save Exam' : 'Add Exam'}</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    requestAnimationFrame(() => modal.classList.add('open'));

    const closeModal = () => {
      modal.classList.remove('open');
      document.removeEventListener('keydown', onEsc);
      setTimeout(() => modal.remove(), 220);
    };
    const onEsc = e => { if (e.key === 'Escape') closeModal(); };
    document.addEventListener('keydown', onEsc);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    modal.querySelector('#exm-close').onclick = closeModal;
    modal.querySelector('#exm-cancel').onclick = closeModal;

    const updateSummary = () => {
      const subSet = new Set();
      pickedChapters.forEach(v => subSet.add(v.subjectId));
      customTopics.forEach(t => subSet.add(t.subjectId || '__custom__'));
      const totalItems = pickedChapters.size + customTopics.length;
      const sumEl = modal.querySelector('#exm-summary');
      if (sumEl) {
        sumEl.textContent = `${toBnNum(subSet.size)}টি বিষয় · ${toBnNum(totalItems)}টি অধ্যায়/টপিক নির্বাচিত`;
      }
    };

    const renderChips = (list, targetEl) => {
      if (!targetEl) return;
      targetEl.innerHTML = list.map(ct => `
        <span class="exm-chip ${ct.done ? 'is-done' : ''}">
          <span>${esc(ct.customTitle)}</span>
          <button type="button" data-rm-custom="${esc(ct.id)}" aria-label="Remove topic">×</button>
        </span>
      `).join('');
    };

    const renderPicker = () => {
      const pickerEl = modal.querySelector('#exm-picker');
      if (!syl.subjects.length) {
        pickerEl.innerHTML = '<small>সিলেবাস এখনো লোড করা হয়নি — নিচে কাস্টম টপিক যোগ করতে পারো, অথবা সিলেবাস লোড করে ফিরে আসো।</small>';
      } else {
        pickerEl.innerHTML = syl.subjects.map(sub => {
          const chs = sub.chapters || [];
          const pickedInSub = chs.filter(ch => pickedChapters.has(`${sub.id}:${ch.id}`)).length;
          const customInSub = customTopics.filter(ct => ct.subjectId === sub.id);
          const totalInSub = pickedInSub + customInSub.length;
          const isOpen = expandedSubjs.has(sub.id);
          const allSelected = chs.length > 0 && pickedInSub === chs.length;

          return `
            <div class="exm-subj ${isOpen ? 'open' : ''} ${totalInSub ? 'has-sel' : ''}">
              <div class="exm-subj-head" data-exm-toggle="${esc(sub.id)}">
                <input type="checkbox" class="exm-subj-chk" data-exm-subj-chk="${esc(sub.id)}" ${allSelected ? 'checked' : ''} aria-label="${esc(sub.name)} select all">
                <span class="subj-dot" style="background:${safeColor(sub.color)}"></span>
                <span class="exm-subj-name">${esc(sub.name)}</span>
                <span class="exm-count ${totalInSub ? 'on' : ''}">${toBnNum(totalInSub)}/${toBnNum(chs.length)}</span>
                <span class="subj-chev">›</span>
              </div>
              <div class="exm-subj-body">
                <div class="exm-subj-actions">
                  <button type="button" data-exm-all="${esc(sub.id)}">সবগুলো (Select All)</button>
                  <button type="button" data-exm-clear="${esc(sub.id)}">বাতিল (Clear)</button>
                </div>
                <div class="exm-ch-grid">
                  ${chs.length ? chs.map(ch => {
                    const key = `${sub.id}:${ch.id}`;
                    const on = pickedChapters.has(key);
                    return `<label class="exm-ch-item ${on ? 'on' : ''}"><input type="checkbox" data-exm-ch="${esc(key)}" ${on ? 'checked' : ''}><span>${esc(ch.title)}</span>${ch.status === 'done' ? '<em class="exm-done-tag">সম্পন্ন</em>' : ''}</label>`;
                  }).join('') : '<small>এই বিষয়ে কোনো অধ্যায় নেই।</small>'}
                </div>
                <div class="exm-custom-row" style="margin-top:8px">
                  <input type="text" data-exm-sub-custom-inp="${esc(sub.id)}" maxlength="120" placeholder="টপিক যোগ করুন... (এই বিষয়ের অধীনে)">
                  <button type="button" data-exm-sub-custom-add="${esc(sub.id)}">Add</button>
                </div>
                <div class="exm-chips">${customInSub.map(ct => `<span class="exm-chip ${ct.done ? 'is-done' : ''}"><span>${esc(ct.customTitle)}</span><button type="button" data-rm-custom="${esc(ct.id)}" aria-label="Remove topic">×</button></span>`).join('')}</div>
              </div>
            </div>
          `;
        }).join('');
      }
      renderChips(customTopics.filter(ct => !ct.subjectId), modal.querySelector('#exm-global-chips'));
      updateSummary();
    };

    const addCustomTopic = (subjectId, rawTitle) => {
      const title = String(rawTitle || '').trim().slice(0, 120);
      if (!title) return;
      customTopics.push({ id: uid(), subjectId: subjectId || '', customTitle: title, done: false });
      if (subjectId) expandedSubjs.add(subjectId);
      renderPicker();
    };

    modal.addEventListener('click', e => {
      const rmBtn = e.target.closest('[data-rm-custom]');
      if (rmBtn) {
        const idx = customTopics.findIndex(ct => ct.id === rmBtn.dataset.rmCustom);
        if (idx >= 0) { customTopics.splice(idx, 1); renderPicker(); }
        return;
      }
      const addAll = e.target.closest('[data-exm-all]');
      if (addAll) {
        const sid = addAll.dataset.exmAll;
        const sub = syl.subjects.find(s => s.id === sid);
        if (sub) (sub.chapters || []).forEach(ch => pickedChapters.set(`${sid}:${ch.id}`, { subjectId: sid, chapterId: ch.id }));
        renderPicker();
        return;
      }
      const clr = e.target.closest('[data-exm-clear]');
      if (clr) {
        const sid = clr.dataset.exmClear;
        [...pickedChapters.keys()].forEach(k => { if (k.startsWith(sid + ':')) pickedChapters.delete(k); });
        renderPicker();
        return;
      }
      const subAddBtn = e.target.closest('[data-exm-sub-custom-add]');
      if (subAddBtn) {
        const sid = subAddBtn.dataset.exmSubCustomAdd;
        const inp = modal.querySelector(`[data-exm-sub-custom-inp="${safeSel(sid)}"]`);
        if (inp && inp.value.trim()) {
          addCustomTopic(sid, inp.value);
        }
        return;
      }
      if (e.target.id === 'exm-global-add') {
        const inp = modal.querySelector('#exm-global-custom');
        if (inp && inp.value.trim()) {
          addCustomTopic('', inp.value);
          inp.value = '';
        }
        return;
      }
      const head = e.target.closest('[data-exm-toggle]');
      if (head && !e.target.matches('[data-exm-subj-chk]')) {
        const sid = head.dataset.exmToggle;
        if (expandedSubjs.has(sid)) expandedSubjs.delete(sid); else expandedSubjs.add(sid);
        renderPicker();
      }
    });

    modal.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      if (e.target.id === 'exm-global-custom') {
        e.preventDefault();
        addCustomTopic('', e.target.value);
        e.target.value = '';
      } else if (e.target.dataset.exmSubCustomInp) {
        e.preventDefault();
        const sid = e.target.dataset.exmSubCustomInp;
        addCustomTopic(sid, e.target.value);
      }
    });

    modal.addEventListener('change', e => {
      if (e.target.dataset.exmSubjChk) {
        const sid = e.target.dataset.exmSubjChk;
        const sub = syl.subjects.find(s => s.id === sid);
        if (e.target.checked) {
          expandedSubjs.add(sid);
          if (sub) (sub.chapters || []).forEach(ch => pickedChapters.set(`${sid}:${ch.id}`, { subjectId: sid, chapterId: ch.id }));
        } else {
          [...pickedChapters.keys()].forEach(k => { if (k.startsWith(sid + ':')) pickedChapters.delete(k); });
        }
        renderPicker();
        return;
      }
      if (e.target.dataset.exmCh) {
        const key = e.target.dataset.exmCh;
        const [sid, cid] = key.split(':');
        if (e.target.checked) pickedChapters.set(key, { subjectId: sid, chapterId: cid });
        else pickedChapters.delete(key);
        renderPicker();
      }
    });

    modal.querySelector('#exm-form').onsubmit = e => {
      e.preventDefault();
      if (addExamLock) return;
      const title = modal.querySelector('#exm-title').value.trim().slice(0, 80);
      const dt = modal.querySelector('#exm-date').value;
      const capPerDay = Math.max(0.5, Math.min(20, Number(modal.querySelector('#exm-cap').value) || 2));
      if (!title || !dt || !/^\d{4}-\d{2}-\d{2}$/.test(dt)) return;

      const selectedChapters = [
        ...[...pickedChapters.values()].map(v => ({ subjectId: v.subjectId, chapterId: v.chapterId, isCustom: false })),
        ...customTopics.map(ct => ({ id: ct.id, subjectId: ct.subjectId, customTitle: ct.customTitle, isCustom: true, done: !!ct.done }))
      ];
      if (!selectedChapters.length) {
        toast('অন্তত ১টি অধ্যায় অথবা কাস্টম টপিক নির্বাচন করো।', true);
        return;
      }

      const subjectIds = [...new Set(selectedChapters.map(x => x.subjectId).filter(Boolean))];
      addExamLock = true;
      const examId = isEdit ? editingExam.id : uid();
      updateSetup(c => {
        if (!Array.isArray(c.exams)) c.exams = [];
        const record = { id: examId, title, date: dt, capPerDay, subjectIds, selectedChapters };
        if (isEdit) {
          const i = c.exams.findIndex(x => x.id === examId);
          if (i >= 0) c.exams[i] = record;
          else c.exams.push(record);
          if (c.plan && c.plan.examId === examId) c.plan.examTitle = title;
        } else {
          c.exams.push(record);
        }
      });
      openExamCards.add(examId);
      closeModal();
      toast(isEdit ? `পরীক্ষা "${title}" আপডেট হয়েছে।` : `পরীক্ষা "${title}" যোগ করা হয়েছে (${toBnNum(selectedChapters.length)}টি অধ্যায়/টপিক)।`);
      setTimeout(() => { addExamLock = false; }, 350);
    };

    renderPicker();
    setTimeout(() => modal.querySelector('#exm-title')?.focus(), 80);
  }

  document.getElementById('open-exam-modal').onclick = () => openExamModal(null);

  document.getElementById('plan-gen').onclick = () => {
    if (planGenLock) return;
    planGenLock = true;
    generatePlan(document.getElementById('plan-exam-sel').value);
    setTimeout(() => { planGenLock = false; }, 400);
  };
  document.getElementById('plan-resched').onclick = rescheduleMissed;

  function renderDashWidget() {
    const stats = calcStats();
    const nx = nextUpcomingExam();
    const em = examMetrics(nx);
    const recs = getRecommendations(3);

    const examBlock = em
      ? `<div class="dday-num">${em.dLeft >= 0 ? 'D-' + em.dLeft : 'Passed'}</div>
         <div class="row" style="margin:4px 0;align-items:center"><b>${esc(nx.title)}</b><span class="pace-pill ${em.cls}">${esc(em.health)}</span></div>
         <small>${esc(fmtShort(nx.date))} · ${em.done}/${em.total} সম্পন্ন (${em.pct}%) · ${em.needed}/দিন</small>`
      : `<small>কোনো আসন্ন পরীক্ষা যোগ করা হয়নি।</small>`;

    const nextHtml = recs.length
      ? recs.map(r => `
        <div class="next-item">
          <span class="subj-dot" style="background:${safeColor(r.color)}"></span>
          <div class="next-item-info">
            <b>${esc(r.title)}</b>
            <small>${esc(r.subName)} · ${r.prio === 'weak' ? 'অগ্রাধিকার' : r.status === 'in_progress' ? 'চলমান' : r.subjPct + '% সম্পন্ন'}</small>
          </div>
          <button type="button" class="study-now-btn" data-study-now="1" data-sn-sub="${esc(r.subName)}" data-sn-ch="${esc(r.title)}">Study Now</button>
        </div>
      `).join('')
      : `<small>${stats.total ? 'সব অধ্যায় সম্পন্ন!' : 'সিলেবাস ট্যাবে গিয়ে NCTB HSC সিলেবাস লোড করো।'}</small>`;

    dashWidget.innerHTML = `
      <section class="dash-syl-card">
        <div class="syl-subbar" style="justify-content:space-between;margin-bottom:4px">
          <h2 style="margin:0">সিলেবাস ও পরীক্ষা</h2>
          <button type="button" class="study-now-btn" data-go-syl="1">Open</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:6px">
          <b class="num" style="font-size:1.35rem">${stats.pct}%</b>
          <small class="num">${stats.done}/${stats.total} অধ্যায়</small>
        </div>
        <div class="syl-bar"><i style="width:${stats.pct}%"></i></div>
        <div style="margin-top:12px">${examBlock}</div>
      </section>
      <section class="dash-syl-card">
        <h2 style="margin:0">পরবর্তী পড়া (Next Up)</h2>
        <div class="dash-next-list">${nextHtml}</div>
      </section>
    `;
  }

  function renderSyllabus() {
    const syl = getSyl();
    const stats = calcStats();
    const nx = nextUpcomingExam();
    const em = examMetrics(nx);

    document.getElementById('syl-kpis').innerHTML = `
      <div class="syl-kpi"><small>মোট সম্পন্ন</small><strong>${stats.pct}%</strong><div class="syl-bar"><i style="width:${stats.pct}%"></i></div></div>
      <div class="syl-kpi"><small>অধ্যায় সম্পন্ন</small><strong>${stats.done} / ${stats.total}</strong></div>
      <div class="syl-kpi"><small>প্রয়োজনীয় গতি</small><strong>${em ? em.needed + ' ch/day' : '—'}</strong></div>
      <div class="syl-kpi"><small>পরবর্তী পরীক্ষা</small><strong>${em ? (em.dLeft >= 0 ? 'D-' + em.dLeft : 'Passed') : 'None'}</strong></div>
    `;

    const subEl = document.getElementById('syl-subjects');
    subEl.innerHTML = syl.subjects.length ? syl.subjects.map(sub => {
      const sp = stats.perSubj.get(sub.id) || { total: 0, done: 0, pct: 0 };
      const isOpen = openSubjects.has(sub.id);
      const isBulk = bulkOpen.has(sub.id);
      const chRows = (sub.chapters || []).map(ch => {
        const rhKey = `${sub.id}:${ch.id}`;
        const hist = window.ARISE_RECALL?.getHistory?.(sub.name, ch.title) || [];
        const showHist = recallHistOpen.has(rhKey);
        const rm = window.ARISE_RECALL?.ratingMeta || {};
        const drawer = showHist ? `<div class="rc-hist-drawer">${hist.length ? hist.map(h => `<div class="rc-hist-entry"><div class="rc-hist-meta"><span>${esc(h.date)}</span><span class="pace-pill ${rm[h.rating]?.pace || 'pace-warn'}" style="padding:1px 6px;font-size:.66rem">${esc(rm[h.rating]?.label || h.rating)}</span><span>${Math.max(1, Math.round((Number(h.sec) || 0)))}s</span></div><p>${esc(h.note || '(কোনো নোট লেখা হয়নি)')}</p></div>`).join('') : '<small>এখনো কোনো Recall Note নেই। 2m Recall বাটনে ক্লিক করে শুরু করো!</small>'}</div>` : '';
        return `
        <div class="ch-row ${ch.status === 'done' ? 'is-done' : ''}">
          <span class="prio-dot prio-${safePrio(ch.prio)}" title="${esc(safePrio(ch.prio))}"></span>
          <span class="ch-title">${esc(ch.title)}</span>
          <select data-ch-status="${esc(sub.id)}:${esc(ch.id)}" aria-label="Status">
            ${STATUS_LIST.map(([k, lb]) => `<option value="${k}" ${ch.status === k ? 'selected' : ''}>${lb}</option>`).join('')}
          </select>
          <select data-ch-prio="${esc(sub.id)}:${esc(ch.id)}" aria-label="Priority">
            ${PRIO_LIST.map(([k, lb]) => `<option value="${k}" ${safePrio(ch.prio) === k ? 'selected' : ''}>${lb}</option>`).join('')}
          </select>
          <div class="ch-actions">
            <button type="button" class="rc-mini-btn" data-open-recall="1" data-rc-sub="${esc(sub.name)}" data-rc-ch="${esc(ch.title)}" data-rc-sid="${esc(sub.id)}" data-rc-cid="${esc(ch.id)}" title="২ মিনিটের অ্যাক্টিভ রিকল">2m Recall</button>
            <button type="button" class="rc-mini-btn" data-toggle-rchist="${esc(rhKey)}" title="Recall Notes দেখো">Notes${hist.length ? ' (' + hist.length + ')' : ''}</button>
            <button type="button" data-study-now="1" data-sn-sub="${esc(sub.name)}" data-sn-ch="${esc(ch.title)}" title="ফোকাস টাইমারে পড়ো">Timer</button>
            <button type="button" class="x" data-edit-ch="${esc(sub.id)}:${esc(ch.id)}" title="Edit">✎</button>
            <button type="button" class="x" data-del-ch="${esc(sub.id)}:${esc(ch.id)}" title="Delete">✕</button>
          </div>
          ${drawer}
        </div>
      `; }).join('');

      return `
        <div class="subj-card ${isOpen ? 'open' : ''}">
          <button type="button" class="subj-head" data-toggle-sub="${esc(sub.id)}">
            <span class="subj-dot" style="background:${safeColor(sub.color)}"></span>
            <div class="subj-meta">
              <div class="subj-meta-top">
                <b>${esc(sub.name)}</b>
                <span class="subj-pct">${sp.pct}% · ${sp.done}/${sp.total}টি অধ্যায়</span>
              </div>
              <div class="syl-bar"><i style="width:${sp.pct}%;background:${safeColor(sub.color)}"></i></div>
            </div>
            <span class="subj-chev">›</span>
          </button>
          <div class="subj-body">
            <div class="subj-tools">
              <form data-add-ch="${esc(sub.id)}" class="row" style="margin:0;flex:1;min-width:200px">
                <input placeholder="নতুন অধ্যায় যোগ করো..." maxlength="120" required>
                <button class="go" type="submit">Add</button>
              </form>
              <div class="row" style="margin:0">
                <button type="button" data-bulk-toggle="${esc(sub.id)}">Bulk Add</button>
                <button type="button" data-ren-sub="${esc(sub.id)}">Rename</button>
                <button type="button" class="x" data-del-sub="${esc(sub.id)}">Delete</button>
              </div>
            </div>
            ${isBulk ? `
              <div class="bulk-box">
                <small>প্রতি লাইনে একটি করে অধ্যায়ের নাম লেখো:</small>
                <textarea data-bulk-ta="${esc(sub.id)}" placeholder="অধ্যায় ১: ভেক্টর&#10;অধ্যায় ২: গতিবিদ্যা&#10;অধ্যায় ৩: বলবিদ্যা"></textarea>
                <div><button type="button" class="go" data-bulk-add="${esc(sub.id)}">Add All</button></div>
              </div>` : ''}
            <div class="ch-list">${chRows || '<small>এখনো কোনো অধ্যায় নেই।</small>'}</div>
          </div>
        </div>
      `;
    }).join('') : '<small>এখনো কোনো বিষয় যোগ করা হয়নি। <b>রিসেট / সম্পূর্ণ HSC সিলেবাস লোড করুন</b> বাটনে ক্লিক করো!</small>';

    const recs = getRecommendations(3);
    document.getElementById('syl-next').innerHTML = recs.length ? recs.map(r => `
      <div class="next-item">
        <span class="subj-dot" style="background:${safeColor(r.color)}"></span>
        <div class="next-item-info">
          <b>${esc(r.title)}</b>
          <small>${esc(r.subName)}${r.dLeft != null ? ` · D-${r.dLeft} (${esc(r.examTitle)})` : ''} · ${r.prio === 'weak' ? 'দুর্বল / অগ্রাধিকার' : r.status === 'in_progress' ? 'চলমান' : r.subjPct + '% সম্পন্ন'}</small>
        </div>
        <button type="button" class="go study-now-btn" data-study-now="1" data-sn-sub="${esc(r.subName)}" data-sn-ch="${esc(r.title)}">Study Now</button>
      </div>
    `).join('') : '<small>সব অধ্যায় সম্পন্ন!</small>';

    const exams = getExams().sort((a, b) => a.date.localeCompare(b.date));
    document.getElementById('exam-list').innerHTML = exams.length ? exams.map(ex => {
      const m = examMetrics(ex);
      const isOpen = openExamCards.has(ex.id);
      const itemsHtml = isOpen ? `<div class="ex-items-drawer">${m.items.length ? m.items.map(it => {
        const chkAttr = it.isCustom
          ? `data-exam-custom-done="${esc(ex.id)}:${esc(it.customId)}"`
          : `data-exam-ch-done="${esc(it.subjectId)}:${esc(it.chapterId)}"`;
        return `<div class="plan-item ${it.done ? 'done' : ''}"><label><input type="checkbox" ${chkAttr} ${it.done ? 'checked' : ''}><span class="subj-dot" style="background:${safeColor(it.color)}"></span><span>${esc(it.title)} <small>(${esc(it.subjName)}${it.isCustom ? ' · কাস্টম' : ''})</small></span></label><button type="button" class="study-now-btn" data-study-now="1" data-sn-sub="${esc(it.subjName)}" data-sn-ch="${esc(it.title)}">Study Now</button></div>`;
      }).join('') : '<small>কোনো অধ্যায় বা টপিক নির্বাচিত নেই। Edit চাপো।</small>'}</div>` : '';
      return `
        <div class="exam-card ${isOpen ? 'open' : ''}">
          <div class="exam-card-top">
            <b>${esc(ex.title)}</b>
            <div class="ex-card-btns">
              <button type="button" class="rc-mini-btn" data-gen-exam="${esc(ex.id)}" title="এই পরীক্ষার স্টাডি প্ল্যান তৈরি করো">Plan</button>
              <button type="button" class="x" data-edit-exam="${esc(ex.id)}" title="Edit exam" aria-label="Edit exam">✎</button>
              <button type="button" class="x" data-del-exam="${esc(ex.id)}" title="Delete exam" aria-label="Delete exam">✕</button>
            </div>
          </div>
          <div class="row" style="margin:0;align-items:center;justify-content:space-between">
            <span class="dday-num" style="font-size:1.35rem">${m.dLeft >= 0 ? 'D-' + m.dLeft : 'Passed'}</span>
            <span class="pace-pill ${m.cls}">${esc(m.health)}</span>
          </div>
          <div class="ex-prog-row">
            <span class="num"><b>${m.done}/${m.total}</b> সম্পন্ন (${m.pct}%)</span>
            <small>${esc(fmtShort(ex.date))}</small>
          </div>
          <div class="syl-bar"><i style="width:${m.pct}%"></i></div>
          <small>${m.needed}/দিন (সক্ষমতা ${m.cap}) · ${m.bufferDays} দিন রিভিশন বাফার</small>
          <button type="button" class="ex-toggle-btn" data-toggle-exam="${esc(ex.id)}">${isOpen ? 'অধ্যায়/টপিক লুকাও ▴' : `নির্বাচিত অধ্যায় ও টপিক (${toBnNum(m.total)}) ▾`}</button>
          ${itemsHtml}
        </div>
      `;
    }).join('') : '<small>কোনো আসন্ন পরীক্ষা যোগ করা হয়নি। <b>+ Add Exam</b> বাটনে ক্লিক করে বিষয়, অধ্যায় ও কাস্টম টপিক বেছে নাও।</small>';

    const sel = document.getElementById('plan-exam-sel');
    const prevSel = sel.value;
    sel.innerHTML = exams.map(ex => `<option value="${esc(ex.id)}">${esc(ex.title)} (${esc(ex.date)})</option>`).join('') || '<option value="">পরীক্ষা নেই</option>';
    if (prevSel && exams.some(ex => ex.id === prevSel)) sel.value = prevSel;

    const plan = getPlan();
    const metaEl = document.getElementById('plan-meta');
    const mapEl = document.getElementById('plan-roadmap');
    const validPlan = plan?.days?.length && exams.length > 0 && (!plan.examId || exams.some(ex => ex.id === plan.examId));
    if (!validPlan) {
      if (plan && store.setup && (exams.length === 0 || (plan.examId && !exams.some(ex => ex.id === plan.examId)))) {
        updateSetup(c => { c.plan = null; });
      }
      metaEl.textContent = exams.length === 0
        ? 'কোনো পরীক্ষা যোগ করা হয়নি — নতুন পরীক্ষা যোগ করে স্টাডি প্ল্যান তৈরি করুন।'
        : 'একটি পরীক্ষা সিলেক্ট করে Generate / Refresh Plan ক্লিক করলে শেষ ১৫–২০% দিন রিভিশন ও মক টেস্ট বাফার রেখে ব্যালেন্সড স্টাডি প্ল্যান তৈরি হবে।';
      mapEl.innerHTML = '';
      return;
    }

    const chStatusMap = new Map();
    syl.subjects.forEach(s => (s.chapters || []).forEach(ch => chStatusMap.set(ch.id, ch.status)));
    const customDoneMap = new Map();
    const linkedEx = exams.find(e => e.id === plan.examId);
    if (linkedEx && Array.isArray(linkedEx.selectedChapters)) {
      linkedEx.selectedChapters.forEach(sc => { if (sc?.isCustom && sc.id) customDoneMap.set(sc.id, !!sc.done); });
    }
    const isPlanItemDone = it => it.isCustom ? !!customDoneMap.get(it.customId) : chStatusMap.get(it.chId) === 'done';
    const t = todayStr();
    metaEl.textContent = `${plan.examTitle || 'Exam'} · তৈরি ${plan.generatedOn} · শেষ ${plan.bufferDays} দিন রিভিশন ও মক টেস্ট বাফার।`;

    let html = '', curWeek = -1;
    plan.days.forEach((d, idx) => {
      const wk = Math.floor(idx / 7) + 1;
      if (wk !== curWeek) {
        curWeek = wk;
        html += `<div class="plan-week-head">সপ্তাহ ${wk} (Week ${wk})</div>`;
      }
      const isT = d.date === t;
      const uncheckedPast = d.date < t && !d.isBuffer && d.items.some(it => !isPlanItemDone(it));
      const cls = ['plan-day', isT ? 'is-today' : '', d.isBuffer ? 'is-buffer' : '', uncheckedPast ? 'is-missed' : ''].filter(Boolean).join(' ');
      const body = d.isBuffer
        ? '<small>রিভিশন ও মক টেস্ট বাফার — দুর্বল অধ্যায় ও বিগত বছরের প্রশ্ন অনুশীলন করো।</small>'
        : (d.items.length
          ? d.items.map(it => {
              const done = isPlanItemDone(it);
              const chkAttr = it.isCustom
                ? `data-plan-custom-done="${esc(plan.examId || '')}:${esc(it.customId || '')}"`
                : `data-plan-done="${esc(it.subjId)}:${esc(it.chId)}"`;
              return `<div class="plan-item ${done ? 'done' : ''}"><label><input type="checkbox" ${chkAttr} ${done ? 'checked' : ''}><span class="subj-dot" style="background:${safeColor(it.color)}"></span><span>${esc(it.title)} <small>(${esc(it.subjName)}${it.isCustom ? ' · কাস্টম' : ''})</small></span></label><button type="button" class="study-now-btn" data-study-now="1" data-sn-sub="${esc(it.subjName)}" data-sn-ch="${esc(it.title)}">Study Now</button></div>`;
            }).join('')
          : '<small>হালকা রিভিশন / ক্যাচ-আপ দিন।</small>');
      html += `<div class="${cls}"><div class="plan-day-head"><strong>${esc(fmtShort(d.date))}${isT ? ' · Today' : ''}</strong>${d.isBuffer ? '<span class="pace-pill pace-warn">রিভিশন</span>' : uncheckedPast ? '<span class="pace-pill pace-bad">মিসড</span>' : ''}</div>${body}</div>`;
    });
    mapEl.innerHTML = html;
  }

  if (typeof window.render === 'function') {
    const baseR = window.render;
    window.render = function () {
      baseR();
      renderDashWidget();
      if (page.style.display !== 'none') renderSyllabus();
      window.ARISE_REFRESH_TIMER_PICKER?.();
    };
  }

  if (window.ARISE_SESSION) {
    window.ARISE_SESSION.onReset(() => {
      openSubjects.clear();
      bulkOpen.clear();
      recallHistOpen.clear();
      openExamCards.clear();
      addSubjLock = false;
      addExamLock = false;
      planGenLock = false;
      document.getElementById('syl-confirm-modal')?.remove();
      document.getElementById('exam-modal')?.remove();
      selectedGroup = 'science';
      renderDashWidget();
      if (page.style.display !== 'none') renderSyllabus();
    });
    window.ARISE_SESSION.onHydrate(() => {
      const g = window.ARISE_PROFILE?.get()?.study_group || store.setup?.profileMeta?.study_group || '';
      setGroupUI(g === 'Business Studies' ? 'commerce' : 'science');
      renderDashWidget();
      window.ARISE_REFRESH_TIMER_PICKER?.();
    });
  }

  renderDashWidget();
})();
