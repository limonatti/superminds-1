const britishCouncilListeningLessons = 'https://takeielts.britishcouncil.org/teach-ielts/teaching-resources/lesson-plans-listening';
const soilRecording = 'https://cdnapisec.kaltura.com/p/5394802/embedPlaykitJs/uiconf_id/53315462?config%5Bplayback%5D=%7B%22startTime%22%3A0%7D&config%5Bprovider%5D=%7B%22widgetId%22%3A%221_bgzmga33%22%7D&entry_id=1_l4elb3xy&iframeembed=true';

export default [
  {
    id: 'listening-details',
    title: 'Listening · Names, numbers and precise details',
    focus: 'Part 1 dialogue, note completion and checking units',
    minutes: 30,
    blocks: [
      {
        type: 'intro',
        title: 'Decide what kind of answer you need',
        text: 'Preview the tasks (3 minutes). For each gap, say which type of detail you expect, such as a place, a measurement or a sum of money. Listen once without pausing and answer questions 1–4 (5 minutes). For 5–8, replay as needed (10 minutes). Open the transcript to review the words immediately before and after each answer, then try the transfer task (12 minutes).',
      },
      {
        type: 'audio',
        title: 'Official IELTS Part 1 sample · Shipping a box',
        url: 'https://ielts.org/cdn/Sample-tests/Listening/ielts-listening-sample-task-1-form-completion.mp3',
        listenUrl: britishCouncilListeningLessons,
        transcriptUrl: 'https://takeielts.britishcouncil.org/sites/default/files/2026-06/listening_part_1_form_completion_and_multiple_choice_questions.pdf#page=11',
        text: 'Use the course questions below. On the British Council page, the same track is “Questions 1–8 recording” under Listening Part 1. The transcript starts on page 11.',
      },
      {
        type: 'choice',
        title: '1–4 · What is the speaker doing?',
        prompt: 'Try one continuous playback. Choose the answer that fits the whole exchange, including any clarification that follows.',
        items: [
          {
            question: 'Why does the customer contact the company?',
            options: ['He has just received a damaged parcel.', 'He is arranging to send a container overseas.', 'He wants to collect a delivery from Kenya.'],
            answer: 1,
            explanation: 'At the start of the call, Jacob says the box is going from the UK to Kenya. The agent offers to look for quotations.',
          },
          {
            question: 'How does the agent check one letter of the surname?',
            options: ['She asks whether it matches the first letter of a familiar word.', 'She asks the customer to read it twice at a slower speed.', 'She repeats it as the letter at the start of his first name.'],
            answer: 0,
            explanation: 'After Jacob spells his surname, the agent checks the initial M by saying “M for mother”.',
          },
          {
            question: 'Where does the customer want the company to collect the box?',
            options: ['At a shipping office', 'At his home', 'At an educational institution'],
            answer: 2,
            explanation: 'Jacob requests pickup from his college. The agent then checks the college name and asks for its address.',
          },
          {
            question: 'What will the agent use the three measurements for?',
            options: ['Estimating the cash value of the contents', 'Working out the amount of space the box takes up', 'Calculating the distance to the pickup address'],
            answer: 1,
            explanation: 'Once she has the length, width and height, the agent says she will calculate the volume. The value of the contents comes up later.',
          },
        ],
      },
      {
        type: 'gap',
        title: '5–8 · Complete the collection notes',
        prompt: 'Write one word or one number in each gap. Enter numbers as digits. The units are supplied. Replay the recording and listen for the words that identify which figure you need.',
        items: [
          {
            question: '5. City in which the collection is requested → ___',
            answers: ['Bristol'],
            explanation: 'Once the college name is confirmed, Jacob locates its road in Bristol. Kenya is where the box will go.',
          },
          {
            question: '6. Longest side of the box → ___ m',
            answers: ['1.5', '1.50'],
            explanation: 'The length is 1.5 m. The customer then gives the width as 0.75 m and the height as 0.5 m.',
          },
          {
            question: '7. Estimated value of clothes and books together → £___',
            answers: ['1500', '1,500', '1 500'],
            explanation: 'Jacob puts the clothes and books at £1,500 before adding the value of the toys.',
          },
          {
            question: '8. Estimated value of toys alone → £___',
            answers: ['200'],
            explanation: 'The toys account for an additional £200. The total for all the contents is £1,700.',
          },
        ],
      },
      {
        type: 'response',
        title: 'Audit one easily confused detail',
        prompt: 'Choose one answer you hesitated over. Explain aloud, or in one or two sentences, which words helped you identify it. Identify a different detail from the same exchange that could have distracted you.',
        placeholder: 'My answer, the words that signalled it and the distractor',
        checklist: ['Identify the answer and its unit if relevant.', 'Name the words that made it clear what the answer referred to.', 'Explain what the distractor means in the recording.'],
        model: 'For question 7, I needed the combined value of clothes and books. Jacob identifies them as the main costs before giving the amount. The £1,700 figure includes the toys too.',
      },
    ],
  },
  {
    id: 'listening-signposts',
    title: 'Listening · Follow an academic talk',
    focus: 'Part 4 monologue, topic changes and matching features',
    minutes: 35,
    blocks: [
      {
        type: 'intro',
        title: 'Listen for changes of direction',
        text: 'Preview the question blocks and predict where the speaker will change topic (4 minutes). Listen once at normal speed without pausing. Complete questions 1–10 and allow yourself 30 seconds to check your answers when the talk ends (8 minutes in total). Replay with pauses if needed, tracking the speaker’s transitions and checking the transcript (13 minutes). Then complete the transfer task (10 minutes).',
      },
      {
        type: 'audio',
        title: 'British Council Part 4 sample · Soil and organic farming',
        listenUrl: soilRecording,
        transcriptUrl: 'https://takeielts.britishcouncil.org/sites/default/files/2026-06/listening_part_4_note_taking_in_lectures.pdf#page=12',
        text: 'Open the recording in a separate tab. The narrator refers to the British Council’s original question numbers. Use the ten course questions below. The transcript of this talk is on pages 12–14 of the teacher’s PDF.',
      },
      {
        type: 'choice',
        title: '1–2 · Follow the explanation',
        prompt: 'Listen for what each living thing contributes. Choose one answer for each question.',
        items: [
          {
            question: 'How do earthworms improve the soil, according to the speaker?',
            options: ['They move mineral deposits into the bedrock.', 'They release sugars straight into plant roots.', 'They make passages that help air reach the soil.'],
            answer: 2,
            explanation: 'In the first part of the talk, the speaker says earthworms burrow and help aerate the soil. The references to minerals and sugars come later.',
          },
          {
            question: 'What do plants give back to the organisms that help them obtain nutrients?',
            options: ['Sugars and enzymes', 'Sand and silt', 'Water and air'],
            answer: 0,
            explanation: 'Just before the speaker turns to soil structure, she explains that plants release sugars and enzymes that help the organisms.',
          },
        ],
      },
      {
        type: 'match',
        title: '3–7 · Match each soil layer to its description',
        prompt: 'The speaker describes the layers from the bottom upwards. Choose one description for each layer. There is one extra description.',
        options: [
          'Seeds start growing and roots develop here.',
          'Clay and accumulations of minerals are found here.',
          'This is the base below all the other layers.',
          'It is pale and consists mainly of sand and silt.',
          'The rock has begun to break up and the roots do not reach it.',
          'It consists mostly of partly decomposed leaves and twigs.',
        ],
        items: [
          {
            question: '3. Bedrock',
            answer: 2,
            explanation: 'The speaker starts at the bottom and identifies bedrock as the material beneath every other layer.',
          },
          {
            question: '4. Regolith',
            answer: 4,
            explanation: 'The next layer is regolith. The speaker says the rock is slightly broken up and that roots do not penetrate it.',
          },
          {
            question: '5. Subsoil',
            answer: 1,
            explanation: 'The speaker next describes the subsoil as containing clay and mineral deposits.',
          },
          {
            question: '6. Eluviation layer',
            answer: 3,
            explanation: 'The speaker also calls it the leaching layer. It is light in colour and is largely made up of sand and silt.',
          },
          {
            question: '7. Topsoil',
            answer: 0,
            explanation: 'Topsoil is where seeds germinate and roots grow. The speaker places partly decomposed organic material in the thin layer above it.',
          },
        ],
      },
      {
        type: 'choice',
        title: '8–10 · Follow the argument',
        prompt: 'As the speaker moves on to farming methods, listen for the relationship between ideas. Choose one answer for each question.',
        items: [
          {
            question: 'How does the speaker compare soil formation and soil erosion?',
            options: ['Both can happen very quickly.', 'Soil forms slowly and can erode quickly.', 'Soil forms more quickly than it can erode.'],
            answer: 1,
            explanation: 'After describing the layers, the speaker contrasts the slow formation of soil with how rapidly it can be lost through erosion.',
          },
          {
            question: 'How does the speaker define monoculture?',
            options: ['Growing one crop on a large scale', 'Feeding the soil with a single fertiliser', 'Growing two crops in successive years'],
            answer: 0,
            explanation: 'The term introduces conventional farming and refers to the production of one crop on a large scale. Alternating crops comes later in the talk.',
          },
          {
            question: 'What does the speaker identify as one effect of putting green waste around crops?',
            options: ['It makes the use of artificial fertilisers compulsory.', 'It speeds up evaporation from the soil.', 'It can help keep water in the soil.'],
            answer: 2,
            explanation: 'The speaker says that green waste can conserve moisture and also describes its effects on weeds and soil organisms.',
          },
        ],
      },
      {
        type: 'response',
        title: 'Build a listening map',
        prompt: 'Replay the lecture and mark two topic changes. Say or write what the speaker was discussing before each transition, then what comes next. Which question would you move to at that point?',
        placeholder: 'Transition, new topic and next question',
        checklist: ['Identify two distinct changes in topic.', 'Give a transition clue or an approximate position in the talk.', 'Link each change to a numbered course question.'],
        model: 'After discussing how plants and organisms help each other, the speaker brings in a diagram of the soil. That signals question 3. After the last layer, the speaker discusses how soil can be lost. That signals question 8.',
      },
    ],
  },
];
