(function(root){'use strict';const Q={
  "id": "gateway-a1p-unit2-finale",
  "title": "The School Discovery Trail",
  "edition": "Gateway A1+ Second Edition",
  "publisher": "Macmillan Education",
  "section": "Unit 2 finale · School days",
  "level": "A1+",
  "course": "gateway-a1p",
  "courseUrl": "../../gateway-a1p-u2.html#unit-quest",
  "pdf": "gateway-a1p-unit2-finale.pdf",
  "coverImage": "assets/school-helpers.png",
  "finalHeading": "Your school trail is ready!",
  "successMessage": "Your school trail is ready! Show a new student around and share your school message.",
  "story": "New students are visiting Oak School. Help them find school things, meet the student helpers and choose a club. Listen to a school interview, follow the trail and write a short message to an e-pal.",
  "outcomes": [
    "I can name school subjects and everyday school objects.",
    "I can use this, that, these and those with clear context.",
    "I can choose articles and form common plurals.",
    "I can ask questions about people, things and prices.",
    "I can use possessive pronouns and ’s to show ownership.",
    "I can understand a school interview and find facts in a notice.",
    "I can describe a person’s hair and identify their objects.",
    "I can write a short email about myself and my school."
  ],
  "stations": [
    {
      "name": "Collect your kit",
      "description": "School things and subjects",
      "story": "Find the things and match them to school life.",
      "clue": "Find science in Challenge 2. Take its first letter.",
      "letter": "S"
    },
    {
      "name": "Point and listen",
      "description": "Determiners and school interviews",
      "story": "Choose clear words and listen to the reporter.",
      "clue": "Fred has a pencil case in Challenge 4. Take the first letter of case.",
      "letter": "C"
    },
    {
      "name": "Ask the right questions",
      "description": "Question cards and ownership",
      "story": "Ask a helper and return each thing to its owner.",
      "clue": "Find How in Challenge 5. Take its first letter.",
      "letter": "H"
    },
    {
      "name": "Read the school clues",
      "description": "Plurals and club information",
      "story": "Read the new notice before choosing a club.",
      "clue": "Find Oak in the notice in Challenge 8. Take its first letter.",
      "letter": "O"
    },
    {
      "name": "Meet a helper",
      "description": "Descriptions and replies",
      "story": "Use the picture and choose a clear response.",
      "clue": "Find objects in the instruction for Challenge 9. Take its first letter.",
      "letter": "O"
    },
    {
      "name": "Share your school",
      "description": "Speaking and a short email",
      "story": "Introduce a helper and write to an e-pal.",
      "clue": "Find long in the hint for Challenge 11. Take its first letter.",
      "letter": "L"
    }
  ],
  "tasks": [
    {
      "id": "01",
      "title": "Find the four school things",
      "type": "match",
      "source": "Unit 2 · everyday objects",
      "image": "assets/school-helpers.png",
      "imageAlt": "A: long straight fair hair, a calculator. B: short dark curly hair, a red folder. C: long dark curly hair, a green pencil case. D: short straight fair hair, a pair of trainers.",
      "instruction": "Match the object in each picture to its word. Use each card once.",
      "bank": [
        {
          "value": "a pencil case",
          "label": "a pencil case"
        },
        {
          "value": "trainers",
          "label": "trainers"
        },
        {
          "value": "a calculator",
          "label": "a calculator"
        },
        {
          "value": "a folder",
          "label": "a folder"
        }
      ],
      "rows": [
        {
          "prompt": "Picture A",
          "accepted": [
            "a calculator"
          ],
          "explanation": "The object has a number display and buttons.",
          "id": "1"
        },
        {
          "prompt": "Picture B",
          "accepted": [
            "a folder"
          ],
          "explanation": "The red folder holds sheets of paper.",
          "id": "2"
        },
        {
          "prompt": "Picture C",
          "accepted": [
            "a pencil case"
          ],
          "explanation": "The green zipped case holds pencils.",
          "id": "3"
        },
        {
          "prompt": "Picture D",
          "accepted": [
            "trainers"
          ],
          "explanation": "The person is holding a pair of sports shoes.",
          "id": "4"
        }
      ],
      "hint": "Look at the object each person is holding."
    },
    {
      "id": "02",
      "title": "Choose the school subject",
      "type": "bank",
      "source": "Unit 2 · school subjects",
      "instruction": "Match each short lesson note to a subject. Use each card once.",
      "bank": [
        {
          "value": "music",
          "label": "music"
        },
        {
          "value": "history",
          "label": "history"
        },
        {
          "value": "PE",
          "label": "PE"
        },
        {
          "value": "science",
          "label": "science"
        },
        {
          "value": "maths",
          "label": "maths"
        },
        {
          "value": "geography",
          "label": "geography"
        }
      ],
      "rows": [
        {
          "prompt": "We work with numbers and a calculator.",
          "accepted": [
            "maths"
          ],
          "explanation": "Maths is the subject connected with calculations.",
          "id": "1"
        },
        {
          "prompt": "We study countries and places.",
          "accepted": [
            "geography"
          ],
          "explanation": "Geography studies places and countries.",
          "id": "2"
        },
        {
          "prompt": "We sing and play instruments.",
          "accepted": [
            "music"
          ],
          "explanation": "Music includes singing and instruments.",
          "id": "3"
        },
        {
          "prompt": "We do experiments about how things work.",
          "accepted": [
            "science"
          ],
          "explanation": "Experiments are part of science.",
          "id": "4"
        },
        {
          "prompt": "We study people and events in the past.",
          "accepted": [
            "history"
          ],
          "explanation": "History studies the past.",
          "id": "5"
        },
        {
          "prompt": "We play sports and do exercise.",
          "accepted": [
            "PE"
          ],
          "explanation": "PE means physical education.",
          "id": "6"
        }
      ],
      "hint": "Each note gives the activity, not a teacher’s name."
    },
    {
      "id": "03",
      "title": "Point to the right things",
      "type": "choice",
      "source": "Unit 2 · demonstratives and articles",
      "instruction": "Read the position and number. Choose the word that fits.",
      "rows": [
        {
          "prompt": "You are holding one folder: “____ is my folder.”",
          "accepted": [
            "This"
          ],
          "explanation": "This is singular and near the speaker.",
          "options": [
            {
              "value": "These",
              "label": "These"
            },
            {
              "value": "That",
              "label": "That"
            },
            {
              "value": "This",
              "label": "This"
            }
          ],
          "id": "1"
        },
        {
          "prompt": "One bag is far away, across the room: “____ is my bag.”",
          "accepted": [
            "That"
          ],
          "explanation": "That is singular and far from the speaker.",
          "options": [
            {
              "value": "That",
              "label": "That"
            },
            {
              "value": "This",
              "label": "This"
            },
            {
              "value": "Those",
              "label": "Those"
            }
          ],
          "id": "2"
        },
        {
          "prompt": "You are holding two books: “____ are my books.”",
          "accepted": [
            "These"
          ],
          "explanation": "These is plural and near the speaker.",
          "options": [
            {
              "value": "This",
              "label": "This"
            },
            {
              "value": "These",
              "label": "These"
            },
            {
              "value": "That",
              "label": "That"
            }
          ],
          "id": "3"
        },
        {
          "prompt": "A pair of trainers is far away: “____ are my trainers.”",
          "accepted": [
            "Those"
          ],
          "explanation": "Those is plural and far from the speaker.",
          "options": [
            {
              "value": "These",
              "label": "These"
            },
            {
              "value": "That",
              "label": "That"
            },
            {
              "value": "Those",
              "label": "Those"
            }
          ],
          "id": "4"
        },
        {
          "prompt": "I’ve got ____ English book.",
          "accepted": [
            "an"
          ],
          "explanation": "English begins with a vowel sound.",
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
              "value": "the a",
              "label": "the a"
            }
          ],
          "id": "5"
        },
        {
          "prompt": "I’ve got a book. ____ book is for our class.",
          "accepted": [
            "The"
          ],
          "explanation": "The book is already mentioned.",
          "options": [
            {
              "value": "A",
              "label": "A"
            },
            {
              "value": "An",
              "label": "An"
            },
            {
              "value": "The",
              "label": "The"
            }
          ],
          "id": "6"
        }
      ],
      "hint": "Near: this/these. Far: that/those. Singular/plural matters too."
    },
    {
      "id": "04",
      "title": "Listen to the school reporter",
      "type": "choice",
      "source": "Unit 2 · original human recording, Unit Test 2 track 02",
      "instruction": "Listen to the reporter, Fred and Berta. Choose the detail that the speakers give.",
      "rows": [
        {
          "prompt": "Where is the reporter?",
          "accepted": [
            "at Eastminster School"
          ],
          "explanation": "The reporter names Eastminster School.",
          "options": [
            {
              "value": "at Monica’s home",
              "label": "at Monica’s home"
            },
            {
              "value": "at Eastminster School",
              "label": "at Eastminster School"
            },
            {
              "value": "at a sports shop",
              "label": "at a sports shop"
            }
          ],
          "id": "1"
        },
        {
          "prompt": "Which pair is in Fred’s bag?",
          "accepted": [
            "school books and a pencil case"
          ],
          "explanation": "Fred first names his school books and pencil case.",
          "options": [
            {
              "value": "a sandwich and trainers",
              "label": "a sandwich and trainers"
            },
            {
              "value": "a phone and a bottle",
              "label": "a phone and a bottle"
            },
            {
              "value": "school books and a pencil case",
              "label": "school books and a pencil case"
            }
          ],
          "id": "2"
        },
        {
          "prompt": "When does Fred play the video game?",
          "accepted": [
            "at lunchtime"
          ],
          "explanation": "He says he plays it at lunchtime.",
          "options": [
            {
              "value": "at lunchtime",
              "label": "at lunchtime"
            },
            {
              "value": "in the morning lesson",
              "label": "in the morning lesson"
            },
            {
              "value": "after school only",
              "label": "after school only"
            }
          ],
          "id": "3"
        },
        {
          "prompt": "Whose bag has Berta got today?",
          "accepted": [
            "Monica’s"
          ],
          "explanation": "Berta says it is her friend Monica’s bag.",
          "options": [
            {
              "value": "Fred’s",
              "label": "Fred’s"
            },
            {
              "value": "Monica’s",
              "label": "Monica’s"
            },
            {
              "value": "the reporter’s",
              "label": "the reporter’s"
            }
          ],
          "id": "4"
        },
        {
          "prompt": "Which statement about Monica’s things is true?",
          "accepted": [
            "Her bottle is empty."
          ],
          "explanation": "There is a bottle but no water in it. Monica has her phone with her.",
          "options": [
            {
              "value": "Her phone is in the bag.",
              "label": "Her phone is in the bag."
            },
            {
              "value": "Her bottle is empty.",
              "label": "Her bottle is empty."
            },
            {
              "value": "Her trainers are at home.",
              "label": "Her trainers are at home."
            }
          ],
          "id": "5"
        }
      ],
      "hint": "Separate the two students’ bags. Listen to “No” and the explanation after it."
    },
    {
      "id": "05",
      "title": "Build the questions and message",
      "type": "sequence",
      "source": "Unit 2 · question words, demonstratives and possession",
      "instruction": "Put all the cards in each row in the correct order.",
      "rows": [
        {
          "prompt": "Ask who owns the pencil case.",
          "accepted": [
            "Whose pencil case is this?"
          ],
          "explanation": "Whose asks about ownership.",
          "tokens": [
            "this?",
            "pencil case",
            "Whose",
            "is"
          ],
          "id": "1"
        },
        {
          "prompt": "Ask the ticket price.",
          "accepted": [
            "How much is the ticket?"
          ],
          "explanation": "How much asks about a price.",
          "tokens": [
            "is",
            "the ticket?",
            "How much"
          ],
          "id": "2"
        },
        {
          "prompt": "Ask about the trainers near you.",
          "accepted": [
            "Are these your trainers?"
          ],
          "explanation": "These refers to nearby plural things.",
          "tokens": [
            "trainers?",
            "these",
            "Are",
            "your"
          ],
          "id": "3"
        },
        {
          "prompt": "Say that the books belong to them.",
          "accepted": [
            "Those books are theirs."
          ],
          "explanation": "Theirs replaces their books.",
          "tokens": [
            "are",
            "theirs.",
            "Those books"
          ],
          "id": "4"
        }
      ],
      "hint": "Whose = owner; how much = price. Possessive pronouns do not take an extra noun."
    },
    {
      "id": "06",
      "title": "Return each thing to its owner",
      "type": "choice",
      "source": "Unit 2 · possessive pronouns",
      "instruction": "Choose the possessive pronoun. The owner is stated in every note.",
      "rows": [
        {
          "prompt": "This folder belongs to me. It’s ____.",
          "accepted": [
            "mine"
          ],
          "explanation": "Mine replaces my folder.",
          "options": [
            {
              "value": "my",
              "label": "my"
            },
            {
              "value": "mine",
              "label": "mine"
            },
            {
              "value": "me",
              "label": "me"
            }
          ],
          "id": "1"
        },
        {
          "prompt": "This bag belongs to you. It’s ____.",
          "accepted": [
            "yours"
          ],
          "explanation": "Yours replaces your bag.",
          "options": [
            {
              "value": "your",
              "label": "your"
            },
            {
              "value": "you",
              "label": "you"
            },
            {
              "value": "yours",
              "label": "yours"
            }
          ],
          "id": "2"
        },
        {
          "prompt": "This calculator belongs to Ana. It’s ____.",
          "accepted": [
            "hers"
          ],
          "explanation": "Hers replaces her calculator.",
          "options": [
            {
              "value": "hers",
              "label": "hers"
            },
            {
              "value": "her",
              "label": "her"
            },
            {
              "value": "she",
              "label": "she"
            }
          ],
          "id": "3"
        },
        {
          "prompt": "This pencil case belongs to Ben. It’s ____.",
          "accepted": [
            "his"
          ],
          "explanation": "His is both adjective and pronoun.",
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
          ],
          "id": "4"
        },
        {
          "prompt": "These books belong to us. They’re ____.",
          "accepted": [
            "ours"
          ],
          "explanation": "Ours replaces our books.",
          "options": [
            {
              "value": "our",
              "label": "our"
            },
            {
              "value": "ours",
              "label": "ours"
            },
            {
              "value": "us",
              "label": "us"
            }
          ],
          "id": "5"
        },
        {
          "prompt": "These trainers belong to them. They’re ____.",
          "accepted": [
            "theirs"
          ],
          "explanation": "Theirs replaces their trainers.",
          "options": [
            {
              "value": "their",
              "label": "their"
            },
            {
              "value": "them",
              "label": "them"
            },
            {
              "value": "theirs",
              "label": "theirs"
            }
          ],
          "id": "6"
        }
      ],
      "hint": "My folder → mine; your bag → yours; her calculator → hers; our books → ours."
    },
    {
      "id": "07",
      "title": "Make the plural labels",
      "type": "bank",
      "source": "Unit 2 · regular and irregular plurals",
      "instruction": "Choose the plural for each label. Use each card once.",
      "bank": [
        {
          "value": "women",
          "label": "women"
        },
        {
          "value": "boxes",
          "label": "boxes"
        },
        {
          "value": "feet",
          "label": "feet"
        },
        {
          "value": "children",
          "label": "children"
        },
        {
          "value": "teeth",
          "label": "teeth"
        },
        {
          "value": "men",
          "label": "men"
        }
      ],
      "rows": [
        {
          "prompt": "one child → three ____",
          "accepted": [
            "children"
          ],
          "explanation": "Child has the irregular plural children.",
          "id": "1"
        },
        {
          "prompt": "one man → two ____",
          "accepted": [
            "men"
          ],
          "explanation": "Man changes to men.",
          "id": "2"
        },
        {
          "prompt": "one woman → two ____",
          "accepted": [
            "women"
          ],
          "explanation": "Woman changes to women.",
          "id": "3"
        },
        {
          "prompt": "one tooth → many ____",
          "accepted": [
            "teeth"
          ],
          "explanation": "Tooth changes to teeth.",
          "id": "4"
        },
        {
          "prompt": "one foot → two ____",
          "accepted": [
            "feet"
          ],
          "explanation": "Foot changes to feet.",
          "id": "5"
        },
        {
          "prompt": "one box → four ____",
          "accepted": [
            "boxes"
          ],
          "explanation": "Add -es after x.",
          "id": "6"
        }
      ],
      "hint": "Some plurals change inside the word. Box adds -es."
    },
    {
      "id": "08",
      "title": "Read the Oak School notice",
      "type": "choice",
      "source": "Unit 2 · school reading: specific information and after-school activities",
      "instruction": "Read the new notice. Choose the answer supported by the notice.",
      "passage": "OAK SCHOOL — AFTER-SCHOOL CLUBS\nThe science club is on Monday at four o’clock in Room 3. It has got tablets and a big table for experiments.\nThe music club is on Wednesday at half past three in Room 5. It has got a piano and guitars.\nThe PE club is on Friday at four o’clock in the sports hall. Students need their trainers.\nAll three clubs are free. Ask Ana at the welcome desk for a club card.",
      "rows": [
        {
          "prompt": "Which club is on Wednesday?",
          "accepted": [
            "music"
          ],
          "explanation": "The music club meets on Wednesday.",
          "options": [
            {
              "value": "science",
              "label": "science"
            },
            {
              "value": "music",
              "label": "music"
            },
            {
              "value": "PE",
              "label": "PE"
            }
          ],
          "id": "1"
        },
        {
          "prompt": "What time is the science club?",
          "accepted": [
            "four o’clock"
          ],
          "explanation": "The notice gives four o’clock for science.",
          "options": [
            {
              "value": "half past three",
              "label": "half past three"
            },
            {
              "value": "three o’clock",
              "label": "three o’clock"
            },
            {
              "value": "four o’clock",
              "label": "four o’clock"
            }
          ],
          "id": "2"
        },
        {
          "prompt": "Where is the PE club?",
          "accepted": [
            "in the sports hall"
          ],
          "explanation": "PE is in the sports hall.",
          "options": [
            {
              "value": "in Room 3",
              "label": "in Room 3"
            },
            {
              "value": "in the sports hall",
              "label": "in the sports hall"
            },
            {
              "value": "in Room 5",
              "label": "in Room 5"
            }
          ],
          "id": "3"
        },
        {
          "prompt": "How much is a club?",
          "accepted": [
            "It is free."
          ],
          "explanation": "All three clubs are free.",
          "options": [
            {
              "value": "Two pounds.",
              "label": "Two pounds."
            },
            {
              "value": "Five pounds.",
              "label": "Five pounds."
            },
            {
              "value": "It is free.",
              "label": "It is free."
            }
          ],
          "id": "4"
        },
        {
          "prompt": "Has the school got a swimming pool?",
          "accepted": [
            "The notice does not say."
          ],
          "explanation": "The notice gives no information about a pool.",
          "options": [
            {
              "value": "Yes, it has.",
              "label": "Yes, it has."
            },
            {
              "value": "No, it hasn’t.",
              "label": "No, it hasn’t."
            },
            {
              "value": "The notice does not say.",
              "label": "The notice does not say."
            }
          ],
          "id": "5"
        }
      ],
      "hint": "A missing fact is not automatically a negative answer."
    },
    {
      "id": "09",
      "title": "Find the student helper",
      "type": "match",
      "source": "Unit 2 · describing people: hair and objects",
      "image": "assets/school-helpers.png",
      "imageAlt": "A: long straight fair hair, a calculator. B: short dark curly hair, a red folder. C: long dark curly hair, a green pencil case. D: short straight fair hair, a pair of trainers.",
      "instruction": "Use the hair and objects in the pictures. Match each description to A–D.",
      "bank": [
        {
          "value": "short straight fair hair; trainers",
          "label": "short straight fair hair; trainers"
        },
        {
          "value": "long dark curly hair; a pencil case",
          "label": "long dark curly hair; a pencil case"
        },
        {
          "value": "long straight fair hair; a calculator",
          "label": "long straight fair hair; a calculator"
        },
        {
          "value": "short dark curly hair; a red folder",
          "label": "short dark curly hair; a red folder"
        }
      ],
      "rows": [
        {
          "prompt": "Picture A",
          "accepted": [
            "long straight fair hair; a calculator"
          ],
          "explanation": "The long fair hair is straight; the object is a calculator.",
          "id": "1"
        },
        {
          "prompt": "Picture B",
          "accepted": [
            "short dark curly hair; a red folder"
          ],
          "explanation": "The short dark hair is curly; the red folder holds papers.",
          "id": "2"
        },
        {
          "prompt": "Picture C",
          "accepted": [
            "long dark curly hair; a pencil case"
          ],
          "explanation": "The long dark hair is curly; the case contains pencils.",
          "id": "3"
        },
        {
          "prompt": "Picture D",
          "accepted": [
            "short straight fair hair; trainers"
          ],
          "explanation": "The short fair hair is straight rather than curly; the objects are trainers.",
          "id": "4"
        }
      ],
      "hint": "Describe visible features. A picture does not tell you someone’s character."
    },
    {
      "id": "10",
      "title": "Choose a useful reply",
      "type": "match",
      "source": "Unit 2 · questions and conversational responses",
      "instruction": "Match each question to the reply that answers it. Use each reply once.",
      "bank": [
        {
          "value": "The red one is yours.",
          "label": "The red one is yours."
        },
        {
          "value": "At half past three.",
          "label": "At half past three."
        },
        {
          "value": "It’s Ana, our student helper.",
          "label": "It’s Ana, our student helper."
        },
        {
          "value": "Two pounds.",
          "label": "Two pounds."
        }
      ],
      "rows": [
        {
          "prompt": "How much is the school magazine?",
          "accepted": [
            "Two pounds."
          ],
          "explanation": "How much asks about the price.",
          "id": "1"
        },
        {
          "prompt": "Which folder is mine?",
          "accepted": [
            "The red one is yours."
          ],
          "explanation": "Which asks you to choose one item.",
          "id": "2"
        },
        {
          "prompt": "Who is that by the door?",
          "accepted": [
            "It’s Ana, our student helper."
          ],
          "explanation": "Who asks about a person.",
          "id": "3"
        },
        {
          "prompt": "What time is the music club?",
          "accepted": [
            "At half past three."
          ],
          "explanation": "What time asks for a clock time.",
          "id": "4"
        }
      ],
      "hint": "Read the question word first: how much, which, who, what time."
    },
    {
      "id": "11",
      "title": "Guide a new student",
      "type": "dialogue",
      "source": "Unit 2 · speaking: descriptions and school information",
      "image": "assets/school-helpers.png",
      "imageAlt": "A: long straight fair hair, a calculator. B: short dark curly hair, a red folder. C: long dark curly hair, a green pencil case. D: short straight fair hair, a pair of trainers.",
      "instruction": "Work with a partner. Use the helper pictures and the Oak School notice. Speak or save notes, then change roles.",
      "rows": [
        {
          "prompt": "A: describe one helper’s hair and object without saying A, B, C or D. B: choose the picture.",
          "id": "1"
        },
        {
          "prompt": "B: ask A who owns an imaginary bag or folder. A: answer with a possessive pronoun.",
          "id": "2"
        },
        {
          "prompt": "A: ask B about a club’s time, place or cost. B: use the notice in Challenge 8.",
          "id": "3"
        },
        {
          "prompt": "Agree on a club. Give one relevant reason and change roles.",
          "id": "4"
        }
      ],
      "criteria": [
        "My description identifies a helper using hair and an object.",
        "We use a possessive pronoun to answer about ownership.",
        "We ask and answer a clear school-information question.",
        "We use the notice and both take a turn."
      ],
      "hint": "She’s/He’s got long … hair. / Whose …? / It’s mine/yours/hers/his. / What time …? / How much …? / My favourite subject is …",
      "modelAnswer": "A: She’s got long dark curly hair and a pencil case. B: Picture C! Whose red folder is this? A: It’s his — the helper in picture B. What time is the music club? B: At half past three on Wednesday. A: Music is my favourite subject. B: Mine too. The music club is a good choice. Then change roles."
    },
    {
      "id": "12",
      "title": "Send a short school email",
      "type": "writing",
      "wordRange": [
        30,
        35
      ],
      "printLines": 9,
      "source": "Unit 2 · informal email; official standard unit assessment:30–35 words",
      "instruction": "Write a 30–35-word email to an e-pal about yourself and your school. Real or invented details are welcome.",
      "passage": "Include one detail about your appearance, a favourite subject, one school facility and an after-school activity with its day or time. Start with a greeting and finish with your name. Use be and have got.",
      "rows": [
        {
          "prompt": "My school email · 30–35 words",
          "id": "1"
        }
      ],
      "criteria": [
        "I include appearance, a subject, a facility and an activity with its day or time.",
        "I use be and have got accurately.",
        "My greeting and ending suit a friendly email.",
        "I check spelling, names and punctuation."
      ],
      "hint": "Hi … / I’ve got … hair. / My favourite subject is … / Our school has got … / The club is on … / Bye, …",
      "modelAnswer": "Hi Sam,\nI’ve got short dark hair. My favourite subject is science. Our school has got a library. The science club is on Monday at four. It’s free!\nBye,\nLeo"
    }
  ]
};root.AcademyQuest=Q;if(typeof module!=='undefined')module.exports=Q;})(typeof window==='undefined'?globalThis:window);
