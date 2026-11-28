(function(root){'use strict';const Q={
  "id": "gateway-a1p-unit1-finale",
  "title": "The Welcome Wall",
  "edition": "Gateway A1+ Second Edition",
  "section": "Unit 1 finale · My ID",
  "level": "A1+",
  "course": "gateway-a1p",
  "courseUrl": "../../gateway-a1p-u1.html#unit-quest",
  "pdf": "gateway-a1p-unit1-finale.pdf",
  "coverImage": "assets/welcome-scenes.png",
  "story": "Your class is making a Welcome Wall for new students. Match pictures, meet families, listen to five conversations and make a short profile. Use a real or invented identity. Your final message helps someone say hello.",
  "outcomes": [
    "I can connect countries with nationalities.",
    "I can describe family relationships.",
    "I can use be to give and ask for personal information.",
    "I can use have got in statements and questions.",
    "I can use possessive adjectives and ’s.",
    "I can listen for names, numbers and relationships.",
    "I can find facts in personal profiles.",
    "I can introduce a person and write a short profile."
  ],
  "stations": [
    {
      "name": "Meet the new students",
      "description": "Pictures and nationalities",
      "story": "Start the wall with four pictures.",
      "clue": "Find have in the instruction for Challenge 1. Take its first letter.",
      "letter": "H"
    },
    {
      "name": "Find the connections",
      "description": "Families and listening",
      "story": "Read the family notes and listen to five real course conversations.",
      "clue": "Find the number of grandchildren in conversation 3 of Challenge 4. Write the number in words and take its first letter.",
      "letter": "E"
    },
    {
      "name": "Build the introductions",
      "description": "Questions and possession",
      "story": "Put the message cards in order and connect each item with its owner.",
      "clue": "Find Look at the start of the instruction for Challenge 6. Take its first letter.",
      "letter": "L"
    },
    {
      "name": "Check the profile facts",
      "description": "Reading and grammar",
      "story": "Use the notes, not guesses, to complete the wall.",
      "clue": "Find Leo in Challenge 7. Take the first letter of his name.",
      "letter": "L"
    },
    {
      "name": "Say hello",
      "description": "Speaking and a short profile",
      "story": "Introduce a partner and create a profile for the wall.",
      "clue": "Find old in the hint for Challenge 9. Take its first letter.",
      "letter": "O"
    }
  ],
  "tasks": [
    {
      "id": "01",
      "title": "Match the pet notes",
      "type": "match",
      "source": "Unit 1 · have got; pets and numbers",
      "image": "assets/welcome-scenes.png",
      "imageAlt": "A: one cat beside a teen and a rugby ball. B: one dog beside a teen at a computer. C: two cats beside a teen dancing. D: two dogs beside a teen reading.",
      "instruction": "What pets have these students got? Match each note to a picture. Use each card once.",
      "bank": [
        {
          "value": "I’ve got two dogs.",
          "label": "I’ve got two dogs."
        },
        {
          "value": "I’ve got one cat.",
          "label": "I’ve got one cat."
        },
        {
          "value": "I’ve got one dog.",
          "label": "I’ve got one dog."
        },
        {
          "value": "I’ve got two cats.",
          "label": "I’ve got two cats."
        }
      ],
      "rows": [
        {
          "prompt": "Picture A",
          "accepted": [
            "I’ve got one cat."
          ],
          "explanation": "There is one orange cat.",
          "id": "1"
        },
        {
          "prompt": "Picture B",
          "accepted": [
            "I’ve got one dog."
          ],
          "explanation": "There is one brown dog.",
          "id": "2"
        },
        {
          "prompt": "Picture C",
          "accepted": [
            "I’ve got two cats."
          ],
          "explanation": "There are two cats: black and white.",
          "id": "3"
        },
        {
          "prompt": "Picture D",
          "accepted": [
            "I’ve got two dogs."
          ],
          "explanation": "There are two dogs: golden and black.",
          "id": "4"
        }
      ],
      "hint": "Look at the type of pet and the number. Use have got to talk about possession."
    },
    {
      "id": "02",
      "title": "Connect countries and nationalities",
      "type": "bank",
      "source": "Unit 1 · countries and nationalities",
      "instruction": "Complete each introduction. The country is written in the note; do not guess from a person’s appearance.",
      "bank": [
        {
          "value": "Chinese",
          "label": "Chinese"
        },
        {
          "value": "Spanish",
          "label": "Spanish"
        },
        {
          "value": "Egyptian",
          "label": "Egyptian"
        },
        {
          "value": "Brazilian",
          "label": "Brazilian"
        },
        {
          "value": "Turkish",
          "label": "Turkish"
        },
        {
          "value": "Russian",
          "label": "Russian"
        }
      ],
      "rows": [
        {
          "prompt": "I’m from Brazil. I’m ____.",
          "accepted": [
            "Brazilian"
          ],
          "explanation": "Brazil is the country; Brazilian is the nationality.",
          "id": "1"
        },
        {
          "prompt": "She’s from China. She’s ____.",
          "accepted": [
            "Chinese"
          ],
          "explanation": "China → Chinese.",
          "id": "2"
        },
        {
          "prompt": "He’s from Spain. He’s ____.",
          "accepted": [
            "Spanish"
          ],
          "explanation": "Spain → Spanish.",
          "id": "3"
        },
        {
          "prompt": "They’re from Turkey. They’re ____.",
          "accepted": [
            "Turkish"
          ],
          "explanation": "Turkey → Turkish.",
          "id": "4"
        },
        {
          "prompt": "I’m from Egypt. I’m ____.",
          "accepted": [
            "Egyptian"
          ],
          "explanation": "Egypt → Egyptian.",
          "id": "5"
        },
        {
          "prompt": "We’re from Russia. We’re ____.",
          "accepted": [
            "Russian"
          ],
          "explanation": "Russia → Russian.",
          "id": "6"
        }
      ],
      "hint": "Countries and nationalities start with capital letters."
    },
    {
      "id": "03",
      "title": "Follow the family notes",
      "type": "bank",
      "source": "Unit 1 · family members",
      "instruction": "Read the fictional family notes. Complete each relationship. Use each card once.",
      "passage": "Luis and Eva have got two children: a daughter, Nora, and a son, Theo. Luis has got a sister, Rosa. Rosa has got a daughter, Mila. Eva’s mother is Ana.",
      "bank": [
        {
          "value": "nephew",
          "label": "nephew"
        },
        {
          "value": "grandmother",
          "label": "grandmother"
        },
        {
          "value": "aunt",
          "label": "aunt"
        },
        {
          "value": "brother",
          "label": "brother"
        },
        {
          "value": "niece",
          "label": "niece"
        },
        {
          "value": "cousin",
          "label": "cousin"
        }
      ],
      "rows": [
        {
          "prompt": "Rosa is Nora’s ____.",
          "accepted": [
            "aunt"
          ],
          "explanation": "Rosa is the sister of Nora’s father.",
          "id": "1"
        },
        {
          "prompt": "Mila is Nora’s ____.",
          "accepted": [
            "cousin"
          ],
          "explanation": "Mila is the daughter of Nora’s aunt.",
          "id": "2"
        },
        {
          "prompt": "Ana is Nora’s ____.",
          "accepted": [
            "grandmother"
          ],
          "explanation": "Ana is the mother of Nora’s mother.",
          "id": "3"
        },
        {
          "prompt": "Theo is Nora’s ____.",
          "accepted": [
            "brother"
          ],
          "explanation": "Nora and Theo have the same parents.",
          "id": "4"
        },
        {
          "prompt": "Nora is Rosa’s ____.",
          "accepted": [
            "niece"
          ],
          "explanation": "Nora is the daughter of Rosa’s brother.",
          "id": "5"
        },
        {
          "prompt": "Theo is Rosa’s ____.",
          "accepted": [
            "nephew"
          ],
          "explanation": "Theo is the son of Rosa’s brother.",
          "id": "6"
        }
      ],
      "hint": "Start with the parents and children. Then follow the next connection."
    },
    {
      "id": "04",
      "title": "Five voices for the Welcome Wall",
      "type": "choice",
      "source": "Unit 1 · original human recording, Unit Test 1 track 01",
      "instruction": "Listen to the five conversations. Choose one detail from each conversation. Replay the recording if you need to.",
      "rows": [
        {
          "prompt": "1. What is Rosie?",
          "accepted": [
            "a cat"
          ],
          "explanation": "The man says the children have got a cat; her name is Rosie.",
          "options": [
            {
              "value": "a dog",
              "label": "a dog"
            },
            {
              "value": "a cat",
              "label": "a cat"
            },
            {
              "value": "a child",
              "label": "a child"
            }
          ],
          "id": "1"
        },
        {
          "prompt": "2. Who has the girl got in Madrid?",
          "accepted": [
            "her cousins"
          ],
          "explanation": "Her cousins are in Madrid; her good friends are in Mexico.",
          "options": [
            {
              "value": "her good friends",
              "label": "her good friends"
            },
            {
              "value": "her cousins",
              "label": "her cousins"
            },
            {
              "value": "her grandchildren",
              "label": "her grandchildren"
            }
          ],
          "id": "2"
        },
        {
          "prompt": "3. How many grandchildren has the woman got?",
          "accepted": [
            "eight"
          ],
          "explanation": "She has four children and eight grandchildren.",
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
              "value": "eight",
              "label": "eight"
            }
          ],
          "id": "3"
        },
        {
          "prompt": "4. What type of game is Goal?",
          "accepted": [
            "an adventure game"
          ],
          "explanation": "The boy says it is not a football game; it is an adventure game.",
          "options": [
            {
              "value": "a football game",
              "label": "a football game"
            },
            {
              "value": "an adventure game",
              "label": "an adventure game"
            },
            {
              "value": "a dancing game",
              "label": "a dancing game"
            }
          ],
          "id": "4"
        },
        {
          "prompt": "5. What is the mother’s name?",
          "accepted": [
            "Paulina"
          ],
          "explanation": "Paula is the sister. The mother is Paulina.",
          "options": [
            {
              "value": "Paula",
              "label": "Paula"
            },
            {
              "value": "Paulina",
              "label": "Paulina"
            },
            {
              "value": "Paul",
              "label": "Paul"
            }
          ],
          "id": "5"
        }
      ],
      "hint": "Listen for the correction as well as the first name or number."
    },
    {
      "id": "05",
      "title": "Build four message cards",
      "type": "sequence",
      "source": "Unit 1 · be and have got: questions and negatives",
      "instruction": "Use every card in its row to build the message.",
      "rows": [
        {
          "prompt": "Ask about a person’s country.",
          "accepted": [
            "Where are you from?"
          ],
          "explanation": "Question order: Where + are + you + from?",
          "tokens": [
            "you",
            "from?",
            "Where",
            "are"
          ],
          "id": "1"
        },
        {
          "prompt": "Say that she has no brother.",
          "accepted": [
            "She hasn’t got a brother."
          ],
          "explanation": "Use hasn’t got with she.",
          "tokens": [
            "a brother.",
            "got",
            "She",
            "hasn’t"
          ],
          "id": "2"
        },
        {
          "prompt": "Ask about your cousins’ nationality.",
          "accepted": [
            "Are your cousins Spanish?"
          ],
          "explanation": "Use are with plural cousins.",
          "tokens": [
            "Spanish?",
            "your cousins",
            "Are"
          ],
          "id": "3"
        },
        {
          "prompt": "Ask whether Theo has a cat.",
          "accepted": [
            "Has Theo got a cat?"
          ],
          "explanation": "Has + subject + got + object?",
          "tokens": [
            "got",
            "a cat?",
            "Has",
            "Theo"
          ],
          "id": "4"
        }
      ],
      "hint": "Be questions start with am/is/are. Have got questions start with have/has."
    },
    {
      "id": "06",
      "title": "Whose name? Whose things?",
      "type": "choice",
      "source": "Unit 1 · possessive adjectives; platform Unit 1 word skills: possessive ’s",
      "instruction": "Look at the person or people. Choose the correct possessive form.",
      "rows": [
        {
          "prompt": "This is Nora. ____ cat is orange.",
          "accepted": [
            "Her"
          ],
          "explanation": "Nora → her.",
          "options": [
            {
              "value": "His",
              "label": "His"
            },
            {
              "value": "Her",
              "label": "Her"
            },
            {
              "value": "Their",
              "label": "Their"
            }
          ],
          "id": "1"
        },
        {
          "prompt": "Theo and I are friends. This is ____ project.",
          "accepted": [
            "our"
          ],
          "explanation": "Theo and I = we → our.",
          "options": [
            {
              "value": "their",
              "label": "their"
            },
            {
              "value": "your",
              "label": "your"
            },
            {
              "value": "our",
              "label": "our"
            }
          ],
          "id": "2"
        },
        {
          "prompt": "You have got a card. This is ____ card.",
          "accepted": [
            "your"
          ],
          "explanation": "You → your.",
          "options": [
            {
              "value": "your",
              "label": "your"
            },
            {
              "value": "my",
              "label": "my"
            },
            {
              "value": "his",
              "label": "his"
            }
          ],
          "id": "3"
        },
        {
          "prompt": "Those are the two sisters. ____ dog is small.",
          "accepted": [
            "Their"
          ],
          "explanation": "The two sisters = they → their.",
          "options": [
            {
              "value": "Her",
              "label": "Her"
            },
            {
              "value": "Their",
              "label": "Their"
            },
            {
              "value": "Our",
              "label": "Our"
            }
          ],
          "id": "4"
        },
        {
          "prompt": "Luis is a father. ____ daughter is Nora.",
          "accepted": [
            "His"
          ],
          "explanation": "Luis → his.",
          "options": [
            {
              "value": "Her",
              "label": "Her"
            },
            {
              "value": "Your",
              "label": "Your"
            },
            {
              "value": "His",
              "label": "His"
            }
          ],
          "id": "5"
        },
        {
          "prompt": "This bag belongs to one girl, Mila. It is ____ bag.",
          "accepted": [
            "Mila’s"
          ],
          "explanation": "One person’s name takes apostrophe + s.",
          "options": [
            {
              "value": "Milas’",
              "label": "Milas’"
            },
            {
              "value": "Mila’s",
              "label": "Mila’s"
            },
            {
              "value": "Milas",
              "label": "Milas"
            }
          ],
          "id": "6"
        }
      ],
      "hint": "I → my; you → your; he → his; she → her; we → our; they → their. One person: Mila’s bag."
    },
    {
      "id": "07",
      "title": "Read the new profiles",
      "type": "bank",
      "source": "Unit 1 · reading personal profiles for specific information",
      "instruction": "Read the four new profiles. Match each question to a name. Use Not stated when the profiles do not give the answer. Use each card once.",
      "passage": "Leo: I’m thirteen and I’m from Brazil. I live in London with my mother and my brother. I’ve got one cat. My favourite sport is rugby.\n\nMina: I’m twelve and I’m from China. I live in Bristol with my parents. I’ve got one dog. My hobby is computer games.\n\nOmar: I’m fourteen and I’m from Egypt. I live in Manchester with my father and my sister. I’ve got two cats. I love dancing.\n\nSara: I’m thirteen and I’m from Spain. I live in Leeds with my grandparents. I’ve got two dogs. My favourite hobby is reading.",
      "bank": [
        {
          "value": "Omar",
          "label": "Omar"
        },
        {
          "value": "Not stated",
          "label": "Not stated"
        },
        {
          "value": "Sara",
          "label": "Sara"
        },
        {
          "value": "Leo",
          "label": "Leo"
        },
        {
          "value": "Mina",
          "label": "Mina"
        }
      ],
      "rows": [
        {
          "prompt": "Who lives in London?",
          "accepted": [
            "Leo"
          ],
          "explanation": "Leo names London as his home.",
          "id": "1"
        },
        {
          "prompt": "Who is twelve and likes computer games?",
          "accepted": [
            "Mina"
          ],
          "explanation": "Mina gives both facts.",
          "id": "2"
        },
        {
          "prompt": "Who has got two cats?",
          "accepted": [
            "Omar"
          ],
          "explanation": "Omar says he has got two cats.",
          "id": "3"
        },
        {
          "prompt": "Who lives with grandparents?",
          "accepted": [
            "Sara"
          ],
          "explanation": "Sara lives with her grandparents.",
          "id": "4"
        },
        {
          "prompt": "Whose favourite colour is blue?",
          "accepted": [
            "Not stated"
          ],
          "explanation": "None of the four profiles gives a favourite colour.",
          "id": "5"
        }
      ],
      "hint": "Find the exact fact in the writing. Do not guess from the pictures."
    },
    {
      "id": "08",
      "title": "Keep the profile grammar clear",
      "type": "choice",
      "source": "Unit 1 · be and have got; short answers",
      "instruction": "Choose the form that completes each message.",
      "rows": [
        {
          "prompt": "I ____ thirteen years old.",
          "accepted": [
            "am"
          ],
          "explanation": "Use am for age with I.",
          "options": [
            {
              "value": "am",
              "label": "am"
            },
            {
              "value": "is",
              "label": "is"
            },
            {
              "value": "have",
              "label": "have"
            }
          ],
          "id": "1"
        },
        {
          "prompt": "The twins ____ from Spain.",
          "accepted": [
            "are"
          ],
          "explanation": "Plural subject → are.",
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
              "value": "has",
              "label": "has"
            }
          ],
          "id": "2"
        },
        {
          "prompt": "She ____ Chinese. She’s Brazilian.",
          "accepted": [
            "isn’t"
          ],
          "explanation": "Use isn’t to make a negative nationality statement.",
          "options": [
            {
              "value": "hasn’t",
              "label": "hasn’t"
            },
            {
              "value": "isn’t",
              "label": "isn’t"
            },
            {
              "value": "aren’t",
              "label": "aren’t"
            }
          ],
          "id": "3"
        },
        {
          "prompt": "____ you from Turkey? — Yes, I am.",
          "accepted": [
            "Are"
          ],
          "explanation": "Nationality questions use be.",
          "options": [
            {
              "value": "Is",
              "label": "Is"
            },
            {
              "value": "Have",
              "label": "Have"
            },
            {
              "value": "Are",
              "label": "Are"
            }
          ],
          "id": "4"
        },
        {
          "prompt": "I ____ got two cousins.",
          "accepted": [
            "have"
          ],
          "explanation": "I → have got.",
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
          ],
          "id": "5"
        },
        {
          "prompt": "He ____ got a brother, but he has got a sister.",
          "accepted": [
            "hasn’t"
          ],
          "explanation": "He → hasn’t got.",
          "options": [
            {
              "value": "haven’t",
              "label": "haven’t"
            },
            {
              "value": "isn’t",
              "label": "isn’t"
            },
            {
              "value": "hasn’t",
              "label": "hasn’t"
            }
          ],
          "id": "6"
        },
        {
          "prompt": "____ they got a cat? — No, they haven’t.",
          "accepted": [
            "Have"
          ],
          "explanation": "They → Have they got …?",
          "options": [
            {
              "value": "Have",
              "label": "Have"
            },
            {
              "value": "Has",
              "label": "Has"
            },
            {
              "value": "Are",
              "label": "Are"
            }
          ],
          "id": "7"
        },
        {
          "prompt": "Has Nora got a pet? — Yes, she ____.",
          "accepted": [
            "has"
          ],
          "explanation": "Use has in the short answer, without got.",
          "options": [
            {
              "value": "has got",
              "label": "has got"
            },
            {
              "value": "has",
              "label": "has"
            },
            {
              "value": "is",
              "label": "is"
            }
          ],
          "id": "8"
        }
      ],
      "hint": "Use be for age and nationality. Use have got for family and possessions.",
      "compactPrint": true
    },
    {
      "id": "09",
      "title": "Introduce your partner",
      "type": "dialogue",
      "source": "Unit 1 · speaking: personal information and introductions",
      "instruction": "Work with a partner. Choose real or invented details. Ask, answer and introduce each other. You can speak or save notes.",
      "image": "assets/welcome-scenes.png",
      "imageAlt": "A: one cat beside a teen and a rugby ball. B: one dog beside a teen at a computer. C: two cats beside a teen dancing. D: two dogs beside a teen reading.",
      "rows": [
        {
          "prompt": "A: greet B and ask their name, age and country. B: answer.",
          "id": "1"
        },
        {
          "prompt": "B: ask A about one family member and a pet. A: answer.",
          "id": "2"
        },
        {
          "prompt": "A and B: ask about a hobby. Answer, then change roles.",
          "id": "3"
        },
        {
          "prompt": "Introduce your partner to a new person. Use his or her, one form of be and one form of have got.",
          "id": "4"
        }
      ],
      "criteria": [
        "We both ask questions and answer.",
        "We use be and have got appropriately.",
        "We use a possessive adjective when introducing someone.",
        "Our names, countries and family details are clear."
      ],
      "hint": "Hello! / What’s your name? / How old are you? / Where are you from? / Have you got …? / What’s your hobby? / This is … / His/Her …",
      "modelAnswer": "A: Hello! What’s your name? B: I’m Nora. A: How old are you? B: I’m thirteen. I’m from Brazil. I’ve got one brother and two dogs. Have you got a brother or sister? A: I’ve got one sister. B: Have you got a pet? A: No, I haven’t. What’s your hobby? B: Reading. A to C: This is Nora. She’s Brazilian. She’s got two dogs. Her favourite hobby is reading. Then change roles."
    },
    {
      "id": "10",
      "title": "Create your Welcome Wall profile",
      "type": "writing",
      "wordRange": [
        30,
        35
      ],
      "printLines": 9,
      "source": "Unit 1 · personal profile; official standard unit assessment:30–35 words",
      "instruction": "Write a 30–35-word profile for the Welcome Wall. Use real or invented details.",
      "passage": "Include a first name and surname, country, age, family, pets and a hobby. A fictional identity is fine. Use be, have got and at least one possessive adjective. Check capital letters for names, countries and nationalities.",
      "rows": [
        {
          "prompt": "My profile · 30–35 words",
          "id": "1"
        }
      ],
      "criteria": [
        "I include the six requested details.",
        "I use be and have got accurately.",
        "I use a possessive adjective.",
        "I check capital letters and punctuation."
      ],
      "hint": "My name’s … / I’m … / I’m from … / I’ve got … / My favourite hobby is …",
      "modelAnswer": "My name’s Nora Silva. I’m thirteen and I’m from Brazil. I’ve got one brother and two dogs. My favourite hobby is reading. I’m Brazilian, but my family lives in London."
    }
  ],
  "publisher": "Macmillan Education",
  "finalHeading": "Your Welcome Wall is ready!",
  "successMessage": "Your Welcome Wall is ready! Share your profile and introduce a partner. Which part of your English is stronger now?"
};root.AcademyQuest=Q;if(typeof module!=='undefined')module.exports=Q;})(typeof window==='undefined'?globalThis:window);
