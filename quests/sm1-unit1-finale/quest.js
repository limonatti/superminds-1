(function(root){'use strict';const Q={
  "id": "sm1-unit1-finale",
  "course": "sm1",
  "title": "The Classroom Treasure",
  "edition": "Super Minds 1 Second Edition",
  "publisher": "Cambridge University Press",
  "section": "Unit 1 finale · At school",
  "level": "Pre-A1 · young learners",
  "pdf": "sm1-unit1-finale.pdf",
  "coverImage": "assets/classroom-actions.png",
  "youngLearners": true,
  "courseUrl": "../../units.html?course=sm1#u1-quest",
  "story": "A new friend is coming to your class. Find the school things, listen and help. Make two question cards. Your classroom is ready!",
  "finalHeading": "Welcome to our class!",
  "successMessage": "Your classroom is ready! Welcome your new friend.",
  "outcomes": [
    "I can name classroom things.",
    "I can ask “What’s this?” and answer.",
    "I can ask “Is it a …?” and say yes or no.",
    "I can understand classroom instructions.",
    "I can hear and say /æ/ in bag and black.",
    "I can name the five senses.",
    "I can ask for a thing politely and help a friend.",
    "I can write a short question card."
  ],
  "stations": [
    {
      "name": "Find the treasure",
      "description": "School things",
      "story": "Find the things for our new friend.",
      "clue": "Find case in pencil case. Write its first letter.",
      "letter": "C"
    },
    {
      "name": "Guess the object",
      "description": "Listen and build",
      "story": "Listen carefully. Make a guessing game.",
      "clue": "Find ruler. Write its third letter.",
      "letter": "L"
    },
    {
      "name": "Help and discover",
      "description": "Instructions and senses",
      "story": "Help in class. Use your senses.",
      "clue": "Find taste. Write its second letter.",
      "letter": "A"
    },
    {
      "name": "Listen and look",
      "description": "Sounds and short answers",
      "story": "Hear the sounds. Check the pictures.",
      "clue": "Find Yes. Write its last letter.",
      "letter": "S"
    },
    {
      "name": "Welcome a friend",
      "description": "Talk and make cards",
      "story": "Take turns. Make two question cards.",
      "clue": "Find school. Write its first letter.",
      "letter": "S"
    }
  ],
  "tasks": [
    {
      "id": "01",
      "title": "Find the small things",
      "type": "match",
      "source": "Classroom objects · SB p. 10",
      "instruction": "Look. Match pictures A–D. Use each word once.",
      "image": "assets/objects-one.png",
      "imageAlt": "A: a yellow pencil. B: a ruler. C: a rubber. D: a burgundy pencil case.",
      "imageCaption": "A and B are at the top. C and D are at the bottom.",
      "bank": [
        {
          "value": "rubber",
          "label": "rubber"
        },
        {
          "value": "pencil case",
          "label": "pencil case"
        },
        {
          "value": "pencil",
          "label": "pencil"
        },
        {
          "value": "ruler",
          "label": "ruler"
        }
      ],
      "rows": [
        {
          "id": "A",
          "prompt": "Picture A",
          "accepted": [
            "pencil"
          ],
          "explanation": "It has a wooden body and a sharp point."
        },
        {
          "id": "B",
          "prompt": "Picture B",
          "accepted": [
            "ruler"
          ],
          "explanation": "It is straight and has measuring marks."
        },
        {
          "id": "C",
          "prompt": "Picture C",
          "accepted": [
            "rubber"
          ],
          "explanation": "Use it to rub out pencil marks."
        },
        {
          "id": "D",
          "prompt": "Picture D",
          "accepted": [
            "pencil case"
          ],
          "explanation": "It has a zip. Put your pencils in it."
        }
      ],
      "hint": "Look at the shape. Say each word."
    },
    {
      "id": "02",
      "title": "Pack the schoolbag",
      "type": "match",
      "source": "Classroom objects · SB p. 10",
      "instruction": "Look. Match pictures A–D. Use each word once.",
      "image": "assets/objects-two.png",
      "imageAlt": "A: a schoolbag. B: a notebook with blank ruled pages. C: a book with animal pictures. D: a blue pen.",
      "imageCaption": "Look at the pages: one has lines, one has story pictures.",
      "bank": [
        {
          "value": "pen",
          "label": "pen"
        },
        {
          "value": "book",
          "label": "book"
        },
        {
          "value": "bag",
          "label": "bag"
        },
        {
          "value": "notebook",
          "label": "notebook"
        }
      ],
      "rows": [
        {
          "id": "A",
          "prompt": "Picture A",
          "accepted": [
            "bag"
          ],
          "explanation": "This schoolbag has straps and a pocket."
        },
        {
          "id": "B",
          "prompt": "Picture B",
          "accepted": [
            "notebook"
          ],
          "explanation": "Write on the blank lines in this notebook."
        },
        {
          "id": "C",
          "prompt": "Picture C",
          "accepted": [
            "book"
          ],
          "explanation": "Read the story in this picture book."
        },
        {
          "id": "D",
          "prompt": "Picture D",
          "accepted": [
            "pen"
          ],
          "explanation": "This is a blue ballpoint pen."
        }
      ],
      "hint": "Notebook: blank lines to write on. Book: a story to read."
    },
    {
      "id": "03",
      "title": "Listen and find",
      "type": "choice",
      "source": "Original human SB track 12 · SB p. 11",
      "instruction": "Listen to the four conversations. Choose the real object in each one. Listen again if you need to.",
      "rows": [
        {
          "id": "1",
          "prompt": "Conversation 1",
          "accepted": [
            "a rubber"
          ],
          "explanation": "The girl says yes: it is a rubber.",
          "options": [
            {
              "value": "a pencil",
              "label": "a pencil"
            },
            {
              "value": "a rubber",
              "label": "a rubber"
            },
            {
              "value": "a pen",
              "label": "a pen"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Conversation 2",
          "accepted": [
            "a ruler"
          ],
          "explanation": "The girl says, “It’s a ruler.”",
          "options": [
            {
              "value": "a ruler",
              "label": "a ruler"
            },
            {
              "value": "a bag",
              "label": "a bag"
            },
            {
              "value": "a book",
              "label": "a book"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Conversation 3",
          "accepted": [
            "a pen"
          ],
          "explanation": "The first guess is wrong. It is a pen.",
          "options": [
            {
              "value": "a pencil case",
              "label": "a pencil case"
            },
            {
              "value": "a pencil",
              "label": "a pencil"
            },
            {
              "value": "a pen",
              "label": "a pen"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Conversation 4",
          "accepted": [
            "a pencil case"
          ],
          "explanation": "The girl says yes: it is a pencil case.",
          "options": [
            {
              "value": "a pencil case",
              "label": "a pencil case"
            },
            {
              "value": "a desk",
              "label": "a desk"
            },
            {
              "value": "a notebook",
              "label": "a notebook"
            }
          ]
        }
      ],
      "hint": "Listen to the answer, too. A guess can be wrong."
    },
    {
      "id": "04",
      "title": "Build a guessing game",
      "type": "sequence",
      "source": "Questions and short answers · SB p. 11",
      "instruction": "Click the cards in order. Then say the three lines.",
      "rows": [
        {
          "id": "1",
          "prompt": "Ask the question.",
          "accepted": [
            "What’s this?"
          ],
          "explanation": "What’s this? asks for the name of an object.",
          "tokens": [
            "this?",
            "What’s"
          ]
        },
        {
          "id": "2",
          "prompt": "Guess: a ruler.",
          "accepted": [
            "Is it a ruler?"
          ],
          "explanation": "Is it a ruler? is a yes/no question.",
          "tokens": [
            "a ruler?",
            "Is",
            "it"
          ]
        },
        {
          "id": "3",
          "prompt": "Say yes.",
          "accepted": [
            "Yes, it is."
          ],
          "explanation": "The short answer is Yes, it is.",
          "tokens": [
            "is.",
            "Yes,",
            "it"
          ]
        }
      ],
      "hint": "What’s …? / Is it …? / Yes, it …"
    },
    {
      "id": "05",
      "title": "Help in the classroom",
      "type": "match",
      "source": "Classroom instructions · SB pp. 13, 17",
      "instruction": "Look. Match the instructions to pictures A–D. Say please.",
      "image": "assets/classroom-actions.png",
      "imageAlt": "A: a child sits at a desk. B: a child passes a pen to a friend. C: a child opens a bag. D: a child puts a book into a bag.",
      "imageCaption": "The arrow in D shows the book going into the bag.",
      "bank": [
        {
          "value": "Open your bag, please.",
          "label": "Open your bag, please."
        },
        {
          "value": "Put away your book, please.",
          "label": "Put away your book, please."
        },
        {
          "value": "Sit at your desk, please.",
          "label": "Sit at your desk, please."
        },
        {
          "value": "Pass me a pen, please.",
          "label": "Pass me a pen, please."
        }
      ],
      "rows": [
        {
          "id": "A",
          "prompt": "Picture A",
          "accepted": [
            "Sit at your desk, please."
          ],
          "explanation": "The child is sitting at a desk."
        },
        {
          "id": "B",
          "prompt": "Picture B",
          "accepted": [
            "Pass me a pen, please."
          ],
          "explanation": "One child is giving a pen to a friend."
        },
        {
          "id": "C",
          "prompt": "Picture C",
          "accepted": [
            "Open your bag, please."
          ],
          "explanation": "The child is opening the bag."
        },
        {
          "id": "D",
          "prompt": "Picture D",
          "accepted": [
            "Put away your book, please."
          ],
          "explanation": "The book is going into the bag."
        }
      ],
      "hint": "Look at the hands and the objects."
    },
    {
      "id": "06",
      "title": "Five senses",
      "type": "bank",
      "source": "Senses · original human SB track 21 · SB pp. 18–19",
      "instruction": "Listen. Put the five words in the order you hear them. Then say the words.",
      "bank": [
        {
          "value": "touch",
          "label": "touch"
        },
        {
          "value": "smell",
          "label": "smell"
        },
        {
          "value": "look",
          "label": "look"
        },
        {
          "value": "taste",
          "label": "taste"
        },
        {
          "value": "listen",
          "label": "listen"
        }
      ],
      "rows": [
        {
          "id": "1",
          "prompt": "Number 1",
          "accepted": [
            "look"
          ],
          "explanation": "Use your eyes to look."
        },
        {
          "id": "2",
          "prompt": "Number 2",
          "accepted": [
            "listen"
          ],
          "explanation": "Use your ears to listen."
        },
        {
          "id": "3",
          "prompt": "Number 3",
          "accepted": [
            "smell"
          ],
          "explanation": "Use your nose to smell."
        },
        {
          "id": "4",
          "prompt": "Number 4",
          "accepted": [
            "taste"
          ],
          "explanation": "Use your tongue to taste."
        },
        {
          "id": "5",
          "prompt": "Number 5",
          "accepted": [
            "touch"
          ],
          "explanation": "Feel something when you touch it."
        }
      ],
      "hint": "You will hear numbers 1–5. Listen for one word after each number."
    },
    {
      "id": "07",
      "title": "Hear the a sound",
      "type": "choice",
      "source": "Phonics: the letter sound a · original human SB track 19 · SB p. 15",
      "instruction": "Listen to the rhyme. Choose the word you hear in each pair. Say the four words. They all have the short a sound /æ/.",
      "rows": [
        {
          "id": "1",
          "prompt": "Pair 1",
          "accepted": [
            "back"
          ],
          "explanation": "Come back, Matt! Back has /æ/.",
          "options": [
            {
              "value": "book",
              "label": "book"
            },
            {
              "value": "back",
              "label": "back"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Pair 2",
          "accepted": [
            "Matt"
          ],
          "explanation": "The speaker calls Matt.",
          "options": [
            {
              "value": "Matt",
              "label": "Matt"
            },
            {
              "value": "Misty",
              "label": "Misty"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Pair 3",
          "accepted": [
            "black"
          ],
          "explanation": "The bag is black. Black has /æ/.",
          "options": [
            {
              "value": "blue",
              "label": "blue"
            },
            {
              "value": "black",
              "label": "black"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Pair 4",
          "accepted": [
            "bag"
          ],
          "explanation": "Here’s your black bag! Bag has /æ/.",
          "options": [
            {
              "value": "bag",
              "label": "bag"
            },
            {
              "value": "pen",
              "label": "pen"
            }
          ]
        }
      ],
      "hint": "Listen, then repeat: back, Matt, black, bag."
    },
    {
      "id": "08",
      "title": "Yes or no?",
      "type": "choice",
      "source": "Questions and short answers; Think back · SB pp. 11, 21",
      "instruction": "Look at these pictures. Read each question. Choose the answer.",
      "image": "assets/objects-two.png",
      "imageAlt": "A: a schoolbag. B: a notebook with blank ruled pages. C: a book with animal pictures. D: a blue pen.",
      "imageCaption": "Use this picture for all four questions.",
      "rows": [
        {
          "id": "1",
          "prompt": "Picture A: Is it a pencil case?",
          "accepted": [
            "No, it isn’t."
          ],
          "explanation": "It is a bag.",
          "options": [
            {
              "value": "Yes, it is.",
              "label": "Yes, it is."
            },
            {
              "value": "No, it isn’t.",
              "label": "No, it isn’t."
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Picture B: Is it a notebook?",
          "accepted": [
            "Yes, it is."
          ],
          "explanation": "The notebook has blank ruled pages.",
          "options": [
            {
              "value": "No, it isn’t.",
              "label": "No, it isn’t."
            },
            {
              "value": "Yes, it is.",
              "label": "Yes, it is."
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Picture C: Is it a book?",
          "accepted": [
            "Yes, it is."
          ],
          "explanation": "It is a storybook.",
          "options": [
            {
              "value": "Yes, it is.",
              "label": "Yes, it is."
            },
            {
              "value": "No, it isn’t.",
              "label": "No, it isn’t."
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Picture D: Is it a pencil?",
          "accepted": [
            "No, it isn’t."
          ],
          "explanation": "It is a pen.",
          "options": [
            {
              "value": "Yes, it is.",
              "label": "Yes, it is."
            },
            {
              "value": "No, it isn’t.",
              "label": "No, it isn’t."
            }
          ]
        }
      ],
      "hint": "Look at the picture before you answer.",
      "compactPrint": true
    },
    {
      "id": "09",
      "title": "Play and help a friend",
      "type": "dialogue",
      "source": "Guessing game, helping each other and polite instructions · SB pp. 11, 13–15, 17",
      "instruction": "Play with a partner or your teacher. Use classroom things. Take turns. You can speak; you do not need to type.",
      "rows": [
        {
          "id": "1",
          "prompt": "A: hide one thing. B: ask “Is it a …?” A: answer yes or no."
        },
        {
          "id": "2",
          "prompt": "A: show it. B: ask “What’s this?” A: answer “It’s a …”"
        },
        {
          "id": "3",
          "prompt": "B: ask “Pass me a …, please.” A: give it and say “Here you are.” B: say “Thank you.”"
        },
        {
          "id": "4",
          "prompt": "Swap roles. Use a different thing. Help your partner."
        }
      ],
      "criteria": [
        "I ask “What’s this?” or “Is it a …?”",
        "I name the thing and give a short answer.",
        "I say please and thank you.",
        "We both have a turn."
      ],
      "hint": "Is it a pen? / No, it isn’t. / It’s a pencil. / Here you are. / Thank you.",
      "modelAnswer": "B: Is it a pen? A: No, it isn’t. B: What’s this? A: It’s a pencil. B: Pass me a pencil, please. A: Here you are. B: Thank you. Then swap roles."
    },
    {
      "id": "10",
      "title": "Make two question cards",
      "type": "writing",
      "wordRange": null,
      "printDraftsTogether": false,
      "printLinesByRow": [
        3,
        3
      ],
      "source": "Question cards and creative classroom pictures · SB pp. 17, 20",
      "instruction": "Choose two different classroom things. Write a question and an answer for each card. On paper, draw the things too. Then play with your cards.",
      "passage": "Use the pictures in Challenges 1–2, or your own classroom things. One model: What’s this? It’s a ruler.",
      "rows": [
        {
          "id": "1",
          "prompt": "Card 1: my question and answer"
        },
        {
          "id": "2",
          "prompt": "Card 2: a different thing"
        }
      ],
      "criteria": [
        "I use two different classroom words.",
        "Each card has a question and an answer.",
        "I check the spelling of my object words.",
        "I read my cards to a partner."
      ],
      "hint": "What’s this? / It’s a … / Is it a …? / Yes, it is. / No, it isn’t.",
      "modelAnswer": "CARD 1\nWhat’s this? It’s a bag.\n\nCARD 2\nWhat’s this? It’s a notebook.",
      "printDrawingBox": 110
    }
  ]
};root.AcademyQuest=Q;if(typeof module!=='undefined')module.exports=Q;})(typeof window==='undefined'?globalThis:window);
