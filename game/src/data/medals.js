// The 20 medals: run achievements shown on the victory screen and in the campaign map.
// `when` is a key the run tracker checks after every battle:
//   wins, chapters, kills, drowns, pushes, noDown, combo, bosses, relics, gold, maps, shrines,
//   flawless (a battle won with no unit down), tideTurn (a kill on the turn the tide rose),
//   highGround (a kill from 2+ terraces up), lastStand (a win with one unit at 10% hp),
//   allClasses (fielded all 14), speedrun (a chapter in 3 battles), campaign.

export const MEDALS = [
  { id: 'first_light', name: 'First Light', when: 'wins', value: 1, text: 'Win your first battle.' },
  { id: 'reefwalker', name: 'Reefwalker', when: 'wins', value: 5, text: 'Win 5 battles.' },
  { id: 'tidebreaker', name: 'Tidebreaker', when: 'wins', value: 10, text: 'Win 10 battles.' },
  { id: 'undertow_survivor', name: 'Undertow Survivor', when: 'campaign', value: 1, text: 'Finish the campaign.' },
  { id: 'flawless_tide', name: 'Flawless Tide', when: 'flawless', value: 1, text: 'Win a battle with no unit down.' },
  { id: 'no_down_run', name: 'No-Down Run', when: 'noDown', value: 3, text: 'Win 3 battles in a row with no unit down.' },
  { id: 'chain_master', name: 'Chain Master', when: 'pushes', value: 20, text: 'Push a foe into another 20 times.' },
  { id: 'drowner', name: 'Drowner', when: 'drowns', value: 10, text: 'Drown 10 foes.' },
  { id: 'combo_keeper', name: 'Combo Keeper', when: 'combo', value: 3, text: 'Keep a combo of 3 across a turn.' },
  { id: 'combo_king', name: 'Combo King', when: 'combo', value: 6, text: 'Reach a combo of 6.' },
  { id: 'boss_slayer', name: 'Boss Slayer', when: 'bosses', value: 3, text: 'Defeat 3 bosses.' },
  { id: 'quartermaster', name: 'Quartermaster', when: 'relics', value: 6, text: 'Hold 6 relics at once.' },
  { id: 'rich_tide', name: 'Rich Tide', when: 'gold', value: 400, text: 'Carry 400 gold.' },
  { id: 'cartographer', name: 'Cartographer', value: 8, when: 'maps', text: 'Set foot on 8 maps.' },
  { id: 'shrine_tender', name: 'Shrine Tender', when: 'shrines', value: 4, text: 'Light 4 tide shrines.' },
  { id: 'high_ground', name: 'High Ground', when: 'highGround', value: 1, text: 'Kill from 2 terraces up.' },
  { id: 'last_stand_win', name: 'Last Stand', when: 'lastStand', value: 1, text: 'Win with one unit at 10% hp.' },
  { id: 'tide_kill', name: 'Tide Kill', when: 'tideTurn', value: 1, text: 'Kill on the turn the tide rose.' },
  { id: 'many_hats', name: 'Many Hats', when: 'allClasses', value: 14, text: 'Field all 14 classes.' },
  { id: 'swift_chapter', name: 'Swift Chapter', when: 'speedrun', value: 1, text: 'Clear a chapter in 3 battles.' },
];

export const MEDAL_BY_ID = new Map(MEDALS.map((medal) => [medal.id, medal]));
