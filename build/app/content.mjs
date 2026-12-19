export const GRID_SIZE = 6;
export const START_X = 2;
export const START_Y = 2;
export const START_ROOM_ID = "foyer";

export const DIRS = {
  N: { bit: 1, dx: 0, dy: -1, opposite: "S", label: "北" },
  E: { bit: 2, dx: 1, dy: 0, opposite: "W", label: "东" },
  S: { bit: 4, dx: 0, dy: 1, opposite: "N", label: "南" },
  W: { bit: 8, dx: -1, dy: 0, opposite: "E", label: "西" },
};

export const DIR_ORDER = ["N", "E", "S", "W"];

export const TRAITS = {
  might: { label: "力量", short: "力", icon: "sword" },
  speed: { label: "速度", short: "速", icon: "wing" },
  sanity: { label: "理智", short: "智", icon: "eye" },
  knowledge: { label: "感知", short: "感", icon: "spark" },
};

export const HEROES = [
  {
    id: "architect",
    name: "林砚",
    title: "失约的建筑师",
    sigil: "砚",
    color: "#d4a64a",
    bio: "他曾为这座宅邸画过一张不存在的侧翼图纸。",
    traits: { might: 3, speed: 3, sanity: 4, knowledge: 4 },
  },
  {
    id: "doctor",
    name: "苏遥",
    title: "急诊科医生",
    sigil: "遥",
    color: "#d76a5a",
    bio: "她相信所有幻觉都有脉搏，只是有时不在人身上。",
    traits: { might: 3, speed: 3, sanity: 4, knowledge: 3 },
  },
  {
    id: "reporter",
    name: "顾川",
    title: "调查记者",
    sigil: "川",
    color: "#6ea798",
    bio: "为了追一篇失踪案报道，他把录音笔留在了门外。",
    traits: { might: 2, speed: 4, sanity: 3, knowledge: 4 },
  },
  {
    id: "restorer",
    name: "叶澄",
    title: "古物修复师",
    sigil: "澄",
    color: "#8e8bc7",
    bio: "她认得宅里每一道裂纹，却想不起自己何时来过。",
    traits: { might: 2, speed: 3, sanity: 4, knowledge: 4 },
  },
  {
    id: "guard",
    name: "唐雾",
    title: "夜班保安",
    sigil: "雾",
    color: "#c17a45",
    bio: "值过太多空楼夜班，他本来不信这栋房子会呼吸。",
    traits: { might: 4, speed: 3, sanity: 3, knowledge: 3 },
  },
  {
    id: "medium",
    name: "白榆",
    title: "街头灵媒",
    sigil: "榆",
    color: "#65a8c7",
    bio: "她听见宅邸在数数，从一数到七，又从头开始。",
    traits: { might: 2, speed: 3, sanity: 5, knowledge: 3 },
  },
];

export const START_ROOM = {
  id: "foyer",
  name: "雾门厅",
  subtitle: "一切回声的起点",
  symbol: "start",
  doors: 15,
};

export const ROOMS = [
  { id: "gallery", name: "长廊画廊", subtitle: "画中人背对着你", symbol: "event", doors: 7 },
  { id: "kitchen", name: "冷灶厨房", subtitle: "炉灰仍是温的", symbol: "item", doors: 15 },
  { id: "dining", name: "长桌餐厅", subtitle: "第七副餐具已摆好", symbol: "event", doors: 11 },
  { id: "music", name: "八音琴房", subtitle: "无人弹奏的摇篮曲", symbol: "omen", doors: 3 },
  { id: "library", name: "禁书藏书室", subtitle: "书脊像一排闭上的眼", symbol: "omen", doors: 15 },
  { id: "study", name: "测绘书房", subtitle: "地图多画了一扇门", symbol: "item", doors: 3 },
  { id: "conservatory", name: "倒生温室", subtitle: "藤蔓朝地心生长", symbol: "event", doors: 13 },
  { id: "chapel", name: "无像礼拜堂", subtitle: "烛火都朝同一处倾斜", symbol: "ritual", doors: 7 },
  { id: "armory", name: "旧兵器室", subtitle: "每把刀都少一道缺口", symbol: "item", doors: 11 },
  { id: "cellar", name: "酒窖", subtitle: "木桶里传来潮声", symbol: "event", doors: 13 },
  { id: "laundry", name: "雾湿洗衣房", subtitle: "水滴逆着墙面爬升", symbol: "item", doors: 9 },
  { id: "servants", name: "佣人房", subtitle: "床铺按身高排得整齐", symbol: "event", doors: 5 },
  { id: "nursery", name: "育儿室", subtitle: "木马停在半圈", symbol: "omen", doors: 7 },
  { id: "attic", name: "低矮阁楼", subtitle: "梁上刻满陌生名字", symbol: "omen", doors: 5 },
  { id: "belfry", name: "哑钟塔", subtitle: "钟舌被布条缠紧", symbol: "ritual", doors: 9 },
  { id: "observatory", name: "观星台", subtitle: "星图上没有今晚的月亮", symbol: "ritual", doors: 3 },
  { id: "boiler", name: "锅炉间", subtitle: "铁腹里有人低声计数", symbol: "event", doors: 9 },
  { id: "tunnel", name: "地下甬道", subtitle: "脚印只有去的方向", symbol: "event", doors: 13 },
  { id: "crypt", name: "无名墓窖", subtitle: "空棺盖留着一道缝", symbol: "omen", doors: 5 },
  { id: "trophy", name: "标本陈列室", subtitle: "鹿眼跟着光转动", symbol: "event", doors: 11 },
  { id: "ballroom", name: "褪色舞厅", subtitle: "地板仍记得舞步", symbol: "omen", doors: 7 },
  { id: "pharmacy", name: "旧药剂室", subtitle: "药瓶标签写着你的名字", symbol: "item", doors: 9 },
  { id: "workshop", name: "机关工匠坊", subtitle: "齿轮之间夹着一缕头发", symbol: "item", doors: 3 },
  { id: "garden", name: "室内中庭", subtitle: "雨从下往上落", symbol: "event", doors: 13 },
  { id: "gatehouse", name: "铁栅门房", subtitle: "钥匙挂在门的内侧", symbol: "item", doors: 6 },
  { id: "well", name: "封口古井", subtitle: "井绳绷得笔直", symbol: "omen", doors: 9 },
  { id: "mirrors", name: "镜厅", subtitle: "每面镜子慢半拍", symbol: "omen", doors: 7 },
  { id: "organ", name: "管风琴廊", subtitle: "琴管里灌满夜风", symbol: "ritual", doors: 10 },
  { id: "starmap", name: "星图室", subtitle: "十二颗星被红线相连", symbol: "ritual", doors: 7 },
  { id: "candles", name: "蜡泪室", subtitle: "烛芯全被剪成两截", symbol: "item", doors: 9 },
];

export const ITEMS = [
  {
    id: "crowbar",
    name: "黑铁撬棍",
    icon: "crowbar",
    description: "沉重、可靠，而且足够长。力量检定 +1 骰。",
    bonus: { might: 1 },
  },
  {
    id: "lantern",
    name: "六角提灯",
    icon: "lantern",
    description: "黄铜灯罩把雾切成六块。感知检定 +1 骰。",
    bonus: { knowledge: 1 },
  },
  {
    id: "diary",
    name: "缺页日记",
    icon: "book",
    description: "缺页处记着宅邸的暗门。感知检定 +1 骰。",
    bonus: { knowledge: 1 },
  },
  {
    id: "watch",
    name: "停摆怀表",
    icon: "watch",
    description: "指针总在危险前颤一下。速度检定 +1 骰。",
    bonus: { speed: 1 },
  },
  {
    id: "charm",
    name: "猎户护符",
    icon: "charm",
    description: "骨片被猎人的旧绳缠住。力量检定 +1 骰。",
    bonus: { might: 1 },
  },
  {
    id: "candles",
    name: "白蜡烛",
    icon: "candle",
    description: "火苗不摇，心绪便不散。理智检定 +1 骰。",
    bonus: { sanity: 1 },
  },
  {
    id: "coin",
    name: "双面银币",
    icon: "coin",
    description: "两面都是正面。速度检定 +1 骰。",
    bonus: { speed: 1 },
  },
  {
    id: "compass",
    name: "逆磁罗盘",
    icon: "compass",
    description: "它不指北，只指向最可疑之处。感知检定 +1 骰。",
    bonus: { knowledge: 1 },
  },
  {
    id: "salts",
    name: "嗅盐",
    icon: "vial",
    description: "消耗：恢复 2 点理智。",
    consumable: { trait: "sanity", amount: 2 },
  },
  {
    id: "bandage",
    name: "加压绷带",
    icon: "bandage",
    description: "消耗：恢复 2 点力量。",
    consumable: { trait: "might", amount: 2 },
  },
  {
    id: "tea",
    name: "提神浓茶",
    icon: "cup",
    description: "消耗：恢复 2 点速度。",
    consumable: { trait: "speed", amount: 2 },
  },
  {
    id: "tonic",
    name: "醒神酊剂",
    icon: "flask",
    description: "消耗：恢复 2 点感知。",
    consumable: { trait: "knowledge", amount: 2 },
  },
];

export const OMENS = [
  {
    id: "musicbox",
    name: "倒转八音盒",
    icon: "music",
    lore: "发条越拧越松，曲子却越奏越长。",
  },
  {
    id: "portrait",
    name: "空框肖像",
    icon: "frame",
    lore: "画布上只剩一道人影，正站在你身后。",
  },
  {
    id: "doll",
    name: "无面布偶",
    icon: "doll",
    lore: "它衣服上的灰，和阁楼地板一模一样。",
  },
  {
    id: "raven",
    name: "青铜渡鸦",
    icon: "bird",
    lore: "它的眼珠温热，像刚见过什么。",
  },
  {
    id: "blackbook",
    name: "黑皮名册",
    icon: "book",
    lore: "所有人的名字都在末页，墨迹尚未干。",
  },
  {
    id: "ring",
    name: "生苔婚戒",
    icon: "ring",
    lore: "戒圈内侧刻着“第七夜”。",
  },
  {
    id: "hourglass",
    name: "漏沙沙漏",
    icon: "hourglass",
    lore: "沙粒向上流，底部的沙却越积越多。",
  },
  {
    id: "key",
    name: "无齿铜钥",
    icon: "key",
    lore: "它打不开任何门，却让走廊尽头的门自己开了。",
  },
];

export const EVENTS = [
  {
    id: "whisper-wall",
    title: "墙里的低语",
    flavor: "你靠近墙面，听见有人用你的声音数着脚步。",
    choices: [
      {
        id: "listen",
        label: "贴近墙壁，辨清它在数什么",
        check: { trait: "sanity", difficulty: 3 },
        success: {
          text: "低语漏出一个房名，你从墙缝摸到一件旧物。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "那个声音忽然改口，开始数你的心跳。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
      {
        id: "knock",
        label: "敲三下墙，等它回应",
        check: { trait: "knowledge", difficulty: 3 },
        success: {
          text: "墙后传来齿轮轻响，一条暗格吐出一件道具。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "墙也敲了三下。你确定自己刚才没有抬手。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
    ],
  },
  {
    id: "cold-fire",
    title: "冷焰",
    flavor: "壁炉没有柴，却燃着一团不发热的蓝火。",
    choices: [
      {
        id: "warm",
        label: "把手伸近火焰取暖",
        check: { trait: "sanity", difficulty: 2 },
        success: {
          text: "寒意退去，你僵硬的四肢重新听使唤。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "蓝火顺着指尖钻进骨头，你猛地抽回手。",
          effects: [{ type: "trait", trait: "speed", delta: -1 }],
        },
      },
      {
        id: "stoke",
        label: "拨开灰烬，看看炉底",
        check: { trait: "knowledge", difficulty: 3 },
        success: {
          text: "灰下压着一件尚未烧毁的小东西。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "灰烬里有一串刚踩出的脚印，通向你的鞋底。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
    ],
  },
  {
    id: "moving-floor",
    title: "地板的呼吸",
    flavor: "木板像胸腔一样缓慢起伏，门框正在离你远去。",
    choices: [
      {
        id: "run",
        label: "看准节奏，一口气冲过去",
        check: { trait: "speed", difficulty: 3 },
        success: {
          text: "你在木板合拢前脱身，只蹭破了手肘。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "一步踏空，木板咬住了你的小腿。",
          effects: [{ type: "trait", trait: "speed", delta: -1 }],
        },
      },
      {
        id: "step",
        label: "俯身寻找不会下沉的木板",
        check: { trait: "knowledge", difficulty: 3 },
        success: {
          text: "你踩着钉子排成的路线离开，还捡到掉在缝里的物件。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "你看懂规律时，地板已把你送回了门厅。",
          effects: [{ type: "moveToStart" }],
        },
      },
    ],
  },
  {
    id: "faceless-guest",
    title: "无面来客",
    flavor: "一位穿礼服的客人站在门边，等你先开口。",
    choices: [
      {
        id: "greet",
        label: "礼貌问候，观察他的领结",
        check: { trait: "knowledge", difficulty: 3 },
        success: {
          text: "领结别针里藏着宅邸的旧钥匙，他默默递给了你。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "他向你鞠躬，脸的位置像水面一样泛起涟漪。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
      {
        id: "push",
        label: "侧身挤过去，不与他纠缠",
        check: { trait: "speed", difficulty: 2 },
        success: {
          text: "你从门缝穿过，心跳很快，但毫发无伤。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "他的袖口勾住你，冰凉力道把你甩向墙角。",
          effects: [{ type: "trait", trait: "might", delta: -1 }],
        },
      },
    ],
  },
  {
    id: "mirror-step",
    title: "慢半拍的倒影",
    flavor: "镜子里的你先停下，现实中的你才迈出下一步。",
    choices: [
      {
        id: "stare",
        label: "盯住倒影，抢回自己的节奏",
        check: { trait: "sanity", difficulty: 3 },
        success: {
          text: "倒影眨了眨眼，镜框后掉出一件小物。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "倒影做了个你没做的动作：它把手指竖在唇前。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
      {
        id: "cover",
        label: "用布盖住镜面",
        check: { trait: "speed", difficulty: 2 },
        success: {
          text: "镜面暗下去的一刻，你终于能顺畅呼吸。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "布滑落在地，镜中的房间比这里多出一扇门。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
    ],
  },
  {
    id: "rain-inside",
    title: "室内骤雨",
    flavor: "雨只下在房间中央，地上的水洼却映不出屋顶。",
    choices: [
      {
        id: "wash",
        label: "用雨水洗去脸上的疲倦",
        check: { trait: "sanity", difficulty: 2 },
        success: {
          text: "雨滴带着松木气味，你的思绪重新清晰。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "水洼里的倒影没有跟着你抬头。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
      {
        id: "search",
        label: "趁水还没漫开，摸一摸雨幕",
        check: { trait: "knowledge", difficulty: 3 },
        success: {
          text: "雨幕后藏着干燥的壁龛，里面躺着一件物品。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "你的手穿过雨幕，被另一只湿冷的手握了一下。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
    ],
  },
  {
    id: "count-the-stairs",
    title: "多出来的台阶",
    flavor: "门后只有三级台阶，可你每数一次，答案都不一样。",
    choices: [
      {
        id: "count",
        label: "闭上眼，用手数完所有台阶",
        check: { trait: "knowledge", difficulty: 3 },
        success: {
          text: "你摸到阶沿刻着的记号，顺着记号找到一件东西。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "你又多数出一级，那级台阶上留着一枚湿脚印。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
      {
        id: "leap",
        label: "不再数，直接跃过台阶",
        check: { trait: "might", difficulty: 3 },
        success: {
          text: "你稳稳落地，惊魂未定却找回了力气。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "脚踝一扭，你踉跄着撞在门框上。",
          effects: [{ type: "trait", trait: "might", delta: -1 }],
        },
      },
    ],
  },
  {
    id: "old-radio",
    title: "没有电源的收音机",
    flavor: "旋钮自己转向一个不存在的频道，播报起你的童年。",
    choices: [
      {
        id: "tune",
        label: "微调旋钮，听清下一段播报",
        check: { trait: "knowledge", difficulty: 3 },
        success: {
          text: "播报说出一件你丢失已久的东西的方位。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "播音员停顿片刻，叫出了你从不愿提起的乳名。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
      {
        id: "smash",
        label: "拔掉旋钮，让它闭嘴",
        check: { trait: "might", difficulty: 2 },
        success: {
          text: "电流声戛然而止，你终于能松开咬紧的牙。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "旋钮纹丝不动，你的手掌却被电流烫得一缩。",
          effects: [{ type: "trait", trait: "might", delta: -1 }],
        },
      },
    ],
  },
  {
    id: "red-thread",
    title: "红线",
    flavor: "一根红线从门把延伸进黑暗，轻轻绷紧，像在等你握住。",
    choices: [
      {
        id: "follow",
        label: "顺着红线向前摸",
        check: { trait: "knowledge", difficulty: 2 },
        success: {
          text: "线头系着一件被遗落的物品。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "红线另一头突然收紧，把你拽得撞上门板。",
          effects: [{ type: "trait", trait: "speed", delta: -1 }],
        },
      },
      {
        id: "cut",
        label: "用门缝夹断红线",
        check: { trait: "might", difficulty: 3 },
        success: {
          text: "线断时，屋里某处传来极轻的叹息。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "断开的线像活物一样缠住手腕，勒出一道红痕。",
          effects: [{ type: "trait", trait: "might", delta: -1 }],
        },
      },
    ],
  },
  {
    id: "fog-touch",
    title: "雾的手",
    flavor: "一团雾伸出五指，轻轻搭上你的肩。",
    choices: [
      {
        id: "hold",
        label: "屏住呼吸，不回头",
        check: { trait: "sanity", difficulty: 3 },
        success: {
          text: "雾手散开，留下一点冰凉的清醒。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "雾贴在你耳边，说出了一个确定会发生的坏消息。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
      {
        id: "grab",
        label: "反手抓住它",
        check: { trait: "might", difficulty: 3 },
        success: {
          text: "雾在你掌中凝成一小块冰，冰里封着某件旧物。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "你的手穿了过去，寒意却留在骨节里。",
          effects: [{ type: "trait", trait: "might", delta: -1 }],
        },
      },
    ],
  },
  {
    id: "clock-stops",
    title: "所有钟同时停了",
    flavor: "钟摆停在半空，只有你的呼吸还在计时。",
    choices: [
      {
        id: "wind",
        label: "取下最近的一座钟，替它上弦",
        check: { trait: "knowledge", difficulty: 3 },
        success: {
          text: "发条盒弹开，里面藏着一件被当作配重的小物。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "你碰到钟壳的瞬间，所有钟一起快速倒转。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
      {
        id: "rest",
        label: "在静止的钟声里喘口气",
        check: { trait: "sanity", difficulty: 2 },
        success: {
          text: "时间重新流动时，你的伤口已不那么疼。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "只有你被留在那一秒里，胸口闷得发慌。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
    ],
  },
  {
    id: "borrowed-name",
    title: "借名",
    flavor: "门牌上写着你的名字，字迹却像你小时候。",
    choices: [
      {
        id: "erase",
        label: "用袖口把名字擦掉",
        check: { trait: "might", difficulty: 2 },
        success: {
          text: "墨迹抹去后，门后掉下一件不属于宅邸的东西。",
          effects: [{ type: "drawItem", count: 1 }],
        },
        fail: {
          text: "名字被擦淡了，你的记忆也跟着缺了一角。",
          effects: [{ type: "trait", trait: "sanity", delta: -1 }],
        },
      },
      {
        id: "answer",
        label: "应一声，看看谁会回应",
        check: { trait: "knowledge", difficulty: 3 },
        success: {
          text: "黑暗里有人替你应了第二声，门锁随之弹开。",
          effects: [{ type: "healLowest", amount: 1 }],
        },
        fail: {
          text: "回应你的是自己的声音，从门内传来。",
          effects: [{ type: "moveToStart" }],
        },
      },
    ],
  },
];

export const HAUNTS = {
  crimson: {
    id: "crimson",
    name: "猩红誓约",
    subtitle: "有人要在宅邸醒来前，先替它写完名字。",
    traitorGoal: "在预兆房间留下 3 道咒印，或击败全部英雄。",
    heroGoal: "在预兆房间收集 3 枚晨星，再回门厅完成封印；也可击败背叛者。",
    steps: [
      "背叛者在任意“预兆”房间执行“刻下咒印”，感知难度 3。",
      "英雄在任意“预兆”房间执行“收集晨星”，感知难度 2，最多 3 枚。",
      "集齐 3 枚后回到门厅，执行“完成封印”，感知难度 3。",
    ],
  },
  bell: {
    id: "bell",
    name: "无声丧钟",
    subtitle: "钟舌被裹住了，可钟声仍在一轮轮逼近。",
    traitorGoal: "撑过 6 个完整闹鬼回合，或击败全部英雄。",
    heroGoal: "在仪式房间取得 3 枚镇魂钉，再与背叛者同房完成“镇魂”；也可击败背叛者。",
    steps: [
      "英雄在任意“仪式”房间执行“钉入镇魂钉”，感知难度 3，最多 3 枚。",
      "取得 3 枚后，与背叛者处于同一房间时执行“镇魂”，感知难度 4。",
      "背叛者可执行“隐入暗处”自保：速度难度 2，成功恢复 1 点最低受损属性。",
    ],
  },
};
