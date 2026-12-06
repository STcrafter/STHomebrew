import allSubclasses from './subclasses.js';
import { progressions } from './progression.js';

const classes = [
  {
    "id": "class-dancer",
    "name": "Dancer",
    "description": "Masters of movement, Dancers leverage their unearthly grace and charm to glide unfettered through the battlefield. Dance isn't merely a combination of rhythm and footwork—it is a Dancer's intrinsic expression, embodying a magic all its own. When a Dancer enters their flow state, they bound past lethal strikes and strike with a dramatic flourish, felling foes with a tempo that is at once elegant and fearsome.",
    "primary_ability": "Dexterity and Charisma",
    "saving_throws": [
      "Dexterity",
      "Charisma"
    ],
    "columns": [
      {
        "key": "dances",
        "label": "Танцы",
        "group": "Танец"
      },
      {
        "key": "dance_die",
        "label": "Кость танца",
        "group": "Танец"
      }
    ],
    "proficiencies": {
      "armor": [
        "Light armor"
      ],
      "weapons": [
        "Simple weapons",
        "Martial weapons that have the Finesse or Light property"
      ],
      "tools": [],
      "saving_throws": [
        "Dexterity",
        "Charisma"
      ],
      "skills": {
        "choices": 2,
        "options": [
          "Acrobatics",
          "Deception",
          "Insight",
          "Performance",
          "Persuasion",
          "Sleight of Hand",
          "Stealth"
        ]
      }
    },
    "equipment": {
      "choices": [
        {
          "a": [
            "Studded Leather Armor",
            "3 Daggers",
            "4 Darts",
            "Whip",
            "Explorer's Pack"
          ],
          "b": [
            "12 GP"
          ]
        }
      ],
      "gold": "2к4 × 10"
    },
    "features": [
      {
        "level": 1,
        "name": "Dervish Fighting",
        "description": "Your graceful movements and skill with nimble weapons grant you the following benefits.\n\nDeadly D4s. Whenever you roll damage with a weapon that deals 1d4 or 1d6 damage or an Unarmed Strike, you can deal 2d4 damage instead.\n\nExtra Finesse Weapons. While wielding a weapon that deals 1d4 or 1d6 damage, it has the Finesse property for you.",
        "id": "dancer-dervish-fighting",
        "optional": false
      },
      {
        "level": 1,
        "name": "Unarmored Defense",
        "description": "While you aren't wearing armor or wielding a Shield, your base Armor Class equals 10 plus your Dexterity and Charisma modifiers.",
        "id": "dancer-unarmored-defense",
        "optional": false
      },
      {
        "level": 1,
        "name": "Weapon Mastery",
        "description": "Your training with weapons allows you to use the mastery properties of two kinds of weapons of your choice with which you have proficiency, such as Daggers and Hand Crossbows. Whenever you finish a Long Rest, you can change the kinds of weapons you chose.",
        "id": "dancer-weapon-mastery",
        "optional": false
      },
      {
        "level": 2,
        "name": "Dance",
        "description": "You can enter a flow state of Dance as a Bonus Action if you aren't wearing Heavy armor. Your Dance lasts for 1 minute, or until you have the Incapacitated condition, your Speed is 0, or you choose to stop dancing (no action required).\n\nYou can begin your Dance a number of times shown for your Dancer level in the Dances column of the Dancer features table. You regain one expended use when you finish a Short Rest, and you regain all expended uses when you finish a Long Rest.\n\nDance Die. Your dancing prowess is represented by a Dance Die, which is a d4. This die changes when you reach certain Dancer levels, as shown in the Dance Die column of the Dancer Features table.\n\nGraceful Dodge. If a creature you can see hits you with an attack while your Dance is active, you can roll your Dance Die and add it to your Armor Class against this attack, potentially causing the attack to miss you.",
        "id": "dancer-dance",
        "optional": false
      },
      {
        "level": 2,
        "name": "Dance Styles",
        "description": "When you begin your Dance, choose one of the following Dance Styles. You gain the benefits of this style until your Dance ends or you switch to another one as a Bonus Action.\n\nAgile Movement. Your movement doesn't provoke Opportunity Attacks.\n\nElegant Form. When you fail a Dexterity or Charisma check or a saving throw with any ability, you can add your Dance Die to the roll, potentially turning the failure into a success.\n\nRetaliatory Swipe. Whenever a creature within 5 feet of you hits you with a melee attack roll, the attacker takes damage equal to two rolls of your Dance Die. This damage is the same type dealt by a weapon you're holding or your Unarmed Strike.\n\nSpinning Shot. You can add your Dance Die to ranged attack rolls you make with weapons.",
        "id": "dancer-dance-styles",
        "optional": false
      },
      {
        "level": 2,
        "name": "Nimble Start",
        "description": "Attacks against you during the first round of combat have Disadvantage.",
        "id": "dancer-nimble-start",
        "optional": false
      },
      {
        "level": 3,
        "name": "Dancer Subclass",
        "description": "You gain a Dancer subclass of your choice. A subclass is a specialization that grants you features at certain Dancer levels. For the rest of your career, you gain each of your subclass's features that are of your Dancer level or lower.",
        "id": "dancer-dancer-subclass",
        "optional": false
      },
      {
        "level": 3,
        "name": "Fast Movement",
        "description": "Your Speed increases by 10 feet while you aren't wearing Heavy armor.",
        "id": "dancer-fast-movement",
        "optional": false
      },
      {
        "id": "dancer-ability-score-improvement-4",
        "level": 4,
        "ref": "ability-score-improvement",
        "optional": false
      },
      {
        "level": 5,
        "name": "Extra Attack",
        "description": "You can attack twice instead of once whenever you take the Attack action on your turn.",
        "id": "dancer-extra-attack",
        "optional": false
      },
      {
        "level": 5,
        "name": "Three-Target Extra Attack",
        "description": "When you take the Attack action on your turn, you can attack three times if all of your attacks are against different targets.",
        "id": "dancer-three-target-extra-attack",
        "optional": false
      },
      {
        "id": "dancer-subclass-feature-6",
        "level": 6,
        "ref": "subclass-feature",
        "optional": false
      },
      {
        "level": 7,
        "name": "Evasion",
        "description": "You can nimbly dodge out of the way of certain dangers. When you're subjected to an effect that allows you to make a Dexterity saving throw to take only half damage, you instead take no damage if you succeed on the saving throw and only half damage if you fail. You can't use this feature if you have the Incapacitated condition.",
        "id": "dancer-evasion",
        "optional": false
      },
      {
        "id": "dancer-ability-score-improvement-8",
        "level": 8,
        "ref": "ability-score-improvement",
        "optional": false
      },
      {
        "level": 9,
        "name": "Heroic Dance",
        "description": "When you begin your Dance, you can give yourself Heroic Inspiration if you don't have it.",
        "id": "dancer-heroic-dance",
        "optional": false
      },
      {
        "id": "dancer-subclass-feature-10",
        "level": 10,
        "ref": "subclass-feature",
        "optional": false
      },
      {
        "level": 11,
        "name": "Four-Target Extra Attack",
        "description": "When you take the Attack action on your turn, you can attack four times if all of your attacks are against different targets.",
        "id": "dancer-four-target-extra-attack",
        "optional": false
      },
      {
        "level": 11,
        "name": "Graceful Retaliation",
        "description": "When a creature you can see within 30 feet of yourself hits or misses you with an attack roll, you can take a Reaction to make one attack against that creature, using a weapon with the Light or Finesse property or an Unarmed Strike. Your attack follows the triggering attack and its effects.",
        "id": "dancer-graceful-retaliation",
        "optional": false
      },
      {
        "id": "dancer-ability-score-improvement-12",
        "level": 12,
        "ref": "ability-score-improvement",
        "optional": false
      },
      {
        "level": 13,
        "name": "Freestyle",
        "description": "When you begin your Dance, you can choose two Dance Styles instead of one. You can change one style at a time as a Bonus Action.",
        "id": "dancer-freestyle",
        "optional": false
      },
      {
        "id": "dancer-subclass-feature-14",
        "level": 14,
        "ref": "subclass-feature",
        "optional": false
      },
      {
        "level": 15,
        "name": "Fierce Start",
        "description": "Whenever you deal damage to a creature with a weapon or Unarmed Strike on the first round of combat, you can add your Charisma modifier to the damage roll.",
        "id": "dancer-fierce-start",
        "optional": false
      },
      {
        "id": "dancer-ability-score-improvement-16",
        "level": 16,
        "ref": "ability-score-improvement",
        "optional": false
      },
      {
        "level": 17,
        "name": "Five-Target Extra Attack",
        "description": "When you take the Attack action on your turn, you can attack five times if all of your attacks are against different targets.",
        "id": "dancer-five-target-extra-attack",
        "optional": false
      },
      {
        "level": 18,
        "name": "Invigorating Dance",
        "description": "When you begin your Dance, you gain Temporary Hit Points equal to your Dancer level plus your Charisma modifier (minimum of 1).",
        "id": "dancer-invigorating-dance",
        "optional": false
      },
      {
        "level": 19,
        "name": "Epic Boon",
        "description": "You gain an Epic Boon feat or another feat of your choice for which you qualify.",
        "id": "dancer-epic-boon",
        "optional": false
      },
      {
        "level": 20,
        "name": "Grand Finale",
        "description": "When you take the Attack action while your Dance is active, you can perform a Grand Finale. Until the end of your turn, any attack you make that hits becomes a Critical Hit, and you can make two additional attacks as a Bonus Action. At the end of your turn, your Dance ends.\n\nYou can't use this feature on the first round of combat, and once you use this feature, you can't use it again until you finish a Long Rest. You can also restore your use of it by expending two uses of your Dance (no action required).",
        "id": "dancer-grand-finale",
        "optional": false
      }
    ],
    "source": "Complete Dancer (2024)",
    "author": "Mage Hand Press",
    "hit_points": {
      "die": "d8",
      "first": "8 + your Constitution modifier",
      "higher": "d8 (or 5) + your Constitution modifier for each Dancer level after 1st"
    },
    "multiclass": {
      "requirements": [
        "Dexterity 13",
        "Charisma 13"
      ],
      "gains": "Light armor, Simple weapons, Martial weapons that have the Finesse or Light property"
    },
    "subclass_ids": [
      "dan_acrobat",
      "dan_cheerleader",
      "dan_contortionist",
      "dan_courtesan",
      "dan_danseur_macabre",
      "dan_dramaturge",
      "dan_fencer",
      "dan_fey_ballerina",
      "dan_fire_dancer",
      "dan_harlequin",
      "dan_marionettist",
      "dan_mime",
      "dan_moonwalker",
      "dan_shadow_dancer",
      "dan_steelsinger"
    ]
  },
  {
  "id": "class-healer",
  "name": "Целитель",
  "spellcaster": true,
  "description": "Целители изучают магию жизненной силы — мощь, которой они учатся управлять с предельно альтруистичной целью: сохранять жизни. Многие целители находят себя в профессиях врача, боевого медика или исследователя медицины: они исцеляют больных и раненых, применяя свои силы в филантропии или корыстной работе. Некоторые, однако, находят, что их таланты лучше всего служат поддержке других в жизни, полной приключений.\n\nЖизнь искателя приключений по своей природе опасна: постоянные угрозы от природы, противников и сил зла — и она сильно выигрывает от любого доступного источника защиты. Хотя роль поддерживающего не самая славная, целители ценят, что она зачастую самая жизненно важная, ибо нет славы в предотвратимой смерти. Странствующие целители преуспевают в том, чтобы держать союзников в живых, лечить их недуги и усиливать их возможности своей уникальной магией.\n\n[tooltip: **Это поддерживающий класс.** В отличие от других классов с элементами, подталкивающими персонажа к роли поддержки, Целитель создан, чтобы занимать исключительно эту роль. У него нет строго наступательных заклинаний, и он не рекомендован для кампаний с единственным персонажем.]",
  "primary_ability": "Intelligence",
  "saving_throws": ["Intelligence", "Wisdom"],
  "source": "Spaghetti0 Homebrew (2024)",
  "author": "Spaghetti0",
  "hit_points": {
    "die": "d6",
    "first": "6 + модификатор Телосложения",
    "higher": "d6 (или 4) + модификатор Телосложения за каждый уровень после 1-го"
  },
  "multiclass": {
    "requirements": [],
    "gains": "Кость хитов (d6), лёгкая броня"
  },
  "proficiencies": {
    "armor": ["Лёгкая броня"],
    "weapons": ["Простое оружие"],
    "tools": ["Набор травника"],
    "saving_throws": ["Интеллект", "Мудрость"],
    "skills": {
      "choices": 2,
      "options": ["Аркана", "Анализ", "История", "Медицина", "Природа", "Убеждение", "Ловкость рук", "Выживание"]
    }
  },
  "equipment": {
    "choices": [
      {
        "label": "Начальное снаряжение",
        "a": ["Кожаный доспех", "Арканная фокусировка (посох)", "Набор учёного", "Набор травника", "5 зм"],
        "b": ["65 зм"]
      }
    ]
  },
  "columns": [
    { "key": "healers_dice", "label": "Кости целителя", "group": "Класс" },
    { "key": "cantrips", "label": "Заговоры", "group": "Заклинания" },
    { "key": "prepared_spells", "label": "Подготовленные заклинания", "group": "Заклинания" },
    { "key": "slot_1", "label": "1-й", "group": "Ячейки заклинаний" },
    { "key": "slot_2", "label": "2-й", "group": "Ячейки заклинаний" },
    { "key": "slot_3", "label": "3-й", "group": "Ячейки заклинаний" },
    { "key": "slot_4", "label": "4-й", "group": "Ячейки заклинаний" },
    { "key": "slot_5", "label": "5-й", "group": "Ячейки заклинаний" },
    { "key": "slot_6", "label": "6-й", "group": "Ячейки заклинаний" },
    { "key": "slot_7", "label": "7-й", "group": "Ячейки заклинаний" },
    { "key": "slot_8", "label": "8-й", "group": "Ячейки заклинаний" },
    { "key": "slot_9", "label": "9-й", "group": "Ячейки заклинаний" }
  ],
  "features": [
    {
      "id": "healer-spellcasting",
      "level": 1,
      "name": "Сотворение заклинаний",
      "description": "Ваши изыскания в магии жизненной силы позволяют вам творить заклинания. Информация ниже описывает, как вы используете правила сотворения заклинаний с заклинаниями целителя, которые появляются в списке заклинаний целителя далее в описании этого класса.\n\n**Заговоры.** Вы знаете два заговора на ваш выбор из списка заклинаний целителя. Рекомендуются «Бафф» и «Наставление». Каждый раз, когда вы получаете уровень целителя, вы можете заменить один из своих заговоров другим заговором на ваш выбор из списка заклинаний целителя. Когда вы достигаете 4-го и 10-го уровней целителя, вы изучаете ещё один заговор на ваш выбор из списка заклинаний целителя, как показано в колонке «Заговоры» таблицы умений целителя.\n\n**Ячейки заклинаний.** Таблица умений целителя показывает, сколько ячеек заклинаний у вас есть для сотворения заклинаний 1-го уровня и выше. Вы восстанавливаете все потраченные ячейки, когда завершаете продолжительный отдых.\n\n**Подготовленные заклинания 1-го уровня и выше.** Вы подготавливаете список заклинаний 1-го уровня и выше, доступных для сотворения с этим умением. Для начала выберите четыре заклинания целителя 1-го уровня. Рекомендуются «Лечение ран», «Прыжок», «Героизм» и «Щит». Число заклинаний в вашем списке увеличивается с получением уровней целителя, как показано в колонке «Подготовленные заклинания» таблицы умений целителя. Каждый раз, когда это число увеличивается, выбирайте дополнительные заклинания целителя, пока число заклинаний в вашем списке не сравняется с числом в таблице. Выбранные заклинания должны быть того уровня, для которого у вас есть ячейки. Например, если вы целитель 3-го уровня, ваш список подготовленных заклинаний может включать шесть заклинаний целителя 1-го или 2-го уровня в любой комбинации. Если другое умение целителя даёт вам заклинания, которые у вас всегда подготовлены, эти заклинания не учитываются в числе заклинаний, подготавливаемых этим умением, но в остальном считаются для вас заклинаниями целителя.\n\n**Смена подготовленных заклинаний.** Каждый раз, когда вы завершаете продолжительный отдых, вы можете заменить одно заклинание в своём списке другим заклинанием целителя, для которого у вас есть ячейки.\n\n**Заклинательная характеристика.** Интеллект — ваша заклинательная характеристика для заклинаний целителя.\n\n**Заклинательная фокусировка.** Вы можете использовать арканную фокусировку как заклинательную фокусировку для заклинаний целителя.",
      "optional": false
    },
    {
      "id": "healer-expert-physician",
      "level": 1,
      "name": "Опытный врач",
      "description": "Выберите один из следующих навыков: Медицина, Природа, Ловкость рук или Выживание. Вы получаете бонус к проверкам характеристик, совершаемым с выбранным навыком, равный вашему модификатору Интеллекта (минимальный бонус +1).",
      "optional": false
    },
    {
      "id": "healer-combat-supporter",
      "level": 1,
      "name": "Боевая поддержка",
      "description": "Один раз в ход, когда вы творите заклинание целителя 1-го уровня или выше, целящее союзника, этот союзник получает бонус +1 к броскам атаки и к Сл спасбросков своих заклинаний и других умений до начала вашего следующего хода. Если заклинание целит нескольких союзников, вы выбираете, кто из них получает это преимущество.\n\nЭтот бонус увеличивается до +2, когда вы достигаете 11-го уровня, и до +3, когда вы достигаете 17-го уровня целителя.\n\n[tooltip: **Уточнение правил: я сам себе союзник?** Для целей умений этого класса вы не считаетесь собственным союзником, если не указано иное. Целитель создан как персонаж поддержки, ставящий союзников выше себя.]",
      "optional": false
    },
    {
      "id": "healer-life-tether",
      "level": 2,
      "name": "Привязь жизни",
      "description": "Бонусным действием вы можете создать магическую привязь жизненной энергии, которая тянется из вашего пространства и крепится к одному союзнику, которого вы видите в пределах 60 футов от себя. Привязь обрывается, если вы оканчиваете её (действие не требуется), если вы используете это умение, чтобы прикрепить привязь к другому существу, или если у вас есть состояние «Недееспособный». Привязь также обрывается, если вы оказываете дальше 60 футов от цели или если вас разделяет полное укрытие.\n\nВаша привязь жизни обладает следующими свойствами.\n\n**Кости целителя.** У вас есть запас из четырёх к8, называемых костями целителя. Вы можете тратить только одну из этих костей за раз, если умение не указывает иное, и восстанавливаете все потраченные кости, когда завершаете продолжительный отдых. Число костей целителя и максимальное число костей, которые вы можете потратить за раз, увеличиваются с уровнями в этом классе, как показано в колонке «Кости целителя» таблицы умений целителя.\n\n**Целительная привязь.** Когда вы прикрепляете привязь к существу, или бонусным действием, пока она прикреплена, вы можете потратить и бросить любое количество ваших костей целителя и восстановить привязанному существу количество хитов, равное сумме броска. Как вариант, вы можете бонусным действием исцелить себя таким образом, даже если привязь не прикреплена.\n\n**Защита целителя.** Когда привязанное существо совершает спасбросок, вы можете реакцией потратить одну кость целителя и дать ему преимущество в этом броске.\n\n**Объятия жизни.** Вы можете целить привязанное существо заклинаниями целителя, как если бы оно было в пределах 5 футов от вас, включая заклинания с дистанцией «Касание».",
      "optional": false
    },
    {
      "id": "healer-subclass-3",
      "level": 3,
      "ref": "subclass-feature",
      "optional": false
    },
    {
      "id": "healer-ability-score-improvement-4",
      "level": 4,
      "ref": "ability-score-improvement",
      "optional": false
    },
    {
      "id": "healer-master-healer",
      "level": 5,
      "name": "Мастер-целитель",
      "description": "Вы получаете следующие преимущества.\n\n**Восстановление костей.** Каждый раз, когда вы завершаете короткий отдых, вы восстанавливаете количество потраченных костей целителя, равное вашему модификатору Интеллекта (минимум одна кость). Кроме того, вы можете потратить ячейку заклинания, чтобы восстановить количество потраченных костей целителя, равное удвоенному уровню ячейки (действие не требуется).\n\n**Дополнительное исцеление.** Каждый раз, когда вы восстанавливаете хиты одному или нескольким существам заклинанием целителя, вы можете потратить и бросить любое количество ваших костей целителя и добавить результат к сумме лечения.\n\n**Жизненная субституция.** Когда вы творите заклинание целителя из школы Ограждения или Некромантии, имеющее материальный компонент с указанной стоимостью, вы можете потратить кости целителя, чтобы игнорировать этот материальный компонент. Вы должны потратить одну кость за каждые 50 зм стоимости компонента. Вы не ограничены в числе костей, которые можете потратить таким образом.",
      "optional": false
    },
    {
      "id": "healer-restoring-tether",
      "level": 7,
      "name": "Восстанавливающая привязь",
      "description": "Когда вы используете «Целительную привязь» на существе, вместо восстановления хитов вы можете потратить две кости целителя, чтобы снять с него одно из следующих состояний: «Ослеплённый», «Оглушённый», «Испуганный» или «Отравленный».\n\nНачиная с 13-го уровня вы можете вместо этого потратить три кости целителя, чтобы снять одно из следующих состояний: «Очарованный», «Парализованный» или «Ошеломлённый».",
      "optional": false
    },
    {
      "id": "healer-ability-score-improvement-8",
      "level": 8,
      "ref": "ability-score-improvement",
      "optional": false
    },
    {
      "id": "healer-empowering-tether",
      "level": 10,
      "name": "Наделяющая привязь",
      "description": "Дальность вашей привязи жизни увеличивается до 90 футов.\n\nКроме того, пока союзник прикреплён к вашей привязи жизни, его атаки усилены. Каждый раз, когда он попадает атакой, он может добавить 1к8 к броску урона.",
      "optional": false
    },
    {
      "id": "healer-ability-score-improvement-12",
      "level": 12,
      "ref": "ability-score-improvement",
      "optional": false
    },
    {
      "id": "healer-ability-score-improvement-16",
      "level": 16,
      "ref": "ability-score-improvement",
      "optional": false
    },
    {
      "id": "healer-epic-boon-19",
      "level": 19,
      "name": "Эпический дар",
      "description": "Вы получаете черту Эпического дара или другую черту на ваш выбор, для которой выполняете требования. Рекомендуется «Дар припоминания заклинаний».",
      "optional": false
    },
    {
      "id": "healer-multitether",
      "level": 20,
      "name": "Мультипривязь",
      "description": "Бонусным действием вы можете временно увеличить число привязей жизни, которые вы можете поддерживать, до количества, равного вашему модификатору Интеллекта (минимум 2 привязи). Вы можете прикрепить любое число этих привязей к подходящим существам в рамках того же бонусного действия.\n\n**Длительность.** Вы можете поддерживать несколько привязей таким образом 1 минуту или пока у вас не появится состояние «Недееспособный». Когда эта длительность истекает, вы можете выбрать одну привязь, которая останется, если та ещё есть.\n\n**Смена целей.** Если вы используете бонусное действие, чтобы прикрепить привязь к новому существу, вы можете сделать это с любым числом привязей одновременно.\n\n**Разделённое исцеление.** Когда вы используете умения «Целительная привязь» или «Восстанавливающая привязь», каждое привязанное существо получает преимущество без дополнительной траты костей целителя. То же верно, когда вы используете реакцию «Защита целителя», при условии, что каждое существо совершает спасбросок против того же эффекта.\n\n**Использования.** Использовав это умение, вы не можете использовать его снова, пока не завершите продолжительный отдых. Вы также можете восстановить его использование, потратив ячейку заклинания 6-го уровня или выше (действие не требуется).",
      "optional": false
    }
  ],
  "subclass_ids": [
    "healer-vow-of-the-augmenter",
    "healer-vow-of-the-martyr",
    "healer-vow-of-the-protector",
    "healer-vow-of-the-siphon",
    "healer-vow-of-the-apothecary",
    "healer-vow-of-the-diplomat",
    "healer-vow-of-the-tactician",
    "healer-vow-of-the-vile",
    "healer-vow-of-the-battle-medic",
    "healer-vow-of-the-empath",
    "healer-vow-of-the-timekeeper",
    "healer-vow-of-the-witch-doctor"
  ],
  "spell_classes": ["Целитель"],
  "tables": [],
  "minions": []
}
];

for (const classData of classes) {
  const progression = progressions[classData.id];
  if (progression) classData.class_table = progression;

  const subclassIds = Array.isArray(classData.subclass_ids) ? classData.subclass_ids : [];
  classData.subclasses = subclassIds
    .map((subclassId) => allSubclasses.find((subclass) => subclass.id === subclassId))
    .filter(Boolean);
}

export default classes;
