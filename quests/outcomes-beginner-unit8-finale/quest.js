(function(root){
'use strict';
const Q={
  "id": "outcomes-beginner-unit8-finale",
  "course": "outcomes-beginner",
  "title": "The Home Studio",
  "edition": "Outcomes Beginner · Student’s Book with Spark",
  "publisher": "National Geographic Learning",
  "section": "Unit 8 finale · Here and there",
  "level": "A0 → A1",
  "pdf": "outcomes-beginner-unit8-finale.pdf",
  "coverImage": "assets/home-studio.png",
  "compactBooklet": true,
  "courseUrl": "../../outcomes-beginner-active-teach/index.html?book=sb&unit=8&page=78",
  "finalHeading": "The home studio is ready!",
  "story": "Welcome visitors to two home studios. Find the rooms, read about the people who work there and explain what everyone is doing. Listen for missing people and lost things. Then help a visitor find their keys and write a short profile of a worker. You can finish the writing after class.",
  "successMessage": "The home studio is ready! You can explain where people are, describe their work and help find something.",
  "outcomes": [
    "I can name rooms, furniture and common jobs.",
    "I can use everyday collocations about work, study and travel.",
    "I can use present-continuous statements, negatives and questions.",
    "I can compare short texts about working at home.",
    "I can understand people’s activities and locations of lost objects in the course recordings.",
    "I can use object pronouns, ask about a lost item and express uncertainty with maybe.",
    "I can write a short profile of someone’s work and current activity."
  ],
  "stations": [
    {
      "name": "Open the rooms",
      "description": "Pictures and everyday phrases",
      "story": "Find the rooms and prepare to welcome visitors.",
      "clue": "Wash the dishes in the sink. Take the first letter of sink.",
      "letter": "S"
    },
    {
      "name": "Meet the workers",
      "description": "Current activities and home studios",
      "story": "Compare where people work and what they are doing.",
      "clue": "A student studies for an exam. Take the first letter of exam.",
      "letter": "E"
    },
    {
      "name": "Find everyone",
      "description": "Furniture and a meeting",
      "story": "Listen for where people are and why.",
      "clue": "Take a friend to the airport. Take the first letter of airport.",
      "letter": "A"
    },
    {
      "name": "Ask for help",
      "description": "Pronouns and useful questions",
      "story": "Ask about an object without repeating its name.",
      "clue": "A kitchen is a room. Take the first letter of room.",
      "letter": "R"
    },
    {
      "name": "Follow the clues",
      "description": "Jobs and lost things",
      "story": "Match people to work and listen for locations.",
      "clue": "A designer can meet a client. Take the first letter of client.",
      "letter": "C"
    },
    {
      "name": "Welcome the visitor",
      "description": "A lost-item call and a profile",
      "story": "Help the visitor and share a worker’s story.",
      "clue": "Some people work at home. Take the first letter of home.",
      "letter": "H"
    }
  ],
  "tasks": [
    {
      "id": "01",
      "title": "Find the four rooms",
      "type": "match",
      "source": "Unit 8 · Rooms and furniture, SB 72",
      "instruction": "Match each room description to picture A, B, C or D. Use each letter once.",
      "rows": [
        {
          "id": "1",
          "prompt": "A bedroom with a bed, a cupboard and a chair.",
          "accepted": [
            "C"
          ],
          "explanation": "The bed and wardrobe cupboard identify C as the bedroom."
        },
        {
          "id": "2",
          "prompt": "A kitchen with a fridge and a table.",
          "accepted": [
            "A"
          ],
          "explanation": "The fridge, cooking area and table are in A."
        },
        {
          "id": "3",
          "prompt": "A living room with a sofa and a carpet.",
          "accepted": [
            "D"
          ],
          "explanation": "The sofa and carpet identify D."
        },
        {
          "id": "4",
          "prompt": "A bathroom with a sink and a shower.",
          "accepted": [
            "B"
          ],
          "explanation": "The shower and bathroom sink are in B."
        }
      ],
      "bank": [
        {
          "value": "D",
          "label": "D"
        },
        {
          "value": "B",
          "label": "B"
        },
        {
          "value": "A",
          "label": "A"
        },
        {
          "value": "C",
          "label": "C"
        }
      ],
      "image": "assets/home-studio.png",
      "imageAlt": "Four rooms: A a kitchen with keys on the table; B a bathroom with glasses on a shelf; C a bedroom with a bag on a chair; D a living room with a phone on the sofa.",
      "imagePanels": false,
      "imageCaption": "Look at the furniture to identify each room. You will use the keys in A later.",
      "hint": "Look for the bed, fridge, sofa and shower."
    },
    {
      "id": "02",
      "title": "Build everyday collocations",
      "type": "bank",
      "source": "Unit 8 · Collocations, SB 70",
      "instruction": "Use each card once.",
      "rows": [
        {
          "id": "1",
          "prompt": "____ a friend to the airport",
          "accepted": [
            "take"
          ],
          "explanation": "Take a friend to a place."
        },
        {
          "id": "2",
          "prompt": "____ a list of things to do",
          "accepted": [
            "make"
          ],
          "explanation": "Make a list is the usual phrase."
        },
        {
          "id": "3",
          "prompt": "____ Law at university",
          "accepted": [
            "study"
          ],
          "explanation": "Study a subject at university."
        },
        {
          "id": "4",
          "prompt": "____ a client in a café",
          "accepted": [
            "meet"
          ],
          "explanation": "Meet a client describes seeing them for work."
        },
        {
          "id": "5",
          "prompt": "____ a long way for work",
          "accepted": [
            "travel"
          ],
          "explanation": "Travel a long way describes a journey."
        },
        {
          "id": "6",
          "prompt": "____ in a factory",
          "accepted": [
            "work"
          ],
          "explanation": "Work in a factory describes a workplace."
        }
      ],
      "bank": [
        {
          "value": "meet",
          "label": "meet"
        },
        {
          "value": "travel",
          "label": "travel"
        },
        {
          "value": "make",
          "label": "make"
        },
        {
          "value": "work",
          "label": "work"
        },
        {
          "value": "take",
          "label": "take"
        },
        {
          "value": "study",
          "label": "study"
        }
      ],
      "hint": "Take, make, study, meet, travel and work go with different nouns and places.",
      "printNewPage": true
    },
    {
      "id": "03",
      "title": "Explain what is happening",
      "type": "choice",
      "source": "Unit 8 · Present continuous, all forms, SB 71",
      "instruction": "Choose the correct form for now or today.",
      "rows": [
        {
          "id": "1",
          "prompt": "Nia ____ in the kitchen now.",
          "accepted": [
            "is working"
          ],
          "explanation": "Nia is one person: is + working.",
          "options": [
            {
              "value": "working",
              "label": "working"
            },
            {
              "value": "is working",
              "label": "is working"
            },
            {
              "value": "are working",
              "label": "are working"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "The visitors ____ outside now.",
          "accepted": [
            "are waiting"
          ],
          "explanation": "Visitors is plural: are + waiting.",
          "options": [
            {
              "value": "is waiting",
              "label": "is waiting"
            },
            {
              "value": "waits",
              "label": "waits"
            },
            {
              "value": "are waiting",
              "label": "are waiting"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "The coffee machine has a problem. It ____ working.",
          "accepted": [
            "isn’t"
          ],
          "explanation": "It isn’t + -ing makes the negative.",
          "options": [
            {
              "value": "isn’t",
              "label": "isn’t"
            },
            {
              "value": "doesn’t",
              "label": "doesn’t"
            },
            {
              "value": "not",
              "label": "not"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "____ Joel working at home today?",
          "accepted": [
            "Is"
          ],
          "explanation": "Is comes before Joel in the question.",
          "options": [
            {
              "value": "Does",
              "label": "Does"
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
          "id": "5",
          "prompt": "What ____ doing at the moment?",
          "accepted": [
            "are they"
          ],
          "explanation": "A present-continuous question uses are they + -ing.",
          "options": [
            {
              "value": "they are",
              "label": "they are"
            },
            {
              "value": "do they",
              "label": "do they"
            },
            {
              "value": "are they",
              "label": "are they"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "Mina is at home today. She ____ to the office.",
          "accepted": [
            "isn’t going"
          ],
          "explanation": "Isn’t going explains that this is not her activity today.",
          "options": [
            {
              "value": "not going",
              "label": "not going"
            },
            {
              "value": "isn’t going",
              "label": "isn’t going"
            },
            {
              "value": "don’t go",
              "label": "don’t go"
            }
          ]
        }
      ],
      "hint": "I am; he/she/it is; you/we/they are. Put be before the person in questions."
    },
    {
      "id": "04",
      "title": "Compare two home studios",
      "type": "choice",
      "source": "Unit 8 · Reading about homeworking, SB 74–75",
      "instruction": "Read the two profiles. Choose the detail in the text.",
      "rows": [
        {
          "id": "1",
          "prompt": "What is Mina’s job?",
          "accepted": [
            "writer"
          ],
          "explanation": "Mina says she is a writer.",
          "options": [
            {
              "value": "designer",
              "label": "designer"
            },
            {
              "value": "writer",
              "label": "writer"
            },
            {
              "value": "teacher",
              "label": "teacher"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Where does Mina normally work?",
          "accepted": [
            "at the kitchen table"
          ],
          "explanation": "Mina works at the kitchen table.",
          "options": [
            {
              "value": "in a factory",
              "label": "in a factory"
            },
            {
              "value": "in a café",
              "label": "in a café"
            },
            {
              "value": "at the kitchen table",
              "label": "at the kitchen table"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Why does Mina like working at home?",
          "accepted": [
            "She does not need to travel to work."
          ],
          "explanation": "Mina gives this reason.",
          "options": [
            {
              "value": "She does not need to travel to work.",
              "label": "She does not need to travel to work."
            },
            {
              "value": "She has a large office.",
              "label": "She has a large office."
            },
            {
              "value": "Her children work with her.",
              "label": "Her children work with her."
            }
          ]
        },
        {
          "id": "4",
          "prompt": "What is Mina writing now?",
          "accepted": [
            "a story about animals"
          ],
          "explanation": "This is her current work.",
          "options": [
            {
              "value": "a story about travel",
              "label": "a story about travel"
            },
            {
              "value": "a café menu",
              "label": "a café menu"
            },
            {
              "value": "a story about animals",
              "label": "a story about animals"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Where is Joel working today?",
          "accepted": [
            "in his living room"
          ],
          "explanation": "His office is usual, but today he is in the living room.",
          "options": [
            {
              "value": "in his office",
              "label": "in his office"
            },
            {
              "value": "in his living room",
              "label": "in his living room"
            },
            {
              "value": "in Mina’s kitchen",
              "label": "in Mina’s kitchen"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "What problem does Joel mention?",
          "accepted": [
            "He does not have much space."
          ],
          "explanation": "His flat is small, with little space.",
          "options": [
            {
              "value": "He cannot find work.",
              "label": "He cannot find work."
            },
            {
              "value": "He dislikes designing websites.",
              "label": "He dislikes designing websites."
            },
            {
              "value": "He does not have much space.",
              "label": "He does not have much space."
            }
          ]
        }
      ],
      "passage": "TWO HOME STUDIOS — Mina: I’m a writer. I live in a small town. I don’t have an office. I normally work at the kitchen table when my children are at school. It’s quiet then. I like working at home because I don’t need to travel to work. At the moment, I’m writing a story about animals. Joel: I’m a website designer. I live in a flat in the city. I usually work in an office, but today I’m working in my living room. I’m making a website for a café with two other people. I like my job, but my flat is small and I don’t have much space. These people and their work are made up.",
      "compactPrint": true,
      "hint": "Separate normally/usually from today/at the moment. Find each person’s job and reason."
    },
    {
      "id": "05",
      "title": "Name useful furniture",
      "type": "bank",
      "source": "Unit 8 · In the house, SB 72",
      "instruction": "Use each card once.",
      "rows": [
        {
          "id": "1",
          "prompt": "Keep cold food in the ____.",
          "accepted": [
            "fridge"
          ],
          "explanation": "A fridge keeps food cold."
        },
        {
          "id": "2",
          "prompt": "Wash dishes in the ____.",
          "accepted": [
            "sink"
          ],
          "explanation": "A sink is used for washing dishes."
        },
        {
          "id": "3",
          "prompt": "Sit together on the ____.",
          "accepted": [
            "sofa"
          ],
          "explanation": "A sofa has space for more than one person."
        },
        {
          "id": "4",
          "prompt": "Put a ____ on the floor.",
          "accepted": [
            "carpet"
          ],
          "explanation": "A carpet covers the floor."
        },
        {
          "id": "5",
          "prompt": "Keep books on a ____.",
          "accepted": [
            "shelf"
          ],
          "explanation": "A shelf supports books or other objects."
        },
        {
          "id": "6",
          "prompt": "Keep clothes inside a ____.",
          "accepted": [
            "cupboard"
          ],
          "explanation": "A cupboard is closed storage."
        }
      ],
      "bank": [
        {
          "value": "shelf",
          "label": "shelf"
        },
        {
          "value": "sofa",
          "label": "sofa"
        },
        {
          "value": "cupboard",
          "label": "cupboard"
        },
        {
          "value": "fridge",
          "label": "fridge"
        },
        {
          "value": "carpet",
          "label": "carpet"
        },
        {
          "value": "sink",
          "label": "sink"
        }
      ],
      "hint": "Cold food, water, sitting, floor, books and closed storage."
    },
    {
      "id": "06",
      "title": "Listen for the missing people",
      "type": "choice",
      "source": "Unit 8 · Original human Track 130, SB 70–71",
      "instruction": "Listen to the three complete conversations. Choose the detail you hear.",
      "rows": [
        {
          "id": "1",
          "prompt": "Conversation 1: why is Katya working at home?",
          "accepted": [
            "Her son is not feeling well."
          ],
          "explanation": "Her son is unwell; the recording does not say Katya is ill.",
          "options": [
            {
              "value": "She is ill.",
              "label": "She is ill."
            },
            {
              "value": "Her son is not feeling well.",
              "label": "Her son is not feeling well."
            },
            {
              "value": "She is meeting a client.",
              "label": "She is meeting a client."
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Conversation 1: why is there no coffee?",
          "accepted": [
            "The machine is not working."
          ],
          "explanation": "Jaime says the machine is not working.",
          "options": [
            {
              "value": "The café is closed.",
              "label": "The café is closed."
            },
            {
              "value": "Nobody wants coffee.",
              "label": "Nobody wants coffee."
            },
            {
              "value": "The machine is not working.",
              "label": "The machine is not working."
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Conversation 2: which languages is Emma studying?",
          "accepted": [
            "French and Spanish"
          ],
          "explanation": "Emma studies French and Spanish.",
          "options": [
            {
              "value": "French and Spanish",
              "label": "French and Spanish"
            },
            {
              "value": "French and Chinese",
              "label": "French and Chinese"
            },
            {
              "value": "Spanish and German",
              "label": "Spanish and German"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Conversation 2: where is Emma at university?",
          "accepted": [
            "Leeds"
          ],
          "explanation": "The speaker says she is at university in Leeds.",
          "options": [
            {
              "value": "London",
              "label": "London"
            },
            {
              "value": "Leeds",
              "label": "Leeds"
            },
            {
              "value": "Madrid",
              "label": "Madrid"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Conversation 3: what does the father do?",
          "accepted": [
            "He is a designer."
          ],
          "explanation": "The father’s job is designer.",
          "options": [
            {
              "value": "He is a doctor.",
              "label": "He is a doctor."
            },
            {
              "value": "He is a teacher.",
              "label": "He is a teacher."
            },
            {
              "value": "He is a designer.",
              "label": "He is a designer."
            }
          ]
        },
        {
          "id": "6",
          "prompt": "Conversation 3: how long is his trip to Dubai?",
          "accepted": [
            "two weeks"
          ],
          "explanation": "He is going there for two weeks.",
          "options": [
            {
              "value": "two weeks",
              "label": "two weeks"
            },
            {
              "value": "two days",
              "label": "two days"
            },
            {
              "value": "two months",
              "label": "two months"
            }
          ]
        }
      ],
      "hint": "Listen for whose son is unwell, the broken machine, two languages, the city, the job and the length of the trip."
    },
    {
      "id": "07",
      "title": "Use pronouns to help",
      "type": "choice",
      "source": "Unit 8 · Personal pronouns, SB 73",
      "instruction": "Choose the pronoun that fits the named person or thing.",
      "rows": [
        {
          "id": "1",
          "prompt": "I can’t find my bag. Can you help ____?",
          "accepted": [
            "me"
          ],
          "explanation": "After help, I becomes me.",
          "options": [
            {
              "value": "I",
              "label": "I"
            },
            {
              "value": "me",
              "label": "me"
            },
            {
              "value": "my",
              "label": "my"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Nia has the keys. Ask ____.",
          "accepted": [
            "her"
          ],
          "explanation": "Nia is she; after ask, use her.",
          "options": [
            {
              "value": "she",
              "label": "she"
            },
            {
              "value": "hers",
              "label": "hers"
            },
            {
              "value": "her",
              "label": "her"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Joel knows the address. Talk to ____.",
          "accepted": [
            "him"
          ],
          "explanation": "After to, he becomes him.",
          "options": [
            {
              "value": "him",
              "label": "him"
            },
            {
              "value": "he",
              "label": "he"
            },
            {
              "value": "his",
              "label": "his"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "The keys are here. Did you leave ____ on the table?",
          "accepted": [
            "them"
          ],
          "explanation": "Keys is plural; the object pronoun is them.",
          "options": [
            {
              "value": "they",
              "label": "they"
            },
            {
              "value": "them",
              "label": "them"
            },
            {
              "value": "it",
              "label": "it"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "My phone was in the living room. I found ____ on the sofa.",
          "accepted": [
            "it"
          ],
          "explanation": "Phone is one thing: it.",
          "options": [
            {
              "value": "him",
              "label": "him"
            },
            {
              "value": "them",
              "label": "them"
            },
            {
              "value": "it",
              "label": "it"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "We are new here. Can you show ____ the kitchen?",
          "accepted": [
            "us"
          ],
          "explanation": "After show, we becomes us.",
          "options": [
            {
              "value": "we",
              "label": "we"
            },
            {
              "value": "us",
              "label": "us"
            },
            {
              "value": "our",
              "label": "our"
            }
          ]
        }
      ],
      "hint": "I → me; she → her; he → him; they → them; it → it; we → us."
    },
    {
      "id": "08",
      "title": "Build a helpful conversation",
      "type": "sequence",
      "source": "Unit 8 · Lost items and messages, SB 71–73",
      "instruction": "Put the cards in order.",
      "rows": [
        {
          "id": "1",
          "prompt": "Ask about a lost item.",
          "tokens": [
            "you last",
            "have them?",
            "When did"
          ],
          "accepted": [
            "When did you last have them?"
          ],
          "explanation": "When did you last have them asks about the last time."
        },
        {
          "id": "2",
          "prompt": "Explain that you are not certain.",
          "tokens": [
            "in the kitchen.",
            "Maybe",
            "I left them"
          ],
          "accepted": [
            "Maybe I left them in the kitchen."
          ],
          "explanation": "Maybe expresses uncertainty."
        },
        {
          "id": "3",
          "prompt": "Ask what Nia is doing now.",
          "tokens": [
            "she",
            "What is",
            "doing?"
          ],
          "accepted": [
            "What is she doing?"
          ],
          "explanation": "What is she + -ing asks about her current activity."
        },
        {
          "id": "4",
          "prompt": "Ask someone to send a greeting.",
          "tokens": [
            "to Joel.",
            "hello",
            "Say"
          ],
          "accepted": [
            "Say hello to Joel."
          ],
          "explanation": "Say hello to… sends a greeting."
        }
      ],
      "hint": "When did you last…? Maybe… What is she…? Say hello…"
    },
    {
      "id": "09",
      "title": "Match verbs and jobs",
      "type": "bank",
      "source": "Unit 8 · Verbs and people, SB 75",
      "instruction": "Use each card once.",
      "rows": [
        {
          "id": "1",
          "prompt": "Nia teaches. She is a ____.",
          "accepted": [
            "teacher"
          ],
          "explanation": "Teach + -er gives teacher."
        },
        {
          "id": "2",
          "prompt": "Joel designs websites. He is a ____.",
          "accepted": [
            "designer"
          ],
          "explanation": "Design + -er gives designer."
        },
        {
          "id": "3",
          "prompt": "Mina writes stories. She is a ____.",
          "accepted": [
            "writer"
          ],
          "explanation": "Write becomes writer."
        },
        {
          "id": "4",
          "prompt": "Ben drives a bus. He is a ____.",
          "accepted": [
            "driver"
          ],
          "explanation": "Drive becomes driver."
        },
        {
          "id": "5",
          "prompt": "Rosa plays basketball. She is a ____.",
          "accepted": [
            "player"
          ],
          "explanation": "Play + -er gives player."
        },
        {
          "id": "6",
          "prompt": "Omar works in a factory. He is a factory ____.",
          "accepted": [
            "worker"
          ],
          "explanation": "Work + -er gives worker."
        }
      ],
      "bank": [
        {
          "value": "writer",
          "label": "writer"
        },
        {
          "value": "driver",
          "label": "driver"
        },
        {
          "value": "teacher",
          "label": "teacher"
        },
        {
          "value": "worker",
          "label": "worker"
        },
        {
          "value": "designer",
          "label": "designer"
        },
        {
          "value": "player",
          "label": "player"
        }
      ],
      "hint": "Many job words end in -er. Write → writer; drive → driver."
    },
    {
      "id": "10",
      "title": "Listen and find the objects",
      "type": "choice",
      "source": "Unit 8 · Original human Track 135, SB 72",
      "instruction": "Listen to all four conversations. Use the recording, not the picture wall.",
      "rows": [
        {
          "id": "1",
          "prompt": "Conversation 1: where are the glasses?",
          "accepted": [
            "in the bathroom, next to the sink"
          ],
          "explanation": "The glasses were seen next to the bathroom sink.",
          "options": [
            {
              "value": "in the kitchen, on the table",
              "label": "in the kitchen, on the table"
            },
            {
              "value": "in the bathroom, next to the sink",
              "label": "in the bathroom, next to the sink"
            },
            {
              "value": "in the bedroom, on a chair",
              "label": "in the bedroom, on a chair"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Conversation 2: what is missing?",
          "accepted": [
            "a passport"
          ],
          "explanation": "The speaker needs the passport for a flight.",
          "options": [
            {
              "value": "keys",
              "label": "keys"
            },
            {
              "value": "glasses",
              "label": "glasses"
            },
            {
              "value": "a passport",
              "label": "a passport"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Conversation 2: where is it found?",
          "accepted": [
            "on the carpet, next to the bed"
          ],
          "explanation": "The shelf is an earlier suggestion; it is found by the bed.",
          "options": [
            {
              "value": "on the carpet, next to the bed",
              "label": "on the carpet, next to the bed"
            },
            {
              "value": "on the shelf in the living room",
              "label": "on the shelf in the living room"
            },
            {
              "value": "inside a cupboard",
              "label": "inside a cupboard"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Conversation 3: where are the keys?",
          "accepted": [
            "on the sofa"
          ],
          "explanation": "The keys are found on the sofa.",
          "options": [
            {
              "value": "on the kitchen table",
              "label": "on the kitchen table"
            },
            {
              "value": "on the sofa",
              "label": "on the sofa"
            },
            {
              "value": "under a chair",
              "label": "under a chair"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Conversation 4: what is missing?",
          "accepted": [
            "a phone"
          ],
          "explanation": "The speaker says I don’t have my phone.",
          "options": [
            {
              "value": "a passport",
              "label": "a passport"
            },
            {
              "value": "a bag",
              "label": "a bag"
            },
            {
              "value": "a phone",
              "label": "a phone"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "Conversation 4: where was it?",
          "accepted": [
            "on the kitchen table"
          ],
          "explanation": "The speaker confirms it was on the table after suggesting the kitchen.",
          "options": [
            {
              "value": "on the kitchen table",
              "label": "on the kitchen table"
            },
            {
              "value": "on the bathroom shelf",
              "label": "on the bathroom shelf"
            },
            {
              "value": "on the bed",
              "label": "on the bed"
            }
          ]
        }
      ],
      "hint": "A suggestion with maybe is not always the final location. Listen to what they find."
    },
    {
      "id": "11",
      "title": "Help the open-day visitor",
      "type": "dialogue",
      "source": "Unit 8 · Lost-item conversation, SB 73",
      "instruction": "Work with a partner: visitor and helper. Use the card and picture A. Speak or save notes, then change roles.",
      "rows": [
        {
          "id": "1",
          "prompt": "Visitor: explain what you lost, its colour and when you visited."
        },
        {
          "id": "2",
          "prompt": "Helper: ask where the visitor last had the keys. Visitor: answer with maybe or I’m not sure."
        },
        {
          "id": "3",
          "prompt": "Helper: check the picture and say where the keys are. Use them."
        },
        {
          "id": "4",
          "prompt": "Explain who can return the keys and what she is doing. Use her and a present-continuous form."
        }
      ],
      "passage": "OPEN DAY CARD — You visited the home studio at 10.00. Now you cannot find your keys with a burgundy key ring. Maybe you left them in the living room, but you are not sure. The helper checks the pictures: the keys are on the table in the kitchen, picture A. Ask for Nia when you return. She is working in the kitchen and will give them to you. These details are made up and are different from the recordings.",
      "image": "assets/home-studio.png",
      "imageAlt": "Four rooms: A a kitchen with keys on the table; B a bathroom with glasses on a shelf; C a bedroom with a bag on a chair; D a living room with a phone on the sofa.",
      "imagePanels": false,
      "imageCaption": "The keys with the burgundy key ring are on the kitchen table in A.",
      "compactPrint": true,
      "printNewPage": true,
      "criteria": [
        "We identify the keys, colour and 10.00 visit.",
        "We ask a useful question and mark uncertainty with maybe or I’m not sure.",
        "We locate the keys on the kitchen table and use them.",
        "We ask for Nia, use her and say she is working in the kitchen."
      ],
      "hint": "I can’t find… What colour…? When did you last…? Maybe… I found them… Ask for Nia. Talk to her. She’s working…",
      "modelAnswer": "Visitor: Hello. I visited at ten this morning and I can’t find my keys. The key ring is burgundy. Helper: When did you last have them? Visitor: I’m not sure. Maybe I left them in the living room. Helper: Wait a minute. I found them on the kitchen table. Visitor: Great! Who can I ask for? Helper: Ask for Nia. She’s working in the kitchen. Talk to her; she has them. Visitor: Thank you!"
    },
    {
      "id": "12",
      "title": "Write a worker profile",
      "type": "writing",
      "source": "Unit 8 · Writing about a worker, SB 75",
      "instruction": "Write about someone you know or invent a person. Write one sentence for each point: name; home; job; workplace; opinion of the job; office or workspace; current activity. Your teacher will check the language with you.",
      "rows": [
        {
          "id": "1",
          "prompt": "A person and their work"
        }
      ],
      "wordRange": null,
      "printNewPage": true,
      "printLines": 10,
      "criteria": [
        "I include a name, home, job and workplace.",
        "I say whether the person likes the job.",
        "I describe the office or workspace.",
        "I use is/are + -ing for a current activity."
      ],
      "hint": "Her/His name is… She/He lives… works… likes… There is… At the moment she/he is…",
      "modelAnswer": "My friend’s name is Mara. She lives in a small flat in Pineford. She is a writer. She usually works at home. She likes her job because she can tell stories. She doesn’t have an office, but she has a table in the living room. At the moment she is writing a book for children."
    }
  ]
};
root.AcademyQuest=Q;if(typeof module!=='undefined')module.exports=Q;
})(typeof window==='undefined'?globalThis:window);
