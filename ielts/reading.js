export default [
  {
    id: 'reading-evidence',
    title: 'Reading · Find and test the evidence',
    focus: 'True / False / Not Given, paraphrase and limits on claims',
    minutes: 35,
    blocks: [
      {
        type: 'intro',
        title: 'Find the claim in the passage',
        text: 'First skim the passage and make a mental map of its five paragraphs (4 minutes). For each statement, identify the person or thing. Notice any time period, comparison or word such as “only” that limits the claim. Locate the relevant sentence and read around it (12 minutes). Work through the evidence questions (11 minutes), then review mistakes and try the transfer task (8 minutes).',
      },
      {
        type: 'source',
        title: 'Borrowing the things we rarely use',
        paragraphs: [
          'A. A carpet cleaner is a useful object to own on the day a glass of juice is spilt. For most of the rest of the year it occupies a cupboard. This gap between usefulness and frequency of use inspired a trial in the fictional town of Eastbridge. Two branches of the public library began lending household equipment alongside books. Some of the first items were gifts from residents, while library staff bought others to fill obvious gaps. Although the council had considered charging a separate subscription for equipment, the trial opened to anyone with an ordinary library card at no extra charge.',
          'B. The pilot was designed to investigate whether borrowing could take the place of buying. During the first eight weeks, researchers approached borrowers as they returned their items. Of the 47 people who completed the questionnaire, 16 said they would probably have bought a new version of what they had borrowed if the service had been unavailable. The researchers treated these answers as indications of possible changes in behaviour. They pointed out that participants were describing an imaginary situation, and they made no attempt to check whether respondents had actually bought similar equipment before or after the loan.',
          'C. The most expensive items to replace, including a thermal camera and a heavy-duty sewing machine, also tended to attract the longest waiting lists. Staff had initially thought borrowers would choose familiar, inexpensive tools first. A place on a waiting list was also an imperfect sign of demand. A few patrons signed up at both branches for the same item and cancelled one reservation when the other was ready. A single town-wide list removed these double bookings and also gave staff a clearer picture of where to send equipment when one branch was quieter than the other.',
          'D. Access depended in part on whether people could get the equipment home. Both branches lent out bulky items for the same length of time, yet the central branch recorded far more loans of these items. Its entrance was beside a supervised car park. The smaller branch faced a pedestrian street that delivery vehicles could enter only before opening time. A local group offered to take some heavier equipment to borrowers by cargo bike. This was a volunteer service available only on Saturday mornings, and it began after the eight-week questionnaire period had ended.',
          'E. The council agreed to extend the scheme for one year. In the next phase, staff would record how often items required repairs and estimate how long a typical item remained usable. They would also ask borrowers to distinguish a purchase they abandoned from one they merely put off. The figures would help the council assess what the scheme achieved in addition to the convenience borrowers reported. So far, the library had the strongest evidence of how people used the service. Residents were willing to borrow tools and appliances when they could collect them easily.',
        ],
      },
      {
        type: 'match',
        title: '1–8 · True / False / Not Given',
        prompt: 'Choose TRUE if the statement agrees with the passage, FALSE if the passage gives conflicting information, or NOT GIVEN if the passage leaves the claim unresolved. You can use each option more than once.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        items: [
          {
            question: 'People could borrow equipment during the trial without paying an additional subscription.',
            answer: 0,
            explanation: 'A. The council considered a fee, but the trial opened to ordinary cardholders “at no extra charge”.',
          },
          {
            question: 'Every item available at the start of the trial was donated by a local resident.',
            answer: 1,
            explanation: 'A. Residents gave some items and library staff purchased others. The word “every” makes the statement incompatible with this detail.',
          },
          {
            question: 'More than half of the survey respondents reported that they would probably have bought a new version of the item.',
            answer: 1,
            explanation: 'B. The number was 16 out of 47, approximately 34%. The comparison is contradicted by the figures.',
          },
          {
            question: 'The survey respondents were offered a reward for filling in the questionnaire.',
            answer: 2,
            explanation: 'B. The text says when borrowers were approached and how many replied. It gives no information about a reward.',
          },
          {
            question: 'Making one list for both branches prevented borrowers from reserving an item twice through separate branch lists.',
            answer: 0,
            explanation: 'C. The passage says the single town-wide list removed the double bookings created by the two branch lists.',
          },
          {
            question: 'The smaller branch allowed borrowers to keep bulky items longer than the central branch did.',
            answer: 1,
            explanation: 'D. The branches lent bulky items for the same amount of time. The reported difference was in how often these items were borrowed.',
          },
          {
            question: 'Volunteers paid for their own cargo bikes.',
            answer: 2,
            explanation: 'D. The text describes the volunteer service and its operating hours. It gives no information about bike ownership or payment.',
          },
          {
            question: 'The council planned to examine the difference between purchases that were avoided and purchases that were delayed.',
            answer: 0,
            explanation: 'E. “Abandoned” means the purchase was dropped, and “put off” means it was postponed.',
          },
        ],
      },
      {
        type: 'choice',
        title: '9–13 · Read around the detail',
        prompt: 'Choose the answer you can support with the passage. For each option you reject, check which word or idea changes the meaning.',
        items: [
          {
            question: 'Why does the passage open with the example of a carpet cleaner?',
            options: ['To explain why libraries had stopped stocking it', 'To illustrate why owning a useful object may make little sense', 'To identify the item that borrowers damaged most often', 'To explain how Eastbridge chose its most popular item'],
            answer: 1,
            explanation: 'A. The example introduces the contrast between needing something occasionally and storing it all year. There is no evidence about this item’s damage record or popularity.',
          },
          {
            question: 'What does the eight-week questionnaire provide evidence of?',
            options: ['The number of new purchases that the scheme directly prevented', 'The amount of money borrowers saved during their loans', 'The influence of the scheme on how long equipment lasted', 'What some participants believed they might have done without the scheme'],
            answer: 3,
            explanation: 'B. Borrowers described a hypothetical situation. The study did not verify purchases, so their replies cannot establish the actual number avoided or the savings.',
          },
          {
            question: 'Why did a branch waiting list sometimes overstate demand?',
            options: ['Some customers appeared on two lists for the same object', 'Staff added customers who had not asked for an item', 'People frequently forgot to return the things they had borrowed', 'Some of the items listed had already been withdrawn'],
            answer: 0,
            explanation: 'C. Patrons could reserve an object at both branches and cancel one reservation later. Two entries could therefore stand for a single borrower.',
          },
          {
            question: 'Which feature of the central branch might help explain the pattern of bulky loans?',
            options: ['A longer loan period', 'More volunteer delivery slots', 'A conveniently placed car park', 'An entrance that remained open all night'],
            answer: 2,
            explanation: 'D. The car park was next to the entrance, which could make it easier to take a bulky item away. The loan period was the same, and the paragraph gives no evidence for longer opening or extra delivery slots.',
          },
          {
            question: 'Which conclusion has the strongest support so far?',
            options: ['The scheme has extended the useful life of the equipment', 'Borrowers use the service when they can get to the equipment easily', 'The programme has made shopping for new tools unnecessary in Eastbridge', 'Volunteer deliveries increased the proportion of purchases avoided'],
            answer: 1,
            explanation: 'E. The author points to use and ease of collection as the strongest findings. Equipment life and avoided purchases are subjects for the next phase.',
          },
        ],
      },
      {
        type: 'response',
        title: 'Turn a mistake into a reading rule',
        prompt: 'Pick one FALSE or NOT GIVEN item. Explain to a partner, or jot down two sentences, showing exactly which part of its claim is contradicted or unresolved. Then rewrite the item so the passage clearly supports it.',
        placeholder: 'Item number, evidence and revised statement',
        checklist: ['Name the detail that changes the answer.', 'Locate the paragraph you used.', 'Check that every part of the revised statement is supported.'],
        model: 'Item 3 is FALSE. Paragraph B gives 16 of 47, so “fewer than half” would be accurate. I could revise the statement to say that fewer than half the respondents would probably have bought a new version of their borrowed item, according to the survey.',
      },
    ],
  },
  {
    id: 'reading-headings',
    title: 'Reading · Main ideas and specific details',
    focus: 'Matching headings, matching information and recognising purpose',
    minutes: 35,
    blocks: [
      {
        type: 'intro',
        title: 'Read each paragraph at two speeds',
        text: 'Skim all six paragraphs and say what each is mainly doing (5 minutes). Draft a heading in a few words before comparing it with the options (10 minutes). To find a specific detail, scan for an unmistakable clue such as a person, a number or an object, then read around it (12 minutes). Spend the last 8 minutes explaining two rejected headings and checking the transfer task.',
      },
      {
        type: 'source',
        title: 'A night-sky map made by residents',
        paragraphs: [
          'A. When residents in the city of Merewick complained that fewer stars were visible, the planning department had little evidence about where the problem was most severe. A nearby observatory could describe conditions at a single hilltop site, while satellite images gave a broad picture of outdoor lighting. The planners needed to know how conditions differed from one street to another, including places people used on their way home. They turned to residents to take ground-level readings along fixed walking routes. The resulting map was intended to add detail to the existing records and show which streets merited closer inspection.',
          'B. At first, volunteers were asked to take a reading wherever they happened to be outdoors after dark. Reports multiplied at weekends around a scenic riverside path. In several inland districts there was barely any data, even though the total number of readings looked impressive. The organisers sent volunteer groups to agreed locations on an alternating schedule and reserved extra sessions for areas with the fewest readings. They also set the same distance from the nearest lamp for every point on a route. As a result, each part of the map could be compared with the others with fewer gaps caused by volunteers’ preferences.',
          'C. Before issuing the inexpensive hand-held meters, researchers placed them side by side outdoors and compared their readings with those of a reference instrument. The meters followed the same pattern as the reference instrument but consistently recorded slightly different values. Volunteers took the same meter on each visit where possible, and the technical team used the comparison to correct for each device’s bias. Monthly comparisons made it possible to check whether a meter changed over time. These checks mattered because several of the variations that planners hoped to detect were smaller than the differences between uncorrected instruments.',
          'D. One evening, a familiar stretch of road produced unusually high brightness readings. A new advertising sign was an obvious suspect, but it had been switched off for maintenance. Volunteers had recorded the weather as part of their routine, and those notes helped the team identify the likely cause. Low clouds can scatter light from ground-level lamps back towards an observer, creating a brighter sky even when the lamps themselves operate as usual. The organisers kept the cloudier observations and marked them as a separate group, so analysts could compare like conditions when looking for a lasting change.',
          'E. When residents first used the online map, they often assumed that a pale area contained no light pollution. In the original display, pale colour could also mean that no one had yet taken a reading there. The designers introduced a hatched pattern for locations with no readings and gave each measured location a count of visits. A short caption asked users to consider this count before comparing neighbourhoods. During a second round of usability sessions, most people could explain the difference between missing evidence and a low brightness reading before attempting a comparison.',
          'F. The planning team used the map to select three junctions for a small lighting trial. They angled the lamps downwards and compared readings before and after the change, using a nearby unaltered junction for reference. Even where the local sky became darker, the map alone could say nothing about how comfortable pedestrians felt crossing the road. The team collected those views separately at each site. Its report treated the map as one part of the decision about whether and where to change the lighting, alongside residents’ experiences and the cost of carrying out the work.',
        ],
      },
      {
        type: 'match',
        title: '1–6 · Match the headings',
        prompt: 'Choose one heading for each paragraph. A heading should cover the paragraph as a whole. Use each heading at most once. Two headings will remain unused.',
        compactOptions: ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii'],
        options: [
          'i. Keeping readers from misinterpreting blanks',
          'ii. Combining local measurements with other evidence for a decision',
          'iii. Recovering observations lost when the weather changed',
          'iv. Finding out what broad-scale measurements missed',
          'v. Detecting and correcting differences between devices',
          'vi. Obtaining a more representative spread of readings',
          'vii. A technical fault in outdoor advertising',
          'viii. A natural factor affecting apparent brightness',
        ],
        items: [
          {
            question: 'Paragraph A',
            answer: 3,
            explanation: 'The observatory and satellite are mentioned to show a gap in the existing evidence. The paragraph explains the need for street-level measurements.',
          },
          {
            question: 'Paragraph B',
            answer: 5,
            explanation: 'The riverside path is an example of over-representation. The scheduling and distance rules are part of a response that improves coverage and comparability.',
          },
          {
            question: 'Paragraph C',
            answer: 4,
            explanation: 'The reference instrument, individual bias corrections and monthly comparisons all help make readings from different meters comparable.',
          },
          {
            question: 'Paragraph D',
            answer: 7,
            explanation: 'The unusual readings introduce the effect of low clouds. The advertising sign is investigated briefly and ruled out as a cause.',
          },
          {
            question: 'Paragraph E',
            answer: 0,
            explanation: 'The graphic changes and usability sessions address confusion between an unmeasured location and an actual low reading.',
          },
          {
            question: 'Paragraph F',
            answer: 1,
            explanation: 'This paragraph explains how readings identified trial sites and how pedestrian experience and cost also informed the decision.',
          },
        ],
      },
      {
        type: 'match',
        title: '7–11 · Match information to paragraphs',
        prompt: 'Find the paragraph that contains each detail. You may use a paragraph more than once.',
        options: ['A', 'B', 'C', 'D', 'E', 'F'],
        items: [
          {
            question: 'A visual marker introduced to indicate an absence of measurements',
            answer: 4,
            explanation: 'E. The hatched pattern represents sites where nobody has taken a reading.',
          },
          {
            question: 'A location whose lighting was kept as it was for comparison',
            answer: 5,
            explanation: 'F. A nearby unaltered junction was used as a reference for the lighting trial.',
          },
          {
            question: 'A place where measurements were concentrated before the sampling plan changed',
            answer: 1,
            explanation: 'B. People produced many readings at a riverside path while inland districts had very few.',
          },
          {
            question: 'A repeated procedure for detecting whether measuring equipment behaved differently over time',
            answer: 2,
            explanation: 'C. Monthly comparisons were used to see whether an individual meter’s readings changed over time.',
          },
          {
            question: 'An instruction to take account of how many times a point had been sampled',
            answer: 4,
            explanation: 'E. The designers displayed a visit count and asked readers to consider it when comparing neighbourhoods.',
          },
        ],
      },
      {
        type: 'choice',
        title: '12–14 · Check what the evidence can show',
        prompt: 'Choose the statement that best captures the purpose of each decision.',
        items: [
          {
            question: 'Why did the project team keep observations from cloudy conditions?',
            options: ['To estimate which volunteers were most likely to miss a session', 'To give cloudy nights more weight in the final map', 'To preserve the readings while allowing comparisons under similar conditions', 'To show whether the lamps used more power on cloudy nights'],
            answer: 2,
            explanation: 'D. The team kept the observations in a separate group so cloud cover would not be confused with a longer-term change.',
          },
          {
            question: 'What was the purpose of the second round of usability sessions?',
            options: ['To see whether people understood what gaps in the map meant', 'To teach planners how to replace the lamps', 'To check whether volunteers walked the assigned routes', 'To measure how quickly new phones downloaded the map'],
            answer: 0,
            explanation: 'E. The designers checked whether viewers could tell a missing reading from a low one after the display changed.',
          },
          {
            question: 'Why did the planners gather pedestrians’ views at the junctions?',
            options: ['To find where all earlier volunteers lived', 'To see whether the volunteers had noticed the advertising sign', 'To estimate the cost of tilting the lamps', 'To find out how comfortable people felt when crossing the roads'],
            answer: 3,
            explanation: 'F. A brightness measurement cannot show how comfortable people feel crossing. This part of the decision required a separate source of evidence.',
          },
        ],
      },
      {
        type: 'response',
        title: 'Explain why a tempting heading fails',
        prompt: 'Choose one heading you rejected. Point to the detail that made it tempting, and in one sentence explain what the paragraph is actually about. Try your own heading of no more than eight words.',
        placeholder: 'Tempting detail, main point and revised heading',
        checklist: ['Use a genuine detail from the paragraph.', 'Explain the paragraph’s purpose in your own words.', 'Check that your heading covers more than one sentence.'],
        model: 'The sign makes heading vii sound possible for D. The paragraph focuses on what cloud cover does to a brightness reading and how the team accounted for it. I’d use “How clouds affect the readings”.',
      },
    ],
  },
];
