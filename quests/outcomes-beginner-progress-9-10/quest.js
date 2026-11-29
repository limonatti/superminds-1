(function(root){
'use strict';
const Q={
  "id": "outcomes-beginner-progress-9-10",
  "kind": "progress-check",
  "course": "outcomes-beginner",
  "title": "The Town Weekend File",
  "edition": "Outcomes Beginner · Student’s Book with Spark",
  "publisher": "National Geographic Learning",
  "section": "Progress check · Units 9–10",
  "level": "A0 → A1",
  "pdf": "outcomes-beginner-progress-9-10.pdf",
  "coverImage": "assets/town-weekend-file.png",
  "compactBooklet": true,
  "courseUrl": "../../outcomes-beginner-active-teach/index.html?book=sb&unit=10&page=98",
  "finalHeading": "The weekend file is clear!",
  "story": "A weekend event has changed. Read the town notes, compare an old flyer with a new notice and find a plan that works for two friends. Listen to people’s past problems and future plans. Save your first answers before using help. Then explain the evidence and write two short texts. You can do the writing in a second session.",
  "successMessage": "The weekend file is clear! Compare your first answers with later practice and choose your next learning goal.",
  "skills": [
    {
      "id": "vocabulary",
      "title": "Health, society, weather and entertainment"
    },
    {
      "id": "grammar",
      "title": "Quantities, past events and future plans"
    },
    {
      "id": "reading",
      "title": "Town notes and updated event documents"
    },
    {
      "id": "listening",
      "title": "Past problems and weather plans"
    },
    {
      "id": "register",
      "title": "Kind replies, arrangements and news questions"
    },
    {
      "id": "speaking",
      "title": "Explaining a decision and asking follow-up questions"
    },
    {
      "id": "writing",
      "title": "An area note and an event description"
    }
  ],
  "outcomes": [
    "I can use health, society, weather and entertainment words.",
    "I can use quantity expressions with countable and uncountable nouns.",
    "I can place events in the past and use common past forms.",
    "I can express future plans and weather predictions.",
    "I can combine current notices with people’s times, interests and budgets.",
    "I can understand past problems and future plans in the course recordings, then ask useful questions.",
    "I can describe an area and an event in short connected texts."
  ],
  "stations": [
    {
      "name": "Open the town file",
      "description": "Pictures and quantities",
      "story": "Find the places and describe what a town has.",
      "clue": "A new school is news. Take the first letter of news.",
      "letter": "N"
    },
    {
      "name": "Read and listen",
      "description": "Town notes and past problems",
      "story": "Separate place details and people’s stories.",
      "clue": "A fair is often outdoors. Take the first letter of outdoors.",
      "letter": "O"
    },
    {
      "name": "Choose clear language",
      "description": "Words and future plans",
      "story": "Use the language of communities and events.",
      "clue": "There can be a lot of traffic. Take the first letter of traffic.",
      "letter": "T"
    },
    {
      "name": "Ask and arrange",
      "description": "Listening and useful questions",
      "story": "Listen to a plan and respond clearly.",
      "clue": "The exhibition is inside. Take the first letter of inside.",
      "letter": "I"
    },
    {
      "name": "Check the evidence",
      "description": "Past forms and changed notices",
      "story": "Use the latest document and all the conditions.",
      "clue": "A comedy show can be fun. Take the first letter of comedy.",
      "letter": "C"
    },
    {
      "name": "Explain the file",
      "description": "Conversation and two texts",
      "story": "Give your decision and show what you can write.",
      "clue": "Schools are part of education. Take the first letter of education.",
      "letter": "E"
    }
  ],
  "tasks": [
    {
      "id": "01",
      "title": "Read the community pictures",
      "type": "choice",
      "skill": "vocabulary",
      "source": "Units 9–10 · Society, environment and entertainment",
      "instruction": "Use the pictures. Choose the place letter.",
      "rows": [
        {
          "id": "1",
          "prompt": "Which picture shows education?",
          "accepted": [
            "A"
          ],
          "explanation": "A shows a teacher and learners.",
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
          "prompt": "Which picture shows health services?",
          "accepted": [
            "B"
          ],
          "explanation": "B shows a hospital and doctor.",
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
          "prompt": "Where can people walk by the river?",
          "accepted": [
            "C"
          ],
          "explanation": "C is a riverside park.",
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
          "prompt": "Where can people see photos inside?",
          "accepted": [
            "D"
          ],
          "explanation": "D shows an indoor exhibition in the town hall.",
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
      "image": "assets/town-weekend-file.png",
      "imageAlt": "Four community places: A a classroom; B a hospital; C a riverside park; D an indoor town-hall photo exhibition and stage.",
      "imagePanels": false,
      "imageCaption": "Use A–D again when you check the event documents.",
      "hint": "Look for learning, a doctor, a river path and framed photographs.",
      "transfer": {
        "prompt": "Which word names the topic of schools and universities?",
        "options": [
          "environment",
          "education",
          "weather"
        ],
        "accepted": [
          "education"
        ],
        "explanation": "Schools and universities are part of education."
      }
    },
    {
      "id": "02",
      "title": "Check quantities and past time",
      "type": "choice",
      "skill": "grammar",
      "source": "Unit 9 · Quantity expressions and time phrases",
      "instruction": "Choose the form that fits.",
      "rows": [
        {
          "id": "1",
          "prompt": "There ____ a lot of traffic here.",
          "accepted": [
            "is"
          ],
          "explanation": "Traffic is uncountable: there is.",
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
              "value": "have",
              "label": "have"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "There ____ some good schools.",
          "accepted": [
            "are"
          ],
          "explanation": "Schools is plural: there are.",
          "options": [
            {
              "value": "have",
              "label": "have"
            },
            {
              "value": "is",
              "label": "is"
            },
            {
              "value": "are",
              "label": "are"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "We have almost ____ snow in winter.",
          "accepted": [
            "no"
          ],
          "explanation": "Almost no comes before a noun.",
          "options": [
            {
              "value": "no",
              "label": "no"
            },
            {
              "value": "not",
              "label": "not"
            },
            {
              "value": "none",
              "label": "none"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "I moved here three years ____.",
          "accepted": [
            "ago"
          ],
          "explanation": "Ago follows a length of time.",
          "options": [
            {
              "value": "last",
              "label": "last"
            },
            {
              "value": "ago",
              "label": "ago"
            },
            {
              "value": "on",
              "label": "on"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "We met ____ Saturday.",
          "accepted": [
            "on"
          ],
          "explanation": "Use on with a day.",
          "options": [
            {
              "value": "in",
              "label": "in"
            },
            {
              "value": "at",
              "label": "at"
            },
            {
              "value": "on",
              "label": "on"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "They opened the school ____ month.",
          "accepted": [
            "last"
          ],
          "explanation": "Last month does not need a preposition.",
          "options": [
            {
              "value": "ago",
              "label": "ago"
            },
            {
              "value": "last",
              "label": "last"
            },
            {
              "value": "in last",
              "label": "in last"
            }
          ]
        }
      ],
      "hint": "Traffic is uncountable; schools are plural. Three years ago; on Saturday; last month.",
      "transfer": {
        "prompt": "Choose the correct quantity sentence.",
        "options": [
          "There are a lot of clean water.",
          "There is a lot of clean water.",
          "There have a lot of clean water."
        ],
        "accepted": [
          "There is a lot of clean water."
        ],
        "explanation": "Water is uncountable, so use there is."
      }
    },
    {
      "id": "03",
      "title": "Compare the town notes",
      "type": "choice",
      "skill": "reading",
      "source": "Unit 9 · Reading about a place and quantities",
      "instruction": "Use the notes. Choose the detail stated.",
      "rows": [
        {
          "id": "1",
          "prompt": "Which town has a university?",
          "accepted": [
            "Briarford"
          ],
          "explanation": "Only Briarford has a university.",
          "options": [
            {
              "value": "Cressford",
              "label": "Cressford"
            },
            {
              "value": "Briarford",
              "label": "Briarford"
            },
            {
              "value": "both towns",
              "label": "both towns"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Where is Briarford’s nearest hospital?",
          "accepted": [
            "in the next town"
          ],
          "explanation": "Briarford has no hospital of its own.",
          "options": [
            {
              "value": "beside its university",
              "label": "beside its university"
            },
            {
              "value": "in its centre",
              "label": "in its centre"
            },
            {
              "value": "in the next town",
              "label": "in the next town"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "How many schools does Cressford have?",
          "accepted": [
            "four"
          ],
          "explanation": "The note says four schools.",
          "options": [
            {
              "value": "four",
              "label": "four"
            },
            {
              "value": "six",
              "label": "six"
            },
            {
              "value": "none",
              "label": "none"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "What is traffic like by Cressford’s river?",
          "accepted": [
            "There is almost no traffic."
          ],
          "explanation": "Almost no traffic is the phrase in the note.",
          "options": [
            {
              "value": "There is a lot.",
              "label": "There is a lot."
            },
            {
              "value": "There is almost no traffic.",
              "label": "There is almost no traffic."
            },
            {
              "value": "It is not described.",
              "label": "It is not described."
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Which town fits Kia’s wish?",
          "accepted": [
            "Cressford"
          ],
          "explanation": "She wants clean air and a quiet river walk.",
          "options": [
            {
              "value": "Briarford",
              "label": "Briarford"
            },
            {
              "value": "neither town",
              "label": "neither town"
            },
            {
              "value": "Cressford",
              "label": "Cressford"
            }
          ]
        },
        {
          "id": "6",
          "prompt": "Why is Briarford useful for Pavel?",
          "accepted": [
            "It has a university."
          ],
          "explanation": "Pavel wants to study at university.",
          "options": [
            {
              "value": "It has a university.",
              "label": "It has a university."
            },
            {
              "value": "It has a hospital.",
              "label": "It has a hospital."
            },
            {
              "value": "It has no traffic.",
              "label": "It has no traffic."
            }
          ]
        }
      ],
      "passage": "TOWN NOTES — These places are invented. Cressford has four schools and no university. There is one hospital. There is almost no traffic by the river, and the air and water are clean. Briarford has a university and six schools. It has no hospital; people go to the next town. There is a lot of traffic in its centre. Kia wants clean air and a quiet river walk. Pavel wants to study at a university.",
      "compactPrint": true,
      "hint": "Check each town separately, then connect the facts to each person’s wish.",
      "transfer": {
        "prompt": "Note: “Our town has no university, but there are two in the next city.” How many universities are in the town?",
        "options": [
          "two",
          "none",
          "one"
        ],
        "accepted": [
          "none"
        ],
        "explanation": "The two universities are in another city, not this town."
      }
    },
    {
      "id": "04",
      "title": "Listen to past problems",
      "type": "choice",
      "skill": "listening",
      "source": "Unit 9 · Original human Track147, SB 81",
      "instruction": "Listen to both short conversations. Choose what the speakers say.",
      "rows": [
        {
          "id": "1",
          "prompt": "Conversation 1: why did the person stay in bed?",
          "accepted": [
            "a headache"
          ],
          "explanation": "The speaker says I had a headache.",
          "options": [
            {
              "value": "a broken arm",
              "label": "a broken arm"
            },
            {
              "value": "a headache",
              "label": "a headache"
            },
            {
              "value": "a cold",
              "label": "a cold"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Conversation 1: how does the person feel now?",
          "accepted": [
            "much better"
          ],
          "explanation": "The reply is Much better.",
          "options": [
            {
              "value": "not better",
              "label": "not better"
            },
            {
              "value": "a bit better",
              "label": "a bit better"
            },
            {
              "value": "much better",
              "label": "much better"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Conversation 2: how did the person hurt their head?",
          "accepted": [
            "They hit it on a door."
          ],
          "explanation": "The speaker hit their head on the door and cut it.",
          "options": [
            {
              "value": "They hit it on a door.",
              "label": "They hit it on a door."
            },
            {
              "value": "They fell off a bike.",
              "label": "They fell off a bike."
            },
            {
              "value": "They were playing football.",
              "label": "They were playing football."
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Conversation 2: when did it happen?",
          "accepted": [
            "a few days ago"
          ],
          "explanation": "The speaker says A few days ago.",
          "options": [
            {
              "value": "this morning",
              "label": "this morning"
            },
            {
              "value": "a few days ago",
              "label": "a few days ago"
            },
            {
              "value": "last year",
              "label": "last year"
            }
          ]
        }
      ],
      "hint": "Separate the two speakers’ problems, times and replies.",
      "transfer": {
        "prompt": "Written practice: “I broke my arm last month. It is much better now.” When was the accident?",
        "options": [
          "now",
          "last month",
          "next month"
        ],
        "accepted": [
          "last month"
        ],
        "explanation": "Last month places the accident in the past. This is written practice, not a new listening score."
      }
    },
    {
      "id": "05",
      "title": "Connect the community words",
      "type": "bank",
      "skill": "vocabulary",
      "source": "Units 9–10 · Health, society, weather and entertainment",
      "instruction": "Use each card once.",
      "rows": [
        {
          "id": "1",
          "prompt": "He feels ill. He has a ____.",
          "accepted": [
            "headache"
          ],
          "explanation": "A headache is a health problem."
        },
        {
          "id": "2",
          "prompt": "Schools are part of ____.",
          "accepted": [
            "education"
          ],
          "explanation": "Education includes schools."
        },
        {
          "id": "3",
          "prompt": "Clean air and water are part of the ____.",
          "accepted": [
            "environment"
          ],
          "explanation": "Environment includes air, water and countryside."
        },
        {
          "id": "4",
          "prompt": "It is very cold. Turn on the ____.",
          "accepted": [
            "heating"
          ],
          "explanation": "Heating warms a room."
        },
        {
          "id": "5",
          "prompt": "A band is playing a live ____.",
          "accepted": [
            "concert"
          ],
          "explanation": "A concert is a music event."
        },
        {
          "id": "6",
          "prompt": "The town hall has a photo ____.",
          "accepted": [
            "exhibition"
          ],
          "explanation": "An exhibition shows photographs or other art."
        }
      ],
      "bank": [
        {
          "value": "concert",
          "label": "concert"
        },
        {
          "value": "environment",
          "label": "environment"
        },
        {
          "value": "headache",
          "label": "headache"
        },
        {
          "value": "exhibition",
          "label": "exhibition"
        },
        {
          "value": "heating",
          "label": "heating"
        },
        {
          "value": "education",
          "label": "education"
        }
      ],
      "hint": "A problem, schools, nature, warmth, live music and photographs.",
      "transfer": {
        "prompt": "The trees are moving in strong air. Choose the weather word.",
        "options": [
          "windy",
          "dry",
          "quiet"
        ],
        "accepted": [
          "windy"
        ],
        "explanation": "Wind moves the trees."
      }
    },
    {
      "id": "06",
      "title": "Make the future plans clear",
      "type": "choice",
      "skill": "grammar",
      "source": "Unit 10 · Am/are/is going and predictions",
      "instruction": "Choose the correct form or reply.",
      "rows": [
        {
          "id": "1",
          "prompt": "We ____ going to the town hall on Saturday.",
          "accepted": [
            "are"
          ],
          "explanation": "Use are with we.",
          "options": [
            {
              "value": "is",
              "label": "is"
            },
            {
              "value": "are",
              "label": "are"
            },
            {
              "value": "am",
              "label": "am"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "It is going ____ wet and windy.",
          "accepted": [
            "to be"
          ],
          "explanation": "Going to is followed by the base verb.",
          "options": [
            {
              "value": "being",
              "label": "being"
            },
            {
              "value": "be to",
              "label": "be to"
            },
            {
              "value": "to be",
              "label": "to be"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "____ Kia going to see the photos?",
          "accepted": [
            "Is"
          ],
          "explanation": "Kia is one person: Is Kia going…?",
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
          "prompt": "Pavel is ____ going to work on Saturday.",
          "accepted": [
            "not"
          ],
          "explanation": "Not comes after is.",
          "options": [
            {
              "value": "no",
              "label": "no"
            },
            {
              "value": "not",
              "label": "not"
            },
            {
              "value": "don’t",
              "label": "don’t"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "You expect rain. Choose the reply to “Is it going to rain?”",
          "accepted": [
            "I think so."
          ],
          "explanation": "I think so gives a positive opinion about the prediction.",
          "options": [
            {
              "value": "I think yes.",
              "label": "I think yes."
            },
            {
              "value": "I don’t think so.",
              "label": "I don’t think so."
            },
            {
              "value": "I think so.",
              "label": "I think so."
            }
          ]
        },
        {
          "id": "6",
          "prompt": "You think it will not snow. Choose the reply to “Is it going to snow?”",
          "accepted": [
            "I don’t think so."
          ],
          "explanation": "I don’t think so gives the negative opinion.",
          "options": [
            {
              "value": "I don’t think so.",
              "label": "I don’t think so."
            },
            {
              "value": "I think no.",
              "label": "I think no."
            },
            {
              "value": "I think so.",
              "label": "I think so."
            }
          ]
        }
      ],
      "hint": "Use a form of be before going. Say I think so or I don’t think so.",
      "transfer": {
        "prompt": "Make it negative: “They are going to camp.”",
        "options": [
          "They don’t going to camp.",
          "They aren’t going to camp.",
          "They not going to camp."
        ],
        "accepted": [
          "They aren’t going to camp."
        ],
        "explanation": "Add not to are: aren’t going."
      }
    },
    {
      "id": "07",
      "title": "Listen to a weekend plan",
      "type": "choice",
      "skill": "listening",
      "source": "Unit 10 · Original human Track157, SB 89",
      "instruction": "Listen to the whole conversation. Choose the details stated.",
      "rows": [
        {
          "id": "1",
          "prompt": "What weather do they expect for a few days?",
          "accepted": [
            "warm and sunny"
          ],
          "explanation": "The speaker says warm and sunny for a few days.",
          "options": [
            {
              "value": "wet and windy",
              "label": "wet and windy"
            },
            {
              "value": "cold and snowy",
              "label": "cold and snowy"
            },
            {
              "value": "warm and sunny",
              "label": "warm and sunny"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "What is one speaker doing at the weekend?",
          "accepted": [
            "going walking"
          ],
          "explanation": "The plan is walking.",
          "options": [
            {
              "value": "going walking",
              "label": "going walking"
            },
            {
              "value": "going shopping",
              "label": "going shopping"
            },
            {
              "value": "going skiing",
              "label": "going skiing"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "Where is the walk?",
          "accepted": [
            "in the countryside near here"
          ],
          "explanation": "The speaker says the countryside near here.",
          "options": [
            {
              "value": "on an island",
              "label": "on an island"
            },
            {
              "value": "in the countryside near here",
              "label": "in the countryside near here"
            },
            {
              "value": "in another country",
              "label": "in another country"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "Does the other speaker have plans?",
          "accepted": [
            "No."
          ],
          "explanation": "The final answer is No.",
          "options": [
            {
              "value": "Yes, a barbecue.",
              "label": "Yes, a barbecue."
            },
            {
              "value": "Yes, a concert.",
              "label": "Yes, a concert."
            },
            {
              "value": "No.",
              "label": "No."
            }
          ]
        }
      ],
      "hint": "Listen for weather, activity, place and the other person’s answer.",
      "transfer": {
        "prompt": "Written practice: “We’re going to an exhibition tomorrow.” Is this a past event, a plan or a regular habit?",
        "options": [
          "a past event",
          "a plan",
          "a regular habit"
        ],
        "accepted": [
          "a plan"
        ],
        "explanation": "Tomorrow and going to an event describe a plan. This is written practice, not a new listening score."
      }
    },
    {
      "id": "08",
      "title": "Build the useful questions",
      "type": "sequence",
      "skill": "register",
      "source": "Units 9–10 · Feeling better, suggestions, arrangements and news",
      "instruction": "Put the cards in order.",
      "rows": [
        {
          "id": "1",
          "prompt": "Ask about someone’s health now.",
          "tokens": [
            "better?",
            "Are you",
            "feeling"
          ],
          "accepted": [
            "Are you feeling better?"
          ],
          "explanation": "Are you feeling better asks about the person now."
        },
        {
          "id": "2",
          "prompt": "Suggest an indoor activity.",
          "tokens": [
            "the exhibition?",
            "How",
            "about"
          ],
          "accepted": [
            "How about the exhibition?"
          ],
          "explanation": "How about introduces the suggestion."
        },
        {
          "id": "3",
          "prompt": "Arrange a place to meet.",
          "tokens": [
            "at the entrance.",
            "I’ll",
            "meet you"
          ],
          "accepted": [
            "I’ll meet you at the entrance."
          ],
          "explanation": "I’ll meet you confirms the meeting place."
        },
        {
          "id": "4",
          "prompt": "Ask about a past price.",
          "tokens": [
            "it cost?",
            "How much",
            "did"
          ],
          "accepted": [
            "How much did it cost?"
          ],
          "explanation": "Use did and the base form cost for a past question."
        }
      ],
      "hint": "Are you feeling…? How about…? I’ll meet… How much did…?",
      "transfer": {
        "prompt": "A friend says, “I hurt my back last week.” Ask about now.",
        "options": [
          "Who scored?",
          "Are you feeling better?",
          "How much did it cost?"
        ],
        "accepted": [
          "Are you feeling better?"
        ],
        "explanation": "This is a caring question about the friend now."
      }
    },
    {
      "id": "09",
      "title": "Put the events in the past",
      "type": "bank",
      "skill": "grammar",
      "source": "Units 9–10 · Regular and irregular past forms",
      "instruction": "Use each past-form card once.",
      "rows": [
        {
          "id": "1",
          "prompt": "Last week I ____ sick. (feel)",
          "accepted": [
            "felt"
          ],
          "explanation": "Feel becomes felt."
        },
        {
          "id": "2",
          "prompt": "She ____ her hand yesterday. (cut)",
          "accepted": [
            "cut"
          ],
          "explanation": "Cut stays the same in the past."
        },
        {
          "id": "3",
          "prompt": "The team ____ the final last Sunday. (win)",
          "accepted": [
            "won"
          ],
          "explanation": "Win becomes won."
        },
        {
          "id": "4",
          "prompt": "The town ____ a new school last month. (open)",
          "accepted": [
            "opened"
          ],
          "explanation": "Open is regular: opened."
        },
        {
          "id": "5",
          "prompt": "We ____ our friends at the fair. (meet)",
          "accepted": [
            "met"
          ],
          "explanation": "Meet becomes met."
        },
        {
          "id": "6",
          "prompt": "They ____ about the exhibition. (talk)",
          "accepted": [
            "talked"
          ],
          "explanation": "Talk is regular: talked."
        }
      ],
      "bank": [
        {
          "value": "met",
          "label": "met"
        },
        {
          "value": "won",
          "label": "won"
        },
        {
          "value": "felt",
          "label": "felt"
        },
        {
          "value": "talked",
          "label": "talked"
        },
        {
          "value": "cut",
          "label": "cut"
        },
        {
          "value": "opened",
          "label": "opened"
        }
      ],
      "hint": "Some forms add -ed; some change; cut stays the same.",
      "transfer": {
        "prompt": "Complete the past question: “Where did you ____?”",
        "options": [
          "went",
          "go",
          "going"
        ],
        "accepted": [
          "go"
        ],
        "explanation": "After did, use the base form go."
      }
    },
    {
      "id": "10",
      "title": "Resolve the changed event",
      "type": "choice",
      "skill": "reading",
      "source": "Units 9–10 · Place descriptions, plans, weather and event details",
      "instruction": "Read all the documents. Use the latest notice and both friends’ conditions.",
      "rows": [
        {
          "id": "1",
          "prompt": "Which document gives the current Saturday plan?",
          "accepted": [
            "the Friday notice"
          ],
          "explanation": "The Friday notice updates Photo Day; the Monday flyer is out of date.",
          "options": [
            {
              "value": "the Monday flyer",
              "label": "the Monday flyer"
            },
            {
              "value": "the Friday notice",
              "label": "the Friday notice"
            },
            {
              "value": "the Sunday notice",
              "label": "the Sunday notice"
            }
          ]
        },
        {
          "id": "2",
          "prompt": "Which pictured place should the friends choose on Saturday?",
          "accepted": [
            "D: the town hall"
          ],
          "explanation": "The event has moved inside to D and they want to stay dry.",
          "options": [
            {
              "value": "C: the park",
              "label": "C: the park"
            },
            {
              "value": "A: the school",
              "label": "A: the school"
            },
            {
              "value": "D: the town hall",
              "label": "D: the town hall"
            }
          ]
        },
        {
          "id": "3",
          "prompt": "What is the current event time?",
          "accepted": [
            "14:00–16:00"
          ],
          "explanation": "Friday’s notice changes the time to 14:00–16:00.",
          "options": [
            {
              "value": "14:00–16:00",
              "label": "14:00–16:00"
            },
            {
              "value": "12:00–14:00",
              "label": "12:00–14:00"
            },
            {
              "value": "10:00–11:00",
              "label": "10:00–11:00"
            }
          ]
        },
        {
          "id": "4",
          "prompt": "What is the total cost for two adults?",
          "accepted": [
            "£16"
          ],
          "explanation": "Each adult pays £8, so two adults pay £16.",
          "options": [
            {
              "value": "£12",
              "label": "£12"
            },
            {
              "value": "£16",
              "label": "£16"
            },
            {
              "value": "£8",
              "label": "£8"
            }
          ]
        },
        {
          "id": "5",
          "prompt": "Why is the Sunday walk unsuitable for these friends?",
          "accepted": [
            "They are working on Sunday."
          ],
          "explanation": "It is free and outdoors, but they are not available.",
          "options": [
            {
              "value": "It costs too much.",
              "label": "It costs too much."
            },
            {
              "value": "It is inside.",
              "label": "It is inside."
            },
            {
              "value": "They are working on Sunday.",
              "label": "They are working on Sunday."
            }
          ]
        },
        {
          "id": "6",
          "prompt": "What can you say about the new school’s cost?",
          "accepted": [
            "The documents do not give it."
          ],
          "explanation": "The prices refer to the event, not the school.",
          "options": [
            {
              "value": "The documents do not give it.",
              "label": "The documents do not give it."
            },
            {
              "value": "It cost £8.",
              "label": "It cost £8."
            },
            {
              "value": "It cost £10.",
              "label": "It cost £10."
            }
          ]
        }
      ],
      "passage": "CASE DOCUMENTS — All events, prices and weather are invented.\nOLD FLYER, printed Monday: Cressford Photo Day, Saturday 12:00–14:00, River Park (C). Adult ticket £6.\nNEW NOTICE, Friday: Saturday is going to be wet and windy. Photo Day is now inside the town hall (D),14:00–16:00. An adult ticket costs £8. Children under 12 are free with an adult. The exhibition shows river photos by local artists. The old flyer is out of date.\nSUNDAY NOTICE: a free river walk,10:00–11:00, meet at River Park (C). The forecast is warm and sunny.\nKIA AND PAVEL: We are free on Saturday from 13:00 to 16:00. We both like photos. We can spend £10 each. We want to stay dry. We are working on Sunday. We know each other from a course at university.\nKIA’S MESSAGE: I hurt my back last week, but I feel much better now.\nTOWN NEWS: The town opened a new school last month. The cost is not stated.",
      "compactPrint": true,
      "hint": "Check which notice is newer. Combine location, weather, times, availability and the two-adult price.",
      "transfer": {
        "prompt": "Old notice: “Concert at 18:00.” Update: “The concert now starts at 19:00.” Which time should you use?",
        "options": [
          "18:00",
          "19:00",
          "both times"
        ],
        "accepted": [
          "19:00"
        ],
        "explanation": "The updated notice replaces the old start time."
      },
      "printNewPage": true
    },
    {
      "id": "11",
      "title": "Explain the weekend decision",
      "type": "dialogue",
      "skill": "speaking",
      "source": "Units 9–10 · Connections, sympathetic replies, plans and news",
      "instruction": "Work with a partner: Kia and Pavel. Use the case documents in Challenge 10 and the pictures. Speak or save notes. Then change roles.",
      "image": "assets/town-weekend-file.png",
      "imageAlt": "Four community places: A a classroom; B a hospital; C a riverside park; D an indoor town-hall photo exhibition and stage.",
      "imagePanels": false,
      "imageCaption": "Use the new notice to choose between the park and the town hall.",
      "compactPrint": true,
      "printNewPage": true,
      "rows": [
        {
          "id": "1",
          "prompt": "Explain how you know each other. Ask about Kia’s back and give her current reply."
        },
        {
          "id": "2",
          "prompt": "Suggest Photo Day. Explain why the old flyer cannot be used and give the new place and time."
        },
        {
          "id": "3",
          "prompt": "Check the cost for each person and both adults. Agree to meet at the town-hall entrance at 13:50."
        },
        {
          "id": "4",
          "prompt": "Share the news about the school. Ask when it opened and how much it cost. Give only the details in the documents."
        }
      ],
      "criteria": [
        "We mention the university course and Kia feeling much better.",
        "We explain the Friday update, wet/windy forecast and indoor event 14:00–16:00.",
        "We give £8 each, £16 total and the 13:50 meeting arrangement.",
        "We say the school opened last month and honestly say we do not know its cost."
      ],
      "hint": "We did the same course. Are you feeling better? How about…? It is going to… I’ll meet you… When did…? How much did…? I don’t know.",
      "modelAnswer": "Pavel: We did the same course at university. You hurt your back last week. Are you feeling better? Kia: Much better, thanks. How about Photo Day? Pavel: Good. The old flyer says the park at twelve, but the Friday notice changes it. It is going to be wet and windy, so it is inside the town hall from two to four. Kia: It costs eight pounds each, sixteen for both of us. I’ll meet you at the town-hall entrance at one fifty. Pavel: Great. Did you see the news about the new school? Kia: Yes. It opened last month. Pavel: How much did it cost? Kia: I don’t know."
    },
    {
      "id": "12",
      "title": "Write an area note and an event description",
      "type": "writing",
      "skill": "writing",
      "wordRange": null,
      "source": "Unit 9 · Area note, SB 83; Unit 10 · Festival description, SB 91",
      "printNewPage": true,
      "printLinesByRow": [
        6,
        6
      ],
      "printDraftsTogether": true,
      "instruction": "Write two short texts of five or six sentences each. A: describe an area using at least two topics and two quantity expressions, then give an opinion. B: describe an event: place, time, length, activities, price and a plan or prediction. You can use the invented case details or make your own. Your teacher will check the language with you.",
      "rows": [
        {
          "id": "1",
          "prompt": "A · An area I can describe"
        },
        {
          "id": "2",
          "prompt": "B · An event people can visit"
        }
      ],
      "criteria": [
        "My area note covers at least two topics and gives an opinion.",
        "I use two quantity expressions and choose is/are/have correctly.",
        "My event description gives place, time, length, activities and price.",
        "I include a plan or prediction with the correct form of going."
      ],
      "hint": "There is/are… We have… no / some / a lot of… It happens… It lasts… It costs… It is going to…",
      "modelAnswer": "Area example: Cressford is an invented town. There are four schools, but no university. It has one hospital. There is almost no traffic by the river. The air and water are clean. I like this town because the environment is important to me. Event example: Photo Day is in the town hall in Cressford. It is on Saturday from two to four, so it lasts two hours. Visitors can see river photos by local artists. It costs eight pounds for an adult. Children under 12 are free with an adult. It is going to be wet and windy outside, but the exhibition is inside."
    }
  ]
};
root.AcademyQuest=Q;if(typeof module!=='undefined')module.exports=Q;
})(typeof window==='undefined'?globalThis:window);
