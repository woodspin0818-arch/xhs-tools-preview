/* eslint-disable no-var */
(function (global) {
  'use strict';

  var TRAIT_META = [
    { key: 'clingy', label: '粘人度', lowPole: '独处回血', highPole: '满格粘人' },
    { key: 'boundary', label: '边界感', lowPole: '熟人免检', highPole: '高边界感' },
    { key: 'spicy', label: '嘴硬度', lowPole: '情绪超稳', highPole: '嘴硬心软' },
    { key: 'nocturnal', label: '夜猫度', lowPole: '早睡养生', highPole: '越夜越嗨' }
  ];

  var QUESTIONS = [
    {
      id: 'q1',
      num: '01',
      topic: '周五夜晚 · 下班回血',
      scene: '忙完一周推开家门，周五晚上没人管你时怎么过？',
      choices: [
        {
          code: 'A',
          title: '静音窝沙发独处',
          text: '手机调静音往沙发一瘫，谁叫都不想出门',
          note: '先把门关严实，安安静静窝一晚，耗掉的电才充得回来。',
          traits: { clingy: -8, boundary: 18, spicy: 4, nocturnal: 14 },
          boost: { blackcat: 3, pallascat: 3, sloth: 2 }
        },
        {
          code: 'B',
          title: '约熟人吃顿热乎饭',
          text: '约熟朋友出去搓一顿，把攒一周的话聊完',
          note: '一见到合拍的熟人，紧绷了一整周的劲儿就全松快了。',
          traits: { clingy: 18, boundary: -12, spicy: 0, nocturnal: -10 },
          boost: { samoyed: 3, goldenretriever: 3, loprabbit: 2 }
        },
        {
          code: 'C',
          title: '先补觉半夜再开机',
          text: '傍晚先补一觉，等半夜静下来再忙自己的',
          note: '白天的热闹都是别人的，夜里亮起小台灯才是你自己的时间。',
          traits: { clingy: 2, boundary: 8, spicy: 6, nocturnal: 20 },
          boost: { ferret: 4, redfox: 2, bordercollie: 2 }
        }
      ]
    },
    {
      id: 'q2',
      num: '02',
      topic: '电梯偶遇 · 社交分寸',
      scene: '等电梯碰见半熟不熟的人没话找话，你一般怎么接？',
      choices: [
        {
          code: 'A',
          title: '礼貌点头悄悄退半步',
          text: '客气笑笑点个头，脚尖后挪盼着快到楼层',
          note: '脸上礼数一点不缺，脚底下已经悄悄划好了舒服的安全线。',
          traits: { clingy: -10, boundary: 20, spicy: 8, nocturnal: 6 },
          boost: { pallascat: 3, blackcat: 2, loprabbit: 2 }
        },
        {
          code: 'B',
          title: '自然接话绝不冷场',
          text: '顺嘴把话头接住，出电梯还能笑着挥挥手',
          note: '哪怕不算太熟，你也总习惯接住话头，不忍心看场面冷掉。',
          traits: { clingy: 16, boundary: -14, spicy: -6, nocturnal: -10 },
          boost: { samoyed: 3, goldenretriever: 2, redfox: 1 }
        },
        {
          code: 'C',
          title: '笑着打哈哈转头就忘',
          text: '接两句玩笑把场子圆过去，出电梯就忘掉',
          note: '场面话随手就能接得漂亮，但心里那扇门可没随便给人留缝。',
          traits: { clingy: 0, boundary: 14, spicy: -4, nocturnal: 8 },
          boost: { redfox: 3, bordercollie: 3, capybara: 2 }
        }
      ]
    },
    {
      id: 'q3',
      num: '03',
      topic: '亲密小摩擦 · 情绪消化',
      scene: '被很在乎的人误会说了重话，你当下第一反应会怎样？',
      choices: [
        {
          code: 'A',
          title: '嘴上先凶心软得快',
          text: '当场忍不住顶两句，对方服个软我马上好',
          note: '嘴上炸毛顶得比谁都快，可对方只要递个台阶，你心软得更快。',
          traits: { clingy: 10, boundary: 2, spicy: 20, nocturnal: 4 },
          boost: { redpanda: 4, shiba: 3 }
        },
        {
          code: 'B',
          title: '嘴硬说没事暗暗等哄',
          text: '嘴上只说没事，转过身不吭声暗暗等来哄',
          note: '越在乎的人面前越说不出重话，全藏在突然安静的背影里了。',
          traits: { clingy: 12, boundary: -6, spicy: 10, nocturnal: 4 },
          boost: { loprabbit: 3, blackcat: 3, goldenretriever: 2 }
        },
        {
          code: 'C',
          title: '先搁一搁冷静再聊',
          text: '气头上不硬吵，先吃饭睡一觉平复了再聊',
          note: '不在气头上争一时输赢，先把情绪放稳了，比吵赢重要得多。',
          traits: { clingy: -8, boundary: 12, spicy: -14, nocturnal: -6 },
          boost: { capybara: 4, bordercollie: 2, sloth: 3 }
        }
      ]
    },
    {
      id: 'q4',
      num: '04',
      topic: '计划突变 · 应对催促',
      scene: '原本约好的安排临时乱了套，旁边人还在催，你会：',
      choices: [
        {
          code: 'A',
          title: '稳住场面重排方案',
          text: '先稳住慌神的人，三两下排出新方案兜底',
          note: '场面越乱脑子反而越清醒，不知不觉又成了那个兜底的人。',
          traits: { clingy: 0, boundary: 14, spicy: 8, nocturnal: 8 },
          boost: { bordercollie: 4, redfox: 2 }
        },
        {
          code: 'B',
          title: '越催越倔按自己路子来',
          text: '越催越不想顺着走，按自己步调换法子办',
          note: '自己熬夜赶工都没怨言，唯独受不了别人站在后头一直催。',
          traits: { clingy: -2, boundary: 12, spicy: 16, nocturnal: 12 },
          boost: { shiba: 4, ferret: 3 }
        },
        {
          code: 'C',
          title: '不慌不忙先安抚大家',
          text: '一点不慌，先劝大家喝口水，总会有办法',
          note: '天又塌不下来，有你稳稳坐在那儿，旁边急躁的人也安心了。',
          traits: { clingy: 8, boundary: -8, spicy: -14, nocturnal: -10 },
          boost: { capybara: 3, sloth: 3, goldenretriever: 2 }
        }
      ]
    },
    {
      id: 'q5',
      num: '05',
      topic: '认定自己人 · 偏爱信号',
      scene: '把一个人划进自己人圈子之后，你最常露出的习惯是？',
      choices: [
        {
          code: 'A',
          title: '嘴上嫌弃顺手带吃的',
          text: '嘴上嫌笨手笨脚，路过好吃的却总惦记带',
          note: '漂亮话一句不肯多讲，偏心全藏在拎回来的吃食里了。',
          traits: { clingy: 6, boundary: 14, spicy: 12, nocturnal: 10 },
          boost: { blackcat: 3, pallascat: 3, redpanda: 3 }
        },
        {
          code: 'B',
          title: '看见小狗晚霞随手发',
          text: '路边碰见小狗或晚霞，第一反应拍下来发',
          note: '生活里冒出一点甜头，第一个想到的就是要分给那个人看。',
          traits: { clingy: 20, boundary: -12, spicy: -2, nocturnal: -6 },
          boost: { samoyed: 3, ferret: 3, loprabbit: 2, goldenretriever: 2 }
        },
        {
          code: 'C',
          title: '同处一室不说话也自在',
          text: '半天不说话也不冷场，各自刷手机很放松',
          note: '不用费劲找话题填满空白，安安静静待着就是最高级的默契。',
          traits: { clingy: -4, boundary: 10, spicy: -10, nocturnal: -2 },
          boost: { sloth: 4, capybara: 3, shiba: 1 }
        }
      ]
    },
    {
      id: 'q6',
      num: '06',
      topic: '朋友受委屈 · 护短方式',
      scene: '要好的朋友受了欺负跑来找你倾诉，你通常会怎么做？',
      choices: [
        {
          code: 'A',
          title: '平时怕事这回先护短',
          text: '自己委屈能忍，朋友被欺负立马帮顶回去',
          note: '平时看着怕麻烦不爱争，真动到你在乎的人，比谁都敢站出来。',
          traits: { clingy: 8, boundary: 14, spicy: 18, nocturnal: 6 },
          boost: { pallascat: 3, shiba: 3, redpanda: 3 }
        },
        {
          code: 'B',
          title: '点顿美食递纸巾陪着',
          text: '先把人叫来吃顿好的，递纸巾陪着缓过来',
          note: '不急着评判谁对谁错，先让对方知道受了委屈随时有人接住。',
          traits: { clingy: 18, boundary: -10, spicy: -6, nocturnal: -8 },
          boost: { goldenretriever: 3, loprabbit: 3, samoyed: 2 }
        },
        {
          code: 'C',
          title: '捋清来龙去脉体面反击',
          text: '帮着捋清前因后果，抓准理亏处漂亮扳回',
          note: '光跟着生闷气可不解恨，帮朋友漂漂亮亮找回场子才算真本事。',
          traits: { clingy: 2, boundary: 16, spicy: 6, nocturnal: 10 },
          boost: { redfox: 4, bordercollie: 3 }
        }
      ]
    },
    {
      id: 'q7',
      num: '07',
      topic: '三天小长假 · 理想角落',
      scene: '突然多出三天没安排的空档，你最想待在什么地方？',
      choices: [
        {
          code: 'A',
          title: '雨夜亮着台灯的窗边',
          text: '雨夜窝在暖黄台灯窗边，安静摆弄小玩意',
          note: '雨声把外头的喧闹一挡，屋里这一小块天地怎么待都不腻。',
          traits: { clingy: 2, boundary: 12, spicy: 4, nocturnal: 20 },
          boost: { ferret: 3, blackcat: 2, redfox: 2 }
        },
        {
          code: 'B',
          title: '晒得到太阳的熟人小院',
          text: '太阳暖洋洋的小院，两三熟人喝茶嗑瓜子',
          note: '有暖烘烘的太阳，有不设防的熟人，慢悠悠晃过一下午就够美了。',
          traits: { clingy: 16, boundary: -12, spicy: -6, nocturnal: -14 },
          boost: { samoyed: 3, goldenretriever: 2, redpanda: 3, loprabbit: 2 }
        },
        {
          code: 'C',
          title: '山里不看表的安静木屋',
          text: '山林边安静的小木屋，关闹钟睡到自然醒',
          note: '关掉闹钟、不看消息，终于不用跟着任何人的时间表赶路了。',
          traits: { clingy: -8, boundary: 14, spicy: -12, nocturnal: -4 },
          boost: { sloth: 3, capybara: 2, pallascat: 2, shiba: 2 }
        }
      ]
    }
  ];

  var ANIMALS = [
    {
      id: 'blackcat',
      code: '第 01 号档案',
      family: 'cat',
      familyLabel: '慢热长情派',
      name: '黑猫系',
      tag: '看着不好惹，熟了其实很记恩',
      pills: ['慢热记恩', '讨厌查岗', '深夜满电'],
      image: './assets/animals/blackcat.webp',
      ideal: { clingy: 42, boundary: 84, spicy: 62, nocturnal: 88 },
      summary: '我不熟的时候看着有点疏离，其实谁真心待我好过一次，能在心里默默记好几年。',
      matchIntro: '不熟时看着有点疏离，其实谁真心待好过一次，就能在心里默默记上好几年。',
      habit: '人多的局待超两小时就想回家；消息不一定秒回，刷到好东西总会顺手转给在乎的人。',
      careGuide: '我不高兴时别追问为什么、别急着评对错。留半小时安静空间，倒杯热饮放手边，我自己就缓过来了。',
      donts: '最烦没打招呼突然查岗，或硬拽我去全是生人的饭局凑热闹。',
      bestMatch: '金毛系',
      bestMatchNote: '接得住我的慢热嘴硬',
      rivalMatch: '边牧系',
      rivalNote: '俩明白人谁也不先亮牌'
    },
    {
      id: 'samoyed',
      code: '第 02 号档案',
      family: 'dog',
      familyLabel: '暖阳直球派',
      name: '萨摩耶系',
      tag: '记吃不记打，给点阳光就能乐一天',
      pills: ['直球热情', '怕被冷落', '一哄就好'],
      image: './assets/animals/samoyed.webp',
      ideal: { clingy: 86, boundary: 42, spicy: 46, nocturnal: 46 },
      summary: '我心里藏不住事，昨天还在叹气，今天跟朋友吃顿好的又能高高兴兴出门。',
      matchIntro: '心里藏不住半点事，哪怕昨天还在叹气，今天约着吃顿好的又能高高兴兴出门。',
      habit: '高兴和委屈全写在脸上；朋友随口提过想吃什么，下次见面我真能大老远拎过去。',
      careGuide: '我看着整天乐呵呵的，其实怕被冷落。发来的闲话认真回两句，夸句“有你在真省心”最管用。',
      donts: '最怕满心欢喜分享日常时，只换来冷冰冰一个“嗯”或已读不回。',
      bestMatch: '卡皮巴拉系',
      bestMatchNote: '一个热场，一个稳接住',
      rivalMatch: '兔狲系',
      rivalNote: '我想热聊，对方想静静'
    },
    {
      id: 'bordercollie',
      code: '第 03 号档案',
      family: 'dog',
      familyLabel: '清醒兜底派',
      name: '边牧系',
      tag: '嘴上不说破，心里早把事盘明白了',
      pills: ['心里有数', '讨厌瞎催', '默默兜底'],
      image: './assets/animals/bordercollie.webp',
      ideal: { clingy: 46, boundary: 82, spicy: 54, nocturnal: 74 },
      summary: '我平时好商好量不显山露水，真遇上急事乱局，往往最快出手把烂摊子理清楚。',
      matchIntro: '平时好商好量不显山露水，真遇上急事乱局，往往最快出手把烂摊子理清楚。',
      habit: '最烦没头没脑的瞎折腾和盘问；习惯顺手帮身边人兜底，累狠了才一声不吭躲起来歇两天。',
      careGuide: '别拿敷衍的客套话安慰我。直接动手帮我分担一件具体麻烦事，或安静陪我待会儿，我心里全懂。',
      donts: '别自己没主意还站旁边瞎指挥，更别拿套路试探我的真心。',
      bestMatch: '赤狐系',
      bestMatchNote: '话不用说透也能秒懂',
      rivalMatch: '黑猫系',
      rivalNote: '互相留三分谁也不先说'
    },
    {
      id: 'capybara',
      code: '第 04 号档案',
      family: 'calm',
      familyLabel: '松弛稳当派',
      name: '卡皮巴拉系',
      tag: '很少跟烂事较劲，天大的事吃完饭再说',
      pills: ['情绪稳当', '翻篇飞快', '不爱被催'],
      image: './assets/animals/capybara.webp',
      ideal: { clingy: 54, boundary: 70, spicy: 18, nocturnal: 46 },
      summary: '我脾气稳当，很少跟人急眼红脸，总把力气省下来留给舒舒服服过日子。',
      matchIntro: '脾气格外稳当，很少跟人急眼红脸，总把力气省下来留给舒舒服服过日子。',
      habit: '跟我吵架很难吵起来，翻篇特别快；往那儿一坐，身边焦躁的人也会跟着松一口气。',
      careGuide: '我平时怎么都好商量，唯独烦没完没了地催。带我去吹吹晚风、晒晒太阳发会儿呆就翻篇了。',
      donts: '别把小事当成天塌下来反复念叨，更别夺命连环催我表态。',
      bestMatch: '萨摩耶系',
      bestMatchNote: '一个稳兜底，一个带气氛',
      rivalMatch: '雪貂系',
      rivalNote: '半夜蹦迪撞上到点养生'
    },
    {
      id: 'redpanda',
      code: '第 05 号档案',
      family: 'night',
      familyLabel: '嘴硬心软派',
      name: '小熊猫系',
      tag: '先虚张声势凶一下，给个台阶马上好',
      pills: ['嘴硬心软', '吃软怕硬', '偏心就甜'],
      image: './assets/animals/redpanda.webp',
      ideal: { clingy: 72, boundary: 54, spicy: 86, nocturnal: 52 },
      summary: '我受了委屈第一反应是先炸毛顶两句，可对方语气一软下来，马上就不好意思再气了。',
      matchIntro: '受了委屈第一反应是先炸毛顶两句，可只要给个台阶软声哄哄，三分钟就消气了。',
      habit: '典型嘴硬心软，明明在乎得不行还要装无所谓；吃软不吃硬，一顿好吃的就能顺平隔夜气。',
      careGuide: '我顶嘴多半是觉得被忽略了。别硬碰硬辩对错，顺着话头哄两句、明着偏心我一回，三分钟就晴。',
      donts: '千万别在我刚炸毛时冷着脸讲大道理，越讲越容易真委屈。',
      bestMatch: '柴犬系',
      bestMatchNote: '俩小倔脾气凑一块合拍',
      rivalMatch: '垂耳兔系',
      rivalNote: '一个炸毛直球，一个闷声等猜'
    },
    {
      id: 'shiba',
      code: '第 06 号档案',
      family: 'dog',
      familyLabel: '主见护短派',
      name: '柴犬系',
      tag: '别人越催越不动，认准的事拉不回',
      pills: ['很有主见', '逆反怕催', '护短第一'],
      image: './assets/animals/shiba.webp',
      ideal: { clingy: 50, boundary: 76, spicy: 82, nocturnal: 64 },
      summary: '我心里很有自己的一套主意，讨厌被人按头安排，认准的路绕点远也得自己走一遍。',
      matchIntro: '心里很有主意，讨厌被人按着头催促安排，认准的事就算绕点远路也要亲自走通。',
      habit: '别人越催我越逆反，自己来了劲能熬通宵；平时看着大大咧咧，护起自家人来寸步不让。',
      careGuide: '别用命令口气跟我说话，换成“这事还得靠你拿主意”来商量；留够做主余地，事反而办得漂亮。',
      donts: '最忌讳拿“别人都这样”来压我，越按头安排越想原地罢工。',
      bestMatch: '小熊猫系',
      bestMatchNote: '闹归闹，关键时站一边',
      rivalMatch: '树懒系',
      rivalNote: '一个想出门，一个只想躺'
    },
    {
      id: 'pallascat',
      code: '第 07 号档案',
      family: 'cat',
      familyLabel: '外冷长情派',
      name: '兔狲系',
      tag: '不熟的时候嫌人吵，认定了比谁都仗义',
      pills: ['外冷内热', '重守分寸', '认定就稳'],
      image: './assets/animals/pallascat.webp',
      ideal: { clingy: 30, boundary: 92, spicy: 78, nocturnal: 72 },
      summary: '我对外常摆着一副不想客套的疏离脸，却把最实在的好全留给了自己圈子里的人。',
      matchIntro: '对外不爱凑热闹客套，分寸感很强，一旦把人划进自己圈子里就比谁都仗义靠谱。',
      habit: '最烦别人不打招呼突然造访或临时改主意；一旦把谁当自己人，外人说半句不好我第一个站出来。',
      careGuide: '走近我要讲分寸，守时、提前打招呼，别在人多时逼我表态。等我熟悉放心了，比谁都靠谱长情。',
      donts: '别刚认识两天就自来熟乱开玩笑，也别突然闯进我的私人领地。',
      bestMatch: '树懒系',
      bestMatchNote: '互不打扰又彼此惦记',
      rivalMatch: '萨摩耶系',
      rivalNote: '一个嫌太闹，一个嫌太冷'
    },
    {
      id: 'goldenretriever',
      code: '第 08 号档案',
      family: 'dog',
      familyLabel: '温柔细心派',
      name: '金毛系',
      tag: '总在照顾别人情绪，委屈常往肚里咽',
      pills: ['心软细心', '报喜藏忧', '需要偏爱'],
      image: './assets/animals/goldenretriever.webp',
      ideal: { clingy: 88, boundary: 36, spicy: 28, nocturnal: 36 },
      summary: '我心软又细心，总能先照顾到桌上不说话的人，却常常忘了先顾好自己。',
      matchIntro: '心软又细心，总能第一时间照顾到身边人的情绪，是相处起来最让人踏实的伙伴。',
      habit: '答应别人的小事总记在心上；真受了委屈也不太会当面翻脸，容易一个人闷着消化。',
      careGuide: '别把我的好脾气当成理所应当。平时多主动问句累不累，遇事坚定站在我这边，我就会觉得很值。',
      donts: '别总让我做那个永远懂事退让的人，心凉攒久了也会悄悄收回热情。',
      bestMatch: '黑猫系',
      bestMatchNote: '热乎劲刚好捂热慢热',
      rivalMatch: '赤狐系',
      rivalNote: '实在人碰上说话留三分'
    },
    {
      id: 'redfox',
      code: '第 09 号档案',
      family: 'night',
      familyLabel: '通透清醒派',
      name: '赤狐系',
      tag: '聊得来也拎得清，热闹里留三分清醒',
      pills: ['通透清醒', '看人很准', '讨厌绑架'],
      image: './assets/animals/redfox.webp',
      ideal: { clingy: 48, boundary: 80, spicy: 52, nocturnal: 80 },
      summary: '我在人堆里大方得体、什么都能聊两句，但心里那条界线一直划得很清楚。',
      matchIntro: '在人堆里大方得体什么都聊得来，同时心里界线清楚，喜欢坦率聪明的来往。',
      habit: '我看人很准，谁真谁假心里门儿清；喜欢坦率敞亮的来往，最烦没边界的情绪消耗。',
      careGuide: '跟我相处留点空间和体面，别查岗也别绕弯子；你待我够坦诚，我自然会把防备放下来。',
      donts: '最反感假客套、翻旧账，还有打着“为你好”旗号的情绪裹挟。',
      bestMatch: '边牧系',
      bestMatchNote: '步调一致，相处不心累',
      rivalMatch: '金毛系',
      rivalNote: '满格直球偶尔接不住'
    },
    {
      id: 'ferret',
      code: '第 10 号档案',
      family: 'night',
      familyLabel: '夜行灵感派',
      name: '雪貂系',
      tag: '白天犯困半夜精神，满脑子新鲜主意',
      pills: ['鬼点子多', '越夜越嗨', '怕守死规'],
      image: './assets/animals/ferret.webp',
      ideal: { clingy: 66, boundary: 58, spicy: 60, nocturnal: 94 },
      summary: '按部就班的事做着做着就容易走神，一碰上好玩的新念头，半夜两点都能爬起来试。',
      matchIntro: '按部就班的事容易走神，一碰上新鲜好玩的点子，半夜两点都能拉着搭子一块去试。',
      habit: '作息常跟着兴致走，三分钟热度有过，但迷上某件事时两眼放光的劲头也藏不住。',
      careGuide: '别拿死板规矩框着我。接住我那些奇奇怪怪的冷笑话，偶尔陪我临时起意疯一回，我就特别开心。',
      donts: '别一上来就泼冷水说“这有什么用”，扫兴比累着我更让人蔫掉。',
      bestMatch: '垂耳兔系',
      bestMatchNote: '一个找乐子，一个捧场',
      rivalMatch: '卡皮巴拉系',
      rivalNote: '折腾半天对方眼皮没抬'
    },
    {
      id: 'sloth',
      code: '第 11 号档案',
      family: 'calm',
      familyLabel: '低耗自在派',
      name: '树懒系',
      tag: '能躺着绝不坐着，只对喜欢的事开机',
      pills: ['低耗养生', '讨厌赶场', '底线清楚'],
      image: './assets/animals/sloth.webp',
      ideal: { clingy: 38, boundary: 78, spicy: 20, nocturnal: 66 },
      summary: '我真不是懒，只是不想把本来就不多的精力耗在没必要的应酬和攀比上。',
      matchIntro: '不是真的懒，只是不愿把宝贵精力耗在客套应酬上，留着跟合拍的人舒舒服服待一块。',
      habit: '能线上说完的事绝不专门跑一趟；平时慢悠悠很好说话，碰到原则底线却半点不含糊。',
      careGuide: '别硬拉我去凑热闹赶场子。周末点顿现成外卖、窝屋里安安静静待一下午，就是最舒服的相处。',
      donts: '最怕大清早打电话叫我出门社交，或把周末排满赶场安排。',
      bestMatch: '兔狲系',
      bestMatchNote: '不用寒暄的舒服搭档',
      rivalMatch: '柴犬系',
      rivalNote: '刚躺舒服就被拽出门'
    },
    {
      id: 'loprabbit',
      code: '第 12 号档案',
      family: 'calm',
      familyLabel: '细腻慢熟派',
      name: '垂耳兔系',
      tag: '嘴上常说我都行，其实很看重对方态度',
      pills: ['心思细腻', '嘴上迁就', '吃踏实感'],
      image: './assets/animals/loprabbit.webp',
      ideal: { clingy: 84, boundary: 56, spicy: 56, nocturnal: 58 },
      summary: '我心思细，别人语气稍微冷一点就能察觉，怕麻烦别人所以总习惯先说“我都行”。',
      matchIntro: '心思格外细腻，怕麻烦别人所以嘴上常先迁就，给足踏实感就会毫无保留地粘着你。',
      habit: '在外头乖巧温和，心里其实装着不少小嘀咕；只有确认对方真不会嫌烦，才会放心粘人。',
      careGuide: '别让我猜来猜去。在乎我就直接说出来，忙完晚回消息顺嘴解释一句，给足踏实感就全顺毛了。',
      donts: '最怕忽冷忽热吊着不说清楚，一点风吹草动就容易自己胡思乱想。',
      bestMatch: '雪貂系',
      bestMatchNote: '带我放下拘束找乐子',
      rivalMatch: '小熊猫系',
      rivalNote: '一个急着要哄，一个憋着不说'
    }
  ];

  // Canonical 5-card showcase order on Q1 (Top center = Red Fox!)
  var SHOWCASE_IDS = ['blackcat', 'goldenretriever', 'redfox', 'capybara', 'loprabbit'];

  function clampStat(val) {
    var curved = val > 80 ? 80 + (val - 80) * 0.46 : val < 28 ? 28 - (28 - val) * 0.5 : val;
    return Math.max(18, Math.min(96, Math.round(curved)));
  }

  function traitToDots(val) {
    var n = Math.round((Number(val) || 50) / 20);
    return Math.max(1, Math.min(5, n));
  }

  function traitToPhrase(key, val) {
    var v = Number(val) || 50;
    if (key === 'clingy') {
      if (v >= 76) return '满格粘人';
      if (v >= 56) return '熟人限定';
      if (v >= 42) return '看人下菜';
      return '独处回血';
    }
    if (key === 'boundary') {
      if (v >= 80) return '高边界感';
      if (v >= 62) return '留白舒服';
      if (v >= 45) return '温和有度';
      return '熟人免检';
    }
    if (key === 'spicy') {
      if (v >= 76) return '嘴硬心软';
      if (v >= 54) return '吃软怕硬';
      if (v >= 34) return '好商好量';
      return '情绪超稳';
    }
    if (v >= 80) return '越夜越嗨';
    if (v >= 62) return '深夜满电';
    if (v >= 46) return '随兴作息';
    return '早睡养生';
  }

  function computeTraits(answers) {
    var base = { clingy: 44, boundary: 48, spicy: 46, nocturnal: 52 };
    for (var i = 0; i < QUESTIONS.length; i++) {
      var q = QUESTIONS[i];
      var pickedCode = answers[q.id];
      if (!pickedCode) continue;
      for (var j = 0; j < q.choices.length; j++) {
        var c = q.choices[j];
        if (c.code === pickedCode) {
          base.clingy += c.traits.clingy * 0.66;
          base.boundary += c.traits.boundary * 0.66;
          base.spicy += c.traits.spicy * 0.66;
          base.nocturnal += c.traits.nocturnal * 0.66;
          break;
        }
      }
    }
    return {
      clingy: clampStat(base.clingy),
      boundary: clampStat(base.boundary),
      spicy: clampStat(base.spicy),
      nocturnal: clampStat(base.nocturnal)
    };
  }

  function rankCandidates(answers) {
    var traits = computeTraits(answers);
    var boosts = {};
    for (var i = 0; i < QUESTIONS.length; i++) {
      var q = QUESTIONS[i];
      var code = answers[q.id];
      if (!code) continue;
      for (var j = 0; j < q.choices.length; j++) {
        var ch = q.choices[j];
        if (ch.code === code && ch.boost) {
          var keys = Object.keys(ch.boost);
          for (var k = 0; k < keys.length; k++) {
            var id = keys[k];
            boosts[id] = (boosts[id] || 0) + ch.boost[id];
          }
        }
      }
    }

    var scored = [];
    for (var a = 0; a < ANIMALS.length; a++) {
      var candidate = ANIMALS[a];
      var dist =
        Math.abs(traits.clingy - candidate.ideal.clingy) * 0.9 +
        Math.abs(traits.boundary - candidate.ideal.boundary) * 0.9 +
        Math.abs(traits.spicy - candidate.ideal.spicy) * 0.95 +
        Math.abs(traits.nocturnal - candidate.ideal.nocturnal) * 0.9;
      var boostScore = (boosts[candidate.id] || 0) * 14;
      scored.push({
        animal: candidate,
        score: boostScore - dist
      });
    }

    scored.sort(function (x, y) {
      return y.score - x.score;
    });

    return {
      ranked: scored,
      traits: traits
    };
  }

  function resolveAnimal(answers) {
    var res = rankCandidates(answers);
    var best = res.ranked[0].animal;
    var matchAnimal = ANIMALS[0];
    for (var m = 0; m < ANIMALS.length; m++) {
      if (ANIMALS[m].name === best.bestMatch) {
        matchAnimal = ANIMALS[m];
        break;
      }
    }

    return {
      animal: best,
      matchAnimal: matchAnimal,
      traits: res.traits
    };
  }

  global.ANIMAL_DATA = {
    TRAIT_META: TRAIT_META,
    SHOWCASE_IDS: SHOWCASE_IDS,
    QUESTIONS: QUESTIONS,
    ANIMALS: ANIMALS,
    traitToDots: traitToDots,
    traitToPhrase: traitToPhrase,
    computeTraits: computeTraits,
    rankCandidates: rankCandidates,
    resolveAnimal: resolveAnimal
  };
})(window);
