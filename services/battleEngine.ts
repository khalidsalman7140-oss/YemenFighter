// ─── Real Battle Engine ───────────────────────────────────────────────────────
// Full turn-based combat engine with real mechanics

export interface Fighter {
  id: string;
  name: string;
  governorate: string;
  specialty: string;
  health: number;
  attack: number;
  defense: number;
  speed: number;
  rarity: string;
  weapon?: string;
  tribe?: string;
}

export interface BattleState {
  playerHp: number;
  playerMaxHp: number;
  opponentHp: number;
  opponentMaxHp: number;
  round: number;
  turn: 'player' | 'opponent';
  log: BattleLogEntry[];
  status: 'idle' | 'fighting' | 'player_won' | 'opponent_won' | 'draw';
  playerBuffs: BattleBuff[];
  opponentBuffs: BattleBuff[];
  lastPlayerDmg: number;
  lastOpponentDmg: number;
  specialCooldown: number;
  combo: number;
}

export interface BattleLogEntry {
  round: number;
  attacker: 'player' | 'opponent';
  action: BattleAction;
  damage: number;
  critical: boolean;
  blocked: boolean;
  message: string;
  emoji: string;
  playerHpAfter: number;
  opponentHpAfter: number;
}

export interface BattleBuff {
  type: 'attack_up' | 'defense_up' | 'speed_up' | 'bleed' | 'stun' | 'shield';
  value: number;
  turnsLeft: number;
  label: string;
}

export type BattleAction =
  | 'normal_attack'
  | 'heavy_attack'
  | 'special_attack'
  | 'defend'
  | 'counter'
  | 'dodge';

// ─── Tribal Bonuses — ALL Yemeni Tribes ─────────────
export const TRIBAL_BONUSES: Record<string, {
  attack: number; defense: number; speed: number;
  special: string; governorate: string; description: string;
}> = {
  // === الضالع ===
  'سلمان':         { attack: 30, defense: 25, speed: 20, special: 'ضربة الأسد القاتلة', governorate: 'الضالع', description: 'أقوى قبيلة في الضالع — لا تُقهر' },
  'العود':         { attack: 22, defense: 18, speed: 16, special: 'غضب الجبل', governorate: 'الضالع', description: 'من جبال الضالع الشامخة' },
  'قعطبة':         { attack: 20, defense: 22, speed: 14, special: 'درع قعطبة الحديدي', governorate: 'الضالع', description: 'محاربو قعطبة لا يعرفون التراجع' },
  'عميران':        { attack: 18, defense: 20, speed: 18, special: 'حصن عميران', governorate: 'الضالع', description: 'أبطال الدفاع والصمود' },
  'عويضان':        { attack: 24, defense: 16, speed: 22, special: 'خطف عويضان', governorate: 'الضالع', description: 'سرعتهم كالريح لا تُمسك' },
  'شاوش':          { attack: 19, defense: 19, speed: 19, special: 'توازن شاوش', governorate: 'الضالع', description: 'محاربون متوازنون في كل شيء' },
  'الشرجي':        { attack: 21, defense: 17, speed: 21, special: 'بسالة الشرجي', governorate: 'الضالع', description: 'شجعان لا يهابون شيئاً' },
  'المنصوب':       { attack: 17, defense: 23, speed: 17, special: 'صمود المنصوب', governorate: 'الضالع', description: 'من تراب المنصوب جاء المدافعون' },
  // === صنعاء ===
  'قبيلة حاشد':   { attack: 15, defense: 10, speed: 5,  special: 'ضربة العقاب', governorate: 'صنعاء', description: 'أقوى قبائل شمال اليمن' },
  'قبيلة بكيل':   { attack: 10, defense: 15, speed: 8,  special: 'درع القبيلة', governorate: 'صنعاء', description: 'حلف القبائل الكبير' },
  'همدان':         { attack: 8,  defense: 20, speed: 5,  special: 'صمود همدان', governorate: 'صنعاء', description: 'أصحاب الجبال والقلاع' },
  'خولان':         { attack: 14, defense: 12, speed: 10, special: 'فارس خولان', governorate: 'صنعاء', description: 'فرسان صنعاء الشرقية' },
  'أرحب':          { attack: 12, defense: 14, speed: 12, special: 'فروسية أرحب', governorate: 'صنعاء', description: 'محاربو السهول الشمالية' },
  // === مأرب ===
  'قبيلة مذحج':   { attack: 12, defense: 8,  speed: 15, special: 'كمين المذحج', governorate: 'مأرب', description: 'أبطال مأرب الأشداء' },
  'قبيلة يام':    { attack: 20, defense: 5,  speed: 10, special: 'غضب يام', governorate: 'مأرب', description: 'محاربو نجران ومأرب' },
  'مراد':          { attack: 16, defense: 12, speed: 14, special: 'سيف مراد', governorate: 'مأرب', description: 'فرسان وادي الجوف' },
  // === حضرموت ===
  'كندة':          { attack: 12, defense: 12, speed: 16, special: 'سرعة كندة', governorate: 'حضرموت', description: 'ملوك حضرموت القدامى' },
  'آل كثير':       { attack: 14, defense: 16, speed: 10, special: 'درع حضرموت', governorate: 'حضرموت', description: 'سلاطين الوادي العريق' },
  'يافع':          { attack: 18, defense: 14, speed: 12, special: 'نسر يافع', governorate: 'حضرموت', description: 'أبطال الجنوب الأشداء' },
  // === عدن ===
  'قبيلة الأزد':  { attack: 10, defense: 18, speed: 8,  special: 'درع الأزد', governorate: 'عدن', description: 'أصحاب السواحل والبحار' },
  'العقربي':       { attack: 16, defense: 10, speed: 18, special: 'لسعة العقرب', governorate: 'عدن', description: 'سرعة وخطورة لا مثيل لها' },
  // === تعز ===
  'حمير':          { attack: 18, defense: 10, speed: 8,  special: 'ملكية حمير', governorate: 'تعز', description: 'أحفاد مملكة حمير العريقة' },
  'ذو الكلاع':     { attack: 15, defense: 15, speed: 12, special: 'قوة الكلاع', governorate: 'تعز', description: 'أبطال حرب ذي قار' },
  // === إب ===
  'قبيلة عنس':    { attack: 10, defense: 14, speed: 12, special: 'قوة عنس', governorate: 'إب', description: 'من سهول إب الخضراء' },
  'النهد':         { attack: 16, defense: 8,  speed: 14, special: 'هجوم النهد', governorate: 'إب', description: 'محاربو الجبال الوسطى' },
  // === الجوف ===
  'قبيلة قحطان':  { attack: 14, defense: 14, speed: 10, special: 'قوة قحطان', governorate: 'الجوف', description: 'الجد الأكبر لقبائل اليمن' },
  'ذيبان':         { attack: 17, defense: 11, speed: 16, special: 'هجوم ذيبان', governorate: 'الجوف', description: 'فرسان الجوف الأشداء' },
  // === حجة والحديدة ===
  'خيوان':         { attack: 13, defense: 15, speed: 14, special: 'صلابة خيوان', governorate: 'حجة', description: 'أبطال الساحل الغربي' },
  'قبيلة حجور':   { attack: 12, defense: 16, speed: 14, special: 'دفاع حجور', governorate: 'حجة', description: 'حراس جبال حجة' },
  // === صعدة ===
  'آل متر':        { attack: 19, defense: 15, speed: 10, special: 'صواعق صعدة', governorate: 'صعدة', description: 'محاربو الشمال الشجعان' },
  'وائلة':         { attack: 15, defense: 18, speed: 12, special: 'درع وائلة', governorate: 'صعدة', description: 'أهل الصمود والثبات' },
  // === شبوة وأبين ===
  'آل عولقي':     { attack: 16, defense: 13, speed: 15, special: 'خنجر عولقي', governorate: 'شبوة', description: 'فرسان الصحراء الجنوبية' },
  'الفضلي':        { attack: 14, defense: 14, speed: 14, special: 'توازن الفضلي', governorate: 'أبين', description: 'أبطال سلطنة الفضلي' },
};

export const TRIBES = Object.keys(TRIBAL_BONUSES);

// ─── Get tribes by governorate ───────────────────────
export function getTribesByGov(governorate: string): string[] {
  return TRIBES.filter(t => TRIBAL_BONUSES[t].governorate === governorate);
}

// ─── Get all unique governorates with tribes ─────────
export function getTribeGovernorates(): string[] {
  const govs = new Set(TRIBES.map(t => TRIBAL_BONUSES[t].governorate));
  return Array.from(govs);
}

// ─── Battle Actions Config ───────────────────────────
const ACTION_CONFIG: Record<BattleAction, {
  multiplier: number;
  defenseBypass: number;
  critChance: number;
  emoji: string;
  label: string;
  missChance: number;
  selfDefenseBonus: number;
}> = {
  normal_attack:  { multiplier: 1.0,  defenseBypass: 0.3, critChance: 0.15, emoji: '⚔️',  label: 'ضربة عادية',   missChance: 0.05, selfDefenseBonus: 0 },
  heavy_attack:   { multiplier: 1.8,  defenseBypass: 0.5, critChance: 0.25, emoji: '🔥',  label: 'ضربة ثقيلة',   missChance: 0.20, selfDefenseBonus: -10 },
  special_attack: { multiplier: 2.5,  defenseBypass: 0.7, critChance: 0.35, emoji: '💥',  label: 'هجوم خاص',     missChance: 0.15, selfDefenseBonus: -20 },
  defend:         { multiplier: 0,    defenseBypass: 0,   critChance: 0,    emoji: '🛡️',  label: 'دفاع',          missChance: 0,    selfDefenseBonus: 50 },
  counter:        { multiplier: 1.3,  defenseBypass: 0.4, critChance: 0.20, emoji: '🌪️',  label: 'هجوم مضاد',    missChance: 0.10, selfDefenseBonus: 20 },
  dodge:          { multiplier: 0,    defenseBypass: 0,   critChance: 0,    emoji: '💨',  label: 'تحاشي',         missChance: 0,    selfDefenseBonus: 30 },
};

// ─── Damage Calculation ──────────────────────────────
export function calculateDamage(
  attacker: Fighter,
  defender: Fighter,
  action: BattleAction,
  attackerBuffs: BattleBuff[],
  defenderBuffs: BattleBuff[],
  weaponBonus: number = 0,
  tribeBonus: { attack: number; defense: number; speed: number } = { attack: 0, defense: 0, speed: 0 },
): { damage: number; critical: boolean; blocked: boolean; missed: boolean } {
  const cfg = ACTION_CONFIG[action];
  const missRoll = Math.random();
  const dodgeModifier = (defender.speed / 100) * 0.1;
  if (missRoll < cfg.missChance + dodgeModifier) {
    return { damage: 0, critical: false, blocked: false, missed: true };
  }
  const attackBuff = attackerBuffs.filter(b => b.type === 'attack_up').reduce((s, b) => s + b.value, 0);
  const stunned = defenderBuffs.some(b => b.type === 'stun');
  const shielded = defenderBuffs.some(b => b.type === 'shield');
  const defenseBuff = defenderBuffs.filter(b => b.type === 'defense_up').reduce((s, b) => s + b.value, 0);
  const totalAttack = (attacker.attack + tribeBonus.attack + weaponBonus + attackBuff) * cfg.multiplier;
  const effectiveDefense = Math.max(0, defender.defense + defenseBuff - (totalAttack * cfg.defenseBypass));
  const stunMultiplier = stunned ? 0.5 : 1.0;
  const shieldMultiplier = shielded ? 0.3 : 1.0;
  let damage = Math.max(1, Math.floor((totalAttack - effectiveDefense * 0.4) * stunMultiplier * shieldMultiplier));
  const isCritical = Math.random() < cfg.critChance;
  if (isCritical) damage = Math.floor(damage * 1.75);
  const bleed = defenderBuffs.filter(b => b.type === 'bleed').reduce((s, b) => s + b.value, 0);
  damage += bleed;
  const isBlocked = cfg.selfDefenseBonus > 0 && Math.random() < 0.3;
  if (isBlocked) damage = Math.floor(damage * 0.4);
  return { damage: Math.max(0, damage), critical: isCritical, blocked: isBlocked, missed: false };
}

export function buildMessage(
  attacker: string, defender: string, action: BattleAction,
  damage: number, critical: boolean, blocked: boolean, missed: boolean,
): { message: string; emoji: string } {
  const cfg = ACTION_CONFIG[action];
  if (missed) return { message: `${attacker} حاول ${cfg.label} لكن ${defender} تحاشى الضربة!`, emoji: '💨' };
  if (blocked) return { message: `${attacker} شن ${cfg.label} لكن ${defender} تصدّى بـ ${damage} ضرر`, emoji: '🛡️' };
  if (action === 'defend') return { message: `${attacker} اتخذ موقف الدفاع — الدرع مرفوع!`, emoji: '🛡️' };
  if (action === 'dodge') return { message: `${attacker} تحاشى الهجوم ببراعة!`, emoji: '💨' };
  if (critical) return { message: `💥 ضربة حاسمة! ${attacker} يوجه ${cfg.label} إلى ${defender} بـ ${damage} ضرر مزدوج!`, emoji: '💥' };
  return { message: `${attacker} يوجه ${cfg.label} إلى ${defender} بضرر ${damage}`, emoji: cfg.emoji };
}

export function pickAIAction(
  aiHp: number, aiMaxHp: number, playerHp: number, playerMaxHp: number,
  round: number, specialCooldown: number,
): BattleAction {
  const hpRatio = aiHp / aiMaxHp;
  const playerHpRatio = playerHp / playerMaxHp;
  if (hpRatio < 0.2) {
    const r = Math.random();
    if (r < 0.4) return 'defend';
    if (r < 0.6) return 'counter';
    return 'normal_attack';
  }
  if (playerHpRatio < 0.25 && specialCooldown === 0) return 'special_attack';
  if (playerHpRatio < 0.3) return 'heavy_attack';
  if (round % 4 === 0 && specialCooldown === 0) return 'special_attack';
  if (round % 3 === 0) return 'heavy_attack';
  const r = Math.random();
  if (r < 0.45) return 'normal_attack';
  if (r < 0.65) return 'heavy_attack';
  if (r < 0.75) return 'counter';
  if (r < 0.85) return 'defend';
  return 'dodge';
}

export function applyPostActionBuffs(
  action: BattleAction, existing: BattleBuff[], _tribeSpecial?: string, isSpecial?: boolean,
): BattleBuff[] {
  const ticked = existing.map(b => ({ ...b, turnsLeft: b.turnsLeft - 1 })).filter(b => b.turnsLeft > 0);
  if (action === 'defend') ticked.push({ type: 'defense_up', value: 20, turnsLeft: 2, label: 'درع مرفوع' });
  if (action === 'special_attack' && isSpecial) ticked.push({ type: 'attack_up', value: 15, turnsLeft: 3, label: 'قوة خاصة' });
  if (action === 'counter') ticked.push({ type: 'speed_up', value: 10, turnsLeft: 2, label: 'سرعة مضاعفة' });
  return ticked;
}

export function maybeApplyBleed(action: BattleAction, targetBuffs: BattleBuff[], chance = 0.2): BattleBuff[] {
  if ((action === 'heavy_attack' || action === 'special_attack') && Math.random() < chance) {
    return [...targetBuffs, { type: 'bleed', value: 5, turnsLeft: 3, label: 'نزيف' }];
  }
  return targetBuffs;
}

export function initBattleState(
  playerFighter: Fighter, opponentFighter: Fighter,
  playerWeaponBonus: number = 0, opponentWeaponBonus: number = 0,
  playerTribe?: string, opponentTribe?: string,
): BattleState {
  const playerTribeBonus = playerTribe ? TRIBAL_BONUSES[playerTribe] : null;
  const opponentTribeBonus = opponentTribe ? TRIBAL_BONUSES[opponentTribe] : null;
  const playerMaxHp = playerFighter.health + (playerTribeBonus?.defense ?? 0) * 2 + playerWeaponBonus;
  const opponentMaxHp = opponentFighter.health + (opponentTribeBonus?.defense ?? 0) * 2 + opponentWeaponBonus;
  return {
    playerHp: playerMaxHp, playerMaxHp,
    opponentHp: opponentMaxHp, opponentMaxHp,
    round: 1,
    turn: playerFighter.speed >= opponentFighter.speed ? 'player' : 'opponent',
    log: [], status: 'fighting',
    playerBuffs: [], opponentBuffs: [],
    lastPlayerDmg: 0, lastOpponentDmg: 0,
    specialCooldown: 0, combo: 0,
  };
}

export function processPlayerAction(
  state: BattleState, action: BattleAction,
  playerFighter: Fighter, opponentFighter: Fighter,
  playerWeapon: number, opponentWeapon: number,
  playerTribe?: string, opponentTribe?: string,
): BattleState {
  if (state.status !== 'fighting' || state.turn !== 'player') return state;
  const pTribeBonus = playerTribe ? TRIBAL_BONUSES[playerTribe] : { attack: 0, defense: 0, speed: 0 };
  const oTribeBonus = opponentTribe ? TRIBAL_BONUSES[opponentTribe] : { attack: 0, defense: 0, speed: 0 };

  const { damage: playerDmg, critical, blocked, missed } = calculateDamage(
    playerFighter, opponentFighter, action, state.playerBuffs, state.opponentBuffs, playerWeapon, pTribeBonus,
  );
  let newOpponentHp = Math.max(0, state.opponentHp - playerDmg);
  let newPlayerBuffs = applyPostActionBuffs(action, state.playerBuffs, playerTribe, action === 'special_attack');
  let newOpponentBuffs = maybeApplyBleed(action, state.opponentBuffs);
  const { message, emoji } = buildMessage(playerFighter.name, opponentFighter.name, action, playerDmg, critical, blocked, missed);
  const logEntry: BattleLogEntry = {
    round: state.round, attacker: 'player', action, damage: playerDmg, critical, blocked,
    message, emoji, playerHpAfter: state.playerHp, opponentHpAfter: newOpponentHp,
  };
  if (newOpponentHp <= 0) {
    return { ...state, opponentHp: 0, playerBuffs: newPlayerBuffs, opponentBuffs: newOpponentBuffs,
      log: [...state.log, logEntry], status: 'player_won', lastPlayerDmg: playerDmg, combo: state.combo + 1,
      specialCooldown: Math.max(0, state.specialCooldown - 1) };
  }
  const aiAction = pickAIAction(newOpponentHp, state.opponentMaxHp, state.playerHp, state.playerMaxHp, state.round, state.specialCooldown);
  const { damage: aiDmg, critical: aiCrit, blocked: aiBlocked, missed: aiMissed } = calculateDamage(
    opponentFighter, playerFighter, aiAction, newOpponentBuffs, newPlayerBuffs, opponentWeapon, oTribeBonus,
  );
  let newPlayerHp = Math.max(0, state.playerHp - aiDmg);
  newOpponentBuffs = applyPostActionBuffs(aiAction, newOpponentBuffs, opponentTribe, aiAction === 'special_attack');
  newPlayerBuffs = maybeApplyBleed(aiAction, newPlayerBuffs);
  const { message: aiMsg, emoji: aiEmoji } = buildMessage(opponentFighter.name, playerFighter.name, aiAction, aiDmg, aiCrit, aiBlocked, aiMissed);
  const aiLogEntry: BattleLogEntry = {
    round: state.round, attacker: 'opponent', action: aiAction, damage: aiDmg, critical: aiCrit, blocked: aiBlocked,
    message: aiMsg, emoji: aiEmoji, playerHpAfter: newPlayerHp, opponentHpAfter: newOpponentHp,
  };
  const newRound = state.round + 1;
  if (newRound > 30 && newPlayerHp > 0 && newOpponentHp > 0) {
    return { ...state, playerHp: newPlayerHp, opponentHp: newOpponentHp, round: newRound,
      playerBuffs: newPlayerBuffs, opponentBuffs: newOpponentBuffs,
      log: [...state.log, logEntry, aiLogEntry],
      status: newPlayerHp > newOpponentHp ? 'player_won' : 'opponent_won',
      lastPlayerDmg: playerDmg, lastOpponentDmg: aiDmg, combo: state.combo + 1,
      specialCooldown: Math.max(0, state.specialCooldown - 1) };
  }
  let finalStatus: BattleState['status'] = 'fighting';
  if (newPlayerHp <= 0) finalStatus = 'opponent_won';
  return { ...state, playerHp: newPlayerHp, opponentHp: newOpponentHp, round: newRound,
    playerBuffs: newPlayerBuffs, opponentBuffs: newOpponentBuffs,
    log: [...state.log, logEntry, aiLogEntry], status: finalStatus,
    lastPlayerDmg: playerDmg, lastOpponentDmg: aiDmg,
    combo: finalStatus === 'fighting' ? state.combo + 1 : 0,
    specialCooldown: action === 'special_attack' ? 3 : Math.max(0, state.specialCooldown - 1) };
}
