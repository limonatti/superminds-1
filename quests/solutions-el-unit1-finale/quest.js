(function(root){
'use strict';
const Q={
  "id": "solutions-el-unit1-finale",
  "course": "solutions-el",
  "title": "The Neighbourhood Portraits",
  "edition": "Solutions Third Edition Elementary",
  "publisher": "Oxford University Press",
  "section": "Unit 1 finale · Family and friends",
  "level": "A1–A2",
  "pdf": "solutions-el-unit1-finale.pdf",
  "coverImage": "assets/portrait-scenes.png",
  "compactBooklet": true,
  "finalHeading": "Our portrait exhibition is ready!",
  "courseUrl": "../../solutions-el-active-teach/index.html?book=sb&unit=1&page=17",
  "story": "Your club is making a portrait exhibition: pictures and short texts about the people around you. Help with family notes, everyday activities and descriptions. Listen carefully, read about two siblings, and write a profile for the exhibition. Use real or made-up people.",
  "successMessage": "Our portrait exhibition is ready! Tell a partner about one person.",
  "outcomes": [
    "I can name family relationships and use possessive ’s and s’.",
    "I can describe everyday activities with the present simple.",
    "I can make negative sentences and questions with do and does.",
    "I can recognise contrasting vowel sounds in familiar words.",
    "I can use regular and irregular plurals and recognise uncountable nouns.",
    "I can connect sentences in a short text using meaning and pronouns.",
    "I can understand and give a description of a person.",
    "I can write a personal profile in short paragraphs."
  ],
  "stations": [
    {
      "name": "Meet the portrait team",
      "description": "Housework and family",
      "story": "Look at the pictures and read the family notes.",
      "clue": "Find Felix in Challenge 2. Take the first letter.",
      "letter": "F"
    },
    {
      "name": "Hear everyday life",
      "description": "Routines and vowel sounds",
      "story": "Check what people do. Listen to the sounds.",
      "clue": "Find art in Challenge 3. Take the first letter.",
      "letter": "A"
    },
    {
      "name": "Check the captions",
      "description": "Questions, negatives and plurals",
      "story": "Make the exhibition captions clear.",
      "clue": "Find men in Challenge 6. Take the first letter.",
      "letter": "M"
    },
    {
      "name": "Read and listen",
      "description": "A sibling story and a description",
      "story": "Connect the ideas, then listen for a person’s description.",
      "clue": "In Challenge 8, find the word Is in “Is Tom tall?” Take its first letter.",
      "letter": "I"
    },
    {
      "name": "Describe the people",
      "description": "Appearance and profile language",
      "story": "Use the picture for appearance and the notes for personality.",
      "clue": "Find long in Challenge 9. Take the first letter.",
      "letter": "L"
    },
    {
      "name": "Open the exhibition",
      "description": "A conversation and a profile",
      "story": "Talk about a picture. Write your own profile.",
      "clue": "Take the last letter of family in the title of this unit.",
      "letter": "Y"
    }
  ],
  "tasks": [
    {
      "id": "01",
      "title": "Everyone helps",
      "type": "match",
      "image": "assets/portrait-scenes.png",
      "imageAlt": "A: a girl with long curly dark hair and a green T-shirt sets the table. B: a boy with short fair hair and a blue T-shirt loads a dishwasher. C: a woman with straight red hair and glasses tidies a bedroom. D: a man with wavy grey hair and a moustache does the ironing.",
      "source": "1C Housework, SB p. 11",
      "instruction": "Look at pictures A–D. Match the activities. Use each card once.",
      "bank": [
        {
          "value": "do the ironing",
          "label": "do the ironing"
        },
        {
          "value": "tidy a bedroom",
          "label": "tidy a bedroom"
        },
        {
          "value": "set the table",
          "label": "set the table"
        },
        {
          "value": "load the dishwasher",
          "label": "load the dishwasher"
        }
      ],
      "rows": [
        {
          "id": "A",
          "prompt": "Picture A",
          "accepted": [
            "set the table"
          ],
          "explanation": "She is putting plates and cutlery on the table."
        },
        {
          "id": "B",
          "prompt": "Picture B",
          "accepted": [
            "load the dishwasher"
          ],
          "explanation": "He is putting a dirty plate into the dishwasher."
        },
        {
          "id": "C",
          "prompt": "Picture C",
          "accepted": [
            "tidy a bedroom"
          ],
          "explanation": "She is putting books and clothes away in the bedroom."
        },
        {
          "id": "D",
          "prompt": "Picture D",
          "accepted": [
            "do the ironing"
          ],
          "explanation": "He is using an iron on a shirt."
        }
      ],
      "hint": "Look for plates, a dishwasher, clothes and an iron."
    },
    {
      "id": "02",
      "title": "Read the family file",
      "type": "bank",
      "source": "1A Family members and possessive ’s / s’, SB pp. 8–9",
      "instruction": "Read the made-up family notes. Complete the sentences. Use each card once.",
      "passage": "Rosa and Ben have two children, Maya and Leo. Maya and Dan have a daughter, Erin. Leo has a son, Felix. Erin and Felix are cousins. These names are for this written story; they do not identify the people in the pictures.",
      "bank": [
        {
          "value": "children’s",
          "label": "children’s"
        },
        {
          "value": "cousin",
          "label": "cousin"
        },
        {
          "value": "aunt",
          "label": "aunt"
        },
        {
          "value": "parents’",
          "label": "parents’"
        },
        {
          "value": "nephew",
          "label": "nephew"
        },
        {
          "value": "granddaughter",
          "label": "granddaughter"
        }
      ],
      "rows": [
        {
          "id": "1",
          "prompt": "Maya is Felix’s ____.",
          "accepted": [
            "aunt"
          ],
          "explanation": "Maya is the sister of Felix’s father, Leo."
        },
        {
          "id": "2",
          "prompt": "Erin is Felix’s ____.",
          "accepted": [
            "cousin"
          ],
          "explanation": "Their parents Maya and Leo are brother and sister."
        },
        {
          "id": "3",
          "prompt": "Erin is Ben’s ____.",
          "accepted": [
            "granddaughter"
          ],
          "explanation": "Erin is the daughter of Ben’s daughter Maya."
        },
        {
          "id": "4",
          "prompt": "Felix is Maya’s ____.",
          "accepted": [
            "nephew"
          ],
          "explanation": "Felix is the son of Maya’s brother Leo."
        },
        {
          "id": "5",
          "prompt": "Two parents have a meeting. It is the ____ meeting.",
          "accepted": [
            "parents’"
          ],
          "explanation": "For the plural parents, add an apostrophe after s."
        },
        {
          "id": "6",
          "prompt": "The children have a room. It is the ____ room.",
          "accepted": [
            "children’s"
          ],
          "explanation": "Children is an irregular plural without final s. Add ’s."
        }
      ],
      "hint": "An aunt is your parent’s sister. A nephew is your sibling’s son. Parents + ’; children + ’s.",
      "compactPrint": true
    },
    {
      "id": "03",
      "title": "Everyday portraits",
      "type": "choice",
      "source": "1B Present simple affirmative, SB p. 10; 1C Housework",
      "instruction": "Choose the correct verb form.",
      "rows": [
        {
          "id": "1",
          "prompt": "Maya ____ art at school.",
          "accepted": [
            "studies"
          ],
          "explanation": "With she, consonant + y changes to -ies.",
          "options": [
            {
              "value": "study",
              "label": "study"
            },
            {
              "value": "studies",
              "label": "studies"
            },
            {
              "value": "studys",
              "label": "studys"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Her brother ____ to school by bus.",
          "accepted": [
            "goes"
          ],
          "explanation": "With he, go becomes goes.",
          "options": [
            {
              "value": "go",
              "label": "go"
            },
            {
              "value": "gos",
              "label": "gos"
            },
            {
              "value": "goes",
              "label": "goes"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "We ____ the dishes after dinner.",
          "accepted": [
            "wash"
          ],
          "explanation": "Use the base form with we.",
          "options": [
            {
              "value": "wash",
              "label": "wash"
            },
            {
              "value": "washes",
              "label": "washes"
            },
            {
              "value": "washing",
              "label": "washing"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Felix ____ a small bedroom.",
          "accepted": [
            "has"
          ],
          "explanation": "Have becomes has with he.",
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
              "value": "haves",
              "label": "haves"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Erin ____ the table every evening.",
          "accepted": [
            "sets"
          ],
          "explanation": "Add -s for she.",
          "options": [
            {
              "value": "set",
              "label": "set"
            },
            {
              "value": "setting",
              "label": "setting"
            },
            {
              "value": "sets",
              "label": "sets"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "My cousins ____ football on Saturdays.",
          "accepted": [
            "play"
          ],
          "explanation": "My cousins means they, so use play.",
          "options": [
            {
              "value": "plays",
              "label": "plays"
            },
            {
              "value": "play",
              "label": "play"
            },
            {
              "value": "playing",
              "label": "playing"
            }
          ]
        }
      ],
      "hint": "I/you/we/they play. He/she plays, goes, studies and has."
    },
    {
      "id": "04",
      "title": "Listen for the vowel",
      "type": "choice",
      "source": "1C Original human SB recording 1.20, SB p. 11; word banks from 1C exercises 5–6",
      "instruction": "Listen to the four sentences. For each target word, choose a word with the same vowel sound. Listen again and say the pair aloud if you want.",
      "rows": [
        {
          "id": "1",
          "prompt": "Sentence 1: the vowel in tidy matches ____.",
          "accepted": [
            "wife"
          ],
          "explanation": "The first vowel in tidy and the vowel in wife are /aɪ/.",
          "options": [
            {
              "value": "Italy",
              "label": "Italy"
            },
            {
              "value": "wife",
              "label": "wife"
            },
            {
              "value": "seat",
              "label": "seat"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Sentence 2: the vowel in mum matches ____.",
          "accepted": [
            "cup"
          ],
          "explanation": "Mum and cup use /ʌ/.",
          "options": [
            {
              "value": "cap",
              "label": "cap"
            },
            {
              "value": "man",
              "label": "man"
            },
            {
              "value": "cup",
              "label": "cup"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Sentence 3: the stressed vowel in exams matches ____.",
          "accepted": [
            "man"
          ],
          "explanation": "The a sound in exams and man is /æ/.",
          "options": [
            {
              "value": "man",
              "label": "man"
            },
            {
              "value": "men",
              "label": "men"
            },
            {
              "value": "far",
              "label": "far"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Sentence 4: the vowel in too matches ____.",
          "accepted": [
            "school"
          ],
          "explanation": "Too and school use the long /uː/ sound.",
          "options": [
            {
              "value": "look",
              "label": "look"
            },
            {
              "value": "school",
              "label": "school"
            },
            {
              "value": "go",
              "label": "go"
            }
          ]
        }
      ],
      "hint": "Listen to the sound, not only the spelling: tidy /aɪ/, mum /ʌ/, exams /æ/, too /uː/."
    },
    {
      "id": "05",
      "title": "Build questions and negatives",
      "type": "sequence",
      "source": "1D Present simple negative and interrogative, SB p. 12",
      "instruction": "Put the cards in order. Online, click the cards. On paper, write the sentences.",
      "rows": [
        {
          "id": "1",
          "prompt": "Ask whether Erin helps at home.",
          "tokens": [
            "Erin",
            "help at home?",
            "Does"
          ],
          "accepted": [
            "Does Erin help at home?"
          ],
          "explanation": "Does + subject + base verb."
        },
        {
          "id": "2",
          "prompt": "Say that he does not wash the dishes.",
          "tokens": [
            "the dishes.",
            "doesn’t",
            "He",
            "wash"
          ],
          "accepted": [
            "He doesn’t wash the dishes."
          ],
          "explanation": "Use doesn’t + wash, not doesn’t washes."
        },
        {
          "id": "3",
          "prompt": "Ask whether they take the bus.",
          "tokens": [
            "they",
            "the bus?",
            "Do",
            "take"
          ],
          "accepted": [
            "Do they take the bus?"
          ],
          "explanation": "Use Do with they, then the base verb take."
        },
        {
          "id": "4",
          "prompt": "Ask where Felix lives.",
          "tokens": [
            "live?",
            "does",
            "Where",
            "Felix"
          ],
          "accepted": [
            "Where does Felix live?"
          ],
          "explanation": "Where + does + subject + base verb live."
        }
      ],
      "hint": "Do I/you/we/they…? Does he/she…? He doesn’t + base verb."
    },
    {
      "id": "06",
      "title": "One or more?",
      "type": "choice",
      "source": "1E Regular/irregular plurals and uncountable nouns, SB p. 13",
      "instruction": "Choose the correct word or sentence.",
      "rows": [
        {
          "id": "1",
          "prompt": "The exhibition has ten family ____.",
          "accepted": [
            "photos"
          ],
          "explanation": "Photo adds -s, not -es.",
          "options": [
            {
              "value": "photoes",
              "label": "photoes"
            },
            {
              "value": "photos",
              "label": "photos"
            },
            {
              "value": "photo",
              "label": "photo"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Two ____ help at the door.",
          "accepted": [
            "men"
          ],
          "explanation": "The plural of man is men.",
          "options": [
            {
              "value": "mans",
              "label": "mans"
            },
            {
              "value": "mens",
              "label": "mens"
            },
            {
              "value": "men",
              "label": "men"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "The two ____ are on the top shelf.",
          "accepted": [
            "boxes"
          ],
          "explanation": "Box ends in -x, so add -es.",
          "options": [
            {
              "value": "boxes",
              "label": "boxes"
            },
            {
              "value": "boxs",
              "label": "boxs"
            },
            {
              "value": "box",
              "label": "box"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "We have three birthday ____ in June.",
          "accepted": [
            "parties"
          ],
          "explanation": "Consonant + y changes to -ies.",
          "options": [
            {
              "value": "partys",
              "label": "partys"
            },
            {
              "value": "parties",
              "label": "parties"
            },
            {
              "value": "partyes",
              "label": "partyes"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Please put the ____ next to the forks.",
          "accepted": [
            "knives"
          ],
          "explanation": "Knife changes -fe to -ves.",
          "options": [
            {
              "value": "knifes",
              "label": "knifes"
            },
            {
              "value": "knife",
              "label": "knife"
            },
            {
              "value": "knives",
              "label": "knives"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "Choose the correct sentence.",
          "accepted": [
            "I have some homework."
          ],
          "explanation": "Homework is uncountable. It has no plural -s here.",
          "options": [
            {
              "value": "I have some homework.",
              "label": "I have some homework."
            },
            {
              "value": "I have some homeworks.",
              "label": "I have some homeworks."
            },
            {
              "value": "I have a homework.",
              "label": "I have a homework."
            }
          ]
        }
      ],
      "hint": "Photos, boxes, parties, knives, men. Homework and information are uncountable."
    },
    {
      "id": "07",
      "title": "Two different interests",
      "type": "bank",
      "bankLayout": "sentences",
      "printNewPage": true,
      "source": "1F Gapped reading: meaning, pronouns and connections, SB pp. 14–15",
      "instruction": "Read the new story. Put a sentence in each gap. There is one extra card.",
      "passage": "Mia and her brother Anton help with the portrait exhibition. They are interested in different things. [1] She takes pictures of their neighbours every weekend. Anton loves music. [2] That is the only day he has a lesson. They sometimes argue about noise at home. [3] Today they have a plan for the exhibition: Mia takes the pictures. [4] Visitors can listen to these songs at the exhibition. Their parents are proud of them. [5]",
      "bank": [
        {
          "value": "But they get on well when they work together.",
          "label": "But they get on well when they work together."
        },
        {
          "value": "He writes a short song for each portrait.",
          "label": "He writes a short song for each portrait."
        },
        {
          "value": "They are pleased that their children share their talents.",
          "label": "They are pleased that their children share their talents."
        },
        {
          "value": "Mia is keen on photography.",
          "label": "Mia is keen on photography."
        },
        {
          "value": "His guitar lessons are on Tuesdays.",
          "label": "His guitar lessons are on Tuesdays."
        },
        {
          "value": "She has got two brothers.",
          "label": "She has got two brothers."
        }
      ],
      "rows": [
        {
          "id": "1",
          "prompt": "Gap 1, before “She takes pictures…”",
          "accepted": [
            "Mia is keen on photography."
          ],
          "explanation": "Mia and photography explain She and pictures in the next sentence."
        },
        {
          "id": "2",
          "prompt": "Gap 2, after “Anton loves music.”",
          "accepted": [
            "His guitar lessons are on Tuesdays."
          ],
          "explanation": "Tuesdays gives the day. The next sentence says That is the only day he has a lesson."
        },
        {
          "id": "3",
          "prompt": "Gap 3, after the sentence about arguing.",
          "accepted": [
            "But they get on well when they work together."
          ],
          "explanation": "But contrasts arguing with working well together."
        },
        {
          "id": "4",
          "prompt": "Gap 4, after “Mia takes the pictures.”",
          "accepted": [
            "He writes a short song for each portrait."
          ],
          "explanation": "He is Anton. A song for each portrait gives the plural these songs in the next sentence."
        },
        {
          "id": "5",
          "prompt": "Gap 5, after the sentence about their parents.",
          "accepted": [
            "They are pleased that their children share their talents."
          ],
          "explanation": "They refers to the parents; their children means Mia and Anton."
        }
      ],
      "hint": "Look before and after the gap. That is the only day needs a day; these songs needs songs. Check what he, she and they refer to."
    },
    {
      "id": "08",
      "title": "Find Tom in the conversation",
      "type": "choice",
      "printNewPage": true,
      "source": "1G Original human SB recording 1.23, SB p. 16",
      "instruction": "Listen to Amy and Toby. Choose the answers. These are the course characters, not the people in our new pictures.",
      "rows": [
        {
          "id": "1",
          "prompt": "Does Toby know Tom at the start?",
          "accepted": [
            "No, he doesn’t."
          ],
          "explanation": "Toby says No, I don’t.",
          "options": [
            {
              "value": "Yes, he does.",
              "label": "Yes, he does."
            },
            {
              "value": "No, he doesn’t.",
              "label": "No, he doesn’t."
            },
            {
              "value": "We don’t know.",
              "label": "We don’t know."
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Is Tom tall?",
          "accepted": [
            "Yes, he is."
          ],
          "explanation": "Amy says He’s tall.",
          "options": [
            {
              "value": "No, he isn’t.",
              "label": "No, he isn’t."
            },
            {
              "value": "We don’t know.",
              "label": "We don’t know."
            },
            {
              "value": "Yes, he is.",
              "label": "Yes, he is."
            }
          ]
        },
        {
          "id": "3",
          "prompt": "What is Tom’s hair like?",
          "accepted": [
            "short and dark"
          ],
          "explanation": "Amy says he has got short dark hair.",
          "options": [
            {
              "value": "short and dark",
              "label": "short and dark"
            },
            {
              "value": "long and fair",
              "label": "long and fair"
            },
            {
              "value": "short and red",
              "label": "short and red"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Who is next to Milly?",
          "accepted": [
            "Brendan"
          ],
          "explanation": "Amy corrects Toby: No, that’s Brendan.",
          "options": [
            {
              "value": "Tom",
              "label": "Tom"
            },
            {
              "value": "Brendan",
              "label": "Brendan"
            },
            {
              "value": "Toby",
              "label": "Toby"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "What colour is Tom’s T-shirt?",
          "accepted": [
            "white"
          ],
          "explanation": "Amy says Tom has got a white T-shirt.",
          "options": [
            {
              "value": "green",
              "label": "green"
            },
            {
              "value": "blue",
              "label": "blue"
            },
            {
              "value": "white",
              "label": "white"
            }
          ]
        }
      ],
      "hint": "Listen for the correction after Is he next to Milly? Hair and a T-shirt help identify Tom."
    },
    {
      "id": "09",
      "title": "Match the portrait descriptions",
      "type": "match",
      "image": "assets/portrait-scenes.png",
      "imageAlt": "A: a girl with long curly dark hair and a green T-shirt sets the table. B: a boy with short fair hair and a blue T-shirt loads a dishwasher. C: a woman with straight red hair and glasses tidies a bedroom. D: a man with wavy grey hair and a moustache does the ironing.",
      "source": "1G Appearance and clothes, SB p. 16",
      "instruction": "Look at pictures A–D. Match the descriptions. Use each card once. Use only details you can see.",
      "bank": [
        {
          "value": "straight red hair and glasses",
          "label": "straight red hair and glasses"
        },
        {
          "value": "wavy grey hair and a moustache",
          "label": "wavy grey hair and a moustache"
        },
        {
          "value": "long curly dark hair and a green T-shirt",
          "label": "long curly dark hair and a green T-shirt"
        },
        {
          "value": "short fair hair and a blue T-shirt",
          "label": "short fair hair and a blue T-shirt"
        }
      ],
      "rows": [
        {
          "id": "A",
          "prompt": "Picture A",
          "accepted": [
            "long curly dark hair and a green T-shirt"
          ],
          "explanation": "Her hair is long, curly and dark; the T-shirt is green."
        },
        {
          "id": "B",
          "prompt": "Picture B",
          "accepted": [
            "short fair hair and a blue T-shirt"
          ],
          "explanation": "His hair is short and fair; the T-shirt is blue."
        },
        {
          "id": "C",
          "prompt": "Picture C",
          "accepted": [
            "straight red hair and glasses"
          ],
          "explanation": "Her red hair is straight and she wears glasses."
        },
        {
          "id": "D",
          "prompt": "Picture D",
          "accepted": [
            "wavy grey hair and a moustache"
          ],
          "explanation": "His hair is wavy and grey and he has a moustache."
        }
      ],
      "hint": "Use hair length, colour and style, glasses and clothes. Do not guess a person’s personality from their picture."
    },
    {
      "id": "10",
      "title": "Language for a profile",
      "type": "bank",
      "source": "1F Adjective + preposition; 1H Personality and personal information, SB pp. 14–17",
      "instruction": "Read the notes. Complete the sentences. Use each card once.",
      "bank": [
        {
          "value": "with",
          "label": "with"
        },
        {
          "value": "patient",
          "label": "patient"
        },
        {
          "value": "in",
          "label": "in"
        },
        {
          "value": "creative",
          "label": "creative"
        },
        {
          "value": "at",
          "label": "at"
        },
        {
          "value": "honest",
          "label": "honest"
        }
      ],
      "rows": [
        {
          "id": "1",
          "prompt": "Jo tells the truth. Jo is ____.",
          "accepted": [
            "honest"
          ],
          "explanation": "An honest person tells the truth."
        },
        {
          "id": "2",
          "prompt": "Sam has lots of new ideas for pictures. Sam is ____.",
          "accepted": [
            "creative"
          ],
          "explanation": "A creative person has new ideas and makes things."
        },
        {
          "id": "3",
          "prompt": "Lee stays calm when a child needs more time. Lee is ____.",
          "accepted": [
            "patient"
          ],
          "explanation": "A patient person can wait calmly and help."
        },
        {
          "id": "4",
          "prompt": "I’m interested ____ photography.",
          "accepted": [
            "in"
          ],
          "explanation": "The phrase is interested in."
        },
        {
          "id": "5",
          "prompt": "I’m good ____ art.",
          "accepted": [
            "at"
          ],
          "explanation": "The phrase is good at."
        },
        {
          "id": "6",
          "prompt": "I take photos ____ my friends.",
          "accepted": [
            "with"
          ],
          "explanation": "With my friends means together with them."
        }
      ],
      "hint": "Personality: honest, creative, patient. Prepositions: interested in, good at, with my friends."
    },
    {
      "id": "11",
      "title": "Meet someone at the exhibition",
      "type": "dialogue",
      "source": "1G Describe and identify people; listen and respond to a partner",
      "instruction": "Work with a partner. Choose two different people from pictures A–D. Give them made-up names. Describe one person for your partner to find. Speak, or save notes. Then change roles.",
      "passage": "Use visible hair, glasses and clothes. Add one made-up detail about the person’s everyday activities. Ask a present-simple question about that detail. Use a clear voice and respond to your partner’s answers.",
      "rows": [
        {
          "id": "1",
          "prompt": "Ask: Do you know…? Your partner asks what the person looks like."
        },
        {
          "id": "2",
          "prompt": "Describe hair, glasses or clothes. Your partner chooses A, B, C or D."
        },
        {
          "id": "3",
          "prompt": "Add an everyday activity. Ask and answer a question with Do or Does."
        },
        {
          "id": "4",
          "prompt": "Change roles and describe a different person. Ask for clarification if needed."
        }
      ],
      "criteria": [
        "We identify two different people using visible details.",
        "We use has got or wears to describe appearance.",
        "We ask and answer a present-simple question about an activity.",
        "We listen, take turns and speak clearly."
      ],
      "hint": "Do you know…? What does he/she look like? He/She has got… He/She wears… Does he/she…? Yes, he/she does. Sorry, which person?",
      "modelAnswer": "A: Do you know Anna? B: No, I don’t. What does she look like? A: She’s got straight red hair and glasses. She wears a white T-shirt. B: Is she in picture C? A: Yes. She helps at home every day. B: Does she tidy her bedroom? A: Yes, she does. Now describe someone for me. B: This is Max. He’s got short fair hair and a blue T-shirt. A: Picture B? B: Yes. He plays tennis. A: Does he play on Saturdays? B: Yes, he does."
    },
    {
      "id": "12",
      "title": "Your exhibition profile",
      "type": "writing",
      "wordRange": [
        70,
        90
      ],
      "printLines": 12,
      "printNewPage": true,
      "planningTitle": "Plan three short paragraphs",
      "planningPrompts": [
        "Paragraph 1: name, family, home and one everyday activity.",
        "Paragraph 2: school, hobbies and interests.",
        "Paragraph 3: personality and an ambition."
      ],
      "source": "1H A personal profile: paragraph plan and contractions, SB p. 17",
      "instruction": "Write a personal profile of 70–90 words in three short paragraphs. Use your own information or a made-up person. Your teacher will help you review it.",
      "passage": "Plan before you write. Say something about family or home, school or hobbies, and personality or an ambition. Use present-simple verbs, at least one negative sentence and two contractions, such as I’m or don’t. Do not include a real address or phone number.",
      "rows": [
        {
          "id": "1",
          "prompt": "My personal profile · 70–90 words"
        }
      ],
      "criteria": [
        "My three short paragraphs follow a clear plan.",
        "I include family/home, interests and personality or an ambition.",
        "I use present-simple forms and at least one negative sentence.",
        "I use contractions and check spelling and punctuation."
      ],
      "hint": "I’m… I live with… I help… I don’t… I’m interested in… I’m good at… My ambition is to…",
      "modelAnswer": "Hi! I’m Jo and I’m sixteen. I live in a flat with my parents and my younger brother. We share the housework. I set the table, but I don’t do the ironing.\n\nI enjoy art and English at school. I’m keen on photography, and I take photos with my friends at the weekend.\n\nI’m creative and patient. My ambition is to be a photographer. I want to make books about families and the places where they live."
    }
  ]
};
if(typeof module==='object'&&module.exports)module.exports=Q;
root.AcademyQuest=Q;
})(typeof window!=='undefined'?window:globalThis);
