(function(root){
'use strict';
const Q={
  "id": "speakout-a1-unit1-finale",
  "course": "speakout-a1",
  "title": "The Welcome Desk",
  "edition": "Speakout Third Edition A1",
  "section": "Unit 1 finale · Welcome!",
  "level": "A1",
  "pdf": "speakout-a1-unit1-finale.pdf",
  "coverImage": "assets/welcome-jobs.png",
  "compactBooklet": true,
  "finalHeading": "Welcome, friend!",
  "courseUrl": "../../speakout-a1-active-teach/index.html?book=sb&unit=1&page=16",
  "story": "You help at a welcome desk. Meet new people. Check names and numbers. Help with a lost thing. Then have a short conversation and write three very short messages. You can use made-up names and information.",
  "successMessage": "Welcome, friend! Your welcome desk is ready.",
  "outcomes": [
    "I can greet someone and say goodbye in a friendly way.",
    "I can give my name, country and nationality.",
    "I can ask and answer simple questions with be.",
    "I can name jobs and find details in a short text.",
    "I can understand names, spelling and numbers in a recording.",
    "I can ask someone to spell a name or repeat information.",
    "I can name common objects and use a/an, plurals and have/has.",
    "I can write an introduction, a lost post and a short reply."
  ],
  "stations": [
    {
      "name": "Meet the people",
      "description": "Jobs and nationalities",
      "story": "Who is at the welcome desk?",
      "clue": "Find French in Challenge 2. Take the first letter.",
      "letter": "F"
    },
    {
      "name": "Get to know them",
      "description": "Questions and a short text",
      "story": "Read about two new people.",
      "clue": "Find the city Rio in Challenge 4. Take the first letter.",
      "letter": "R"
    },
    {
      "name": "Check the information",
      "description": "Be and common objects",
      "story": "Help with people and things.",
      "clue": "Find Italy in Challenge 5. Take the first letter.",
      "letter": "I"
    },
    {
      "name": "Listen at reception",
      "description": "Names and questions",
      "story": "Listen carefully. Ask for help when you need it.",
      "clue": "Find Eduardo in Challenge 7. Take the first letter.",
      "letter": "E"
    },
    {
      "name": "Help a new friend",
      "description": "Bags and friendly words",
      "story": "Talk about things. Say hello and goodbye.",
      "clue": "Find Nice in Challenge 10. Take the first letter.",
      "letter": "N"
    },
    {
      "name": "Open the welcome desk",
      "description": "Talk and write",
      "story": "Have a short conversation. Help with a lost thing.",
      "clue": "Find Dara in Challenge 12. Take the first letter.",
      "letter": "D"
    }
  ],
  "tasks": [
    {
      "id": "01",
      "title": "Who is at work?",
      "type": "match",
      "image": "assets/welcome-jobs.png",
      "imageAlt": "A: a doctor with a patient. B: a taxi driver in a taxi. C: a teacher in a classroom. D: a waiter with two cups in a café.",
      "source": "1B Jobs; Vocabulary Bank p. 125",
      "instruction": "Look at pictures A–D. Match the jobs. Use each card once.",
      "bank": [
        {
          "value": "a teacher",
          "label": "a teacher"
        },
        {
          "value": "a waiter",
          "label": "a waiter"
        },
        {
          "value": "a doctor",
          "label": "a doctor"
        },
        {
          "value": "a taxi driver",
          "label": "a taxi driver"
        }
      ],
      "rows": [
        {
          "id": "A",
          "prompt": "Picture A",
          "accepted": [
            "a doctor"
          ],
          "explanation": "The doctor has a stethoscope and helps a patient."
        },
        {
          "id": "B",
          "prompt": "Picture B",
          "accepted": [
            "a taxi driver"
          ],
          "explanation": "The driver is at the wheel of a taxi."
        },
        {
          "id": "C",
          "prompt": "Picture C",
          "accepted": [
            "a teacher"
          ],
          "explanation": "The teacher is at the classroom board."
        },
        {
          "id": "D",
          "prompt": "Picture D",
          "accepted": [
            "a waiter"
          ],
          "explanation": "The waiter brings cups to people in a café."
        }
      ],
      "hint": "A: a patient. B: a taxi. C: a classroom. D: cups in a café."
    },
    {
      "id": "02",
      "title": "Countries and nationalities",
      "type": "bank",
      "source": "1A Countries and nationalities; Vocabulary Bank p. 125",
      "instruction": "Complete the messages. Use each card once.",
      "bank": [
        {
          "value": "Italian",
          "label": "Italian"
        },
        {
          "value": "Japanese",
          "label": "Japanese"
        },
        {
          "value": "Turkish",
          "label": "Turkish"
        },
        {
          "value": "French",
          "label": "French"
        }
      ],
      "rows": [
        {
          "id": "1",
          "prompt": "I’m from France. I’m ____.",
          "accepted": [
            "French"
          ],
          "explanation": "France is the country; French is the nationality."
        },
        {
          "id": "2",
          "prompt": "I’m from Japan. I’m ____.",
          "accepted": [
            "Japanese"
          ],
          "explanation": "Japan is the country; Japanese is the nationality."
        },
        {
          "id": "3",
          "prompt": "I’m from Turkey. I’m ____.",
          "accepted": [
            "Turkish"
          ],
          "explanation": "Turkey is the country; Turkish is the nationality."
        },
        {
          "id": "4",
          "prompt": "I’m from Italy. I’m ____.",
          "accepted": [
            "Italian"
          ],
          "explanation": "Italy is the country; Italian is the nationality."
        }
      ],
      "hint": "Country: I’m from France. Nationality: I’m French. Use a capital letter for both."
    },
    {
      "id": "03",
      "title": "A first conversation",
      "type": "choice",
      "source": "1A Be: I and you; Grammar Bank p. 92",
      "instruction": "Choose the words for the conversation.",
      "rows": [
        {
          "id": "1",
          "prompt": "Hello! I ____ Dara.",
          "accepted": [
            "am"
          ],
          "explanation": "Use am with I.",
          "options": [
            {
              "value": "is",
              "label": "is"
            },
            {
              "value": "am",
              "label": "am"
            },
            {
              "value": "are",
              "label": "are"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "____ you a student?",
          "accepted": [
            "Are"
          ],
          "explanation": "Start the question with Are you…?",
          "options": [
            {
              "value": "Am",
              "label": "Am"
            },
            {
              "value": "Is",
              "label": "Is"
            },
            {
              "value": "Are",
              "label": "Are"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Yes, I ____.",
          "accepted": [
            "am"
          ],
          "explanation": "The short answer is Yes, I am.",
          "options": [
            {
              "value": "am",
              "label": "am"
            },
            {
              "value": "are",
              "label": "are"
            },
            {
              "value": "is",
              "label": "is"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "____ are you from?",
          "accepted": [
            "Where"
          ],
          "explanation": "Where asks about a place.",
          "options": [
            {
              "value": "What",
              "label": "What"
            },
            {
              "value": "Where",
              "label": "Where"
            },
            {
              "value": "How",
              "label": "How"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Are you from the UK? No, ____. I’m from Italy.",
          "accepted": [
            "I’m not"
          ],
          "explanation": "The short answer is No, I’m not.",
          "options": [
            {
              "value": "I isn’t",
              "label": "I isn’t"
            },
            {
              "value": "I aren’t",
              "label": "I aren’t"
            },
            {
              "value": "I’m not",
              "label": "I’m not"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "You ____ in Room 2. Welcome!",
          "accepted": [
            "are"
          ],
          "explanation": "Use are with you.",
          "options": [
            {
              "value": "are",
              "label": "are"
            },
            {
              "value": "am",
              "label": "am"
            },
            {
              "value": "is",
              "label": "is"
            }
          ]
        }
      ],
      "hint": "I am / I’m. You are / you’re. Are you…? Yes, I am. No, I’m not."
    },
    {
      "id": "04",
      "title": "Read the welcome notes",
      "type": "choice",
      "source": "1B Read about people and two jobs",
      "instruction": "Read the new notes. Choose the answers.",
      "passage": "Lia: Hello! I’m from Brazil, from Rio. I’m a teacher from Monday to Friday. On Saturday and Sunday, I’m a singer in a café.\nOmar: Hi! I’m from the UK, from London. I’m a taxi driver. I’m a student at the welcome centre, too. My class is in Room 2.",
      "rows": [
        {
          "id": "1",
          "prompt": "Lia is from ____.",
          "accepted": [
            "Brazil"
          ],
          "explanation": "Lia says she is from Brazil, from Rio.",
          "options": [
            {
              "value": "the UK",
              "label": "the UK"
            },
            {
              "value": "Brazil",
              "label": "Brazil"
            },
            {
              "value": "Italy",
              "label": "Italy"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "On Tuesday, Lia is a ____.",
          "accepted": [
            "teacher"
          ],
          "explanation": "Tuesday is between Monday and Friday.",
          "options": [
            {
              "value": "singer",
              "label": "singer"
            },
            {
              "value": "taxi driver",
              "label": "taxi driver"
            },
            {
              "value": "teacher",
              "label": "teacher"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "At the weekend, Lia is a ____.",
          "accepted": [
            "singer"
          ],
          "explanation": "Saturday and Sunday are the weekend.",
          "options": [
            {
              "value": "singer",
              "label": "singer"
            },
            {
              "value": "doctor",
              "label": "doctor"
            },
            {
              "value": "teacher",
              "label": "teacher"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Omar has a job and he is a ____.",
          "accepted": [
            "student"
          ],
          "explanation": "He is a taxi driver and a student.",
          "options": [
            {
              "value": "singer",
              "label": "singer"
            },
            {
              "value": "student",
              "label": "student"
            },
            {
              "value": "waiter",
              "label": "waiter"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Omar’s class is in ____.",
          "accepted": [
            "Room 2"
          ],
          "explanation": "The last sentence gives his classroom.",
          "options": [
            {
              "value": "Room 3",
              "label": "Room 3"
            },
            {
              "value": "Room 1",
              "label": "Room 1"
            },
            {
              "value": "Room 2",
              "label": "Room 2"
            }
          ]
        }
      ],
      "hint": "Find Lia or Omar first. Then find the country, day, job or room."
    },
    {
      "id": "05",
      "title": "Check the name cards",
      "type": "choice",
      "source": "1B Be: he, she and it; Grammar Bank p. 93",
      "instruction": "Choose the correct word or words.",
      "rows": [
        {
          "id": "1",
          "prompt": "This is Lia. She ____ a teacher.",
          "accepted": [
            "is"
          ],
          "explanation": "Use is with she.",
          "options": [
            {
              "value": "are",
              "label": "are"
            },
            {
              "value": "is",
              "label": "is"
            },
            {
              "value": "am",
              "label": "am"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Omar ____ a doctor. He’s a taxi driver.",
          "accepted": [
            "isn’t"
          ],
          "explanation": "Isn’t means is not.",
          "options": [
            {
              "value": "aren’t",
              "label": "aren’t"
            },
            {
              "value": "am not",
              "label": "am not"
            },
            {
              "value": "isn’t",
              "label": "isn’t"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "____ he a student, too?",
          "accepted": [
            "Is"
          ],
          "explanation": "Start the question with Is he…?",
          "options": [
            {
              "value": "Is",
              "label": "Is"
            },
            {
              "value": "Are",
              "label": "Are"
            },
            {
              "value": "Am",
              "label": "Am"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Is she a teacher? Yes, ____.",
          "accepted": [
            "she is"
          ],
          "explanation": "The short answer is Yes, she is.",
          "options": [
            {
              "value": "she’s",
              "label": "she’s"
            },
            {
              "value": "she is",
              "label": "she is"
            },
            {
              "value": "she are",
              "label": "she are"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Where is Rome? ____ in Italy.",
          "accepted": [
            "It’s"
          ],
          "explanation": "It’s means it is.",
          "options": [
            {
              "value": "Its",
              "label": "Its"
            },
            {
              "value": "It are",
              "label": "It are"
            },
            {
              "value": "It’s",
              "label": "It’s"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "Is Omar from Brazil? No, ____.",
          "accepted": [
            "he isn’t"
          ],
          "explanation": "He is from the UK, so the answer is negative.",
          "options": [
            {
              "value": "he isn’t",
              "label": "he isn’t"
            },
            {
              "value": "he not",
              "label": "he not"
            },
            {
              "value": "he aren’t",
              "label": "he aren’t"
            }
          ]
        }
      ],
      "hint": "He/she/it is… Is he/she/it…? Yes, he is. No, he isn’t."
    },
    {
      "id": "06",
      "title": "What is on the desk?",
      "type": "match",
      "image": "assets/found-objects.png",
      "imageAlt": "A: two keys on one key ring. B: one closed black umbrella. C: two black pens. D: one black phone.",
      "source": "1D Common objects and plurals; Vocabulary Bank p. 126",
      "instruction": "Look at pictures A–D. Match the things. Use each card once.",
      "bank": [
        {
          "value": "a phone",
          "label": "a phone"
        },
        {
          "value": "two pens",
          "label": "two pens"
        },
        {
          "value": "two keys",
          "label": "two keys"
        },
        {
          "value": "an umbrella",
          "label": "an umbrella"
        }
      ],
      "rows": [
        {
          "id": "A",
          "prompt": "Picture A",
          "accepted": [
            "two keys"
          ],
          "explanation": "There are two keys on one key ring."
        },
        {
          "id": "B",
          "prompt": "Picture B",
          "accepted": [
            "an umbrella"
          ],
          "explanation": "The long black thing is an umbrella."
        },
        {
          "id": "C",
          "prompt": "Picture C",
          "accepted": [
            "two pens"
          ],
          "explanation": "There are two pens for writing."
        },
        {
          "id": "D",
          "prompt": "Picture D",
          "accepted": [
            "a phone"
          ],
          "explanation": "The phone has a dark screen."
        }
      ],
      "hint": "Count the things. One: a phone. More than one: two pens."
    },
    {
      "id": "07",
      "title": "Listen at three desks",
      "type": "choice",
      "source": "1C Original human recording 1.07, SB p. 13",
      "instruction": "Listen to the three conversations. Choose the answers. Listen again if you need to.",
      "rows": [
        {
          "id": "1",
          "prompt": "Conversation 1: what is Imogen’s surname?",
          "accepted": [
            "Menzie"
          ],
          "explanation": "She spells it M-E-N-Z-I-E.",
          "options": [
            {
              "value": "Menzie",
              "label": "Menzie"
            },
            {
              "value": "Mensie",
              "label": "Mensie"
            },
            {
              "value": "Menzey",
              "label": "Menzey"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "What conference room does the receptionist say?",
          "accepted": [
            "238"
          ],
          "explanation": "The receptionist says room two three eight.",
          "options": [
            {
              "value": "283",
              "label": "283"
            },
            {
              "value": "238",
              "label": "238"
            },
            {
              "value": "328",
              "label": "328"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Conversation 2: what is Eduardo’s surname?",
          "accepted": [
            "Lopez"
          ],
          "explanation": "Eduardo corrects A to E: L-O-P-E-Z.",
          "options": [
            {
              "value": "Lopaz",
              "label": "Lopaz"
            },
            {
              "value": "Lopes",
              "label": "Lopes"
            },
            {
              "value": "Lopez",
              "label": "Lopez"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "What is Eduardo’s phone number?",
          "accepted": [
            "913845660"
          ],
          "explanation": "The last three digits are six six zero.",
          "options": [
            {
              "value": "913845660",
              "label": "913845660"
            },
            {
              "value": "913845662",
              "label": "913845662"
            },
            {
              "value": "913854660",
              "label": "913854660"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Conversation 3: what is Amelia’s phone number?",
          "accepted": [
            "3286328"
          ],
          "explanation": "She corrects the last two digits to two eight.",
          "options": [
            {
              "value": "3286382",
              "label": "3286382"
            },
            {
              "value": "3286328",
              "label": "3286328"
            },
            {
              "value": "3286238",
              "label": "3286238"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "What room does the receptionist say to Amelia?",
          "accepted": [
            "729"
          ],
          "explanation": "The receptionist says room seven two nine.",
          "options": [
            {
              "value": "792",
              "label": "792"
            },
            {
              "value": "829",
              "label": "829"
            },
            {
              "value": "729",
              "label": "729"
            }
          ]
        }
      ],
      "hint": "Listen for the corrected name or number. For rooms, choose the number the receptionist says."
    },
    {
      "id": "08",
      "title": "Build the desk questions",
      "type": "sequence",
      "source": "1C Ask for personal information and repetition",
      "instruction": "Put the cards in order to make each question. Online, click the cards. On paper, write the sentences.",
      "rows": [
        {
          "id": "1",
          "prompt": "Ask for a first name.",
          "tokens": [
            "name?",
            "your first",
            "What’s"
          ],
          "accepted": [
            "What’s your first name?"
          ],
          "explanation": "What’s your first name? asks for a given name."
        },
        {
          "id": "2",
          "prompt": "Ask for the spelling of a surname.",
          "tokens": [
            "spell",
            "your surname?",
            "How do you"
          ],
          "accepted": [
            "How do you spell your surname?"
          ],
          "explanation": "How do you spell…? asks for the letters."
        },
        {
          "id": "3",
          "prompt": "Ask for a phone number.",
          "tokens": [
            "your",
            "number?",
            "What’s",
            "phone"
          ],
          "accepted": [
            "What’s your phone number?"
          ],
          "explanation": "The order is What’s + your + phone number?"
        },
        {
          "id": "4",
          "prompt": "Ask the person to say it again.",
          "tokens": [
            "that, please?",
            "can you repeat",
            "Sorry,"
          ],
          "accepted": [
            "Sorry, can you repeat that, please?"
          ],
          "explanation": "Sorry and please make the request polite."
        }
      ],
      "hint": "Start with What’s…?, How do you…? or Sorry, can you…?"
    },
    {
      "id": "09",
      "title": "Talk about the bags",
      "type": "choice",
      "source": "1D A/an, singular/plural nouns and have/has; Grammar Bank p. 95",
      "instruction": "Choose the correct word.",
      "rows": [
        {
          "id": "1",
          "prompt": "I have ____ umbrella in my bag.",
          "accepted": [
            "an"
          ],
          "explanation": "Umbrella starts with a vowel sound: an umbrella.",
          "options": [
            {
              "value": "a",
              "label": "a"
            },
            {
              "value": "an",
              "label": "an"
            },
            {
              "value": "two",
              "label": "two"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Lia has ____ phone.",
          "accepted": [
            "a"
          ],
          "explanation": "Use a with one phone.",
          "options": [
            {
              "value": "an",
              "label": "an"
            },
            {
              "value": "two",
              "label": "two"
            },
            {
              "value": "a",
              "label": "a"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "I have two ____.",
          "accepted": [
            "keys"
          ],
          "explanation": "Two needs a plural noun: keys.",
          "options": [
            {
              "value": "keys",
              "label": "keys"
            },
            {
              "value": "key",
              "label": "key"
            },
            {
              "value": "a key",
              "label": "a key"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Omar ____ a notebook.",
          "accepted": [
            "has"
          ],
          "explanation": "Use has with one other person: Omar has.",
          "options": [
            {
              "value": "have",
              "label": "have"
            },
            {
              "value": "has",
              "label": "has"
            },
            {
              "value": "is",
              "label": "is"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "I ____ two pens.",
          "accepted": [
            "have"
          ],
          "explanation": "Use have with I.",
          "options": [
            {
              "value": "am",
              "label": "am"
            },
            {
              "value": "has",
              "label": "has"
            },
            {
              "value": "have",
              "label": "have"
            }
          ]
        }
      ],
      "hint": "A phone; an umbrella; two keys. I have… Lia has…"
    },
    {
      "id": "10",
      "title": "Friendly words, clear messages",
      "type": "choice",
      "source": "1A Greetings; Writing Bank p. 88: capitals, full stops and question marks",
      "instruction": "Choose the best message for each situation.",
      "rows": [
        {
          "id": "1",
          "prompt": "It is 9 a.m. Say hello.",
          "accepted": [
            "Good morning!"
          ],
          "explanation": "Use Good morning in the morning.",
          "options": [
            {
              "value": "Good night!",
              "label": "Good night!"
            },
            {
              "value": "Good morning!",
              "label": "Good morning!"
            },
            {
              "value": "Goodbye!",
              "label": "Goodbye!"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "It is 7 p.m. Say hello at the desk.",
          "accepted": [
            "Good evening!"
          ],
          "explanation": "Use Good evening when you meet someone in the evening.",
          "options": [
            {
              "value": "Good evening!",
              "label": "Good evening!"
            },
            {
              "value": "Good morning!",
              "label": "Good morning!"
            },
            {
              "value": "Good night!",
              "label": "Good night!"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "You meet Dara for the first time.",
          "accepted": [
            "Nice to meet you."
          ],
          "explanation": "This is a friendly phrase when you meet someone.",
          "options": [
            {
              "value": "See you.",
              "label": "See you."
            },
            {
              "value": "Good night.",
              "label": "Good night."
            },
            {
              "value": "Nice to meet you.",
              "label": "Nice to meet you."
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Choose the correctly written introduction.",
          "accepted": [
            "Hi, I’m Dara. I’m from Italy."
          ],
          "explanation": "Use capitals for I, a name and a country; finish statements with full stops.",
          "options": [
            {
              "value": "hi, i’m dara. i’m from italy.",
              "label": "hi, i’m dara. i’m from italy."
            },
            {
              "value": "Hi, I’m Dara. I’m from Italy.",
              "label": "Hi, I’m Dara. I’m from Italy."
            },
            {
              "value": "Hi, I’m Dara? I’m from Italy?",
              "label": "Hi, I’m Dara? I’m from Italy?"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Choose the correctly written question.",
          "accepted": [
            "Are you a student?"
          ],
          "explanation": "Start with a capital and finish a question with ?.",
          "options": [
            {
              "value": "are you a student.",
              "label": "are you a student."
            },
            {
              "value": "Are you a student.",
              "label": "Are you a student."
            },
            {
              "value": "Are you a student?",
              "label": "Are you a student?"
            }
          ]
        }
      ],
      "hint": "Morning → Good morning. Evening hello → Good evening. Use a capital and . or ? in writing."
    },
    {
      "id": "11",
      "title": "Your turn at the desk",
      "type": "dialogue",
      "source": "1A Friendly introduction; 1C Personal information; 1D Talk about a bag",
      "instruction": "Work with a partner. One person helps at the desk. One is a new student. Use made-up information. Speak, or write short notes. Then change roles.",
      "passage": "New student: Dara Lane. From Italy. A student. In your bag: a phone, an umbrella and two pens. At the desk: ask for the information. Say “Sorry, can you repeat that, please?” once. You can use another made-up name.",
      "rows": [
        {
          "id": "1",
          "prompt": "Say hello. Ask for the first name and surname. Spell the surname."
        },
        {
          "id": "2",
          "prompt": "Ask about the country and job. Ask your partner to repeat one answer."
        },
        {
          "id": "3",
          "prompt": "Ask “What’s in your bag?” Answer with I have… Then tell the teacher: Dara has…"
        },
        {
          "id": "4",
          "prompt": "Say Nice to meet you, thank you and goodbye with a friendly voice."
        }
      ],
      "criteria": [
        "We greet each other and say goodbye.",
        "We ask and answer about a name, country and job.",
        "We spell a surname and ask for repetition.",
        "We say I have… and Dara has… about the bag."
      ],
      "hint": "What’s your first name? How do you spell your surname? Where are you from? Are you a student? What’s in your bag? See you!",
      "modelAnswer": "Desk: Good morning! What’s your first name? Dara: Dara. Desk: And your surname? Dara: Lane. L-A-N-E. Desk: Where are you from? Dara: Italy. Desk: Sorry, can you repeat that, please? Dara: Italy. Desk: Are you a student? Dara: Yes, I am. Desk: What’s in your bag? Dara: I have a phone, an umbrella and two pens. Desk, to the teacher: Dara has a phone, an umbrella and two pens. Desk: Nice to meet you. Dara: You too. Thank you. Goodbye!"
    },
    {
      "id": "12",
      "title": "Three very short messages",
      "type": "writing",
      "wordRange": null,
      "printLinesByRow": [
        3,
        4,
        3
      ],
      "printDraftsTogether": true,
      "printNewPage": true,
      "image": "assets/found-objects.png",
      "imageAlt": "A: two keys on one key ring. B: one closed black umbrella. C: two black pens. D: one black phone.",
      "source": "1A Chat introduction; 1D Lost and found post and private reply",
      "instruction": "Write three short messages. Use the made-up information below, or your own made-up information. Your teacher will help you check them.",
      "passage": "1. Introduce Dara in a chat: name Dara, from Italy, a student. Write two or three sentences and one question.\n2. Write a LOST post. Choose one thing from pictures A–D. Say what it is and where it is lost: the café or the welcome centre. Ask for a private message (PM). Write two or three short lines.\n3. Be another person. Reply to Dara’s lost post: say that you have the thing. Write one or two sentences. Do not write a real phone number or address.",
      "rows": [
        {
          "id": "1",
          "prompt": "Chat: introduce yourself as Dara."
        },
        {
          "id": "2",
          "prompt": "LOST post: a thing from the picture."
        },
        {
          "id": "3",
          "prompt": "Private reply: I have your…"
        }
      ],
      "criteria": [
        "My chat gives a name and country, and asks one question.",
        "My LOST post names the thing and a place, and asks for a PM.",
        "My reply says that I have the same thing.",
        "I use capital letters, full stops and a question mark."
      ],
      "hint": "Hi, I’m… I’m from… Are you…? LOST: a/an… Lost in… Please PM me. Hi, Dara. I have your…",
      "modelAnswer": "CHAT:\nHi, I’m Dara. I’m from Italy. I’m a student. Are you a student, too?\n\nLOST POST:\nLOST: a black umbrella. Lost in the café today. Please PM me. Thank you!\n\nPRIVATE REPLY:\nHi, Dara. I have your umbrella."
    }
  ]
};
root.AcademyQuest=Q;if(typeof module!=='undefined')module.exports=Q;
})(typeof window==='undefined'?globalThis:window);
