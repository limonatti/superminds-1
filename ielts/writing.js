export default [
  {
    id: 'writing-task-1',
    title: 'Academic Writing Task 1 · Summarising a table',
    focus: 'Write an overview, group trends and support comparisons with accurate figures.',
    minutes: 45,
    blocks: [
      {
        type: 'intro',
        title: 'From figures to a report',
        text: 'Read the table and task (4 min), work through the decisions below (16 min), write your report (20 min), then use the checklist and model to revise it (5 min). Start by checking the unit, the group being measured and the period covered. Look for overall movement and changes in rank before selecting figures.'
      },
      {
        type: 'table',
        title: 'Main mode of travel to Westbrook University on weekdays, percentage of journeys (fictional data)',
        headers: ['Main travel mode', '2014', '2019', '2024'],
        rows: [
          ['Private car', '48%', '40%', '31%'],
          ['Public transport', '24%', '29%', '35%'],
          ['Bicycle', '8%', '12%', '16%'],
          ['On foot', '20%', '19%', '18%']
        ]
      },
      {
        type: 'source',
        title: 'The task',
        paragraphs: [
          'The table shows how students and staff travelled to Westbrook University on weekdays in three different years. Each journey is classified by its main mode of travel.',
          'Summarise the information by selecting and reporting the main features. Make comparisons where relevant. Write at least 150 words.'
        ]
      },
      {
        type: 'choice',
        title: 'Choose what belongs in the report',
        prompt: 'Use the table to choose the clearest accurate statement each time.',
        items: [
          {
            question: '1. Which sentence introduces the table accurately?',
            options: [
              'The table compares the number of students who owned different vehicles between 2014 and 2024.',
              'The table compares the shares of weekday journeys to Westbrook University made by four main modes of transport in 2014, 2019 and 2024.',
              'The table shows how often students and staff travelled to campus on every day of the week.'
            ],
            answer: 1,
            explanation: 'It identifies the measure (a share of journeys), the destination, the weekday restriction and the three dates.'
          },
          {
            question: '2. Which overview selects the most useful patterns?',
            options: [
              'Overall, public transport and car use both increased, while travel on foot showed the largest change.',
              'Overall, the university must have improved bus services because more people were willing to use them.',
              'Overall, public transport overtook the private car as the most common mode, while cycling gained ground and walking changed little.'
            ],
            answer: 2,
            explanation: 'It captures the shift in the leading mode and contrasts the two remaining trends. The table contains no information about service changes or motivations.'
          },
          {
            question: '3. Which comparison gives the correct size of the change in car use?',
            options: [
              'The share of car journeys fell by 17 percentage points.',
              'The share of car journeys fell by 31 percentage points.',
              'The share of car journeys fell to 17%.'
            ],
            answer: 0,
            explanation: 'Subtract the endpoint from the starting share. The difference between 48% and 31% is 17 percentage points.'
          },
          {
            question: '4. Which statement describes public transport precisely?',
            options: [
              'Public transport overtook car travel in 2019.',
              'Public transport accounted for 35% of journeys in 2024, four percentage points ahead of the private car.',
              'Public transport represented a majority of campus journeys by 2024.'
            ],
            answer: 1,
            explanation: 'In 2024, the gap was 35% minus 31%. A share of 35% leads this table but is below a majority.'
          },
          {
            question: '5. Which sentence compares cycling and walking accurately across the period?',
            options: [
              'Cycling and walking both increased, although only cycling doubled.',
              'Cycling became more common than walking in 2024.',
              'The gap between walking and cycling narrowed from twelve percentage points to two.'
            ],
            answer: 2,
            explanation: 'Walking led cycling by 20 − 8 = 12 points in 2014 and 18 − 16 = 2 points in 2024.'
          }
        ]
      },
      {
        type: 'match',
        title: 'Give each sentence a job',
        prompt: 'Match each sentence to the role it would play in the report.',
        options: ['Introduction', 'Overview', 'Detail comparing years', 'Detail comparing modes in one year'],
        items: [
          {
            question: 'In 2019, the share for cars was eleven percentage points higher than that for public transport.',
            answer: 3,
            explanation: 'The sentence compares two modes using figures from the same year.'
          },
          {
            question: 'The figures show how weekday journeys to one university were distributed across four modes in three years.',
            answer: 0,
            explanation: 'It introduces what the data measure, which journeys they cover and how the data are organised.'
          },
          {
            question: 'The proportion of journeys made by bicycle rose from 8% to 16%.',
            answer: 2,
            explanation: 'It uses two points in time to describe a change in one mode.'
          },
          {
            question: 'The leading mode shifted from the private car to public transport, and cycling approached the share of walking.',
            answer: 1,
            explanation: 'It summarises the main patterns across the table.'
          }
        ]
      },
      {
        type: 'order',
        title: 'Build one possible report plan',
        prompt: 'Begin with the introduction and overview. Put the change in the leading mode before the comparison of the two smaller categories.',
        items: [
          'Introduce the measure, location and years.',
          'Summarise the change in the leading mode and the pattern for the two smaller categories.',
          'Support the change in the leading mode with figures for the car and public transport.',
          'Compare walking and cycling and show how their shares converged.'
        ],
        explanation: 'The reader sees the big picture before the evidence. Grouping cars with public transport and walking with cycling gives each detail paragraph a comparison to develop.'
      },
      {
        type: 'response',
        title: 'Write your own report',
        prompt: 'Write a report of at least 150 words using the Westbrook University table. Spend about 3 minutes planning, 14 writing and 3 checking. Review your own draft before opening the model.',
        placeholder: 'Write your report here…',
        checklist: [
          'Task Achievement. My overview states the change in the leading mode and describes the overall pattern for the other categories. My detail paragraphs support these points with accurate figures.',
          'Coherence and Cohesion. My introduction, overview and detail paragraphs have distinct jobs. My comparisons are grouped so the reader can follow them easily.',
          'Lexical Resource. I refer to shares of journeys consistently and use percentage points for differences between percentages.',
          'Grammatical Range and Accuracy. I use the past tense for these figures and check comparative structures, articles and subject–verb agreement.'
        ],
        model: `The table compares the proportions of weekday journeys to Westbrook University made by students and staff using four main forms of transport in 2014, 2019 and 2024.

Overall, public transport replaced the private car as the most common means of reaching the campus. Cycling also became more common and nearly caught up with walking, although it remained the least popular mode throughout.

In 2014, cars accounted for 48% of weekday journeys, twice the share of public transport. Although car travel still led in 2019, its margin over public transport narrowed to 11 percentage points. By 2024, cars accounted for just 31% of trips, while the figure for public transport had reached 35%. Across the period, the two shares moved in opposite directions at each recorded point.

The share of journeys made on foot declined slightly, from 20% to 18%. Cycling, meanwhile, doubled from 8% to 16%, adding four percentage points in each five-year interval. As a result, the gap between the shares of walking and cycling fell from twelve percentage points to just two.`
      }
    ]
  },
  {
    id: 'writing-task-2',
    title: 'Writing Task 2 · Discuss both views and give an opinion',
    focus: 'Explain both positions, make your judgement clear and develop each main argument.',
    minutes: 55,
    blocks: [
      {
        type: 'intro',
        title: 'Build an argument the reader can follow',
        text: 'Spend 4 minutes reading the prompt, 11 minutes on the interactive planning tasks and 40 minutes on your essay. Use the last few minutes of that writing time to reread. Once you have a draft, compare its argument with the checklist and model. Task 2 contributes twice as much as Task 1 to the Writing score.'
      },
      {
        type: 'source',
        title: 'The task',
        paragraphs: [
          'Some people believe that local public transport should be free for everyone. Others think that passengers should pay fares and that discounts should be offered to people on low incomes.',
          'Discuss both these views and give your own opinion. Explain your reasons and support them with relevant examples. Write at least 250 words.'
        ]
      },
      {
        type: 'choice',
        title: 'Identify the task and test your position',
        items: [
          {
            question: '1. What does this prompt ask you to do?',
            options: [
              'Compare cars with public transport and describe the causes of traffic.',
              'Explain why people on low incomes travel and suggest two ways to reduce congestion.',
              'Discuss two ways of paying for local public transport and explain your own position.'
            ],
            answer: 2,
            explanation: 'The two views concern a fare-free service for everyone and a fare-paying service with discounts targeted at people on low incomes. The final sentence also asks for your own view.'
          },
          {
            question: '2. Which thesis commits to a clear position?',
            options: [
              'Although removing fares would make buses easier to use, I favour discounted fares for people on low incomes because a reliable network also needs a stable source of funding.',
              'This essay will explore transport and consider arguments on both sides.',
              'There are advantages and disadvantages to public transport that must be carefully considered.'
            ],
            answer: 0,
            explanation: 'The author’s preferred policy and main reason are explicit. An opinion in favour of universal free travel could also fulfil the task if developed and supported.'
          },
          {
            question: '3. Which sentence explains a mechanism for the first view?',
            options: [
              'Fare-free buses would clearly benefit everyone and help the whole city.',
              'When no fare is due, people can make an extra trip to a clinic or a job interview without setting aside money for the journey.',
              'For many years, different governments have considered several transport measures.'
            ],
            answer: 1,
            explanation: 'The sentence shows how removing a financial barrier can change a practical decision and gives specific reasons for travelling.'
          },
          {
            question: '4. Which point seriously addresses a weakness of income-based discounts?',
            options: [
              'Income checks can be difficult for workers whose earnings change from week to week.',
              'Public buses are frequently larger than private cars.',
              'Concession schemes have appeared in some cities.'
            ],
            answer: 0,
            explanation: 'If eligibility depends on proving an income level, a person with irregular earnings may struggle to qualify even when the fare is hard to afford.'
          },
          {
            question: '5. Which revision makes the example cautious and specific?',
            options: [
              'Every commuter would immediately stop using a car if transport cost nothing.',
              'Because many people have opinions about transport, free buses are definitely the best choice.',
              'A commuter who already has a frequent bus service might switch for some trips if there were no fare to pay.'
            ],
            answer: 2,
            explanation: 'It shows when a switch is plausible and avoids making a prediction about all commuters.'
          }
        ]
      },
      {
        type: 'order',
        title: 'Develop a paragraph from claim to judgement',
        prompt: 'Order this paragraph. Start with its main point and end with the condition that limits it.',
        items: [
          'Keeping fares with targeted discounts could help cities maintain a usable network.',
          'Fares contribute to operating costs, which include keeping services running outside peak hours.',
          'For example, a late bus can make it possible for hospital staff to get home after an evening shift.',
          'This approach works best when the reduced fare is affordable and simple for eligible passengers to access.'
        ],
        explanation: 'The main point explains what the policy might achieve. The next two sentences show how fare revenue can affect a specific service. The final sentence qualifies the claim.'
      },
      {
        type: 'match',
        title: 'Check four common problems',
        prompt: 'Choose the most direct revision for each issue.',
        options: [
          'Add a fair explanation of the missing view.',
          'Support the claim with a reason and an example.',
          'Use a more exact term for the group.',
          'Check subject–verb agreement.'
        ],
        items: [
          {
            question: 'Both body paragraphs argue for fare-free transport.',
            answer: 0,
            explanation: 'The prompt asks for a developed discussion of both approaches even when the writer strongly favours one.'
          },
          {
            question: 'The essay calls everyone who qualifies for a discount “the public”.',
            answer: 2,
            explanation: '“Passengers on low incomes” identifies the intended group more precisely.'
          },
          {
            question: 'A paragraph stops after saying that targeted discounts would make the city fairer.',
            answer: 1,
            explanation: 'Explain which passengers would benefit, how their choices might change and what a realistic example would look like.'
          },
          {
            question: 'A sentence begins “The cost of bus journeys affect access to work”.',
            answer: 3,
            explanation: 'The subject is “the cost”, so the verb should be “affects”.'
          }
        ]
      },
      {
        type: 'response',
        title: 'Write your own essay',
        prompt: 'Write at least 250 words on local public transport fares. Spend about 5 minutes planning, 30 writing and 5 reviewing. You may choose either policy or defend a clearly explained combination. Compare with the model after completing your own draft.',
        placeholder: 'Write your essay here…',
        checklist: [
          'Task Response. I discuss both views fairly and state my own position. For every major claim, I explain how it might play out and give a relevant example where useful.',
          'Coherence and Cohesion. Each body paragraph develops a clear main point. My conclusion follows from the argument I actually made.',
          'Lexical Resource. I use precise terms for fares, discounts, eligibility and funding. I check that my chosen collocations sound natural.',
          'Grammatical Range and Accuracy. I reread my longer sentences for clause boundaries, agreement and punctuation. I use conditional language where the outcome depends on circumstances.'
        ],
        model: `Making local transport free for everyone could remove a barrier to essential journeys. However, I favour keeping fares and offering substantial discounts to people on low incomes, provided that the process of claiming a discount is straightforward.

Supporters of free travel argue that a fare can discourage a trip even when the bus is already running and has spare seats. For instance, someone looking for work may limit the number of interviews they attend if each return journey takes money out of a tight weekly budget. Universal free travel would also reach people who need help but cannot easily prove that they qualify for it. This matters for workers whose income changes from one month to the next, since a recent payslip might give a misleading picture of what they can afford.

On the other hand, fares help cover operating costs. If a city funds free transport by cutting spending on evening routes, passengers who work late could lose their only practical way home. Retaining some fare revenue allows a city to put more of its available funds into maintaining services and reducing prices for those under the greatest financial pressure. A discounted monthly pass, for example, could make regular travel affordable for a worker on a modest wage. Cities could make such passes easier to obtain by accepting existing evidence that someone receives income support and allowing people with variable earnings to apply using records from several months.

Ultimately, both policies can improve access. I would prioritise an affordable fare for people who struggle to pay, alongside frequent services that they can rely on. Free travel is most attractive where the city has enough stable funding to preserve those services after fares are removed.`
      }
    ]
  }
];
