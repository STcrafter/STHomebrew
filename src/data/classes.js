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
