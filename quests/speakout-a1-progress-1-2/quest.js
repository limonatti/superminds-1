(function(root){
'use strict';
const Q={
  "id": "speakout-a1-progress-1-2",
  "kind": "progress-check",
  "course": "speakout-a1",
  "title": "The Class Photo File",
  "edition": "Speakout Third Edition A1",
  "section": "Progress check · Units 1–2",
  "level": "A1",
  "pdf": "speakout-a1-progress-1-2.pdf",
  "coverImage": "assets/photo-scenes.png",
  "compactBooklet": true,
  "finalHeading": "Your photo file is ready!",
  "courseUrl": "../../speakout-a1-active-teach/index.html?book=sb&unit=2&page=26",
  "story": "Your class has a photo file. Some names and messages are missing. Look at the pictures, read the notes and listen to two recordings. Help put the information together. First, try on your own. Then use the help and try new examples. You can do the check in two short lessons.",
  "successMessage": "Your class photo file is ready. Choose one skill to practise next.",
  "skills": [
    {
      "id": "vocabulary",
      "title": "People, jobs and family"
    },
    {
      "id": "grammar",
      "title": "Be, possessives and objects"
    },
    {
      "id": "reading",
      "title": "Personal notes and ages"
    },
    {
      "id": "listening",
      "title": "Names, places and people"
    },
    {
      "id": "practical",
      "title": "Questions and short conversations"
    },
    {
      "id": "speaking",
      "title": "Ask about a person and a lost thing"
    },
    {
      "id": "writing",
      "title": "A photo description and a message"
    }
  ],
  "outcomes": [
    "I can name people, jobs, family relationships and common objects.",
    "I can use be with I, you, he, she, we and they.",
    "I can use possessive adjectives, a/an, plurals and have/has.",
    "I can find names, ages, countries and jobs in a short text.",
    "I can understand personal information in familiar course recordings.",
    "I can ask for information, spelling and repetition in a short conversation.",
    "I can describe a photo and write a short message about a friend."
  ],
  "stations": [
    {
      "name": "Open the photo file",
      "description": "Pictures and first messages",
      "story": "Look at what you can see. Complete the messages.",
      "clue": "In Challenge 1, find the word people. Take its first letter.",
      "letter": "P"
    },
    {
      "name": "Read the family notes",
      "description": "Ages and relationships",
      "story": "Check the names carefully.",
      "clue": "In Challenge 4, find husband. Take its first letter.",
      "letter": "H"
    },
    {
      "name": "Listen and find things",
      "description": "A new student and a bag",
      "story": "Find the correct details.",
      "clue": "In Challenge 6, find one umbrella. Take the first letter of one.",
      "letter": "O"
    },
    {
      "name": "Connect the people",
      "description": "A recording and questions",
      "story": "Who are the people? What can you ask?",
      "clue": "In Challenge 7, find Tokyo. Take its first letter.",
      "letter": "T"
    },
    {
      "name": "Restore the messages",
      "description": "A conversation and a caption",
      "story": "Put the messages together.",
      "clue": "In Challenge 10, find Our. Take its first letter.",
      "letter": "O"
    },
    {
      "name": "Finish the file",
      "description": "Talk and write",
      "story": "Use the information in a new conversation and two short texts.",
      "clue": "In Challenge 12, find the friend Sam. Take the first letter.",
      "letter": "S"
    }
  ],
  "tasks": [
    {
      "id": "01",
      "title": "What do the pictures show?",
      "type": "choice",
      "skill": "vocabulary",
      "image": "assets/photo-scenes.png",
      "imageAlt": "A: three smiling people on a park bench, a woman on the left, a girl in the middle and a man on the right. B: a teacher at a classroom board. C: one umbrella, two keys and a phone. D: two women in a café; the woman on the left is yawning.",
      "source": "1B Jobs; 1D Objects; 2A–2C People and feelings",
      "instruction": "Look at pictures A–D. Choose the answers.",
      "rows": [
        {
          "id": "A",
          "prompt": "Picture A: how many people are on the bench?",
          "accepted": [
            "three people"
          ],
          "explanation": "There are two adults and one child.",
          "options": [
            {
              "value": "two people",
              "label": "two people"
            },
            {
              "value": "three people",
              "label": "three people"
            },
            {
              "value": "four people",
              "label": "four people"
            }
          ]
        },
        {
          "id": "B",
          "prompt": "Picture B: who is at the board?",
          "accepted": [
            "a teacher"
          ],
          "explanation": "The person at the board is teaching.",
          "options": [
            {
              "value": "a teacher",
              "label": "a teacher"
            },
            {
              "value": "a taxi driver",
              "label": "a taxi driver"
            },
            {
              "value": "a waiter",
              "label": "a waiter"
            }
          ]
        },
        {
          "id": "C",
          "prompt": "Picture C: what is next to the keys and phone?",
          "accepted": [
            "an umbrella"
          ],
          "explanation": "The long black object is a closed umbrella.",
          "options": [
            {
              "value": "a notebook",
              "label": "a notebook"
            },
            {
              "value": "a purse",
              "label": "a purse"
            },
            {
              "value": "an umbrella",
              "label": "an umbrella"
            }
          ]
        },
        {
          "id": "D",
          "prompt": "Picture D: the woman on the left looks ____.",
          "accepted": [
            "tired"
          ],
          "explanation": "She is yawning. This is a sign of being tired.",
          "options": [
            {
              "value": "cold",
              "label": "cold"
            },
            {
              "value": "tired",
              "label": "tired"
            },
            {
              "value": "hot",
              "label": "hot"
            }
          ]
        }
      ],
      "hint": "Count the people. Look at the classroom, the objects and the woman’s face.",
      "transfer": {
        "prompt": "One person, but two ____.",
        "options": [
          "personses",
          "people",
          "peoples"
        ],
        "accepted": [
          "people"
        ],
        "explanation": "The usual plural of person is people."
      }
    },
    {
      "id": "02",
      "title": "Restore the first messages",
      "type": "choice",
      "skill": "grammar",
      "source": "1A–1B and 2A Be: positive, negative, questions and short answers",
      "instruction": "Choose the correct words.",
      "rows": [
        {
          "id": "1",
          "prompt": "Hello. I ____ Sam.",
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
          "prompt": "This is Ivo. He ____ from Italy.",
          "accepted": [
            "is"
          ],
          "explanation": "Use is with he.",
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
        },
        {
          "id": "3",
          "prompt": "Are you a new student? Yes, ____.",
          "accepted": [
            "I am"
          ],
          "explanation": "Use the full short answer Yes, I am.",
          "options": [
            {
              "value": "I am",
              "label": "I am"
            },
            {
              "value": "I’m",
              "label": "I’m"
            },
            {
              "value": "I is",
              "label": "I is"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Are Marta and Ivo teachers? No, they ____.",
          "accepted": [
            "aren’t"
          ],
          "explanation": "They needs are not, or aren’t.",
          "options": [
            {
              "value": "isn’t",
              "label": "isn’t"
            },
            {
              "value": "aren’t",
              "label": "aren’t"
            },
            {
              "value": "not",
              "label": "not"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "____ we in the right class? Yes, we are.",
          "accepted": [
            "Are"
          ],
          "explanation": "Use Are we…? for the question.",
          "options": [
            {
              "value": "Is",
              "label": "Is"
            },
            {
              "value": "Am",
              "label": "Am"
            },
            {
              "value": "Are",
              "label": "Are"
            }
          ]
        }
      ],
      "hint": "I am. He/she is. We/you/they are. Use full short answers after Yes.",
      "transfer": {
        "prompt": "Are you and Jo friends? Yes, ____.",
        "options": [
          "we’re",
          "we are",
          "we is"
        ],
        "accepted": [
          "we are"
        ],
        "explanation": "Use Yes, we are. Do not use a contraction at the end of this short answer."
      }
    },
    {
      "id": "03",
      "title": "Read the family notes",
      "type": "choice",
      "skill": "reading",
      "source": "1B Personal details; 2A Numbers and reading; 2B Family",
      "instruction": "Read the new notes. Choose the answers. Use the notes for ages, jobs and family relationships.",
      "passage": "Picture A is a made-up family. Marta is on the left. She is 40 and she is a nurse. Ivo is on the right. He is 43 and he is a taxi driver. They are husband and wife. Their daughter Nina is in the middle. She is 12 and she is a student. They are from Italy. Marta has a brother, Omar. He is 37 and he is a doctor. Omar is not in this photo.",
      "rows": [
        {
          "id": "1",
          "prompt": "How old is Marta?",
          "accepted": [
            "forty"
          ],
          "explanation": "The notes give 40 for Marta.",
          "options": [
            {
              "value": "fourteen",
              "label": "fourteen"
            },
            {
              "value": "forty",
              "label": "forty"
            },
            {
              "value": "forty-three",
              "label": "forty-three"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Who is twelve?",
          "accepted": [
            "Nina"
          ],
          "explanation": "Nina is 12; Ivo is 43.",
          "options": [
            {
              "value": "Marta",
              "label": "Marta"
            },
            {
              "value": "Ivo",
              "label": "Ivo"
            },
            {
              "value": "Nina",
              "label": "Nina"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "What is Ivo’s job?",
          "accepted": [
            "a taxi driver"
          ],
          "explanation": "The notes say he is a taxi driver.",
          "options": [
            {
              "value": "a taxi driver",
              "label": "a taxi driver"
            },
            {
              "value": "a doctor",
              "label": "a doctor"
            },
            {
              "value": "a nurse",
              "label": "a nurse"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Where is the family from?",
          "accepted": [
            "Italy"
          ],
          "explanation": "The notes say they are from Italy.",
          "options": [
            {
              "value": "Brazil",
              "label": "Brazil"
            },
            {
              "value": "Italy",
              "label": "Italy"
            },
            {
              "value": "the UK",
              "label": "the UK"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Who is not in picture A?",
          "accepted": [
            "Omar"
          ],
          "explanation": "The last sentence says Omar is not in this photo.",
          "options": [
            {
              "value": "Ivo",
              "label": "Ivo"
            },
            {
              "value": "Nina",
              "label": "Nina"
            },
            {
              "value": "Omar",
              "label": "Omar"
            }
          ]
        }
      ],
      "hint": "Use the written notes. Do not guess an age, country or job from a face.",
      "transfer": {
        "prompt": "A new card says: “Lee, 31; Pat, 13.” Who is thirty-one?",
        "options": [
          "Pat",
          "Lee"
        ],
        "accepted": [
          "Lee"
        ],
        "explanation": "Thirty-one is 31; thirteen is 13."
      }
    },
    {
      "id": "04",
      "title": "Connect the family",
      "type": "bank",
      "skill": "vocabulary",
      "source": "2B Family words, SB pp. 20–21",
      "instruction": "Use the family notes from Challenge 3. Complete each sentence. Use each card once.",
      "passage": "Marta and Ivo are married. Nina is their daughter. Omar is Marta’s brother.",
      "bank": [
        {
          "value": "parents",
          "label": "parents"
        },
        {
          "value": "brother",
          "label": "brother"
        },
        {
          "value": "husband",
          "label": "husband"
        },
        {
          "value": "daughter",
          "label": "daughter"
        },
        {
          "value": "wife",
          "label": "wife"
        }
      ],
      "rows": [
        {
          "id": "1",
          "prompt": "Marta is Ivo’s ____.",
          "accepted": [
            "wife"
          ],
          "explanation": "Marta and Ivo are husband and wife."
        },
        {
          "id": "2",
          "prompt": "Ivo is Marta’s ____.",
          "accepted": [
            "husband"
          ],
          "explanation": "Ivo is the husband in the married couple."
        },
        {
          "id": "3",
          "prompt": "Nina is their ____.",
          "accepted": [
            "daughter"
          ],
          "explanation": "Nina is their child, a daughter."
        },
        {
          "id": "4",
          "prompt": "Omar is Marta’s ____.",
          "accepted": [
            "brother"
          ],
          "explanation": "The notes call Omar her brother."
        },
        {
          "id": "5",
          "prompt": "Marta and Ivo are Nina’s ____.",
          "accepted": [
            "parents"
          ],
          "explanation": "Her mother and father are her parents."
        }
      ],
      "hint": "Mother + father = parents. Husband + wife = a married couple.",
      "transfer": {
        "prompt": "Eva and Max have a son, Tom, and a daughter, Lina. Tom is Lina’s ____.",
        "options": [
          "father",
          "brother",
          "husband"
        ],
        "accepted": [
          "brother"
        ],
        "explanation": "Tom and Lina are children of the same parents."
      }
    },
    {
      "id": "05",
      "title": "Listen to a new student",
      "type": "choice",
      "skill": "listening",
      "source": "1A Original human Student’s Book recording 1.02, SB p. 8",
      "instruction": "Listen to Shanaya and Ben from your course. Choose the answers. They are not the people in our photo story.",
      "rows": [
        {
          "id": "1",
          "prompt": "Ben is from ____.",
          "accepted": [
            "Germany"
          ],
          "explanation": "Ben says he is from Germany.",
          "options": [
            {
              "value": "India",
              "label": "India"
            },
            {
              "value": "Germany",
              "label": "Germany"
            },
            {
              "value": "the UK",
              "label": "the UK"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Which city does Ben name?",
          "accepted": [
            "Berlin"
          ],
          "explanation": "He says From Berlin.",
          "options": [
            {
              "value": "London",
              "label": "London"
            },
            {
              "value": "Tokyo",
              "label": "Tokyo"
            },
            {
              "value": "Berlin",
              "label": "Berlin"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Is Ben a student there?",
          "accepted": [
            "Yes, he is."
          ],
          "explanation": "Ben answers Yes, I am to Shanaya’s question.",
          "options": [
            {
              "value": "Yes, he is.",
              "label": "Yes, he is."
            },
            {
              "value": "No, he isn’t.",
              "label": "No, he isn’t."
            },
            {
              "value": "We don’t know.",
              "label": "We don’t know."
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Shanaya is from ____.",
          "accepted": [
            "India"
          ],
          "explanation": "She says she is not from the UK; she is from India.",
          "options": [
            {
              "value": "Germany",
              "label": "Germany"
            },
            {
              "value": "India",
              "label": "India"
            },
            {
              "value": "the UK",
              "label": "the UK"
            }
          ]
        }
      ],
      "hint": "Listen for each person’s name. No, I’m not changes the first idea.",
      "transfer": {
        "prompt": "Read: “Are you from Brazil?” “No, I’m not. I’m from Italy.” Where is the person from?",
        "options": [
          "Brazil",
          "Italy"
        ],
        "accepted": [
          "Italy"
        ],
        "explanation": "The speaker corrects the first country. This new written example is not an additional listening result."
      }
    },
    {
      "id": "06",
      "title": "Return the things",
      "type": "choice",
      "skill": "grammar",
      "image": "assets/photo-scenes.png",
      "imageAlt": "A: three smiling people on a park bench, a woman on the left, a girl in the middle and a man on the right. B: a teacher at a classroom board. C: one umbrella, two keys and a phone. D: two women in a café; the woman on the left is yawning.",
      "compactPrint": true,
      "source": "1D A/an, plurals and have/has; 2B Possessive adjectives",
      "instruction": "Look at picture C and read the note. Choose the words.",
      "passage": "These things are Marta’s. She has one umbrella, two keys and a phone. In our story, the things are on the class desk.",
      "rows": [
        {
          "id": "1",
          "prompt": "Marta has ____ umbrella.",
          "accepted": [
            "an"
          ],
          "explanation": "Umbrella starts with a vowel sound.",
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
          "prompt": "She has two ____.",
          "accepted": [
            "keys"
          ],
          "explanation": "Use the plural after two.",
          "options": [
            {
              "value": "a key",
              "label": "a key"
            },
            {
              "value": "key",
              "label": "key"
            },
            {
              "value": "keys",
              "label": "keys"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Marta ____ a phone.",
          "accepted": [
            "has"
          ],
          "explanation": "Marta is one other person: she has.",
          "options": [
            {
              "value": "has",
              "label": "has"
            },
            {
              "value": "have",
              "label": "have"
            },
            {
              "value": "is",
              "label": "is"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Marta: “I ____ two keys.”",
          "accepted": [
            "have"
          ],
          "explanation": "Use have with I.",
          "options": [
            {
              "value": "has",
              "label": "has"
            },
            {
              "value": "have",
              "label": "have"
            },
            {
              "value": "am",
              "label": "am"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "The phone is Marta’s. It is ____ phone.",
          "accepted": [
            "her"
          ],
          "explanation": "Use her for Marta.",
          "options": [
            {
              "value": "his",
              "label": "his"
            },
            {
              "value": "their",
              "label": "their"
            },
            {
              "value": "her",
              "label": "her"
            }
          ]
        }
      ],
      "hint": "An umbrella. Two keys. I have, she has. She → her.",
      "transfer": {
        "prompt": "Jo and Ben have a bag. It is ____ bag.",
        "options": [
          "his",
          "her",
          "their"
        ],
        "accepted": [
          "their"
        ],
        "explanation": "Use their for two people."
      }
    },
    {
      "id": "07",
      "title": "Listen to three people’s details",
      "type": "choice",
      "skill": "listening",
      "source": "2D Original human Student’s Book recording 2.09, SB p. 25",
      "instruction": "Listen to a woman talk about Judi, Dennis and Kenji. Choose the answers. These are the course people, not our made-up family.",
      "rows": [
        {
          "id": "1",
          "prompt": "Who is Judi?",
          "accepted": [
            "the woman’s sister"
          ],
          "explanation": "The woman says Judi is my sister.",
          "options": [
            {
              "value": "her friend",
              "label": "her friend"
            },
            {
              "value": "the woman’s sister",
              "label": "the woman’s sister"
            },
            {
              "value": "someone from work",
              "label": "someone from work"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "How old is Judi?",
          "accepted": [
            "30"
          ],
          "explanation": "She is thirty, not thirteen.",
          "options": [
            {
              "value": "13",
              "label": "13"
            },
            {
              "value": "33",
              "label": "33"
            },
            {
              "value": "30",
              "label": "30"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Where is Dennis from?",
          "accepted": [
            "Singapore"
          ],
          "explanation": "The woman says he is from Singapore.",
          "options": [
            {
              "value": "Singapore",
              "label": "Singapore"
            },
            {
              "value": "Tokyo",
              "label": "Tokyo"
            },
            {
              "value": "Berlin",
              "label": "Berlin"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Who is in Dennis’s family?",
          "accepted": [
            "a wife and a daughter"
          ],
          "explanation": "She says he has a wife and a daughter.",
          "options": [
            {
              "value": "a wife and a son",
              "label": "a wife and a son"
            },
            {
              "value": "a wife and a daughter",
              "label": "a wife and a daughter"
            },
            {
              "value": "two sons",
              "label": "two sons"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Kenji is from Tokyo. What is his job?",
          "accepted": [
            "a sales assistant"
          ],
          "explanation": "The woman says he is a sales assistant in their shop.",
          "options": [
            {
              "value": "a teacher",
              "label": "a teacher"
            },
            {
              "value": "a taxi driver",
              "label": "a taxi driver"
            },
            {
              "value": "a sales assistant",
              "label": "a sales assistant"
            }
          ]
        }
      ],
      "hint": "Listen for sister, thirty, Singapore, wife and daughter, and sales assistant.",
      "transfer": {
        "prompt": "Read: “Mo is someone from work. He is a nurse.” Which detail tells you his job?",
        "options": [
          "someone from work",
          "a nurse"
        ],
        "accepted": [
          "a nurse"
        ],
        "explanation": "Nurse is a job. Someone from work explains the relationship. This is a written transfer example."
      }
    },
    {
      "id": "08",
      "title": "Build the missing questions",
      "type": "sequence",
      "skill": "practical",
      "source": "1C Ask for spelling; 2D Wh- questions + be",
      "instruction": "Put the cards in order. Online, click the cards. On paper, write the questions.",
      "rows": [
        {
          "id": "1",
          "prompt": "Ask about Nina’s age.",
          "tokens": [
            "is she?",
            "old",
            "How"
          ],
          "accepted": [
            "How old is she?"
          ],
          "explanation": "Ask How old is she? for one girl’s age."
        },
        {
          "id": "2",
          "prompt": "Ask who the man is.",
          "tokens": [
            "he?",
            "Who",
            "is"
          ],
          "accepted": [
            "Who is he?"
          ],
          "explanation": "Who asks for a person’s identity."
        },
        {
          "id": "3",
          "prompt": "Ask where two people are from.",
          "tokens": [
            "from?",
            "are",
            "Where",
            "they"
          ],
          "accepted": [
            "Where are they from?"
          ],
          "explanation": "Use are with they."
        },
        {
          "id": "4",
          "prompt": "Ask how to spell a name.",
          "tokens": [
            "your name?",
            "How do you",
            "spell"
          ],
          "accepted": [
            "How do you spell your name?"
          ],
          "explanation": "How do you spell…? asks for the letters."
        }
      ],
      "hint": "Who is…? Where are…? How old is…? How do you spell…?",
      "transfer": {
        "prompt": "The answer is “She is a nurse.” Choose the question.",
        "options": [
          "How old is she?",
          "What is her job?",
          "Where is she from?"
        ],
        "accepted": [
          "What is her job?"
        ],
        "explanation": "Nurse is her job."
      }
    },
    {
      "id": "09",
      "title": "Restore the café chat",
      "type": "match",
      "skill": "practical",
      "bankLayout": "sentences",
      "source": "1A Greetings; 2C Short conversations, SB pp. 22–23",
      "instruction": "Complete the new conversation. Use each message once.",
      "bank": [
        {
          "value": "It’s really good, thanks.",
          "label": "It’s really good, thanks."
        },
        {
          "value": "See you later!",
          "label": "See you later!"
        },
        {
          "value": "I’m fine, thanks. How’s your new job?",
          "label": "I’m fine, thanks. How’s your new job?"
        },
        {
          "value": "Yes, please. Black, no sugar.",
          "label": "Yes, please. Black, no sugar."
        },
        {
          "value": "Oh, look at the time! Thanks for the coffee.",
          "label": "Oh, look at the time! Thanks for the coffee."
        }
      ],
      "rows": [
        {
          "id": "1",
          "prompt": "A: Hi, Sam! How are you? B: ____",
          "accepted": [
            "I’m fine, thanks. How’s your new job?"
          ],
          "explanation": "This answers How are you? and asks a friendly new question."
        },
        {
          "id": "2",
          "prompt": "A: ____",
          "accepted": [
            "It’s really good, thanks."
          ],
          "explanation": "This answers the question about the job."
        },
        {
          "id": "3",
          "prompt": "A: Coffee? B: ____",
          "accepted": [
            "Yes, please. Black, no sugar."
          ],
          "explanation": "This accepts coffee politely and says how Sam wants it."
        },
        {
          "id": "4",
          "prompt": "B: ____",
          "accepted": [
            "Oh, look at the time! Thanks for the coffee."
          ],
          "explanation": "This gives a reason to finish and says thanks."
        },
        {
          "id": "5",
          "prompt": "A: ____",
          "accepted": [
            "See you later!"
          ],
          "explanation": "This is a friendly goodbye."
        }
      ],
      "hint": "Start with a greeting. Ask about work. Accept coffee. Finish with thanks and goodbye.",
      "transfer": {
        "prompt": "A: “How are you?” B: ____",
        "options": [
          "Not bad, thanks.",
          "I’m from Rome.",
          "Her name is Nina."
        ],
        "accepted": [
          "Not bad, thanks."
        ],
        "explanation": "Not bad, thanks answers a question about how you feel."
      }
    },
    {
      "id": "10",
      "title": "Finish the photo caption",
      "type": "bank",
      "skill": "grammar",
      "image": "assets/photo-scenes.png",
      "imageAlt": "A: three smiling people on a park bench, a woman on the left, a girl in the middle and a man on the right. B: a teacher at a classroom board. C: one umbrella, two keys and a phone. D: two women in a café; the woman on the left is yawning.",
      "compactPrint": true,
      "source": "2B Possessive adjectives and a photo description with and, SB p. 21",
      "instruction": "Use the notes for picture A. Complete the caption. Use each card once.",
      "passage": "Our class photo file: Marta, Ivo and their daughter Nina in a park. “Our” means the file for our class.",
      "bank": [
        {
          "value": "Her",
          "label": "Her"
        },
        {
          "value": "and",
          "label": "and"
        },
        {
          "value": "are",
          "label": "are"
        },
        {
          "value": "Their",
          "label": "Their"
        }
      ],
      "rows": [
        {
          "id": "1",
          "prompt": "Marta and Ivo ____ in a park.",
          "accepted": [
            "are"
          ],
          "explanation": "Use are with two people."
        },
        {
          "id": "2",
          "prompt": "____ daughter is in the middle.",
          "accepted": [
            "Their"
          ],
          "explanation": "Their refers to both parents."
        },
        {
          "id": "3",
          "prompt": "____ name is Nina.",
          "accepted": [
            "Her"
          ],
          "explanation": "Nina is a girl, so use her before name."
        },
        {
          "id": "4",
          "prompt": "The family is happy ____ the park is beautiful.",
          "accepted": [
            "and"
          ],
          "explanation": "And joins two positive ideas."
        }
      ],
      "hint": "They are. Their daughter. Her name. And joins ideas.",
      "transfer": {
        "prompt": "We are students. ____ teacher is nice.",
        "options": [
          "Our",
          "Their",
          "Her"
        ],
        "accepted": [
          "Our"
        ],
        "explanation": "Use our for the teacher of our group."
      }
    },
    {
      "id": "11",
      "title": "Solve the last part together",
      "type": "dialogue",
      "skill": "speaking",
      "source": "1A Introductions; 1C Spelling and repetition; 1D Objects; 2C–2D Ask about people",
      "instruction": "Work with a partner. Use made-up names. Speak, or save short notes. Ask and answer, then change roles.",
      "passage": "You are classmates. One person has the family notes in Challenge 3. Ask about Nina and Ivo. Then help Marta: her umbrella from picture C is at the class desk. Ask for her name and spell it M-A-R-T-A. Use “Sorry, can you repeat that, please?” once.",
      "rows": [
        {
          "id": "1",
          "prompt": "Say hello and introduce yourself. Ask How are you?"
        },
        {
          "id": "2",
          "prompt": "Ask and answer about Nina’s age and Ivo’s job."
        },
        {
          "id": "3",
          "prompt": "Ask for Marta’s name and spelling. Ask for repetition. Say “I have your umbrella.”"
        },
        {
          "id": "4",
          "prompt": "Say thank you and goodbye. Change roles."
        }
      ],
      "criteria": [
        "We say hello, give names and respond to How are you?",
        "We ask and answer about an age and a job.",
        "We ask for spelling and repetition and return the umbrella.",
        "We take turns and finish politely."
      ],
      "hint": "I’m… How are you? How old is Nina? What is Ivo’s job? How do you spell your name? Sorry, can you repeat that, please? I have your umbrella.",
      "modelAnswer": "A: Hi, I’m Sam. B: I’m Jo. How are you? A: Fine, thanks. How old is Nina? B: She’s twelve. A: What is Ivo’s job? B: He’s a taxi driver. Now I’m Marta. A: What’s your name? B: Marta. M-A-R-T-A. A: Sorry, can you repeat that, please? B: M-A-R-T-A. A: I have your umbrella. B: Thank you! A: No problem. See you!"
    },
    {
      "id": "12",
      "title": "Add two short texts",
      "type": "writing",
      "skill": "writing",
      "wordRange": null,
      "printLinesByRow": [
        4,
        5
      ],
      "printDraftsTogether": true,
      "printNewPage": true,
      "source": "1A Clear written sentences; 2B Photo description with and; 2D Message about a friend",
      "instruction": "Write two short texts. Use the notes and made-up people. Your teacher will help you review your English.",
      "passage": "Text 1: describe picture A in three short sentences. Use Marta, Ivo and Nina. Say who they are, where they are and something about the picture. Join two ideas with and.\nText 2: write four or five sentences to Jo about your friend Sam. Sam is 28, from Brazil, a teacher and very friendly. Say hello and use he. Do not add a real phone number or address.",
      "rows": [
        {
          "id": "1",
          "prompt": "Text 1: the family photo"
        },
        {
          "id": "2",
          "prompt": "Text 2: a message to Jo about Sam"
        }
      ],
      "criteria": [
        "I describe the family, the place and something I see.",
        "I join two ideas with and.",
        "My message gives Sam’s country, age and job.",
        "I use capitals and full stops."
      ],
      "hint": "Marta and Ivo are… Their daughter… They are… and… Hi Jo! My friend Sam is… He is from… He is… years old.",
      "modelAnswer": "PHOTO:\nMarta and Ivo are in the park with their daughter Nina. They are a family. They are happy and the park is beautiful.\n\nMESSAGE:\nHi Jo! My friend Sam is from Brazil. He is twenty-eight and he is a teacher. He is very friendly."
    }
  ]
};
root.AcademyQuest=Q;if(typeof module!=='undefined')module.exports=Q;
})(typeof window==='undefined'?globalThis:window);
