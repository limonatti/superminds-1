export default [
  {
    id: 'speaking-1',
    title: 'Speaking Parts 1 and 2',
    focus: 'Develop a short answer and organise a two-minute talk.',
    minutes: 36,
    blocks: [
      {
        type: 'intro',
        title: 'From everyday questions to a long turn',
        text: 'In Part 1, answer questions about familiar topics. Give a direct reply and develop it with one relevant detail. In Part 2, you get one minute to prepare and speak for up to two minutes. Practise Part 1 for 10 minutes, work on Part 2 planning for 8 minutes, then spend 18 minutes on two attempts and a review.'
      },
      {
        type: 'choice',
        title: 'Develop a Part 1 answer',
        prompt: 'Choose the reply that answers the question directly and adds a useful detail.',
        items: [
          {
            question: 'Do you enjoy learning practical skills?',
            options: [
              'Well, practical skills are surely very important in contemporary society, which is a topic I have thought about.',
              'Yes. I recently learnt to mend small tears in clothes, and now I can keep wearing things I used to throw away.',
              'I enjoy learning practical skills very much. Learning these skills is enjoyable for me.'
            ],
            answer: 1,
            explanation: 'The answer starts with a clear yes and adds a specific skill and a result.'
          },
          {
            question: 'How do you usually learn a new skill?',
            options: [
              'I usually watch someone do it first. For example, I learnt to sharpen a kitchen knife by copying my uncle.',
              'Last year I bought a set of kitchen knives. They were quite expensive, but I use them almost every day.',
              'I would probably teach it by breaking the process into manageable sections.'
            ],
            answer: 0,
            explanation: 'The speaker describes a usual method and shows how it worked in one real situation.'
          },
          {
            question: 'Is there a skill you would like to learn in the future?',
            options: [
              'At school I studied French for three years, and I still remember some of it.',
              'I think learning is something we should continue doing after leaving school.',
              'I’d like to learn how to read a map properly. I rely on my phone so much that I get lost if the battery dies.'
            ],
            answer: 2,
            explanation: 'The speaker names a future goal and gives a reason connected to everyday life.'
          },
          {
            question: 'Did you learn to cook when you were younger?',
            options: [
              'I cook at weekends now, usually because I have more time than I do during the week.',
              'A little. My father showed me how to make soup, but I rarely cooked a whole meal by myself.',
              'Children now have plenty of opportunities to learn how to prepare food at home or online.'
            ],
            answer: 1,
            explanation: 'The time frame is childhood. The reply gives a measured answer and a concrete example from that period.'
          }
        ]
      },
      {
        type: 'response',
        title: 'Part 1 practice on learning',
        mode: 'speaking',
        prompt: 'Say a short answer to each question. A partner can ask them one at a time. If you are working alone, answer aloud before you reveal the model.\n\n1. What is something you learnt to do outside school?\n2. Do you like learning on your own?\n3. How has the way you learn changed in recent years?',
        checklist: [
          'I answered each question in the first sentence.',
          'I added a reason, example or comparison that fitted the question.',
          'I used an appropriate time frame for past experiences, present preferences and changes over time.'
        ],
        model: '1. I taught myself to take better photos with my phone. I started by taking pictures of the same street at different times of day.\n\n2. It depends on what I’m learning. I like working alone when I need time to think, but for a sport I’d rather have someone correct me.\n\n3. I’ve become more willing to ask for help. I used to spend ages looking for a solution online, whereas now I’ll ask someone who has done the same thing.'
      },
      {
        type: 'source',
        title: 'Use the preparation minute',
        paragraphs: [
          'Choose an example you can picture. Spend a few seconds deciding on the experience, then write keywords for the setting, a difficult moment and the outcome. Leave room for a detail you can explain if you finish early.',
          'On a card about learning a new skill, a useful plan might be: puncture on commute → neighbour showed tyre levers → pinched first inner tube → now can fix it outdoors. The arrows keep the sequence clear and give you something to say about each stage.',
          'Build the talk around the experience. A time marker shows when a new stage begins. A short explanation after a detail tells the listener why it matters.'
        ]
      },
      {
        type: 'order',
        title: 'Rebuild the story',
        prompt: 'Put the four sentences in chronological order so that the time references and pronouns make sense.',
        items: [
          'On my way to work one morning, I got a puncture and had to push the bike home.',
          'Later that evening, my neighbour showed me how to take the tyre off.',
          'When I tried the same repair by myself the following weekend, I trapped part of the inner tube under the tyre.',
          'After that second attempt, I started checking the edge of the tyre carefully. Now I can fix a puncture on the roadside.'
        ],
        explanation: 'The puncture creates a reason to learn. “The same repair” refers to the neighbour’s demonstration, and “that second attempt” refers back to the weekend repair.'
      },
      {
        type: 'match',
        title: 'Give each detail a job',
        prompt: 'Match the detail to the question it helps you answer.',
        options: ['What was the skill?', 'How did you learn it?', 'What was difficult?', 'How has it helped you?'],
        items: [
          {question: 'For the first few weeks, I couldn’t tell whether the soil was too dry or too wet.', answer: 2, explanation: 'This describes a specific difficulty the speaker had to overcome.'},
          {question: 'A friend showed me how to test the soil with my finger before adding water.', answer: 1, explanation: 'This explains who helped and what the speaker did to learn.'},
          {question: 'I learnt how to keep herbs alive in a small flat.', answer: 0, explanation: 'This identifies the skill and grounds it in a particular setting.'},
          {question: 'Now I can pick enough fresh mint for a meal instead of buying a packet every time.', answer: 3, explanation: 'This shows the practical result of learning the skill.'}
        ]
      },
      {
        type: 'response',
        title: 'Part 2 cue card about a skill you learnt',
        mode: 'speaking',
        preparation: 60,
        duration: 120,
        prompt: 'Describe a practical skill you learnt outside formal lessons.\n\nSay what the skill was, how you learnt it and what you found difficult. Explain how learning it has helped you.\n\nPrepare keywords in one minute, then speak aloud for up to two minutes. After your first attempt, check the points below. Choose one place to add a detail or make a transition clearer, then try again.',
        checklist: [
          'I introduced the skill early so the listener knew what the story was about.',
          'I included a specific challenge and explained the effect the skill had on my life.',
          'I used time markers to make the sequence easy to follow.',
          'My pauses usually came between ideas, and I stressed the words that carried the main point.'
        ],
        model: 'One practical skill I picked up was fixing a bicycle puncture. I learnt it a couple of years ago after I got a flat tyre on the way to work. I was still about three kilometres from home, so by the time I’d pushed the bike back, I’d already missed the start of my shift.\n\nThat evening, a neighbour offered to show me what to do. He put the bike upside down and used these small plastic tools to lift the edge of the tyre. I remember thinking the repair looked fairly straightforward. I took a picture of where the tools went and tried it on my own the following weekend.\n\nThe hard part was getting the tyre back on. On my first try, I caught a bit of the inner tube between the tyre and the wheel. When I pumped it up, it went flat again almost immediately. My neighbour suggested putting a small amount of air into the tube before fitting it, so it would hold its shape. That made a surprising difference.\n\nNow I carry a small repair kit when I cycle out of town. If I get a puncture, I can usually repair it in about ten minutes and carry on. Knowing I can deal with a flat also makes me more willing to take longer routes.'
      },
      {
        type: 'response',
        title: 'Transfer the skill to a new cue card',
        mode: 'speaking',
        preparation: 60,
        duration: 120,
        prompt: 'Describe a time when someone gave you useful advice.\n\nSay who gave you the advice, what the situation was and what they suggested. Explain why the advice was useful.\n\nAfter your talk, answer one follow-up question aloud. Do you often ask other people for advice?',
        checklist: [
          'My notes contained keywords I could turn into sentences while speaking.',
          'I gave enough context for the advice to make sense.',
          'I supported “useful” with a change, result or action.',
          'I answered the follow-up directly and added one detail.'
        ]
      }
    ]
  },
  {
    id: 'speaking-2',
    title: 'Speaking Part 3',
    focus: 'Explain a broader view, qualify generalisations and respond to follow-ups.',
    minutes: 38,
    blocks: [
      {
        type: 'intro',
        title: 'Move from a personal story to a discussion',
        text: 'Part 3 follows the broad theme of Part 2 and asks you to discuss it from a wider perspective. Decide whether the question asks you to explain a cause, compare two situations, consider a condition or make a prediction. Spend 10 minutes analysing questions, 8 minutes building explanations, 12 minutes speaking and 8 minutes reviewing and trying again.'
      },
      {
        type: 'match',
        title: 'Identify what the question asks for',
        options: ['Explain a cause', 'Compare situations', 'Make a prediction', 'Consider a responsibility'],
        items: [
          {question: 'Why might an adult find it hard to start learning again?', answer: 0, explanation: 'Give a reason for the difficulty and show how it affects the learner.'},
          {question: 'How is learning a practical skill online different from learning it in person?', answer: 1, explanation: 'Discuss the same aspect of both settings, such as the feedback the learner can get.'},
          {question: 'How might the way people learn practical skills change over the next twenty years?', answer: 2, explanation: 'Describe a plausible future change and explain what could lead to it.'},
          {question: 'Should employers pay for staff to learn skills unrelated to their current jobs?', answer: 3, explanation: 'Decide what an employer should do and explain the grounds or limits of that responsibility.'}
        ]
      },
      {
        type: 'source',
        title: 'Build an explanation a listener can follow',
        paragraphs: [
          'Why might some adults prefer to learn a new skill face to face? Start with a reason and then explain how it affects the learner. A tutor can see an error the learner cannot see. That matters because repeating the same movement without feedback can make the error a habit.',
          'Use an example to make the mechanism concrete. In a woodworking class, a tutor can spot an awkward grip and correct it before the learner cuts another piece. If time or travel is a problem, an online lesson may still be useful for the theory. A condition like that makes the answer more precise.',
          'Choose the amount of development the question calls for. Use a brief example where it clarifies your reasoning. Pause after an idea so the listener can follow, and stress the contrasting words in a comparison.'
        ]
      },
      {
        type: 'choice',
        title: 'Strengthen the reasoning',
        prompt: 'Choose the sentence that adds what the answer needs.',
        items: [
          {
            question: 'A learner says, “Adults often struggle to attend a weekly evening course.” Which next sentence explains why?',
            options: [
              'Evening study can be a very challenging issue for adults.',
              'Some city colleges are housed in large modern buildings.',
              'A fixed start time can clash with changing work shifts or the hours when a parent needs to be at home.'
            ],
            answer: 2,
            explanation: 'The sentence identifies a specific reason that a recurring time commitment can be difficult.'
          },
          {
            question: 'A learner says, “Schools should teach students basic home repairs.” Which next sentence qualifies the claim?',
            options: [
              'It makes sense to cover simple, low-risk tasks, while work on wiring would need specialist training.',
              'Every student has to learn every kind of repair before they leave school.',
              'There are various subjects that students have to study before they leave school.'
            ],
            answer: 0,
            explanation: 'The speaker limits the proposal to tasks that schools can teach safely and identifies an exception.'
          },
          {
            question: 'A learner says, “Online lessons can make training more accessible.” Which next sentence gives a concrete example?',
            options: [
              'The concept of accessibility is often discussed in education.',
              'A nurse on rotating shifts could watch a recorded demonstration on a free morning.',
              'This just means that more people can access the training.'
            ],
            answer: 1,
            explanation: 'A specific learner and situation show how flexible access works in practice.'
          },
          {
            question: 'Which phrasing makes a prediction with a clear condition?',
            options: [
              'In the future, everyone will learn every new skill from a screen.',
              'Training changed a great deal in the past, and it is changing now as well.',
              'If short courses become easier to fit around work, more adults may enrol in them.'
            ],
            answer: 2,
            explanation: 'The conditional clause states what would need to change, and “may” leaves room for uncertainty.'
          },
          {
            question: 'You cannot remember the word “apprenticeship”. Which phrase keeps the answer moving?',
            options: [
              'A period when someone learns a trade while working with a more experienced person.',
              'An opportunity to do something at some point in the future.',
              'A meeting in which employers choose who will get a job.'
            ],
            answer: 0,
            explanation: 'The phrase paraphrases both the practical training and the role of an experienced worker.'
          }
        ]
      },
      {
        type: 'response',
        title: 'Part 3 discussion about training at work',
        mode: 'speaking',
        prompt: 'Answer aloud. With a partner, let them ask the follow-ups in any order. On your own, answer one question before moving to the next.\n\n1. Should employers pay for staff to learn skills unrelated to their current jobs?\n2. How might the answer differ for a small business and a large company?\n3. What could governments do to make adult training more accessible?\n\nFollow-up question\nIf people receive training during work hours, should they have to stay with the employer for a certain period?',
        checklist: [
          'I made my view clear early and gave a reason a listener could follow.',
          'I compared the same feature for both types of business.',
          'I explained how at least one proposal would work in practice.',
          'I responded to the follow-up and changed or qualified my position where useful.'
        ],
        model: '1. I think larger employers could contribute to training outside someone’s immediate role, especially when the skill might be useful somewhere else in the organisation. For instance, a receptionist who takes a short course in spreadsheets might later help with budgeting. I would probably set a spending limit so several people could use the scheme.\n\n2. For a small business, losing one person for a day can leave a whole shift uncovered. A larger company may have more staff who can take over temporarily. That makes paid study time easier to offer, even if both employers are willing to cover the course fee.\n\n3. Local authorities could fund short courses with a choice of evening and weekend sessions. Giving people a choice of times would help those with shifts or caring responsibilities attend regularly.\n\nFor an expensive qualification, a short commitment might be reasonable if it is agreed in advance. For a one-day workshop, I think a commitment would create unnecessary paperwork.'
      },
      {
        type: 'response',
        title: 'Part 3 discussion about learning in the community',
        mode: 'speaking',
        prompt: 'Discuss all three questions aloud. If you can, record your first attempt with your usual recording app. Listen back for one strength and one change, then answer the most difficult question again.\n\n1. Why are some practical skills passed on within families while others are taught in formal classes?\n2. What are the advantages and disadvantages of libraries lending tools as well as books?\n3. How might public spaces for sharing skills change as more people learn online?',
        checklist: [
          'For fluency and coherence, I connected my ideas so a listener could follow the explanation.',
          'To check my lexical resource, I listened for specific vocabulary and noticed how I paraphrased when a word was missing.',
          'To check grammatical range and accuracy, I listened for a variety of accurate structures for reasons, contrasts or conditions.',
          'To check pronunciation, I listened for clear key words and for pauses that helped separate ideas.'
        ]
      }
    ]
  }
];
