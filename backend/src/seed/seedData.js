const { User } = require('../models/User')
const { Lesson } = require('../models/Lesson')
const { Quiz } = require('../models/Quiz')
const { Achievement } = require('../models/Achievement')
const { Mission } = require('../models/Mission')
const { AvatarTemplate } = require('../models/AvatarTemplate')
const { DailyChallenge } = require('../models/DailyChallenge')
const { STEMFunFact } = require('../models/STEMFunFact')
const { Village } = require('../models/Village')

async function seedData({ wipe = true } = {}) {
  if (wipe) {
    await Promise.all([
      User.deleteMany({}),
      Lesson.deleteMany({}),
      Quiz.deleteMany({}),
      Achievement.deleteMany({}),
      Mission.deleteMany({}),
      AvatarTemplate.deleteMany({}),
      DailyChallenge.deleteMany({}),
      STEMFunFact.deleteMany({}),
      Village.deleteMany({}),
    ])
  }

  const studentPasswordHash = await User.hashPassword('student123')
  const teacherPasswordHash = await User.hashPassword('teacher123')

  // Create avatar templates
  const avatars = await AvatarTemplate.create([
    {
      id: 'farmer',
      name: { en: 'Farmer', hi: 'किसान', mr: 'शेतकरी' },
      description: { en: 'Hard-working and connected to nature', hi: 'मेहनती और प्रकृति से जुड़ा', mr: 'परिश्रमी आणि निसर्गाशी जुडलेला' },
      type: 'farmer',
      icon: '👨‍🌾',
      color: '#8B7355',
      specialty: { en: 'Agriculture science', hi: 'कृषि विज्ञान', mr: 'कृषि विज्ञान' },
      bonusArea: 'forest',
      bonusPercentage: 15,
      traits: ['Hardworking', 'Practical', 'Green-minded'],
      availableFrom: 1,
      active: true,
    },
    {
      id: 'scientist',
      name: { en: 'Scientist', hi: 'वैज्ञानिक', mr: 'शास्त्रज्ञ' },
      type: 'scientist',
      icon: '👨‍🔬',
      color: '#4A90E2',
      specialty: { en: 'Biology & Chemistry', hi: 'जीव विज्ञान और रसायन विज्ञान', mr: 'जीवशास्त्र आणि रसायनशास्त्र' },
      bonusArea: 'castle',
      bonusPercentage: 15,
      availableFrom: 1,
      active: true,
    },
    {
      id: 'engineer',
      name: { en: 'Engineer', hi: 'इंजीनियर', mr: 'अभियंता' },
      type: 'engineer',
      icon: '👷',
      color: '#F5A623',
      specialty: { en: 'Physics & Engineering', hi: 'भौतिकी और इंजीनियरिंग', mr: 'भौतिकी आणि अभियांत्रिकी' },
      bonusArea: 'mountain',
      bonusPercentage: 15,
      availableFrom: 1,
      active: true,
    },
    {
      id: 'astronaut',
      name: { en: 'Astronaut', hi: 'अंतरिक्ष यात्री', mr: 'अंतरिक्ष यात्री' },
      type: 'astronaut',
      icon: '👨‍🚀',
      color: '#7B68EE',
      specialty: { en: 'Space & Technology', hi: 'अंतरिक्ष और प्रौद्योगिकी', mr: 'अंतरिक्ष आणि तंत्रज्ञान' },
      bonusArea: 'city',
      bonusPercentage: 15,
      availableFrom: 1,
      active: true,
    },
  ])
  const studentsList = [
    { name: 'Ashita Rathod', email: 'ashita@stemquest.com', xp: 180, progress: 92, quizScore: 19, avatar: 'scientist' },
    { name: 'Tanmyee Chandajkar', email: 'tanmyee@stemquest.com', xp: 170, progress: 88, quizScore: 18, avatar: 'engineer' },
    { name: 'Venkatesh Machanwar', email: 'venkatesh@stemquest.com', xp: 165, progress: 85, quizScore: 17, avatar: 'farmer' },
    { name: 'Vaibhav Paike', email: 'vaibhav@stemquest.com', xp: 150, progress: 80, quizScore: 16, avatar: 'astronaut' },
    { name: 'Bhakti Jadhav', email: 'bhakti@stemquest.com', xp: 145, progress: 78, quizScore: 15, avatar: 'scientist' },
    { name: 'Rudrayani Delmade', email: 'rudrayani@stemquest.com', xp: 140, progress: 75, quizScore: 15, avatar: 'farmer' },
    { name: 'Shrija Bodhankar', email: 'shrija@stemquest.com', xp: 130, progress: 72, quizScore: 14, avatar: 'engineer' },
    { name: 'Manasvi Udawant', email: 'manasvi@stemquest.com', xp: 120, progress: 68, quizScore: 13, avatar: 'astronaut' },
  ]

  const studentsCreated = await User.create(
    studentsList.map((s) => ({
      name: s.name,
      email: s.email,
      role: 'student',
      passwordHash: studentPasswordHash,
      profile: { grade: 7, language: 'en', avatarTemplateId: s.avatar },
      gamification: {
        xp: s.xp,
        coins: Math.floor(s.xp / 10),
        level: Math.max(1, Math.floor(s.xp / 100) + 1),
        streakDays: Math.floor(Math.random() * 5),
        lastActiveDate: '2026-06-03',
        lastStreakCheckDate: '2026-06-03',
        badges: ['starter'],
        completedMissions: [],
        completedDailyChallenges: [],
        lessonsCompleted: Math.floor(s.progress / 10),
      },
    })),
  )

  // Create villages for each student
  for (const student of studentsCreated) {
    const village = new Village({
      userId: student._id,
      name: `${student.name}'s Village`,
      description: 'A small village with great potential',
      populationCount: 15,
      happiness: 60,
    })
    await village.save()
    student.villageId = village._id
    await student.save()
  }

  // Create demo teachers
  const teacher1 = await User.create({
    name: 'Jayshree Wadje',
    email: 'jayshree@stemquest.com',
    role: 'teacher',
    passwordHash: teacherPasswordHash,
    profile: { language: 'en' },
  })

  const teacher2 = await User.create({
    name: 'Manisha Manjramkar',
    email: 'manisha@stemquest.com',
    role: 'teacher',
    passwordHash: teacherPasswordHash,
    profile: { language: 'en' },
  })

  // Create multiple quizzes
  const quizzes = await Quiz.create([
    {
      subject: 'math',
      gradeMin: 6,
      gradeMax: 8,
      difficulty: 'easy',
      slug: 'fractions-basics',
      title: { en: 'Fractions (Basics)', hi: 'भिन्न (बेसिक्स)', mr: 'भिन्न (मूलभूत)' },
      questions: [
        {
          prompt: {
            en: 'If you eat 3 pieces out of 8 equal pieces, what fraction did you eat?',
            hi: 'यदि आप 8 बराबर हिस्सों में से 3 खाते हैं, तो आपने कौन सा भिन्न खाया?',
            mr: '8 समान भागांपैकी 3 खाल्ले तर कोणता भिन्न?',
          },
          choices: { en: ['3/8', '8/3', '3/5', '5/3'], hi: ['3/8', '8/3', '3/5', '5/3'], mr: ['3/8', '8/3', '3/5', '5/3'] },
          answerIndex: 0,
          explanation: { en: 'You ate 3 parts out of 8 total parts.', hi: 'आपने कुल 8 में से 3 हिस्से खाए।', mr: 'एकूण 8 पैकी 3 भाग खाल्ले.' },
          difficulty: 'easy',
          skillTag: 'fractions',
        },
        {
          prompt: { en: 'Which is bigger: 1/2 or 1/4?', hi: 'कौन बड़ा है: 1/2 या 1/4?', mr: 'कोण मोठे: 1/2 किंवा 1/4?' },
          choices: { en: ['1/2', '1/4', 'They are equal', 'Cannot say'], hi: ['1/2', '1/4', 'समान हैं', 'नहीं कह सकते'], mr: ['1/2', '1/4', 'समान आहेत', 'सांगता येत नाही'] },
          answerIndex: 0,
          explanation: { en: 'Half is bigger than quarter.', hi: 'आधा चौथाई से बड़ा है।', mr: 'अर्धा पावपेक्षा मोठे आहे.' },
          difficulty: 'easy',
          skillTag: 'compare-fractions',
        },
        {
          prompt: { en: 'What is 1/2 + 1/2?', hi: '1/2 + 1/2 क्या है?', mr: '1/2 + 1/2 काय आहे?' },
          choices: { en: ['1', '2/4', '1/4', '2'], hi: ['1', '2/4', '1/4', '2'], mr: ['1', '2/4', '1/4', '2'] },
          answerIndex: 0,
          explanation: { en: 'Half plus half equals a whole.', hi: 'आधा प्लस आधा एक पूरा बनाता है।', mr: 'अर्धा अधिक अर्धा संपूर्ण होतो.' },
          difficulty: 'easy',
          skillTag: 'fraction-addition',
        },
        {
          prompt: { en: 'If a pizza has 8 slices and you eat 2, what fraction remains?', hi: 'अगर पिज्जा में 8 स्लाइस हैं और आप 2 खाते हैं, तो कितना भिन्न बचा?', mr: 'पिज्जामध्ये 8 स्लाइस असून तुम्ही 2 खाल्ले तर किती भिन्न उरते?' },
          choices: { en: ['6/8', '2/8', '8/2', '4/4'], hi: ['6/8', '2/8', '8/2', '4/4'], mr: ['6/8', '2/8', '8/2', '4/4'] },
          answerIndex: 0,
          explanation: { en: 'You ate 2 out of 8, so 6 out of 8 remain.', hi: 'आपने 8 में से 2 खाए, इसलिए 8 में से 6 बचे।', mr: 'तुम्ही 8 पैकी 2 खाल्ले, म्हणून 8 पैकी 6 उरले.' },
          difficulty: 'easy',
          skillTag: 'fractions',
        },
        {
          prompt: { en: 'Which fraction is equivalent to 2/4?', hi: 'कौन सा भिन्न 2/4 के बराबर है?', mr: 'कोणता भिन्न 2/4 सारखा आहे?' },
          choices: { en: ['1/2', '3/4', '1/4', '4/8'], hi: ['1/2', '3/4', '1/4', '4/8'], mr: ['1/2', '3/4', '1/4', '4/8'] },
          answerIndex: 0,
          explanation: { en: '2/4 simplifies to 1/2.', hi: '2/4 को 1/2 तक सरल किया जा सकता है।', mr: '2/4 हे 1/2 पर्यंत सोपे केले जाते.' },
          difficulty: 'easy',
          skillTag: 'equivalent-fractions',
        },
      ],
      xpReward: 50,
      coinReward: 15,
      published: true,
    },
    {
      subject: 'science',
      gradeMin: 6,
      gradeMax: 8,
      difficulty: 'easy',
      slug: 'forces-motion',
      title: { en: 'Forces & Motion', hi: 'बल और गति', mr: 'बल आणि गती' },
      questions: [
        {
          prompt: { en: 'What is a force?', hi: 'बल क्या है?', mr: 'बल काय आहे?' },
          choices: { en: ['A push or pull', 'Speed', 'Distance', 'Mass'], hi: ['धक्का या खींच', 'गति', 'दूरी', 'द्रव्यमान'], mr: ['ढकलणे किंवा ओढणे', 'गती', 'अंतर', 'वस्तुमान'] },
          answerIndex: 0,
          explanation: { en: 'Force is a push or pull that causes motion.', hi: 'बल एक धक्का या खींच है जो गति का कारण बनती है।', mr: 'बल हे ढकलणे किंवा ओढणे आहे ज्याचा गतीचा कारण होतो.' },
          difficulty: 'easy',
          skillTag: 'force',
        },
        {
          prompt: { en: 'Which is an example of friction?', hi: 'घर्षण का कौन सा उदाहरण है?', mr: 'घर्षणाचे कोणते उदाहरण आहे?' },
          choices: { en: ['Brakes stopping a cycle', 'A thrown ball in air', 'Water flowing', 'Light traveling'], hi: ['साइकिल को रोकना', 'हवा में फेंकी गई गेंद', 'पानी बहना', 'प्रकाश यात्रा'], mr: ['सायकल थांबवणे', 'हवेत फेकलेली चेंडू', 'पाणी वाहणे', 'प्रकाश प्रवास'] },
          answerIndex: 0,
          explanation: { en: 'Friction opposes motion between surfaces.', hi: 'घर्षण सतहों के बीच गति का विरोध करता है।', mr: 'घर्षण पृष्ठभागांमध्ये गतीला विरोध करते.' },
          difficulty: 'easy',
          skillTag: 'friction',
        },
        {
          prompt: { en: 'What happens when you push something?', hi: 'जब आप किसी चीज को धकेलते हैं तो क्या होता है?', mr: 'जर तुम काहीतरी ढकलले तर काय होते?' },
          choices: { en: ['It may move', 'It always stays still', 'It disappears', 'It grows bigger'], hi: ['यह हिल सकता है', 'यह हमेशा स्थिर रहता है', 'यह गायब हो जाता है', 'यह बड़ा हो जाता है'], mr: ['हे हालते शकते', 'हे नेहमी स्थिर राहते', 'हे अदृश्य होते', 'हे मोठे होते'] },
          answerIndex: 0,
          explanation: { en: 'A push (force) can cause an object to move.', hi: 'एक धक्का (बल) किसी वस्तु को हिलाने का कारण बन सकता है।', mr: 'ढकलणे (बल) वस्तूला हलते शकते.' },
          difficulty: 'easy',
          skillTag: 'force-motion',
        },
        {
          prompt: { en: 'Which force slows down moving objects?', hi: 'कौन सा बल गतिमान वस्तुओं को धीमा करता है?', mr: 'कोणता बल गतिमान वस्तूंना धीमे करते?' },
          choices: { en: ['Friction', 'Pushing', 'Gravity', 'Speed'], hi: ['घर्षण', 'धक्का देना', 'गुरुत्वाकर्षण', 'गति'], mr: ['घर्षण', 'ढकलणे', 'गुरुत्वाकर्षण', 'गती'] },
          answerIndex: 0,
          explanation: { en: 'Friction is a force that opposes and slows motion.', hi: 'घर्षण एक बल है जो गति को रोकता और धीमा करता है।', mr: 'घर्षण हे गतीला विरोध करणारे व धीमे करणारे बल आहे.' },
          difficulty: 'easy',
          skillTag: 'friction',
        },
        {
          prompt: { en: 'What is the SI unit of force?', hi: 'बल की SI इकाई क्या है?', mr: 'बलाची SI एकक काय आहे?' },
          choices: { en: ['Newton', 'Joule', 'Watt', 'Meter'], hi: ['न्यूटन', 'जूल', 'वाट', 'मीटर'], mr: ['न्यूटन', 'जूल', 'वाट', 'मीटर'] },
          answerIndex: 0,
          explanation: { en: 'The Newton (N) is the SI unit of force.', hi: 'न्यूटन (N) बल की SI इकाई है।', mr: 'न्यूटन (N) बलाची SI एकक आहे.' },
          difficulty: 'easy',
          skillTag: 'force-units',
        },
      ],
      xpReward: 40,
      coinReward: 12,
      published: true,
    },
    {
      subject: 'science',
      gradeMin: 6,
      gradeMax: 8,
      difficulty: 'easy',
      slug: 'human-body',
      title: { en: 'The Human Body', hi: 'मानव शरीर', mr: 'मानव शरीर' },
      questions: [
        {
          prompt: { en: 'How many bones are in the human body?', hi: 'मानव शरीर में कितनी हड्डियां हैं?', mr: 'मानव शरीरात किती हाड असतात?' },
          choices: { en: ['206', '150', '300', '100'], hi: ['206', '150', '300', '100'], mr: ['206', '150', '300', '100'] },
          answerIndex: 0,
          explanation: { en: 'An adult human has 206 bones.', hi: 'एक वयस्क मानव के पास 206 हड्डियां होती हैं।', mr: 'प्रौढ मानवाकडे 206 हाड असतात.' },
          difficulty: 'easy',
          skillTag: 'human-anatomy',
        },
        {
          prompt: { en: 'What does the heart do?', hi: 'हृदय क्या करता है?', mr: 'हृदय काय करते?' },
          choices: { en: ['Pumps blood', 'Digests food', 'Produces oxygen', 'Stores energy'], hi: ['खून पंप करता है', 'भोजन पचाता है', 'ऑक्सीजन बनाता है', 'ऊर्जा संग्रहीत करता है'], mr: ['रक्त पंप करते', 'अन्न पचवते', 'ऑक्सिजन तयार करते', 'ऊर्जा साठवते'] },
          answerIndex: 0,
          explanation: { en: 'The heart pumps blood throughout the body.', hi: 'दिल पूरे शरीर में खून पंप करता है।', mr: 'हृदय संपूर्ण शरीरामध्ये रक्त पंप करते.' },
          difficulty: 'easy',
          skillTag: 'organs',
        },
      ],
      xpReward: 35,
      coinReward: 10,
      published: true,
    },
    {
      subject: 'science',
      gradeMin: 6,
      gradeMax: 8,
      difficulty: 'easy',
      slug: 'plants-photosynthesis',
      title: { en: 'Plants & Photosynthesis', hi: 'पौधे और प्रकाश संश्लेषण', mr: 'रोपे आणि प्रकाशसंश्लेषण' },
      questions: [
        {
          prompt: { en: 'What is photosynthesis?', hi: 'प्रकाश संश्लेषण क्या है?', mr: 'प्रकाशसंश्लेषण काय आहे?' },
          choices: { en: ['Process where plants make food from sunlight', 'When plants die', 'Plant movement', 'Water absorption'], hi: ['प्रक्रिया जहां पौधे सूरज की रोशनी से भोजन बनाते हैं', 'जब पौधे मर जाते हैं', 'पौधे की गति', 'पानी का अवशोषण'], mr: ['प्रक्रिया ज्या मध्ये रोपे सूर्यप्रकाशातून अन्न बनवतात', 'जेव्हा रोपे मरतात', 'रोपाची गती', 'पाण्याचे शोषण'] },
          answerIndex: 0,
          explanation: { en: 'Photosynthesis is how plants produce food using sunlight.', hi: 'प्रकाश संश्लेषण वह है कि कैसे पौधे सूरज की रोशनी का उपयोग करके भोजन उत्पादित करते हैं।', mr: 'प्रकाशसंश्लेषण हे रोपे सूर्यप्रकाशाचा उपयोग करून अन्न तयार करतात.' },
          difficulty: 'easy',
          skillTag: 'photosynthesis',
        },
      ],
      xpReward: 30,
      coinReward: 9,
      published: true,
    },
    {
      subject: 'logic',
      gradeMin: 6,
      gradeMax: 8,
      difficulty: 'easy',
      slug: 'logic-puzzles-1',
      title: { en: 'Logic Puzzles', hi: 'तार्किक पहेली', mr: 'तार्किक कोडे' },
      questions: [
        {
          prompt: { en: 'If 2+2=4, then 2+3=?', hi: 'अगर 2+2=4, तो 2+3=?', mr: 'जर 2+2=4, तर 2+3=?' },
          choices: { en: ['5', '6', '4', '3'], hi: ['5', '6', '4', '3'], mr: ['5', '6', '4', '3'] },
          answerIndex: 0,
          explanation: { en: 'Basic arithmetic: 2+3 equals 5.', hi: 'बुनियादी अंकगणित: 2+3 बराबर 5।', mr: 'मूलभूत अंकगणित: 2+3 समान 5.' },
          difficulty: 'easy',
          skillTag: 'arithmetic',
        },
        {
          prompt: { en: 'What comes next: 2, 4, 6, ?', hi: 'आगे क्या आता है: 2, 4, 6, ?', mr: 'पुढे काय येते: 2, 4, 6, ?' },
          choices: { en: ['8', '7', '10', '5'], hi: ['8', '7', '10', '5'], mr: ['8', '7', '10', '5'] },
          answerIndex: 0,
          explanation: { en: 'This is a sequence of even numbers. Each increases by 2.', hi: 'यह सम संख्याओं का एक क्रम है। प्रत्येक 2 से बढ़ता है।', mr: 'हे सम संख्यांचा क्रम आहे. प्रत्येक 2 ने वाढतो.' },
          difficulty: 'easy',
          skillTag: 'sequences',
        },
      ],
      xpReward: 25,
      coinReward: 8,
      published: true,
    },
  ])

  await Lesson.create([
    {
      subject: 'math',
      gradeMin: 6,
      gradeMax: 8,
      difficulty: 'easy',
      slug: 'fractions-treasure-hunt',
      title: { en: 'Fractions Treasure Hunt', hi: 'भिन्न खजाना खोज', mr: 'भिन्न खजिना शोध' },
      body: {
        en: 'Fractions represent parts of a whole.\n\n1/2 means 1 part out of 2 equal parts.\n3/4 means 3 parts out of 4 equal parts.\n\nQuick check:\nIf you cut a chapati into 8 equal pieces and eat 3 pieces, you ate 3/8.\n\nAddition of Fractions:\n1/2 + 1/2 = 2/2 = 1 (whole)\n1/3 + 1/3 = 2/3\n\nCommon Denominator:\nWhen adding 1/2 + 1/4, find common denominator:\n1/2 = 2/4, so 2/4 + 1/4 = 3/4',
        hi: 'भिन्न पूरे का हिस्सा दर्शाते हैं।\n\n1/2 का मतलब 2 बराबर हिस्सों में से 1 हिस्सा।\n3/4 का मतलब 4 बराबर हिस्सों में से 3 हिस्से।\n\nजल्दी जाँच:\nअगर आप रोटी को 8 बराबर हिस्सों में काटें और 3 खाएँ, तो आपने 3/8 खाया।\n\nभिन्नों का जोड़:\n1/2 + 1/2 = 2/2 = 1 (पूरा)\n1/3 + 1/3 = 2/3\n\nसार्व हर:\n1/2 + 1/4 जोड़ते समय, सार्व हर खोजें:\n1/2 = 2/4, तो 2/4 + 1/4 = 3/4',
        mr: 'भिन्न म्हणजे संपूर्णाचा भाग.\n\n1/2 म्हणजे 2 समान भागांपैकी 1.\n3/4 म्हणजे 4 समान भागांपैकी 3.\n\nजलद तपासणी:\nपोळी 8 भागांत कापून 3 भाग खाल्ले तर 3/8.\n\nभिन्नांचा वर्धन:\n1/2 + 1/2 = 2/2 = 1 (संपूर्ण)\n1/3 + 1/3 = 2/3\n\nसामान्य भाजक:\n1/2 + 1/4 जोडताना, सामान्य भाजक शोधा:\n1/2 = 2/4, म्हणून 2/4 + 1/4 = 3/4',
      },
      estMinutes: 10,
      quizId: quizzes[0]._id,
      tags: ['fractions', 'basics', 'addition'],
      published: true,
    },
    {
      subject: 'science',
      gradeMin: 6,
      gradeMax: 8,
      difficulty: 'easy',
      slug: 'forces-motion-lesson',
      title: { en: 'Forces & Motion', hi: 'बल और गति', mr: 'बल आणि गती' },
      body: {
        en: 'A force is a push or pull.\n\nExamples:\n- Pushing a cart\n- Pulling a rope\n- Kicking a ball\n\nFriction is a force that opposes motion.\n\nTypes of Friction:\n1. Static Friction - keeps objects at rest\n2. Kinetic Friction - opposes moving objects\n\nNewton\'s First Law:\nAn object at rest stays at rest, and an object in motion stays in motion unless acted upon by a force.\n\nNewton\'s Second Law:\nForce = Mass × Acceleration (F = ma)',
        hi: 'बल एक धक्का या खींच है।\n\nउदाहरण:\n- गाड़ी धक्का देना\n- रस्सी खींचना\n- गेंद को लात मारना\n\nघर्षण गति का विरोध करने वाला बल है।\n\nघर्षण के प्रकार:\n1. स्थिर घर्षण - वस्तुओं को आराम में रखता है\n2. गतिज घर्षण - गतिमान वस्तुओं का विरोध करता है\n\nन्यूटन का प्रथम नियम:\nआराम में एक वस्तु आराम में रहती है, और गति में एक वस्तु गति में रहती है जब तक उस पर कोई बल कार्य नहीं करता।\n\nन्यूटन का दूसरा नियम:\nबल = द्रव्यमान × त्वरण (F = ma)',
        mr: 'बल म्हणजे ढकलणे किंवा ओढणे.\n\nउदाहरण:\n- गाडी ढकलणे\n- दोरी ओढणे\n- चेंडू लाथ मारणे\n\nघर्षण हे गतीला विरोध करणारे बल आहे.\n\nघर्षणाचे प्रकार:\n1. स्थिर घर्षण - वस्तूंना विश्रांती मध्ये ठेवते\n2. गतिज घर्षण - गतिमान वस्तूंला विरोध करते\n\nन्यूटनचा पहिला नियम:\nविश्रांती मध्ये एक वस्तू विश्रांती मध्ये राहते, आणि गती मध्ये एक वस्तू गती मध्ये राहते जोपर्यंत त्यावर बल कार्य करत नाही.\n\nन्यूटनचा दूसरा नियम:\nबल = वस्तुमान × प्रवेग (F = ma)',
      },
      estMinutes: 12,
      quizId: quizzes[1]._id,
      tags: ['force', 'motion', 'physics'],
      published: true,
    },
    {
      subject: 'science',
      gradeMin: 6,
      gradeMax: 8,
      difficulty: 'easy',
      slug: 'human-body-systems',
      title: { en: 'The Human Body Systems', hi: 'मानव शरीर के तंत्र', mr: 'मानव शरीराची व्यवस्था' },
      body: {
        en: 'The human body has several important systems:\n\n1. Skeletal System:\n- Made of 206 bones\n- Provides structure and support\n- Protects organs\n\n2. Circulatory System:\n- Heart pumps blood\n- Blood carries oxygen\n- Reaches every part of the body\n\n3. Respiratory System:\n- Lungs take in oxygen\n- Remove carbon dioxide\n- You breathe air in and out\n\n4. Digestive System:\n- Breaks down food\n- Extracts nutrients\n- Absorbs food into blood',
        hi: 'मानव शरीर के कई महत्वपूर्ण तंत्र हैं:\n\n1. कंकाल तंत्र:\n- 206 हड्डियों से बना है\n- संरचना और समर्थन प्रदान करता है\n- अंगों की सुरक्षा करता है\n\n2. परिसंचरण तंत्र:\n- दिल खून पंप करता है\n- खून ऑक्सीजन ले जाता है\n- शरीर के हर हिस्से तक पहुंचता है\n\n3. श्वसन तंत्र:\n- फेफड़े ऑक्सीजन लेते हैं\n- कार्बन डाइऑक्साइड को हटाते हैं\n- आप हवा को अंदर और बाहर निकालते हैं\n\n4. पाचन तंत्र:\n- भोजन को तोड़ता है\n- पोषक तत्वों को निकालता है\n- भोजन को खून में अवशोषित करता है',
        mr: 'मानव शरीराला अनेक महत्वाचे तंत्र आहेत:\n\n1. हाडांची व्यवस्था:\n- 206 हाडांनी बनलेली आहे\n- संरचना आणि समर्थन प्रदान करते\n- अवयवांची सुरक्षा करते\n\n2. रक्ताभिसरण तंत्र:\n- हृदय रक्त पंप करते\n- रक्त ऑक्सिजन वाहून जाते\n- शरीराच्या प्रत्येक भागात पोहचते\n\n3. श्वसन तंत्र:\n- फुप्फुसे ऑक्सिजन घेतात\n- कार्बन डायऑक्साइड काढून टाकतात\n- तुम्ही हवा आत आणि बाहेर काढता\n\n4. पाचन तंत्र:\n- अन्न तोडतो\n- पोषक घटक काढून टाकतो\n- अन्न रक्तामध्ये शोषून घेतो',
      },
      estMinutes: 11,
      quizId: quizzes[2]._id,
      tags: ['human-body', 'anatomy', 'biology'],
      published: true,
    },
    {
      subject: 'science',
      gradeMin: 6,
      gradeMax: 8,
      difficulty: 'easy',
      slug: 'plants-growth',
      title: { en: 'Plants & Photosynthesis', hi: 'पौधे और प्रकाश संश्लेषण', mr: 'रोपे आणि प्रकाशसंश्लेषण' },
      body: {
        en: 'What are Plants?\n- Living organisms that grow from seeds\n- Need sunlight, water, and soil to grow\n- Green color comes from chlorophyll\n\nPhotosynthesis:\n- Process where plants make food from sunlight\n- Equation: 6CO2 + 6H2O + Light → C6H12O6 + 6O2\n- Happens in leaves\n- Releases oxygen we breathe\n\nParts of a Plant:\n1. Roots - absorb water and nutrients\n2. Stem - transports water and nutrients\n3. Leaves - make food through photosynthesis\n4. Flowers - reproduction\n\nTypes of Plants:\n- Herbs (small plants)\n- Shrubs (medium plants)\n- Trees (large plants)\n- Crops (plants we eat)',
        hi: 'पौधे क्या हैं?\n- जीवित जीव जो बीज से बढ़ते हैं\n- बढ़ने के लिए धूप, पानी और मिट्टी की जरूरत है\n- हरा रंग क्लोरोफिल से आता है\n\nप्रकाश संश्लेषण:\n- प्रक्रिया जहां पौधे सूरज की रोशनी से भोजन बनाते हैं\n- समीकरण: 6CO2 + 6H2O + प्रकाश → C6H12O6 + 6O2\n- पत्तियों में होता है\n- हम जिस ऑक्सीजन को सांस लेते हैं वह निकलती है\n\nपौधे के भाग:\n1. जड़ें - पानी और पोषक तत्वों को अवशोषित करती हैं\n2. तना - पानी और पोषक तत्वों को ले जाता है\n3. पत्तियां - प्रकाश संश्लेषण के माध्यम से भोजन बनाती हैं\n4. फूल - प्रजनन\n\nपौधों के प्रकार:\n- जड़ी बूटी (छोटे पौधे)\n- झाड़ियां (मध्यम पौधे)\n- पेड़ (बड़े पौधे)\n- फसलें (पौधे जो हम खाते हैं)',
        mr: 'रोपे काय आहेत?\n- जीवन्त जीव जे बियाणांपासून वाढतात\n- वाढण्यासाठी सूर्यप्रकाश, पाणी आणि मातीची गरज आहे\n- हरा रंग क्लोरोफिलमधून आतो\n\nप्रकाशसंश्लेषण:\n- प्रक्रिया ज्या मध्ये रोपे सूर्यप्रकाशातून अन्न बनवतात\n- समीकरण: 6CO2 + 6H2O + प्रकाश → C6H12O6 + 6O2\n- पानांमध्ये होते\n- आपण ज्या ऑक्सिजनला श्वास घेतो ती बाहेर येते\n\nरोपाचे भाग:\n1. मुळे - पाणी आणि पोषक घटक शोषून घेतात\n2. खोड - पाणी आणि पोषक घटक वाहून जातात\n3. पाने - प्रकाशसंश्लेषणाद्वारे अन्न बनवतात\n4. फूल - प्रजनन\n\nरोपांचे प्रकार:\n- औषधी रोप (लहान रोपे)\n- झुंजू (मध्यम रोपे)\n- झाडे (मोठी रोपे)\n- पिके (रोपे जे आपण खातो)',
      },
      estMinutes: 11,
      quizId: quizzes[3]._id,
      tags: ['photosynthesis', 'plants', 'biology'],
      published: true,
    },
  ])

  await Achievement.create([
    {
      code: 'starter',
      title: { en: 'Starter Badge', hi: 'स्टार्टर बैज', mr: 'स्टार्टर बॅज' },
      description: { en: 'Complete your first activity.', hi: 'अपनी पहली गतिविधि पूरी करें।', mr: 'तुमची पहिली कृती पूर्ण करा.' },
      icon: 'badge-star',
      rule: { type: 'xp', threshold: 10 },
      xpBonus: 10,
      coinBonus: 5,
      active: true,
    },
    {
      code: 'streak-3',
      title: { en: '3-Day Streak', hi: '3-दिन स्ट्रिक', mr: '3-दिवस स्ट्रिक' },
      description: { en: 'Learn 3 days in a row.', hi: 'लगातार 3 दिन सीखें।', mr: 'सलग 3 दिवस शिका.' },
      icon: 'badge-fire',
      rule: { type: 'streak', threshold: 3 },
      xpBonus: 20,
      coinBonus: 10,
      active: true,
    },
    {
      code: 'math-champion',
      title: { en: 'Math Champion', hi: 'गणित चैंपियन', mr: 'गणित चॅम्पियन' },
      description: { en: 'Score 100% on a quiz.', hi: 'किसी क्विज़ पर 100% स्कोर करें।', mr: 'कोणत्याही क्विझ़वर 100% स्कोर करा.' },
      icon: 'badge-math',
      rule: { type: 'quizScore', threshold: 100 },
      xpBonus: 50,
      coinBonus: 25,
      active: true,
    },
  ])

  // Create missions for adventure areas
  await Mission.create([
    {
      slug: 'water-shortage-science',
      title: { en: 'Water Shortage Crisis', hi: 'जल संकट', mr: 'जल संकट' },
      description: { en: 'Solve the village water shortage using science', hi: 'विज्ञान का उपयोग करके गांव के जल संकट को हल करें', mr: 'विज्ञान वापरून गावातील जल संकटाचे निराकरण करा' },
      story: { en: 'Your village faces a terrible drought. The well has dried up and crops are wilting. You must use science to find a solution!', hi: 'आपके गांव में भयानक सूखा है। कुआं सूख गया है और फसलें मुरझा रही हैं। आपको समाधान खोजने के लिए विज्ञान का उपयोग करना चाहिए!', mr: 'तुमच्या गावात भयानक दुष्काळ आहे. विहिर सुकली आहे आणि पिकं मुरझत आहेत. समाधान शोधण्यासाठी तुम्हाला विज्ञान वापरावे लागेल!' },
      problemStatement: { en: 'Learn about water sources and conservation techniques', hi: 'जल स्रोत और संरक्षण तकनीकों के बारे में जानें', mr: 'जल स्रोत आणि संरक्षण तंत्रांबद्दल जाणून घ्या' },
      area: 'forest',
      difficulty: 1,
      xpReward: 100,
      coinReward: 50,
      questions: [
        {
          id: 'wq1',
          type: 'mcq',
          text: { en: 'What is the main source of fresh water?', hi: 'मीठे पानी का मुख्य स्रोत क्या है?', mr: 'गोड पाण्याचा मुख्य स्रोत काय आहे?' },
          options: [
            { label: { en: 'Rivers and Lakes', hi: 'नदियाँ और झीलें', mr: 'नद्या आणि तलाव' }, isCorrect: true },
            { label: { en: 'Ocean', hi: 'समुद्र', mr: 'समुद्र' }, isCorrect: false },
            { label: { en: 'Underground only', hi: 'केवल भूमिगत', mr: 'फक्त भूमिगत' }, isCorrect: false },
            { label: { en: 'Rain only', hi: 'केवल बारिश', mr: 'फक्त पाऊस' }, isCorrect: false },
          ],
          explanation: { en: 'Rivers and lakes are the primary sources of fresh water.', hi: 'नदियाँ और झीलें मीठे पानी के प्राथमिक स्रोत हैं।', mr: 'नद्या आणि तलाव हे गोड पाण्याचे प्राथमिक स्रोत आहेत.' },
        },
        {
          id: 'wq2',
          type: 'shortAnswer',
          text: { en: 'Name one water conservation technique', hi: 'एक जल संरक्षण तकनीक का नाम बताएं', mr: 'एक जल संरक्षण तंत्र नाव द्या' },
          correctAnswer: 'rainwater harvesting',
          explanation: { en: 'Rainwater harvesting is a common water conservation method.', hi: 'वर्षा जल संचयन एक सामान्य जल संरक्षण विधि है।', mr: 'पावसाचे पाणी संचयन हे एक सामान्य जल संरक्षण पद्धत आहे.' },
        },
      ],
      solutionSteps: [
        { en: 'Understand water cycle', hi: 'जल चक्र को समझें', mr: 'जल चक्र समजून घ्या' },
        { en: 'Learn about groundwater', hi: 'भूजल के बारे में जानें', mr: 'भूजलाबद्दल जाणून घ्या' },
        { en: 'Implement rainwater harvesting', hi: 'वर्षा जल संचयन लागू करें', mr: 'पावसाचे पाणी संचयन लागू करा' },
      ],
      funFact: { en: 'Earth is called the Blue Planet because 71% is water, but only 3% is fresh water!', hi: 'पृथ्वी को नीला ग्रह कहा जाता है क्योंकि 71% पानी है, लेकिन केवल 3% मीठा पानी है!', mr: 'पृथ्वीला नीला ग्रह म्हणतात कारण 71% पाणी आहे, परंतु फक्त 3% गोड पाणी आहे!' },
      requiredMissionsCompleted: [],
      unlocksAt: 1,
      active: true,
    },
    {
      slug: 'crop-math-mission',
      title: { en: 'Crop Harvest Mathematics', hi: 'फसल कटाई गणित', mr: 'पीक कापणी गणित' },
      description: { en: 'Use math to plan the perfect harvest', hi: 'सही कटाई की योजना बनाने के लिए गणित का उपयोग करें', mr: 'परिपूर्ण कापणीची योजना करण्यासाठी गणित वापरा' },
      story: { en: 'The farmer needs help calculating the best time and quantity for harvest. Mathematics is the key!', hi: 'किसान को कटाई के लिए सबसे अच्छा समय और मात्रा की गणना करने में मदद चाहिए। गणित ही कुंजी है!', mr: 'शेतकर्याला कापणीसाठी सर्वोत्तम वेळ आणि प्रमाण मोजण्यास मदत हवी आहे. गणित हीच कुंजी आहे!' },
      problemStatement: { en: 'Calculate harvest quantities and plan planting schedules', hi: 'कटाई की मात्रा की गणना करें और रोपण कार्यक्रम की योजना बनाएं', mr: 'कापणीची मात्रा मोजा आणि रोपण वेळापत्रक योजना करा' },
      area: 'forest',
      difficulty: 2,
      xpReward: 120,
      coinReward: 60,
      questions: [
        {
          id: 'cq1',
          type: 'mcq',
          text: { en: 'If a field has 5 rows of 20 plants each, how many plants total?', hi: 'यदि एक खेत में 5 पंक्तियों में 20 पौधे हैं, तो कुल कितने पौधे हैं?', mr: 'जर एका शेतात 5 पंक्तीत 20 रोपे असतील तर एकूण किती रोपे?' },
          options: [
            { label: { en: '100', hi: '100', mr: '100' }, isCorrect: true },
            { label: { en: '105', hi: '105', mr: '105' }, isCorrect: false },
            { label: { en: '95', hi: '95', mr: '95' }, isCorrect: false },
            { label: { en: '150', hi: '150', mr: '150' }, isCorrect: false },
          ],
          explanation: { en: '5 rows × 20 plants = 100 plants total.', hi: '5 पंक्ति × 20 पौधे = 100 पौधे कुल।', mr: '5 पंक्ती × 20 रोपे = 100 रोपे एकूण.' },
        },
        {
          id: 'cq2',
          type: 'numeric',
          text: { en: 'A farmer harvests 200 kg of wheat from 4 fields. How much per field?', hi: 'एक किसान 4 खेतों से 200 किग्रा गेहूं की कटाई करता है। प्रति खेत कितना?', mr: 'एक शेतकरी 4 शेतांमधून 200 किग्रा गहू कापतो. प्रति शेत किती?' },
          correctValue: 50,
          explanation: { en: '200 ÷ 4 = 50 kg per field.', hi: '200 ÷ 4 = 50 किग्रा प्रति खेत।', mr: '200 ÷ 4 = 50 किग्रा प्रति शेत.' },
        },
      ],
      solutionSteps: [
        { en: 'Count total plants using multiplication', hi: 'गुणा का उपयोग करके कुल पौधों की गणना करें', mr: 'गुणाकार वापरून एकूण रोपांची गणना करा' },
        { en: 'Calculate yield per field', hi: 'प्रति खेत उपज की गणना करें', mr: 'प्रति शेत उपज मोजा' },
        { en: 'Plan next seasons planting', hi: 'अगले सीजन की बुवाई की योजना बनाएं', mr: 'पुढील हंगामाच्या रोपणाची योजना करा' },
      ],
      funFact: { en: 'A single grain of rice can feed one person for one day!', hi: 'चावल का एक दाना एक व्यक्ति को एक दिन के लिए खिला सकता है!', mr: 'तांडुळाचा एक दाना एक व्यक्तीला एक दिन खाऊ शकतो!' },
      requiredMissionsCompleted: [],
      unlocksAt: 2,
      active: true,
    },
    {
      slug: 'medicine-mixtures',
      title: { en: 'Medicine Mixtures', hi: 'दवा मिश्रण', mr: 'औषध मिश्रण' },
      description: { en: 'Use chemistry to create healing remedies', hi: 'उपचारकारी उपाय बनाने के लिए रसायन विज्ञान का उपयोग करें', mr: 'उपचारक उपाय तयार करण्यासाठी रसायनशास्त्र वापरा' },
      story: { en: 'The village doctor needs your help preparing medicines. Chemistry knowledge is crucial!', hi: 'गांव के डॉक्टर को दवाएं तैयार करने में आपकी मदद चाहिए। रसायन विज्ञान का ज्ञान महत्वपूर्ण है!', mr: 'गावातील डॉक्टरला औषधे तयार करण्यास तुमची मदद हवी आहे. रसायनशास्त्र ज्ञान महत्वाचे आहे!' },
      problemStatement: { en: 'Combine ingredients safely to create medicinal compounds', hi: 'औषधीय यौगिक बनाने के लिए सुरक्षित रूप से सामग्री को जोड़ें', mr: 'औषधीय संयुगे तयार करण्यासाठी सुरक्षितपणे घटक एकत्र करा' },
      area: 'castle',
      difficulty: 3,
      xpReward: 150,
      coinReward: 75,
      questions: [
        {
          id: 'mq1',
          type: 'mcq',
          text: { en: 'What is the process of combining chemicals called?', hi: 'रसायनों को जोड़ने की प्रक्रिया को क्या कहा जाता है?', mr: 'रसायने एकत्र करण्याच्या प्रक्रियेला काय म्हणतात?' },
          options: [
            { label: { en: 'Mixing', hi: 'मिलाना', mr: 'मिश्रण' }, isCorrect: false },
            { label: { en: 'Reaction', hi: 'प्रतिक्रिया', mr: 'प्रतिक्रिया' }, isCorrect: true },
            { label: { en: 'Combustion', hi: 'दहन', mr: 'ज्वलन' }, isCorrect: false },
            { label: { en: 'Evaporation', hi: 'वाष्पीकरण', mr: 'वाष्पीभवन' }, isCorrect: false },
          ],
          explanation: { en: 'A chemical reaction is the process where chemicals combine and transform.', hi: 'रासायनिक प्रतिक्रिया वह प्रक्रिया है जहाँ रसायन मिलते हैं और बदलते हैं।', mr: 'रासायनिक प्रतिक्रिया ही प्रक्रिया आहे जेथे रसायने एकत्र येतात आणि परिवर्तित होतात.' },
        },
      ],
      solutionSteps: [
        { en: 'Learn basic chemistry safety', hi: 'बुनियादी रसायन विज्ञान सुरक्षा जानें', mr: 'मूलभूत रसायनशास्त्र सुरक्षा शिका' },
        { en: 'Understand chemical reactions', hi: 'रासायनिक प्रतिक्रियाओं को समझें', mr: 'रासायनिक प्रतिक्रिया समजून घ्या' },
        { en: 'Create medicinal compounds', hi: 'औषधीय यौगिक बनाएं', mr: 'औषधीय संयुगे तयार करा' },
      ],
      funFact: { en: 'Aspirin, one of the most used medicines, comes from willow bark!', hi: 'एस्पिरिन, सबसे अधिक उपयोग की जाने वाली दवा, विलो की छाल से आती है!', mr: 'एस्पिरिन, सर्वाधिक वापरलेली औषध, विलो सालीतून येते!' },
      requiredMissionsCompleted: [],
      unlocksAt: 3,
      active: true,
    },
  ])

  // Create daily challenge for today
  const today = new Date().toISOString().split('T')[0]
  await DailyChallenge.create({
    date: today,
    title: { en: 'Math Sprint', hi: 'गणित स्प्रिंट', mr: 'गणित स्प्रिंट' },
    description: { en: 'Solve a quick multiplication problem!', hi: 'एक त्वरित गुणा की समस्या हल करें!', mr: 'एक जलद गुणाकाराची समस्या सोडवा!' },
    content: { en: 'Use your multiplication skills to find the answer.', hi: 'उत्तर खोजने के लिए अपने गुणा कौशल का उपयोग करें।', mr: 'उत्तर शोधण्यासाठी तुमच्या गुणाकार कौशल्याचा वापर करा.' },
    question: { en: 'What is 25 × 4?', hi: '25 × 4 क्या है?', mr: '25 × 4 काय आहे?' },
    options: [
      { label: '100', isCorrect: true },
      { label: '104', isCorrect: false },
      { label: '96', isCorrect: false },
      { label: '120', isCorrect: false },
    ],
    correctAnswer: '100',
    explanation: { en: '25 × 4 = 100. Think of it as 25 × 2 × 2 = 50 × 2 = 100.', hi: '25 × 4 = 100. इसे 25 × 2 × 2 = 50 × 2 = 100 के रूप में सोचें।', mr: '25 × 4 = 100. हे 25 × 2 × 2 = 50 × 2 = 100 असे समजा.' },
    type: 'quick-math',
    difficulty: 1,
    xpReward: 20,
    coinReward: 10,
    streakMultiplier: 1.5,
  })

  // Create STEM fun facts
  await STEMFunFact.create([
    {
      title: { en: 'Water Facts', hi: 'जल तथ्य', mr: 'जल तथ्य' },
      content: { en: 'A single human brain uses about 20% of the body\'s total energy, yet it only weighs about 2% of body weight!', hi: 'एक मानव मस्तिष्क शरीर की कुल ऊर्जा का लगभग 20% उपयोग करता है, फिर भी वह शरीर के वजन का केवल 2% ही होता है!', mr: 'एक मानव मेंदू शरीराच्या एकूण उर्जेच्या सुमारे 20% वापरतो, तरीही तो शरीराच्या वजनाचा फक्त 2% आहे!' },
      category: 'science',
      difficulty: 2,
      tags: ['brain', 'health', 'interesting'],
    },
    {
      title: { en: 'Honey Facts', hi: 'शहद तथ्य', mr: 'मध तथ्य' },
      content: { en: 'Honey never spoils. Archaeologists have found 3,000-year-old honey in Egyptian tombs that was still edible!', hi: 'शहद कभी खराब नहीं होता। पुरातत्त्ववेत्ताओं ने मिस्र की कब्रों में 3,000 साल पुराना शहद पाया है जो अभी भी खाने योग्य था!', mr: 'मध कधीही खराब होत नाही. पुरातत्त्ववेत्त्यांना मिस्रच्या कबरांमध्ये 3,000 वर्षांचे मध सापडले आहे जे अजूनही खाण्यायोग्य होते!' },
      category: 'science',
      difficulty: 1,
      tags: ['honey', 'preservation', 'amazing'],
    },
    {
      title: { en: 'Music & Math', hi: 'संगीत और गणित', mr: 'संगीत आणि गणित' },
      content: { en: 'Music and mathematics are deeply connected. Musical notes follow mathematical ratios and frequencies!', hi: 'संगीत और गणित गहराई से जुड़े हुए हैं। संगीत नोट्स गणितीय अनुपात और आवृत्तियों का पालन करते हैं!', mr: 'संगीत आणि गणित गहनरित्या जुडलेले आहेत. संगीत नोट्स गणितीय गुणोत्तर आणि वारंवारता अनुसरण करतात!' },
      category: 'math',
      difficulty: 2,
      tags: ['music', 'frequency', 'patterns'],
    },
  ])

  return { students: studentsCreated, teachers: [teacher1, teacher2], student: studentsCreated[0], teacher: teacher1 }
}

module.exports = { seedData }

