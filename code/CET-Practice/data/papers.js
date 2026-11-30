/* 课程原创示例，未收录官方真题。用同一结构可替换题干、答案、解析及录音。
 * 运行时仅使用普通脚本，无网络请求。每题 id 在同一份试卷内唯一。
 */
(() => {
  'use strict';
  const letters = 'ABCDEFGHIJKLMNO';
  const numerals = ['一', '二', '三'];

  // 四选一原始条目依次存放题干、正确选项、三个干扰项、解析。
  // 按预定顺序安排正确选项的位置，每次打开、刷新及复盘的顺序完全相同。
  function choice(row, number, points, kind) {
    const [prompt, correct, other1, other2, other3, explanation] = row;
    const order = [1, 3, 0, 2, 0, 3, 2, 1, 2, 0, 1, 3, 1];
    const position = order[(number - 1) % order.length];
    const options = [other1, other2, other3];
    options.splice(position, 0, correct);
    return {id: 'q' + number, kind, prompt, options, answer: letters[position], points, explanation};
  }

  function listeningQuestions(groups, paperNumber) {
    let number = 0;
    return groups.flatMap(([transcript, rows], i) => {
      const kind = i < 3 ? '短篇新闻' : i < 5 ? '长对话' : '听力篇章';
      return rows.map(row => ({
        ...choice(row, ++number, i < 5 ? 7.1 : 14.2, kind),
        transcript, audio: 'audio/set-' + paperNumber + '-' + (i + 1) + '.wav'
      }));
    });
  }

  function readingQuestions(content) {
    const {cloze, matching, articles} = content;
    const blanks = cloze.keys.map(([answer, explanation], i) => ({
      id: 'q' + (i + 26), kind: '选词填空', passage: cloze.passage,
      prompt: 'Choose the best word for blank (' + (i + 26) + ').',
      options: cloze.words, answer, explanation, points: 3.55
    }));
    const paragraphs = matching.paragraphs.map((p, i) => '[' + letters[i] + '] ' + p).join('\n\n');
    const options = matching.paragraphs.map((_, i) => 'Paragraph ' + letters[i]);
    const matches = matching.statements.map(([prompt, answer, explanation], i) => ({
      id: 'q' + (i + 36), kind: '长篇匹配', passage: paragraphs,
      prompt, options, answer, explanation, points: 7.1
    }));
    let number = 45;
    const closeReading = articles.flatMap(([passage, rows]) =>
      rows.map(row => ({...choice(row, ++number, 14.2, '仔细阅读'), passage})));
    return [...blanks, ...matches, ...closeReading];
  }

  function subjective(id, kind, prompt, reference, explanation) {
    return {id, kind, prompt, reference, explanation, points: 106.5};
  }

  const listening2 = [
    ['A bicycle station opened beside West Campus on Monday. Students can borrow a pump or simple tools free of charge. A local mechanic will demonstrate basic maintenance on the first Friday of each month. The station has no bicycles for rent.', [
      ['What can students borrow at the new station?', 'Tools for bicycle repairs.', 'Bicycles for the weekend.', 'Books about local roads.', 'Helmets for races.', '服务点免费借出气筒和简单工具。'],
      ['When will the mechanic visit?', 'On the first Friday of every month.', 'Every Monday morning.', 'Twice each weekend.', 'On the last day of term.', '维修师傅每月第一个星期五进行演示。']
    ]],
    ['Two classrooms at Lake School now have curtains made from old festival banners. An art teacher suggested the idea when she saw the banners in storage. Parents helped sew the pieces together. The school hopes to use the money it saved to buy art materials.', [
      ['Where did the curtain material come from?', 'Old festival banners.', 'Unused school uniforms.', 'A local clothes shop.', 'The art teacher’s home.', '窗帘由节日横幅改制而成。'],
      ['What does the school plan to buy?', 'Art supplies.', 'A sewing machine.', 'New festival lights.', 'Classroom chairs.', '学校打算将节省的钱用于购买美术用品。']
    ]],
    ['A museum has moved its lunchtime talks to a quiet room behind the entrance. Noise from visiting groups made the old space hard to use. The talks last twenty minutes and do not require a ticket. Next Thursday a designer will explain how to read an old town map.', [
      ['Why did the museum change rooms?', 'The previous room was too noisy.', 'The new room holds more chairs.', 'The entrance was closed.', 'The speaker needed a piano.', '参观团队产生的噪声影响了讲座。'],
      ['How long does a talk last?', 'Twenty minutes.', 'Ten minutes.', 'Half an hour.', 'A full hour.', '午间讲座持续二十分钟。'],
      ['What is next Thursday’s topic?', 'Understanding an old town map.', 'Designing a new museum.', 'Drawing a portrait.', 'Buying a train ticket.', '设计师下周四会讲解如何读旧城地图。']
    ]],
    ['Nora: I want to enter the photo exhibition, but my camera is broken.\nTom: Phone pictures are welcome. This year the theme is everyday journeys.\nNora: Then I could photograph the ferry I take to class.\nTom: Good idea. Get permission if you show a passenger’s face. Each entry needs a title and one sentence about the place.\nNora: How do I send it?\nTom: Use the library website before Sunday evening.', [
      ['What stops Nora from entering at first?', 'Her camera is broken.', 'Her ferry is late.', 'She lacks a title for her book.', 'She cannot find a library card.', 'Nora 最初担心相机坏了无法参展。'],
      ['What might Nora photograph?', 'Her ferry to class.', 'An empty classroom.', 'A mountain sunrise.', 'A library shelf.', '她想拍摄上课时乘坐的渡船。'],
      ['When should Nora ask for permission?', 'When a passenger’s face appears.', 'When she takes a phone outdoors.', 'When she chooses a short title.', 'When the ferry arrives late.', '若照片能看到乘客面部，应先取得同意。'],
      ['Where should the entry be sent?', 'To the library website.', 'To the ferry office.', 'To the school radio station.', 'To a local newspaper.', '作品通过图书馆网站提交。']
    ]],
    ['Sam: I booked the sports hall for our book exchange, but the basketball team needs it.\nElla: The café is free after two. It has fewer tables, so let us ask each visitor to bring no more than three books.\nSam: Can people take a book without bringing one?\nElla: Yes. We already have two boxes from teachers. People can help with sorting instead.\nSam: I will change the posters now. You tell the café manager how many people we expect.', [
      ['Why must the book exchange move?', 'The basketball team needs the hall.', 'The café is being painted.', 'The books arrived early.', 'The teachers changed the date.', '篮球队需要使用原订的体育馆。'],
      ['Why limit the number of books?', 'The café has fewer tables.', 'Posters are expensive.', 'Teachers have no books.', 'Visitors dislike long novels.', '咖啡馆桌子较少，展示空间有限。'],
      ['How can visitors without books contribute?', 'By helping to sort books.', 'By buying a ticket.', 'By lending a table.', 'By printing posters.', '没有带书的人可以协助分类。'],
      ['What will Sam do next?', 'Update the posters.', 'Count the café tables.', 'Collect the teachers’ boxes.', 'Call the manager.', 'Sam 表示会马上修改海报。']
    ]],
    ['When I joined the campus radio team, I spoke so quickly that listeners missed names and numbers. My producer asked me to mark a pause after each important detail. Recording a practice report felt strange, but hearing it helped me notice where I rushed. My voice is still quick in ordinary conversation. On air, I now give listeners time to think.', [
      ['What was the speaker’s early problem?', 'Speaking too fast.', 'Forgetting the programme title.', 'Losing the studio key.', 'Writing overly short reports.', '语速过快使听众错过了名字和数字。'],
      ['What did the producer suggest marking?', 'Pauses after important details.', 'The price of each recording.', 'The length of every word.', 'A listener’s home address.', '制作人建议在重要细节后标出停顿。'],
      ['What helped the speaker notice rushing?', 'Listening to a practice recording.', 'Changing the studio clock.', 'Reading a daily newspaper.', 'Working without a producer.', '回听练习录音能发现语速过快的位置。']
    ]],
    ['Our neighbourhood tried a shared cupboard for kitchen equipment. A member may borrow one item for three days. At first every item had a paper label, but the labels fell off during washing. We now mark a number on each handle and keep a list online. The most popular item is a large soup pot used for family gatherings.', [
      ['How long may a member keep an item?', 'Three days.', 'One afternoon.', 'A full week.', 'One month.', '每件器具的借期为三天。'],
      ['Why were paper labels replaced?', 'They came off when items were washed.', 'They cost more than handles.', 'Members could not read numbers.', 'They made the list too long.', '清洗时纸标签容易脱落。'],
      ['Which item is borrowed most?', 'A large soup pot.', 'A bread knife.', 'A coffee cup.', 'A small frying pan.', '大家最常借的是聚会煮饭用的大汤锅。']
    ]],
    ['Last spring our class studied shade on the playground. We drew the outline of each tree’s shadow at noon on three clear days. We chose the same hour because the shadow moves as the sun crosses the sky. A bench by the gate had almost no shade, though it looked cool in the morning. The school later moved it near a larger tree. We learned that a familiar place can surprise us when we measure it.', [
      ['What did the class draw?', 'The outlines of tree shadows.', 'The shapes of classroom doors.', 'The colours of playground benches.', 'The paths of passing buses.', '学生描画的是树影的轮廓。'],
      ['Why did they measure at the same hour?', 'Shadows change during the day.', 'The gate closes at noon.', 'Morning lessons were cancelled.', 'Drawing takes exactly one hour.', '太阳位置改变会使影子随时间移动。'],
      ['What did the school do with the bench?', 'Moved it nearer a larger tree.', 'Painted it a lighter colour.', 'Sold it to another school.', 'Placed it inside the gatehouse.', '学校将长椅移到一棵更大的树旁。'],
      ['What lesson did the speaker take away?', 'Measurement can reveal unexpected details.', 'Familiar places never change.', 'Trees are best planted at noon.', 'All benches need morning sun.', '实测数据改变了对熟悉操场的原有印象。']
    ]]
  ];

  const listening3 = [
    ['A theatre will open its costume room to students next month. Visitors will see how a single coat can suggest different historical periods. Each tour has space for twelve people. Schools should book by email because the room is also used for daily rehearsals.', [
      ['What will students learn about?', 'How costumes suggest different periods.', 'How to sell theatre tickets.', 'How to build a large stage.', 'How actors practise singing.', '学生将了解一件外套如何呈现不同的历史时期。'],
      ['Why is advance booking necessary?', 'The room is needed for rehearsals too.', 'Visitors must design a coat.', 'Every tour lasts a whole day.', 'Email is the subject of the visit.', '服装室也用于日常排练，需要预先安排。']
    ]],
    ['A bakery beside East Station now sells smaller loaves in the evening. Customers who live alone said ordinary loaves often went stale before they could finish them. The bakery tested the change for a month. It found that less bread remained on the shelves at closing time.', [
      ['Who suggested a need for smaller loaves?', 'Customers living alone.', 'Drivers making deliveries.', 'Teachers near the station.', 'Visitors touring the bakery.', '独居顾客表示常规面包在吃完前就变硬了。'],
      ['What did the bakery notice after the trial?', 'Less bread was left at closing.', 'Evening sales stopped entirely.', 'Customers wanted larger bags.', 'More shelves were needed.', '试行后打烊时剩下的面包减少了。']
    ]],
    ['A village has restored an old clock above its meeting hall. The hands had stopped during a storm ten years ago. A retired engineer offered his time and trained two younger residents to care for the mechanism. To avoid waking neighbours, the bell will sound only between nine in the morning and six in the evening.', [
      ['When did the clock stop working?', 'During a storm ten years ago.', 'During a festival last spring.', 'When the hall was painted.', 'When the village lost its engineer.', '钟在十年前的一场暴风雨中停了。'],
      ['Why did the engineer train two residents?', 'To look after the clock mechanism.', 'To teach local history.', 'To paint new clock hands.', 'To collect money for a bell.', '两位居民学习维护钟的机械装置。'],
      ['Why are the bell hours limited?', 'To protect the neighbours’ sleep.', 'To save the hall’s water.', 'To reserve time for tours.', 'To avoid disturbing passing trains.', '限制报时钟声是为了避免打扰邻居休息。']
    ]],
    ['Amy: I have volunteered to guide a new student, but he arrives before my lecture ends.\nJack: I can meet him at the north entrance. What does he need first?\nAmy: His room key. The housing office closes at four. Then I will show him the dining hall.\nJack: Does he know my name?\nAmy: I will send a message with your photo if that is all right.\nJack: Of course. I will carry a blue folder so he can spot me easily.', [
      ['Why cannot Amy meet the student?', 'She will still be in a lecture.', 'She has lost her room key.', 'She is leaving town.', 'She does not know his name.', '新生到达时 Amy 的课还未结束。'],
      ['Where will Jack meet him?', 'At the north entrance.', 'At the dining hall.', 'Beside the lecture desk.', 'In the housing office.', 'Jack 说会在北门与他见面。'],
      ['What does the student need first?', 'His room key.', 'A meal card.', 'A timetable.', 'A library map.', '住宿办公室四点关门，需先领取钥匙。'],
      ['What will Jack carry?', 'A blue folder.', 'A red suitcase.', 'A green umbrella.', 'A white notebook.', 'Jack 会带蓝色文件夹，方便新生辨认。']
    ]],
    ['Dan: The science club wants to count birds near the lake. Should we go in the afternoon?\nRuth: The path gets busy then. Early morning is quieter. We should stand at the same point for fifteen minutes each time.\nDan: I know very few bird names.\nRuth: Draw the bird or describe its colour if you are unsure. We can check a guide later. Do not count a bird twice if it leaves and comes back.\nDan: I will bring a notebook with a column for uncertain sightings.', [
      ['Why does Ruth prefer early morning?', 'The lakeside path is quieter.', 'The guide is free then.', 'Birds change colour at noon.', 'The lake closes in the afternoon.', '下午小路繁忙，清晨较为安静。'],
      ['How long will they observe each time?', 'Fifteen minutes.', 'Five minutes.', 'Thirty minutes.', 'One hour.', '每次在同一位置观察十五分钟。'],
      ['What should Dan do about an unknown bird?', 'Record its appearance.', 'Give it a new name.', 'Leave the lake immediately.', 'Count it as two birds.', '不能确定鸟名时可画下外形或描述颜色。'],
      ['What error does Ruth want to avoid?', 'Counting a returning bird twice.', 'Using coloured pencils.', 'Standing on the same path.', 'Writing in a notebook.', '同一只鸟返回时应避免重复计数。']
    ]],
    ['I used to arrive at group meetings with many suggestions but no clear question. We talked for an hour and rarely made a decision. Now I send one question the day before. Everyone brings a possible answer and a reason for it. At the end we record who will take the next step. Our meetings are shorter and our plans are easier to follow.', [
      ['What was wrong with earlier meetings?', 'They seldom produced decisions.', 'They had too few suggestions.', 'They started before sunrise.', 'They excluded new members.', '过去大家长时间讨论却很少作出决定。'],
      ['What is sent before a meeting now?', 'One question for discussion.', 'A final decision.', 'A bill for the room.', 'A list of rejected members.', '现在会提前一天发出一个待讨论的问题。'],
      ['What is recorded at the end?', 'Who will take the next step.', 'Who spoke the loudest.', 'How much the room cost.', 'How everyone travelled home.', '会议结束时记录下一步的负责人。']
    ]],
    ['On a visit to a paper workshop, we made sheets from old office paper. First we tore the paper into small pieces and soaked them. The instructor showed us how to lift a thin layer of wet fibres on a screen. My first sheet was thick on one side because I tilted the screen. The second time I kept it level and got a smoother sheet.', [
      ['What material did the visitors use?', 'Old office paper.', 'New cotton shirts.', 'Fresh leaves.', 'Wooden screens.', '手工造纸的原料是废旧办公纸。'],
      ['What happened before the pieces were lifted on a screen?', 'They were soaked in water.', 'They were dried in the sun.', 'They were painted blue.', 'They were weighed separately.', '纸先被撕碎并浸泡，随后才用网筛捞起。'],
      ['How did the speaker improve the second sheet?', 'By keeping the screen level.', 'By adding more paint.', 'By choosing a larger room.', 'By cutting the sheet in half.', '第二次保持网筛水平，纸张更加平整。']
    ]],
    ['The town archive invited us to interview long-term residents about a former cinema. Before recording, we explained how the stories would be used and asked for permission. One person remembered the seats as red while another remembered green. Instead of choosing a colour ourselves, we kept both accounts and looked for dated photographs. The experience taught us that memories offer different views of the same place.', [
      ['Which building was the interview project about?', 'A former cinema.', 'A modern train station.', 'An old hospital.', 'A new concert hall.', '项目采访的主题是当地一座旧电影院。'],
      ['What happened before recording?', 'Residents gave permission after an explanation.', 'The team chose a seat colour.', 'Residents received printed tickets.', 'The archive bought a new camera.', '录音前，团队先解释用途并征得同意。'],
      ['How did the team handle the different memories?', 'They kept both and sought photographs.', 'They deleted both interviews.', 'They voted for the brighter colour.', 'They asked residents to change their answers.', '团队保留两种记忆，再寻找有日期的照片核实。'],
      ['What did the team learn?', 'People can remember one place differently.', 'Old photographs are always in colour.', 'Every memory has an exact date.', 'Only written accounts are worth keeping.', '同一地点在不同人的回忆中可能有所不同。']
    ]]
  ];

  const reading1 = {
    cloze: {
      passage: 'At our campus library, a shelf near the door used to stand (26) _____. Last year a group of students decided to (27) _____ it into a book exchange. Each visitor could leave one book and (28) _____ another. The rules were deliberately (29) _____ so that nobody needed to fill in a form. At first, few students seemed to (30) _____ the shelf. Volunteers then placed a sign at the (31) _____ to the building. Within a week, the number of books began to (32) _____. Some visitors left notes to (33) _____ their favourite titles. These personal messages made the collection feel more (34) _____. The library now plans to try a (35) _____ exchange in the student centre.',
      words: ['recommend', 'similar', 'empty', 'rise', 'entrance', 'choose', 'heavy', 'notice', 'welcoming', 'simple', 'turn', 'repair', 'silently', 'narrow', 'distance'],
      keys: [['C','stand empty 表示架子一直空着。'],['K','turn it into 表示将它变成。'],['F','留下书后可以挑选另一本。'],['J','无需填表体现规则简单。'],['H','notice 指注意到书架。'],['E','标志放在建筑物入口处。'],['D','书的数量开始增加。'],['A','读者留言推荐喜欢的书。'],['I','个人留言使书架显得亲切。'],['B','计划在其他地方尝试类似的交换活动。']]
    },
    matching: {
      paragraphs: [
        'The reading club began with four friends sharing lunch. There was no membership list until strangers started asking when the next meeting would be.',
        'Choosing a title by a show of hands seemed fair, but people were reluctant to disagree publicly. Now readers drop a folded vote into a box.',
        'Some members read on the bus. They asked for books with short chapters so an interrupted journey would not mean losing the thread of a long argument.',
        'A local shop lends the group second-hand copies for a month. This arrangement allows students to take part before deciding whether to buy a book.',
        'The first discussion was dominated by two confident speakers. The host now invites everyone to write one thought before the conversation begins.',
        'One reader draws places from the story. Her maps often start conversations about how characters move through a city and which places they avoid.',
        'The club saves the final ten minutes for questions that nobody can answer yet. Members may bring evidence to the next meeting.',
        'During exams the usual weekly meetings pause. A notice on the library door gives the date when the group will start again.',
        'Visitors who have read only a few chapters are welcome. At the start, the host asks where everyone has stopped and reserves discussion of the ending for last.',
        'After each term the club records which titles prompted the most debate. Popularity alone does not determine whether a book will appear again.'
      ],
      statements: [
        ['Readers can borrow copies before spending money.', 'D', 'D 段介绍书店出借二手书。'],
        ['A member uses drawings to explore the setting.', 'F', 'F 段提到用地图讨论故事场景。'],
        ['The club grew from an informal gathering over food.', 'A', 'A 段说明小组起源于朋友午餐。'],
        ['Unresolved issues have a regular place in meetings.', 'G', 'G 段为暂时无法回答的问题预留十分钟。'],
        ['Private voting replaced a visible choice.', 'B', 'B 段把举手表决改为匿名投票。'],
        ['The amount of discussion influences future selections.', 'J', 'J 段记录哪些书引发的讨论最多。'],
        ['Travel affected some members’ preferred chapter length.', 'C', 'C 段提到通勤读者偏爱短章节。'],
        ['Newcomers need not have finished the book.', 'I', 'I 段欢迎只读过一部分的读者。'],
        ['A writing activity gives quieter people a way into discussion.', 'E', 'E 段让每人先写下一条想法。'],
        ['The group suspends its meetings during a busy academic period.', 'H', 'H 段解释考试期间暂停例会。']
      ]
    },
    articles: [
      ['At North College, the library once measured the success of its evening service by counting entries. The number looked encouraging, but a student survey told a different story. Some visitors had entered twice after leaving to find a working socket. Others needed a quiet seat and left within minutes.\n\nThe library tried a small change. Staff marked tables with working sockets on a map and reserved the corner farthest from the entrance for quiet study. They then asked students leaving the building whether they had found what they needed. The entry count fell slightly, while more respondents said their visit had been successful. Staff decided to keep both measures. One showed the scale of demand, the other showed how well the building met it.', [
        ['What did the original measure count?', 'Entries into the library.', 'Minutes spent studying.', 'Questions answered by staff.', 'Seats with working sockets.', '最初的指标是入馆次数。'],
        ['Why did some students enter twice?', 'They left to look for a usable socket.', 'They were paid to join a survey.', 'They could use only one book at a time.', 'They needed a second library card.', '部分学生出馆寻找能用的插座后又回来。'],
        ['Where was quiet study space provided?', 'In a corner away from the entrance.', 'Directly beside the front desk.', 'At tables outside the building.', 'In the staff office.', '第二段说明安静区域位于离入口最远的角落。'],
        ['What happened after the change?', 'More surveyed users reported a successful visit.', 'Every table received a new socket.', 'Entries rose sharply.', 'Visitors stopped answering questions.', '入馆计数略降，但更多受访者表示需求得到满足。'],
        ['Why keep both measures?', 'They describe different aspects of the service.', 'They always rise together.', 'They avoid asking any questions.', 'They count exactly the same thing.', '入馆次数反映需求规模，问卷反映服务效果。']
      ]],
      ['A student team designed a route for first-year students exploring campus. Its first map joined ten buildings by the shortest possible path. When volunteers tested it, however, several walked past the science hall. They had expected a large sign and failed to recognise the building from its address.\n\nThe team interviewed the volunteers and drew a second map. Beside each turn, it added a detail that could be seen from the path: a clock, a pair of red doors, or a row of trees. The route itself stayed the same. New testers reached their destinations with fewer stops. One limitation remained. The red doors were hard to distinguish in poor light, so the team planned an evening test before printing more copies.', [
        ['What guided the design of the first route?', 'Keeping the walking distance short.', 'Avoiding all science buildings.', 'Passing only large signs.', 'Ending at a clock tower.', '首版地图按最短路线连接十栋建筑。'],
        ['Why did testers miss the science hall?', 'The address did not help them recognise it.', 'The building had moved.', 'The map omitted every address.', 'Its doors were locked.', '测试者仅凭地址无法辨认科学楼，并期待醒目标志。'],
        ['What did the team add to the map?', 'Visible details at turning points.', 'The price of printed copies.', 'Names of all new students.', 'A longer path through the trees.', '新版在转弯处添加了时钟等地标。'],
        ['What improved on the second test?', 'People stopped less often to find their way.', 'Walking distances became shorter.', 'All buildings had new names.', 'Volunteers needed brighter signs.', '路线未变，但测试者找路时停顿更少。'],
        ['Why plan another test?', 'To check whether the landmarks work in dim light.', 'To count trees after planting.', 'To select new addresses.', 'To shorten the first route again.', '红门在暗处难以辨识，需要夜间测试。']
      ]]
    ]
  };

  const reading2 = {
    cloze: {
      passage: 'A small theatre wanted more students to attend its afternoon shows. Its manager first (26) _____ that tickets were too expensive. A survey, however, told a different (27) _____. Many students could afford a ticket but found the timetable (28) _____. It was hard to tell when a performance would (29) _____. The theatre therefore decided to (30) _____ the finishing time beside each show. It also designed a (31) _____ map showing the walk to the nearest bus stop. These changes helped visitors (32) _____ their journeys. Within a month, afternoon attendance was (33) _____ than before. The manager learned that a small amount of (34) _____ information can make an event much more (35) _____.',
      words: ['higher','display','assumed','accurate','finish','simple','story','plan','confusing','accessible','silent','counted','paint','fewer','permission'],
      keys: [['C','assumed 表示经理原先的猜想。'],['G','tell a different story 表示实际情况不同。'],['I','看不懂结束时间说明时刻表令人困惑。'],['E','when a performance would finish 表示演出何时结束。'],['B','display 指把信息展示出来。'],['F','simple 可修饰名词 map。'],['H','有了信息就能规划行程。'],['A','than before 提示此处使用比较级。'],['D','时间和路线是准确的信息。'],['J','实用信息让活动更便于参加。']]
    },
    matching: {
      paragraphs: [
        'The workshop occupies a room in an old station. The railway company lends it at weekends, when its training staff do not need the space.',
        'At the door, an assistant asks what each visitor hopes to make. This short conversation helps the team find a suitable table and tools.',
        'Experienced makers once brought their own equipment. Now they leave shared tools in a locked cupboard so newcomers can arrive empty-handed.',
        'Instruction cards show each step in photographs. Visitors who find the written directions difficult can follow the pictures at their own pace.',
        'Children work beside an adult and use only the tools marked with a green label. The group reserves some tasks for older participants.',
        'Offcuts from a furniture factory supply most of the wood. Their shapes vary, so two people following the same plan can produce very different objects.',
        'A shelf holds unfinished work for two weeks. Each item carries its maker’s name and the date when it should be collected.',
        'A retired designer runs an optional session on improving an existing object. Participants must bring something they already own and explain the problem.',
        'The group records how often each tool is requested. Long waiting times help it decide which extra tools to buy first.',
        'At closing time participants sweep their own work areas. The last ten minutes are set aside for this, and the group starts no new jobs then.'
      ],
      statements: [
        ['Participants can keep an incomplete object at the workshop for a limited time.', 'G', 'G 段说明未完工物品最多寄存两周。'],
        ['Pictures offer another way to understand the directions.', 'D', 'D 段的步骤照片帮助理解文字有困难的来访者。'],
        ['The venue is available when its usual users are away.', 'A', 'A 段说明周末培训人员不使用房间。'],
        ['A particular class begins with a problem in an object from home.', 'H', 'H 段要求带来自己的物品并说明问题。'],
        ['Differences in materials influence the final products.', 'F', 'F 段说明不同形状的余料影响作品外形。'],
        ['The final part of each meeting is used for cleaning.', 'J', 'J 段规定结束前十分钟进行清扫。'],
        ['Queue length provides evidence for purchasing decisions.', 'I', 'I 段根据工具等候时间安排采购顺序。'],
        ['Equipment left by regular makers is available to others.', 'C', 'C 段介绍共享工具柜。'],
        ['Colour indicates which equipment young visitors may use.', 'E', 'E 段提到绿色标签标识儿童能使用的工具。'],
        ['A brief exchange helps assign a workplace to each visitor.', 'B', 'B 段指出入口处的交流有助于安排工作台。']
      ]
    },
    articles: [
      ['A café offered students a small discount for bringing a cup from home. The owner expected a quick change, yet most customers continued to request paper cups. Interviews revealed a practical difficulty. Several students owned reusable cups but did not want to carry a wet cup back in their bags.\n\nFor a two-week trial, the café set up a rinsing point and provided a drying rack near the exit. More customers brought their own cups, especially those who sat down rather than taking drinks away. The owner could not tell whether people who rushed to class would respond in the same way. She therefore kept the rack and began asking takeaway customers what would help them.', [
        ['What did the café initially offer?', 'A price reduction for bringing a cup.', 'A free cup with each meal.', 'A gift for sitting near the exit.', 'A discount on all paper cups.', '咖啡馆最初给自带杯子的顾客小额折扣。'],
        ['What difficulty did interviews reveal?', 'Carrying a wet cup was inconvenient.', 'Paper cups were too small.', 'Customers could not afford a drink.', 'Most students owned no bags.', '学生不愿把湿杯子放回书包。'],
        ['What did the drying rack address?', 'A practical obstacle to reuse.', 'A lack of seats.', 'A change in drink prices.', 'A shortage of takeaway bags.', '晾干架解决了湿杯不便携带的问题。'],
        ['Which group showed the clearest change?', 'Customers who drank inside the café.', 'Students who always rushed away.', 'People who sold cups.', 'Visitors who never ordered drinks.', '变化在堂食顾客中尤为明显。'],
        ['Why ask takeaway customers another question?', 'Their needs might differ from those of seated customers.', 'They had designed the first survey.', 'They alone received the discount.', 'The owner planned to remove all seats.', '店主无法确认赶时间的外带顾客是否有同样需求。']
      ]],
      ['When a class created an online guide to local buildings, students divided the writing equally. Each person described one building without seeing the other entries. The result contained useful facts but was tiring to read. Some entries opened with an address, others with a date, and several repeated a long account of the same street.\n\nThe class agreed on three questions for every entry: Where is the building? What was it used for? What can a visitor notice today? Students linked to a single street history when needed. They also kept one surprising detail in each entry. Readers of the revised guide could find practical facts quickly, yet the buildings still had individual stories.', [
        ['How was the first version produced?', 'Students wrote separately about different buildings.', 'One writer interviewed all the visitors.', 'The class copied a printed guide.', 'Readers voted for the best street.', '初版由每名学生独立撰写一处建筑条目。'],
        ['What made parts of the first guide tiring?', 'Repeated material and inconsistent openings.', 'A complete absence of dates.', 'Too many maps in each entry.', 'An excessive number of links.', '行文开头不统一，街道背景又被反复描述。'],
        ['Why use three common questions?', 'To make information easier to locate.', 'To remove all references to history.', 'To reduce the number of buildings.', 'To find out who wrote fastest.', '统一问题使读者可以迅速找到实用信息。'],
        ['What replaced repeated street histories?', 'A link to one shared account.', 'A blank area on the map.', 'A new date in each title.', 'A printed tourist ticket.', '不同条目按需链接同一份街道历史。'],
        ['What did the surprising details preserve?', 'The character of individual buildings.', 'Every sentence of the first guide.', 'The original lack of structure.', 'The identity of survey respondents.', '个别趣味细节保留了每座建筑的独特故事。']
      ]]
    ]
  };

  const reading3 = {
    cloze: {
      passage: 'A college choir wanted to welcome people who had never performed in public. The director noticed that new singers often stayed (26) _____ during their first rehearsal. To help them (27) _____ more confident, she began with familiar songs. Instead of asking beginners to sing (28) _____, she placed them beside experienced members. Each pair had time to (29) _____ a short passage before joining the whole group. The director also made a (30) _____ of each song so members could listen at home. After several weeks, new singers began to (31) _____ questions about difficult lines. They were making (32) _____ even when they still made mistakes. The director decided to (33) _____ the same approach next term. A welcoming atmosphere, she said, was as (34) _____ as a perfect performance. It gave everyone a reason to (35) _____.',
      words: ['recording','important','return','alone','ask','silent','practice','progress','feel','use','formal','lift','arrival','heavily','absent'],
      keys: [['F','新成员不敢开口，常常保持沉默。'],['I','feel more confident 表示感觉更加自信。'],['D','后文结对练习表明此处指独自唱。'],['G','practice a short passage 表示练习小片段。'],['A','可在家收听的是录音。'],['E','ask questions 是提出问题的常见搭配。'],['H','make progress 表示取得进步。'],['J','下学期继续使用同样的方法。'],['B','as important as 比较氛围和演出效果的重要性。'],['C','友好氛围给大家下次再来的理由。']]
    },
    matching: {
      paragraphs: [
        'When the walking group began, members chose paths from a road map. They soon discovered that a short route on paper might contain several difficult steps.',
        'New members now fill in a short form about walking speed and rest needs. Organisers use the answers to suggest a suitable first trip.',
        'Every walk has a leader at the front and a volunteer at the back. The second volunteer makes sure nobody is left behind when the group turns.',
        'The weather decision is made on the morning of each outing. A message goes to everyone who signed up, even if the trip will take place as planned.',
        'Members test potential routes without a large group first. They note where narrow gates or busy crossings would slow people down.',
        'A printed card names the meeting place in large letters. Visitors told organisers that similar names for two nearby squares had caused confusion.',
        'The club asks local residents for stories about landmarks. Leaders share one or two stories during breaks so people can listen without holding up walkers.',
        'Participants can leave a long trip at an agreed bus stop. Its timetable is checked before the route is offered.',
        'After an outing, members mark the hardest section on a simple map. The marks help the team adjust its description of the walk.',
        'Members once paid separately for a small leaflet on each walk. Maps can now be borrowed, returned and used by another group the following week.'
      ],
      statements: [
        ['The club allows a participant to finish early at a planned point.', 'H', 'H 段设置了可以提前离开的公交站。'],
        ['A second helper keeps an eye on people at the end of the group.', 'C', 'C 段安排志愿者在队尾照应。'],
        ['Feedback after a trip helps improve its published description.', 'I', 'I 段用参加者标出的难点修改路线说明。'],
        ['A route that looked easy on a map turned out to include obstacles.', 'A', 'A 段提到纸面短路线可能有难走的台阶。'],
        ['Maps are reused on later outings.', 'J', 'J 段说明借用地图归还后可再次使用。'],
        ['Information about personal needs helps beginners select an outing.', 'B', 'B 段通过速度和休息需求推荐行程。'],
        ['Nearby places with similar names led to a clearer notice.', 'F', 'F 段说明集合地点混淆后改用醒目标示。'],
        ['Organisers send an update even when no change is needed.', 'D', 'D 段说明即使照常出行也会发送通知。'],
        ['A small team checks possible delays before larger outings.', 'E', 'E 段先勘察窄门和繁忙路口。'],
        ['Local knowledge is shared while participants are resting.', 'G', 'G 段在休息时分享居民提供的故事。']
      ]
    },
    articles: [
      ['Students in a design class were asked to improve signs in a busy building. Their first idea was to make every sign larger. Before ordering replacements, they watched visitors entering from the bus stop. Many visitors saw the sign for the main office but turned too early. The arrow appeared above a side door, while the correct corridor began several steps beyond it.\n\nThe students moved a temporary sign to the actual turning point and left its size unchanged. Fewer people used the wrong door. They then observed a second entrance and found a different difficulty: a notice was partly hidden by a plant. The class concluded that the position of a sign deserves attention before its appearance is redesigned.', [
        ['What was the class’s original proposal?', 'Increase the size of all signs.', 'Close the side entrance.', 'Remove the main office.', 'Add a bus service.', '学生最初建议把所有标志加大。'],
        ['Why did visitors turn too early?', 'An arrow was positioned above the wrong doorway.', 'They could not read the word office.', 'The corridor was closed.', 'A bus blocked the main door.', '箭头所在位置容易让人误以为应在侧门转弯。'],
        ['What stayed the same in the first test?', 'The size of the sign.', 'The position of the arrow.', 'The number of offices.', 'The colour of the plant.', '临时标志换到真正的转弯处，但尺寸未变。'],
        ['What caused trouble at the second entrance?', 'A plant blocked part of a notice.', 'Two arrows pointed in opposite directions.', 'A door had no handle.', 'The notice was written upside down.', '第二处入口的通知被植物部分遮挡。'],
        ['Which principle did the students learn?', 'Check location before changing design.', 'Use one design for every problem.', 'Visitors always ignore small signs.', 'New signs should be ordered first.', '观察表明摆放位置应先于外观重新设计得到检查。']
      ]],
      ['A language club held short conversations between pairs of learners. At first the organiser matched people with the same interests, expecting long discussions. Yet some pairs ran out of things to say after discovering that both liked music or films. Simply naming a shared interest did not create a question.\n\nFor the next meeting the organiser placed an ordinary object on each table and asked each person to tell a short story connected with it. A bus ticket reminded one learner of a missed train; her partner asked how she eventually reached home. The objects gave a starting point, while different experiences provided reasons to listen. Several pairs kept talking after the activity ended. The organiser kept the objects but allowed people to exchange one if it suggested no story.', [
        ['How were the original pairs chosen?', 'By common interests.', 'By their seats on a bus.', 'By the objects they owned.', 'By how many films they had seen.', '起初按共同兴趣配对。'],
        ['Why did some early conversations stop?', 'A shared label did not lead to further questions.', 'The organiser banned questions.', 'Only one member liked music.', 'Learners were asked to leave early.', '仅发现都喜欢某类事物，并未引发具体问题。'],
        ['What was the purpose of the objects?', 'To prompt stories from personal experience.', 'To test the price of tickets.', 'To replace conversation with drawing.', 'To reward the quickest speakers.', '普通物件用来引出各自相关的经历。'],
        ['What shows that the new activity interested participants?', 'Some conversations continued after it ended.', 'Every table had the same object.', 'The organiser missed a train.', 'The ticket was taken home.', '部分人活动结束后还在继续交谈。'],
        ['Why allow an exchange of objects?', 'An object might not bring a story to mind.', 'Learners were collecting souvenirs.', 'The tables had different prices.', 'Some members disliked all conversations.', '当某件物品无法引起回忆时可更换。']
      ]]
    ]
  };

  const listening1 = [
    ['A small library near Green Park has changed its opening hours. It will now stay open until nine on Wednesdays. Workers from a nearby factory said they could never arrive before closing time. The library will try the new schedule for six weeks before deciding whether to keep it.', [
      ['Who asked for a change to the opening hours?', 'Workers at a nearby factory.', 'Teachers at a primary school.', 'Members of a sports club.', 'Parents of young children.', '工厂职工表示原来的闭馆时间太早。'],
      ['What will the library do after six weeks?', 'Review the new schedule.', 'Close the reading room.', 'Move to Green Park.', 'Hire a new manager.', '六周试行期结束后再决定是否保留新时段。']
    ]],
    ['A riverside town opened a footbridge on Friday. Previously, people living on the east bank took two buses to reach the market. The bridge is for walkers and cyclists. Local artists painted pictures of native birds along its sides.', [
      ['What problem does the bridge solve?', 'A long trip to the market.', 'A shortage of bicycles.', 'A lack of parking spaces.', 'A dangerous railway crossing.', '新桥缩短了东岸居民前往市场的路程。'],
      ['What can people see on the bridge?', 'Paintings of local birds.', 'Models of old buses.', 'A row of food stalls.', 'A small railway station.', '艺术家在桥两侧绘制了本地鸟类。']
    ]],
    ['Students at Hill College are recording the sounds of their city. They started with a station clock that will soon be replaced. Anyone can send in a recording, but it must include the location and date. The finished collection will be available online without charge.', [
      ['What did the students record first?', 'A station clock.', 'A morning market.', 'A football match.', 'An evening train.', '第一段录音来自即将被更换的车站时钟。'],
      ['What must accompany each recording?', 'Its place and date.', 'A portrait of the speaker.', 'A written review.', 'The price of the equipment.', '提交录音必须注明地点和日期。'],
      ['How will the collection be shared?', 'Through a free website.', 'In a paid concert.', 'On a single school computer.', 'By telephone only.', '整套收藏将免费在网上开放。']
    ]],
    ['Maya: I missed the introduction to the vegetable garden. Can beginners still join?\nBen: Yes. You can share my plot until another becomes free. We grow beans because they do well in this soil.\nMaya: Should I buy tools?\nBen: Bring gloves. The club lends everything else. Meet me by the greenhouse on Saturday morning. If it rains, we will sort seeds indoors.', [
      ['What worries Maya at first?', 'Whether beginners may still join.', 'Whether the garden is too far away.', 'Whether beans are expensive.', 'Whether the greenhouse is heated.', 'Maya 错过了介绍活动，担心初学者还能否加入。'],
      ['Why does Ben grow beans?', 'They suit the local soil.', 'They need no water.', 'They are required by the club.', 'They attract butterflies.', 'Ben 说明豆类在这种土壤中长势良好。'],
      ['What should Maya bring?', 'Gloves.', 'A watering can.', 'A ladder.', 'A bag of seeds.', '手套需自备，其他工具可向社团借用。'],
      ['What will they do if it rains?', 'Sort seeds inside.', 'Cancel the meeting.', 'Repair the fence.', 'Move the greenhouse.', '下雨时改在室内整理种子。']
    ]],
    ['Leo: Our history presentation is too long. The tutor gave us only twelve minutes.\nAnna: Let us keep the map and shorten the introduction. I can replace the list of dates with a timeline.\nLeo: Good. The interview with the shop owner tells the story better than our notes. Can we play it?\nAnna: She agreed to classroom use. I will test the speakers before class. You can prepare a printed copy in case the sound fails.', [
      ['What is the students’ main difficulty?', 'Fitting the presentation into the time allowed.', 'Choosing a historical period.', 'Finding a shop to visit.', 'Printing enough maps.', '演讲限时十二分钟，而原稿太长。'],
      ['What will Anna use instead of a list?', 'A timeline.', 'A photograph.', 'A recording of traffic.', 'A family tree.', 'Anna 提议用时间轴代替日期列表。'],
      ['Who gave permission to play the interview?', 'The shop owner.', 'The tutor.', 'The librarian.', 'The class monitor.', '受访店主同意在课堂上播放采访。'],
      ['Why will Leo prepare a printed copy?', 'As a backup if the audio fails.', 'To display it at the shop.', 'To sell it after class.', 'As a gift for the tutor.', '纸质稿可应对声音设备故障。']
    ]],
    ['I once tried to learn twenty new words every evening. By Friday I had forgotten most of them. Now I choose five words from a text I enjoy. The next day I write a short story using them without looking at my notes. At the weekend I read the original text again. Meeting the words in a meaningful situation helps me remember them.', [
      ['What went wrong with the speaker’s first method?', 'Most words were soon forgotten.', 'The notes were lost.', 'The stories were too long.', 'The books cost too much.', '说话者到星期五就忘记了大部分新词。'],
      ['How does the speaker practise the next day?', 'By writing a story from memory.', 'By copying a dictionary page.', 'By listening to a lecture.', 'By translating the whole text.', '第二天不看笔记，用新词写一则短故事。'],
      ['What helps the speaker remember?', 'Using words in a meaningful context.', 'Learning longer lists.', 'Changing pens often.', 'Avoiding familiar texts.', '结尾强调在有意义的语境中接触词汇。']
    ]],
    ['Our repair group meets in the community hall every month. Visitors bring broken household objects and work beside an experienced volunteer. We ask owners to stay because learning a repair is more valuable than simply receiving a fixed object. We cannot handle gas appliances. There is no fee, but visitors pay for any new parts.', [
      ['Where does the group meet?', 'In a community hall.', 'In a train station.', 'In a factory office.', 'In a private kitchen.', '活动地点是社区礼堂。'],
      ['Why must owners stay?', 'To learn how to repair their objects.', 'To clean the building.', 'To teach the volunteers.', 'To deliver new parts.', '主人留下来与志愿者一起学习维修。'],
      ['What do visitors pay for?', 'New parts when needed.', 'An entrance ticket.', 'The room rental.', 'Every hour of instruction.', '活动免费，但新零件由来访者付费。']
    ]],
    ['When our town planned a walking map, we first asked residents to describe their favourite routes. Older walkers cared more about places to rest than the shortest distance. As a result, the map marks benches as well as street names. Volunteers walked each route twice to check it. Printed maps are kept at the station for visitors whose phones have no signal.', [
      ['Whom did the team consult first?', 'Local residents.', 'Map sellers overseas.', 'Train drivers only.', 'Phone companies.', '团队先向当地居民征集路线。'],
      ['What mattered most to older walkers?', 'Places where they could rest.', 'The fastest possible pace.', 'The busiest shopping streets.', 'The price of a train ticket.', '老年步行者更在乎沿途有没有休息地点。'],
      ['How were the routes checked?', 'Volunteers walked each one twice.', 'Visitors voted online.', 'The station sold trial tickets.', 'A company filmed every house.', '志愿者实地走了每条路线两遍。'],
      ['Why keep paper maps at the station?', 'Some visitors have no phone signal.', 'The station sells phones.', 'All digital maps have errors.', 'Paper maps show train prices.', '纸质地图方便手机没有信号的旅客。']
    ]]
  ];

  const sets = [
    {
      listening: listening1, reading: reading1,
      topic: 'Write an essay about the value of sharing books on campus. Explain your view and support it with an example.',
      outline: '可先说明共享图书的价值，再用一次借阅或交换经历展开，结尾提出让更多学生参与的建议。',
      translation: '许多城市的社区图书馆规模不大，却与居民的日常生活紧密相连。放学后，孩子们可以在那里安静地阅读。周末，志愿者还会组织读书活动，让不同年龄的人分享自己的阅读体验。对不少居民来说，图书馆既是借书的地方，也是认识邻居的场所。',
      reference: 'Many community libraries in cities are small, yet they are closely connected with residents’ daily lives. After school, children can read quietly there. At weekends, volunteers organise reading activities where people of different ages share their experiences. For many residents, the library is both a place to borrow books and a place to get to know their neighbours.'
    },
    {
      listening: listening2, reading: reading2,
      topic: 'Write an essay on how learning a practical skill outside the classroom can benefit college students. Give a specific example.',
      outline: '可选择修车、烹饪等具体技能，说明习得过程，再联系独立生活、协作或解决问题的能力。',
      translation: '近年来，一些社区开设了手工课堂。居民可以跟着有经验的老师学习剪纸、缝纫和简单的木工。孩子们在动手的过程中学会了耐心，年长的居民也有机会分享自己的经验。这些课堂丰富了人们的周末生活，还让邻里关系更加亲密。',
      reference: 'In recent years, some communities have offered craft classes. Residents can learn paper cutting, sewing and basic woodwork from experienced teachers. Children learn to be patient through hands-on activities, while older residents have opportunities to share their experience. These classes enrich people’s weekends and bring neighbours closer together.'
    },
    {
      listening: listening3, reading: reading3,
      topic: 'Write an essay about what students can learn from working with people whose experiences are different from their own.',
      outline: '可描述一次与不同背景同学合作的具体经历，解释交流如何改变原有看法，并总结对后续合作的启示。',
      translation: '在不少中国城市，沿河步道已经成为人们休闲的好去处。清晨，有人在河边慢跑，也有人坐在长椅上欣赏风景。设计步道时，人们越来越重视树荫和休息区。这些简单的设施使老人和孩子也能轻松地享受户外时光。',
      reference: 'In many Chinese cities, riverside paths have become popular places for leisure. In the early morning, some people jog along the river, while others sit on benches and enjoy the view. When designing these paths, people pay increasing attention to shade and rest areas. These simple facilities allow older people and children to enjoy time outdoors with ease.'
    }
  ];

  window.CET_PAPERS = sets.map((set, i) => ({
    id: '202606-' + (i + 1),
    name: '2026年6月英语四级（第' + numerals[i] + '套）',
    batch: '2026年6月', duration: 125, isExample: true,
    sections: [
      {id: 'writing', name: '写作', questions: [
        subjective('writing', '短文写作', set.topic + ' Write at least 120 words but no more than 180 words.',
          set.outline, '写作采用课程预设模拟分。复盘时可检查观点是否清楚、例子是否切题，以及段落之间是否连贯。')
      ]},
      {id: 'listening', name: '听力', questions: listeningQuestions(set.listening, i + 1)},
      {id: 'reading', name: '阅读', questions: readingQuestions(set.reading)},
      {id: 'translation', name: '翻译', questions: [
        subjective('translation', '汉译英', 'Translate the following passage into English.\n\n' + set.translation,
          set.reference, '译文供对照。可检查内容是否完整、时态是否一致、英文表达是否自然。')
      ]}
    ]
  }));
})();
