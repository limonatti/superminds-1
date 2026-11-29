(function(root){
'use strict';
const Q={
  "id": "outcomes-beginner-progress-7-8",
  "kind": "progress-check",
  "course": "outcomes-beginner",
  "title": "The Club Open House",
  "edition": "Outcomes Beginner · Student’s Book with Spark",
  "publisher": "National Geographic Learning",
  "section": "Progress check · Units 7–8",
  "level": "A0 → A1",
  "pdf": "outcomes-beginner-progress-7-8.pdf",
  "coverImage": "assets/club-open-house.png",
  "compactBooklet": true,
  "courseUrl": "../../outcomes-beginner-active-teach/index.html?book=sb&unit=8&page=80",
  "finalHeading": "Your open-house plan is ready!",
  "story": "Help two guests enjoy an open house. Read their interests, check the rooms and times, and choose clothes that fit. Listen to people’s activities and a lost-item problem. Save your first answers before using help. Then explain your plan and write two short texts. You can do the writing in a second session.",
  "successMessage": "Your open-house plan is ready! Compare your first answers and later practice, then choose a skill to work on.",
  "skills": [
    {
      "id": "vocabulary",
      "title": "Activities, clothes, rooms, jobs and country adjectives"
    },
    {
      "id": "grammar",
      "title": "Likes, current activities, pronouns and one/ones"
    },
    {
      "id": "reading",
      "title": "Guest messages and an open-house plan"
    },
    {
      "id": "listening",
      "title": "Current activities and a lost-item problem"
    },
    {
      "id": "register",
      "title": "Helpful questions, requests and messages"
    },
    {
      "id": "speaking",
      "title": "Explaining and discussing a practical plan"
    },
    {
      "id": "writing",
      "title": "A reading note and a worker profile"
    }
  ],
  "outcomes": [
    "I can use activity, clothes, furniture, job and country words.",
    "I can use like + -ing and distinguish usual from current activities.",
    "I can use present-continuous forms, object pronouns and one/ones.",
    "I can combine people’s preferences with times, prices and practical conditions.",
    "I can understand current activities and uncertainty about a lost item in the course recordings.",
    "I can explain a plan, ask for an opinion and make a polite request.",
    "I can write a short reading or TV note and a worker profile."
  ],
  "stations": [
    {
      "name": "Explore the rooms",
      "description": "Pictures and grammar",
      "story": "Find what is happening at the open house.",
      "clue": "A band plays at a concert. Take the first letter of concert.",
      "letter": "C"
    },
    {
      "name": "Meet the guests",
      "description": "Messages and current activities",
      "story": "Find out what people like and what they are doing.",
      "clue": "A writer can work at home. Take the first letter of home.",
      "letter": "H"
    },
    {
      "name": "Check the details",
      "description": "Words, pronouns and clothes",
      "story": "Use clear language to compare choices.",
      "clue": "I prefer the green ones. Take the first letter of ones.",
      "letter": "O"
    },
    {
      "name": "Listen and help",
      "description": "A lost item and useful questions",
      "story": "Separate a guess from a fact.",
      "clue": "Food from Italy is Italian. Take the first letter of Italian.",
      "letter": "I"
    },
    {
      "name": "Make the plan",
      "description": "People, countries and practical choices",
      "story": "Choose activities and clothes that fit the conditions.",
      "clue": "Keep clothes in a cupboard. Take the first letter of cupboard.",
      "letter": "C"
    },
    {
      "name": "Share the plan",
      "description": "Conversation and two texts",
      "story": "Explain your choices and show what you can write.",
      "clue": "A student can take an exam. Take the first letter of exam.",
      "letter": "E"
    }
  ],
  "tasks": [
    {
      "id": "01",
      "title": "Read the open-house pictures",
      "type": "choice",
      "skill": "vocabulary",
      "source": "Units 7–8 · Activities and rooms",
      "instruction": "Use the pictures. Choose the room letter.",
      "rows": [
        {
          "id": "1",
          "prompt": "Which room has people reading books?",
          "accepted": [
            "A"
          ],
          "explanation": "The readers with open books are in A.",
          "options": [
            {
              "value": "C",
              "label": "C"
            },
            {
              "value": "A",
              "label": "A"
            },
            {
              "value": "D",
              "label": "D"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Where can you listen to a live band?",
          "accepted": [
            "B"
          ],
          "explanation": "The singer, guitarist and audience are in B.",
          "options": [
            {
              "value": "D",
              "label": "D"
            },
            {
              "value": "C",
              "label": "C"
            },
            {
              "value": "B",
              "label": "B"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Where can you try on a jacket?",
          "accepted": [
            "C"
          ],
          "explanation": "The clothes and mirror are in C.",
          "options": [
            {
              "value": "C",
              "label": "C"
            },
            {
              "value": "A",
              "label": "A"
            },
            {
              "value": "B",
              "label": "B"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Where are people learning to cook?",
          "accepted": [
            "D"
          ],
          "explanation": "The cooking class is in D.",
          "options": [
            {
              "value": "B",
              "label": "B"
            },
            {
              "value": "D",
              "label": "D"
            },
            {
              "value": "A",
              "label": "A"
            }
          ]
        }
      ],
      "image": "assets/club-open-house.png",
      "imageAlt": "Four open-house rooms: A a book group; B a live concert; C a clothes room with green, red and blue jackets; D a cooking class.",
      "imagePanels": false,
      "imageCaption": "Use the activities in A–D. You will need these rooms for the plan.",
      "hint": "Open books, live music, jackets and a cooking pot.",
      "transfer": {
        "prompt": "A visitor wants to try on jeans. Which room is useful?",
        "options": [
          "a bedroom",
          "a clothes room",
          "a bathroom"
        ],
        "accepted": [
          "a clothes room"
        ],
        "explanation": "Trying on clothes belongs in the clothes room."
      }
    },
    {
      "id": "02",
      "title": "Talk about interests and now",
      "type": "choice",
      "skill": "grammar",
      "source": "Unit 7 · Like + -ing and now; Unit 8 · Present continuous",
      "instruction": "Choose the form for the meaning.",
      "rows": [
        {
          "id": "1",
          "prompt": "Rina loves ____.",
          "accepted": [
            "reading"
          ],
          "explanation": "Love + -ing describes an activity she enjoys.",
          "options": [
            {
              "value": "read",
              "label": "read"
            },
            {
              "value": "reading",
              "label": "reading"
            },
            {
              "value": "reads",
              "label": "reads"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Lev usually ____ to music at home.",
          "accepted": [
            "listens"
          ],
          "explanation": "Usually describes a regular activity.",
          "options": [
            {
              "value": "is listening",
              "label": "is listening"
            },
            {
              "value": "listening",
              "label": "listening"
            },
            {
              "value": "listens",
              "label": "listens"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Today Noor ____ with the band.",
          "accepted": [
            "is playing"
          ],
          "explanation": "Noor is one person: is playing.",
          "options": [
            {
              "value": "is playing",
              "label": "is playing"
            },
            {
              "value": "play",
              "label": "play"
            },
            {
              "value": "are playing",
              "label": "are playing"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Kim ____ coming to the club today.",
          "accepted": [
            "isn’t"
          ],
          "explanation": "Isn’t coming is the negative present continuous.",
          "options": [
            {
              "value": "doesn’t",
              "label": "doesn’t"
            },
            {
              "value": "isn’t",
              "label": "isn’t"
            },
            {
              "value": "don’t",
              "label": "don’t"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "What ____ doing at the moment?",
          "accepted": [
            "are they"
          ],
          "explanation": "Put are before they in the question.",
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
          "prompt": "Ask about a general preference: ____ you like cooking?",
          "accepted": [
            "Do"
          ],
          "explanation": "Do you like…? asks about a preference.",
          "options": [
            {
              "value": "Are",
              "label": "Are"
            },
            {
              "value": "Do",
              "label": "Do"
            },
            {
              "value": "Does",
              "label": "Does"
            }
          ]
        }
      ],
      "hint": "Like/love + -ing. Usually: simple present. Now: am/is/are + -ing.",
      "transfer": {
        "prompt": "Choose the correct sentence about now.",
        "options": [
          "They waiting outside.",
          "They are waiting outside.",
          "They is waiting outside."
        ],
        "accepted": [
          "They are waiting outside."
        ],
        "explanation": "They needs are before the -ing form."
      }
    },
    {
      "id": "03",
      "title": "Read the guest and helper messages",
      "type": "choice",
      "skill": "reading",
      "source": "Units 7–8 · Interests, work and absence",
      "instruction": "Use the messages. Choose the detail they give.",
      "rows": [
        {
          "id": "1",
          "prompt": "Which activity does Rina dislike?",
          "accepted": [
            "going to concerts"
          ],
          "explanation": "Rina says she does not like concerts.",
          "options": [
            {
              "value": "reading",
              "label": "reading"
            },
            {
              "value": "going to concerts",
              "label": "going to concerts"
            },
            {
              "value": "cooking",
              "label": "cooking"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "How much can Lev spend?",
          "accepted": [
            "no more than £20"
          ],
          "explanation": "His limit is twenty pounds.",
          "options": [
            {
              "value": "exactly £30",
              "label": "exactly £30"
            },
            {
              "value": "no more than £20",
              "label": "no more than £20"
            },
            {
              "value": "any amount",
              "label": "any amount"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "What is Jules’s job?",
          "accepted": [
            "teacher"
          ],
          "explanation": "Jules says I’m a teacher.",
          "options": [
            {
              "value": "teacher",
              "label": "teacher"
            },
            {
              "value": "designer",
              "label": "designer"
            },
            {
              "value": "driver",
              "label": "driver"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "What is Jules doing at 15.00?",
          "accepted": [
            "teaching cooking"
          ],
          "explanation": "The message gives a cooking class at 15.00.",
          "options": [
            {
              "value": "playing music",
              "label": "playing music"
            },
            {
              "value": "reading a book",
              "label": "reading a book"
            },
            {
              "value": "teaching cooking",
              "label": "teaching cooking"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "What is Noor doing at 14.00?",
          "accepted": [
            "playing with the band"
          ],
          "explanation": "Noor is playing with the band.",
          "options": [
            {
              "value": "taking an exam",
              "label": "taking an exam"
            },
            {
              "value": "playing with the band",
              "label": "playing with the band"
            },
            {
              "value": "buying a jacket",
              "label": "buying a jacket"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "Why is Kim absent?",
          "accepted": [
            "She is taking an exam."
          ],
          "explanation": "The exam at university explains her absence.",
          "options": [
            {
              "value": "She dislikes the club.",
              "label": "She dislikes the club."
            },
            {
              "value": "She is ill.",
              "label": "She is ill."
            },
            {
              "value": "She is taking an exam.",
              "label": "She is taking an exam."
            }
          ]
        }
      ],
      "passage": "GUEST AND HELPER MESSAGES — Rina: I love reading and cooking. I don’t like going to concerts. I’m free from 14.00 to 16.00. Lev: I love live music. I also need a comfortable medium jacket. I can spend twenty pounds, but not more. Jules: I’m a teacher. Today I’m teaching cooking at 15.00. Noor: I’m playing with the band at 14.00. Kim: I’m not coming today because I’m taking an exam at university. These people and messages are made up.",
      "compactPrint": true,
      "hint": "Separate each speaker. Find likes, the spending limit, the jobs and the reason for absence.",
      "transfer": {
        "prompt": "Message: “I’m not coming. I’m meeting a client.” Why is the person absent?",
        "options": [
          "There is a work meeting.",
          "The person is lost.",
          "The person dislikes music."
        ],
        "accepted": [
          "There is a work meeting."
        ],
        "explanation": "Meeting a client is the stated reason."
      }
    },
    {
      "id": "04",
      "title": "Listen to what people are doing",
      "type": "choice",
      "skill": "listening",
      "source": "Unit 7 · Original human Track 122, SB 64",
      "instruction": "Listen to all four conversations. Choose one detail from each.",
      "rows": [
        {
          "id": "1",
          "prompt": "Conversation 1: how much does the man read?",
          "accepted": [
            "about one book a month"
          ],
          "explanation": "He says maybe one book a month.",
          "options": [
            {
              "value": "one book a week",
              "label": "one book a week"
            },
            {
              "value": "about one book a month",
              "label": "about one book a month"
            },
            {
              "value": "no books",
              "label": "no books"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Conversation 2: what music does the man listen to a lot?",
          "accepted": [
            "Brazilian music"
          ],
          "explanation": "He says a lot of Brazilian music; the current band is French.",
          "options": [
            {
              "value": "Spanish music",
              "label": "Spanish music"
            },
            {
              "value": "Japanese music",
              "label": "Japanese music"
            },
            {
              "value": "Brazilian music",
              "label": "Brazilian music"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Conversation 3: what does the man think of the video?",
          "accepted": [
            "It is not very good."
          ],
          "explanation": "Asked if it is good, he says Not really.",
          "options": [
            {
              "value": "It is not very good.",
              "label": "It is not very good."
            },
            {
              "value": "It is his favourite film.",
              "label": "It is his favourite film."
            },
            {
              "value": "He hasn’t watched it.",
              "label": "He hasn’t watched it."
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Conversation 4: why is the man working tonight?",
          "accepted": [
            "He has an important meeting tomorrow."
          ],
          "explanation": "The meeting tomorrow explains the extra work.",
          "options": [
            {
              "value": "He always works at night.",
              "label": "He always works at night."
            },
            {
              "value": "He has an important meeting tomorrow.",
              "label": "He has an important meeting tomorrow."
            },
            {
              "value": "He is studying for an exam.",
              "label": "He is studying for an exam."
            }
          ]
        }
      ],
      "hint": "Listen for how often, usually versus now, an opinion and a reason.",
      "transfer": {
        "prompt": "Written practice: “I usually read magazines. Today I’m reading a novel.” What is happening today?",
        "options": [
          "reading a novel",
          "reading magazines",
          "writing a magazine"
        ],
        "accepted": [
          "reading a novel"
        ],
        "explanation": "Today I’m reading describes the current activity. This is written practice, not a new listening score."
      }
    },
    {
      "id": "05",
      "title": "Complete activity and room words",
      "type": "bank",
      "skill": "vocabulary",
      "source": "Units 7–8 · Free time, clothes and furniture",
      "instruction": "Use each card once.",
      "rows": [
        {
          "id": "1",
          "prompt": "A singer and a band give a live ____.",
          "accepted": [
            "concert"
          ],
          "explanation": "A concert is a live music event."
        },
        {
          "id": "2",
          "prompt": "A TV ____ has several episodes.",
          "accepted": [
            "series"
          ],
          "explanation": "A series has connected episodes."
        },
        {
          "id": "3",
          "prompt": "Try on the green ____ before you buy it.",
          "accepted": [
            "jacket"
          ],
          "explanation": "A jacket is an item of clothing."
        },
        {
          "id": "4",
          "prompt": "Wear comfortable ____ on your feet.",
          "accepted": [
            "trainers"
          ],
          "explanation": "Trainers are shoes."
        },
        {
          "id": "5",
          "prompt": "Put the books on the ____.",
          "accepted": [
            "shelf"
          ],
          "explanation": "A shelf holds books."
        },
        {
          "id": "6",
          "prompt": "Two visitors can sit on the ____.",
          "accepted": [
            "sofa"
          ],
          "explanation": "A sofa seats more than one person."
        }
      ],
      "bank": [
        {
          "value": "sofa",
          "label": "sofa"
        },
        {
          "value": "trainers",
          "label": "trainers"
        },
        {
          "value": "concert",
          "label": "concert"
        },
        {
          "value": "shelf",
          "label": "shelf"
        },
        {
          "value": "jacket",
          "label": "jacket"
        },
        {
          "value": "series",
          "label": "series"
        }
      ],
      "hint": "Live music, episodes, outer clothing, shoes, books and sitting.",
      "transfer": {
        "prompt": "You want to keep food cold. Which thing do you need?",
        "options": [
          "a fridge",
          "a carpet",
          "a cupboard"
        ],
        "accepted": [
          "a fridge"
        ],
        "explanation": "A fridge keeps food cold."
      }
    },
    {
      "id": "06",
      "title": "Make the references clear",
      "type": "choice",
      "skill": "grammar",
      "source": "Unit 7 · This/these, one/ones; Unit 8 · Object pronouns",
      "instruction": "Choose the word that fits the person or thing.",
      "rows": [
        {
          "id": "1",
          "prompt": "The red jacket is small. I prefer the green ____.",
          "accepted": [
            "one"
          ],
          "explanation": "One replaces one jacket.",
          "options": [
            {
              "value": "ones",
              "label": "ones"
            },
            {
              "value": "one",
              "label": "one"
            },
            {
              "value": "these",
              "label": "these"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "These trainers are comfortable. I like ____.",
          "accepted": [
            "them"
          ],
          "explanation": "Trainers is plural; use them as the object.",
          "options": [
            {
              "value": "they",
              "label": "they"
            },
            {
              "value": "it",
              "label": "it"
            },
            {
              "value": "them",
              "label": "them"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "____ jeans are a bit big.",
          "accepted": [
            "These"
          ],
          "explanation": "Jeans is plural.",
          "options": [
            {
              "value": "These",
              "label": "These"
            },
            {
              "value": "This",
              "label": "This"
            },
            {
              "value": "It",
              "label": "It"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Jules is a teacher. Ask ____ about the class.",
          "accepted": [
            "her"
          ],
          "explanation": "Use her after ask.",
          "options": [
            {
              "value": "she",
              "label": "she"
            },
            {
              "value": "her",
              "label": "her"
            },
            {
              "value": "hers",
              "label": "hers"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "We need help. Can you show ____ the room?",
          "accepted": [
            "us"
          ],
          "explanation": "Use us as the object of show.",
          "options": [
            {
              "value": "we",
              "label": "we"
            },
            {
              "value": "our",
              "label": "our"
            },
            {
              "value": "us",
              "label": "us"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "I can’t find my phone. Maybe I left ____ at home.",
          "accepted": [
            "it"
          ],
          "explanation": "Phone is one object: it.",
          "options": [
            {
              "value": "them",
              "label": "them"
            },
            {
              "value": "it",
              "label": "it"
            },
            {
              "value": "him",
              "label": "him"
            }
          ]
        }
      ],
      "hint": "One jacket; plural jeans/trainers. After ask/help/show, use object pronouns.",
      "transfer": {
        "prompt": "The blue shoes are small. Choose the correct replacement for shoes.",
        "options": [
          "I prefer the brown one.",
          "I prefer the brown ones.",
          "I prefer the brown it."
        ],
        "accepted": [
          "I prefer the brown ones."
        ],
        "explanation": "Plural shoes needs ones."
      }
    },
    {
      "id": "07",
      "title": "Listen to a lost-item problem",
      "type": "choice",
      "skill": "listening",
      "source": "Unit 8 · Original human Track 136, SB 73",
      "instruction": "Listen to Ella and Lucian. Choose what they actually say.",
      "rows": [
        {
          "id": "1",
          "prompt": "What can’t Lucian find?",
          "accepted": [
            "his glasses"
          ],
          "explanation": "Lucian says he cannot find his glasses.",
          "options": [
            {
              "value": "his keys",
              "label": "his keys"
            },
            {
              "value": "his phone",
              "label": "his phone"
            },
            {
              "value": "his glasses",
              "label": "his glasses"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Does he remember when he last had them?",
          "accepted": [
            "No, he isn’t sure."
          ],
          "explanation": "He says I’m not sure. I can’t remember.",
          "options": [
            {
              "value": "No, he isn’t sure.",
              "label": "No, he isn’t sure."
            },
            {
              "value": "Yes, at eight.",
              "label": "Yes, at eight."
            },
            {
              "value": "Yes, on the bus.",
              "label": "Yes, on the bus."
            }
          ]
        },
        {
          "id": "3",
          "prompt": "What did he do last night?",
          "accepted": [
            "had dinner with friends"
          ],
          "explanation": "He went for dinner with friends.",
          "options": [
            {
              "value": "worked at home",
              "label": "worked at home"
            },
            {
              "value": "had dinner with friends",
              "label": "had dinner with friends"
            },
            {
              "value": "watched a concert",
              "label": "watched a concert"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "What is he going to do next?",
          "accepted": [
            "phone the restaurant and ask"
          ],
          "explanation": "The restaurant is a possibility; he plans to phone. The glasses are not found in this track.",
          "options": [
            {
              "value": "buy new glasses",
              "label": "buy new glasses"
            },
            {
              "value": "email his teacher",
              "label": "email his teacher"
            },
            {
              "value": "phone the restaurant and ask",
              "label": "phone the restaurant and ask"
            }
          ]
        }
      ],
      "hint": "A guess is not a confirmed location. Listen to his next action.",
      "transfer": {
        "prompt": "Written practice: “Maybe I left my bag in a taxi.” What does maybe tell you?",
        "options": [
          "The speaker is certain.",
          "The speaker is not sure.",
          "The bag is already found."
        ],
        "accepted": [
          "The speaker is not sure."
        ],
        "explanation": "Maybe marks uncertainty. This is written practice, not a new listening score."
      }
    },
    {
      "id": "08",
      "title": "Build helpful questions and replies",
      "type": "sequence",
      "skill": "register",
      "source": "Units 7–8 · Questions, requests, maybe and messages",
      "instruction": "Put the cards in order.",
      "rows": [
        {
          "id": "1",
          "prompt": "Ask about an activity now.",
          "tokens": [
            "doing?",
            "What are",
            "you"
          ],
          "accepted": [
            "What are you doing?"
          ],
          "explanation": "What are you + -ing asks about now."
        },
        {
          "id": "2",
          "prompt": "Ask to try clothes.",
          "tokens": [
            "this jacket?",
            "Can I",
            "try"
          ],
          "accepted": [
            "Can I try this jacket?"
          ],
          "explanation": "Can I try…? makes a polite request."
        },
        {
          "id": "3",
          "prompt": "Explain a possible location.",
          "tokens": [
            "on the chair.",
            "Maybe",
            "I left it"
          ],
          "accepted": [
            "Maybe I left it on the chair."
          ],
          "explanation": "Maybe expresses uncertainty about where it was left."
        },
        {
          "id": "4",
          "prompt": "Send a greeting.",
          "tokens": [
            "to Kim.",
            "Say",
            "hello"
          ],
          "accepted": [
            "Say hello to Kim."
          ],
          "explanation": "Say hello to… asks someone to pass on a greeting."
        }
      ],
      "hint": "What are you…? Can I try…? Maybe I left… Say hello…",
      "transfer": {
        "prompt": "A helper says, “I’m going to see Kim.” Send a greeting.",
        "options": [
          "Say hello to her.",
          "What colour is it?",
          "These are too small."
        ],
        "accepted": [
          "Say hello to her."
        ],
        "explanation": "Say hello to her asks the helper to pass on a greeting."
      }
    },
    {
      "id": "09",
      "title": "Connect people, jobs and countries",
      "type": "bank",
      "skill": "vocabulary",
      "source": "Unit 7 · Country adjectives; Unit 8 · Verbs and people",
      "instruction": "Use each card once.",
      "rows": [
        {
          "id": "1",
          "prompt": "A band from France is a ____ band.",
          "accepted": [
            "French"
          ],
          "explanation": "French means from France."
        },
        {
          "id": "2",
          "prompt": "A writer from Japan is a ____ writer.",
          "accepted": [
            "Japanese"
          ],
          "explanation": "Japanese means from Japan."
        },
        {
          "id": "3",
          "prompt": "Music from Brazil is ____ music.",
          "accepted": [
            "Brazilian"
          ],
          "explanation": "Brazilian means from Brazil."
        },
        {
          "id": "4",
          "prompt": "Jules teaches. She is a ____.",
          "accepted": [
            "teacher"
          ],
          "explanation": "Teach becomes teacher."
        },
        {
          "id": "5",
          "prompt": "Oli designs websites. He is a ____.",
          "accepted": [
            "designer"
          ],
          "explanation": "Design becomes designer."
        },
        {
          "id": "6",
          "prompt": "Rae writes books. She is a ____.",
          "accepted": [
            "writer"
          ],
          "explanation": "Write becomes writer."
        }
      ],
      "bank": [
        {
          "value": "writer",
          "label": "writer"
        },
        {
          "value": "Japanese",
          "label": "Japanese"
        },
        {
          "value": "designer",
          "label": "designer"
        },
        {
          "value": "French",
          "label": "French"
        },
        {
          "value": "teacher",
          "label": "teacher"
        },
        {
          "value": "Brazilian",
          "label": "Brazilian"
        }
      ],
      "hint": "Country adjectives start with capitals. Job words often end in -er.",
      "transfer": {
        "prompt": "Someone drives a bus. Complete the job: bus ____.",
        "options": [
          "driving",
          "driver",
          "drive"
        ],
        "accepted": [
          "driver"
        ],
        "explanation": "The person who drives is a driver."
      }
    },
    {
      "id": "10",
      "title": "Choose a plan that works",
      "type": "choice",
      "skill": "reading",
      "source": "Units 7–8 · Preferences, activities, clothes and practical details",
      "instruction": "Use the messages in Challenge 3 and the open-house plan. Choose what fits all the conditions.",
      "rows": [
        {
          "id": "1",
          "prompt": "Which first activity fits Rina’s preference?",
          "accepted": [
            "the book group in A"
          ],
          "explanation": "Rina likes reading, dislikes concerts, and A runs 14.00–15.00.",
          "options": [
            {
              "value": "the concert in B",
              "label": "the concert in B"
            },
            {
              "value": "the book group in A",
              "label": "the book group in A"
            },
            {
              "value": "the clothes room at 14.00",
              "label": "the clothes room at 14.00"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Where can Rina cook after the book group?",
          "accepted": [
            "D at 15.00"
          ],
          "explanation": "Cooking starts in D at 15.00.",
          "options": [
            {
              "value": "C at 14.00",
              "label": "C at 14.00"
            },
            {
              "value": "A at 15.00",
              "label": "A at 15.00"
            },
            {
              "value": "D at 15.00",
              "label": "D at 15.00"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Which route gives Lev music, then time to try jackets?",
          "accepted": [
            "B, then C"
          ],
          "explanation": "B runs 14.00–15.00 and C opens 15.00–16.00.",
          "options": [
            {
              "value": "B, then C",
              "label": "B, then C"
            },
            {
              "value": "C, then B",
              "label": "C, then B"
            },
            {
              "value": "D, then A",
              "label": "D, then A"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Which jacket fits Lev’s size, comfort and price needs?",
          "accepted": [
            "the green jacket"
          ],
          "explanation": "Green is comfortable, medium and £18; blue exceeds £20 and red feels small.",
          "options": [
            {
              "value": "the blue jacket",
              "label": "the blue jacket"
            },
            {
              "value": "the green jacket",
              "label": "the green jacket"
            },
            {
              "value": "the red jacket",
              "label": "the red jacket"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Can Rina do both the book group and concert in full?",
          "accepted": [
            "No. They are at the same time."
          ],
          "explanation": "Both run 14.00–15.00 and the plan allows one activity per slot.",
          "options": [
            {
              "value": "Yes. The concert starts at 15.00.",
              "label": "Yes. The concert starts at 15.00."
            },
            {
              "value": "Yes. Reading ends at 14.00.",
              "label": "Yes. Reading ends at 14.00."
            },
            {
              "value": "No. They are at the same time.",
              "label": "No. They are at the same time."
            }
          ]
        },
        {
          "id": "6",
          "prompt": "Who teaches the cooking class?",
          "accepted": [
            "Jules"
          ],
          "explanation": "Jules says she is teaching cooking at 15.00.",
          "options": [
            {
              "value": "Jules",
              "label": "Jules"
            },
            {
              "value": "Kim",
              "label": "Kim"
            },
            {
              "value": "Noor",
              "label": "Noor"
            }
          ]
        }
      ],
      "passage": "OPEN HOUSE PLAN\n14.00–15.00: a book group in room A and a concert in room B.\n15.00–16.00: the clothes room C is open and a cooking class is in room D.\nThe activities are free. Jackets: GREEN, medium, £18, comfortable; RED, medium, £12, a bit small; BLUE, medium, £30, comfortable. One activity in each time slot: you cannot attend both rooms at the same time. These times, prices and clothes are made up.",
      "compactPrint": true,
      "hint": "Combine preferences, the two time slots and all three jacket conditions. Do not use price alone.",
      "transfer": {
        "prompt": "A visitor needs comfortable shoes for £25 or less. Which pair fits?",
        "options": [
          "£20 and too small",
          "£24 and comfortable",
          "£30 and comfortable"
        ],
        "accepted": [
          "£24 and comfortable"
        ],
        "explanation": "This option meets both comfort and price conditions."
      }
    },
    {
      "id": "11",
      "title": "Explain your open-house plan",
      "type": "dialogue",
      "skill": "speaking",
      "source": "Units 7–8 · Preferences, opinions, requests and current activities",
      "instruction": "Work with a partner: guest and helper. Use the messages in Challenge 3 and the plan in Challenge 10. Speak or save notes. Then change roles.",
      "image": "assets/club-open-house.png",
      "imageAlt": "Four open-house rooms: A a book group; B a live concert; C a clothes room with green, red and blue jackets; D a cooking class.",
      "imagePanels": false,
      "imageCaption": "Use A–D when you explain the route. The green jacket in C is one of the choices.",
      "compactPrint": true,
      "printNewPage": true,
      "rows": [
        {
          "id": "1",
          "prompt": "Help Rina choose two activities in order. Ask about her preferences and explain the times."
        },
        {
          "id": "2",
          "prompt": "Help Lev choose music and a jacket. Ask for his opinion and give a reason for the jacket choice."
        },
        {
          "id": "3",
          "prompt": "Guest: ask to try the jacket. Helper: answer and compare it with another one."
        },
        {
          "id": "4",
          "prompt": "Explain why Kim is absent and what Jules is doing. Use a present-continuous form and an object pronoun."
        }
      ],
      "criteria": [
        "We choose A then D for Rina and B then C for Lev, with the correct times.",
        "We compare jackets using comfort, size and Lev’s £20 limit.",
        "We ask for an opinion and make a polite request.",
        "We explain Kim’s exam and Jules’s class, using present continuous and her."
      ],
      "hint": "Do you like…? I prefer… At two… At three… What do you think of this one? Can I try it? She’s taking… Ask her…",
      "modelAnswer": "Guest: I’m Rina. I love reading and cooking. Helper: The book group is in A at two. The cooking class is in D at three. Guest: And Lev? Helper: He likes music, so B at two and C at three. This green jacket is comfortable, medium and eighteen pounds. Guest: What do you think of the blue one? Helper: It’s comfortable, but it’s thirty pounds. Guest: Can I try the green one? Helper: Of course. Guest: Where’s Kim? Helper: She isn’t coming. She’s taking an exam. Jules is teaching cooking. Ask her about the class."
    },
    {
      "id": "12",
      "title": "Write a reading note and a worker profile",
      "type": "writing",
      "skill": "writing",
      "wordRange": null,
      "source": "Unit 7 · Reading/TV note, SB 65; Unit 8 · Worker profile, SB 75",
      "printNewPage": true,
      "printLinesByRow": [
        5,
        7
      ],
      "printDraftsTogether": true,
      "instruction": "Write two short texts. A: four or five sentences about what you normally read or watch, a current book/programme, its subject and your opinion. B: five to seven sentences about a person’s home, job, workplace, opinion of the job and current activity. You can invent both. Your teacher will check the language with you.",
      "rows": [
        {
          "id": "1",
          "prompt": "A · My reading or TV note"
        },
        {
          "id": "2",
          "prompt": "B · A person and their work"
        }
      ],
      "criteria": [
        "My reading/TV note separates a habit from a current activity.",
        "I give the title or subject and my opinion.",
        "My profile gives a home, job, workplace and opinion of the job.",
        "I use present continuous for the worker’s current activity."
      ],
      "hint": "I usually… At the moment I’m… It’s about… I think… She/He lives… works… likes… Today she/he is…",
      "modelAnswer": "Reading example: I normally watch programmes about food. At the moment I’m watching a series called Small Kitchens. It’s about cooks in small cafés. I really like it because the food looks good. Worker example: My cousin’s name is Luka. He lives in a small town. He is a designer and works at home. He likes his job because he can make interesting things. He has a table in the living room. At the moment he is making a website for a clothes shop."
    }
  ]
};
root.AcademyQuest=Q;if(typeof module!=='undefined')module.exports=Q;
})(typeof window==='undefined'?globalThis:window);
