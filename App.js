import React, { memo, useState, useEffect, useRef, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, StatusBar, useWindowDimensions, Switch, AppState } from 'react-native';
import PaceSetting from './src/components/PaceSetting';
import { setCovered, startPace } from './src/utils/pace';
import { Backdrop, Chest, Draggable, LapRunner, Sea } from './src/components/Sea';
import { LinearGradient } from 'expo-linear-gradient';
import ThemeChest from './src/components/ThemeChest';
import ThemeShop, { ThemeTry } from './src/components/ThemeShop';
import { harborList, harborPerks, harborTotal } from './src/constants/harbor';
import { TITLES, isEarned } from './src/constants/titles';
import Harbor from './src/components/Harbor';
import Titles, { TitleRow } from './src/components/Titles';
import { DEFAULT_SKIN, LOOKS, againGems, countFeatured, isLocked, perksOf, rollSkin, skinOf, veteranGems } from './src/constants/skins';
import SpinWheel, { isSkipOn } from './src/components/SpinWheel';
import MathCheck from './src/components/MathCheck';
import AuthScreen from './src/components/AuthScreen';
import InstallBox from './src/components/InstallBox';
import { AGAIN_GEMS, ITEMS, awayBoost, awayHours, boxExtra, isHooked, bossPower, boostLength, chestLevel, chestSpeed, extraLapGems, hitPower, isShielded, itemBonus, marketRate, scoutExtra } from './src/constants/items';
import { dailyList, dayKey, isStale, newDaily } from './src/constants/daily';
import { POINTS, mergePoints, weekOf } from './src/constants/race';
import { startTime, trustedNow } from './src/utils/time';
import { startOffline } from './src/utils/offline';
import { readyThemes } from './src/constants/ships';
import { Asset } from 'expo-asset';
import Album from './src/components/Album';
import DailyTasks from './src/components/DailyTasks';
import { hasReturned, takeReturned } from './src/utils/googleReturn';
import { rememberCredential } from './src/utils/api';
import Guide, { GuideHand, GuideMark, guideStep, isGuideSeen, markGuideSeen } from './src/components/Guide';
import Raid, { Sunk } from './src/components/Raid';
import Space from './src/components/Space';
import Visitor from './src/components/Visitor';
import ShareFleet from './src/components/ShareFleet';
import Ico, { ICONS } from './src/components/Ico';
import Leaderboard from './src/components/Leaderboard';
import ToastHost, { toast } from './src/components/Toast';
import UnlockShow from './src/components/UnlockShow';
import GemLap from './src/components/GemLap';
import BoostLeft from './src/components/BoostLeft';
import KeepGoing from './src/components/KeepGoing';
import StarTasks from './src/components/StarTasks';
import Trash, { HideOnHold, Undo, holdShip, isOnTrash } from './src/components/Trash';
import StarName, { NAME_CSS } from './src/components/StarName';
import WelcomeBack from './src/components/WelcomeBack';
import { BIG_LEVEL, HUGE_LEVEL, QUESTS, questShare } from './src/constants/quests';
import { RETURN, START_GEMS } from './src/constants/economy';
import { STAR_CAP, canRebirth, starGems, starRate, starTask, topShips } from './src/constants/rebirth';
import Finale from './src/components/Finale';
import Rebirth, { GameProgress, RebirthCard, RebirthPill } from './src/components/Rebirth';
import { BOSS_EVERY, BOSS_FROM, BOSS_GEMS, BOSS_HITS, BOSS_STAYS, BOSS_STEAL, BOSS_TAKES, BOSS_WAIT, bossTurn, AWAY_MAX_MS, AWAY_RATE, EVENT_GAP, makeFleet, FLEET_STAYS, FLEET_STEAL, SCOUT_COST, SCOUT_EVERY, SCOUT_FROM, SCOUT_OUT, TAX_COST, TAX_EVERY, TAX_FROM, VISIT_STAYS, awayGold, GEM_COOL_MS, GEM_LAPS, GEM_LAP_FROM, GEM_PACKS, MAX_LEVEL, MILESTONES, NUMBER_UNITS, RAID_EVERY, RAID_FROM, RAID_HITS, RAID_STAYS, SPIN_COST, SPIN_PRIZES, canTake, coinPerSecond, coinRate, fleetIncome, getLapMs, getShipCost, goldForGems, lapGems, lapPay, pickOffer, pickVictim, rollBox, rollLoot, rollRaid, rollScout, sellPrice, spinCoins } from './src/constants/economy';
import { TurnPhone, useSideways } from './src/components/TurnPhone';
import Panel from './src/components/Panel';
import BoostMenu from './src/components/BoostMenu';
import DailyGrid from './src/components/DailyGrid';
import OtherTab from './src/components/OtherTab';
import AdminPanel from './src/components/AdminPanel';
import Banned from './src/components/Banned';
import { useStatus } from './src/utils/admin';
import { CloudAsk, CloudChecking, CloudConflict } from './src/components/CloudPanel';
import { forgetCloud, useCloud } from './src/utils/cloud';
import { useAutoUpdate } from './src/utils/update';
import { useBack, watchBack } from './src/utils/back';
import ExitAsk from './src/components/ExitAsk';
import { GUEST_ID, accountIdFromCredential, claimTab, deleteSave, endSession, keepStorage, loadSave, onTabLost, ownsTab, readSession, startSession, writeSave } from './src/utils/save';
import { deleteRanking, leaveRanking, useRanking } from './src/utils/ranking';
import { canVibrate, getAudioPrefs, play, setAudio } from './src/utils/sound';

// --- SABİT MATEMATİKLER ---
// Sabit altın ödülleri (çark, seviye atlama) filo büyüdükçe değersizleşmesin
const scaleCoins = (base, maxLevel) => Math.floor(base * Math.max(1, coinRate(maxLevel) / coinRate(5)));
// Oyun saati aralıkları (yalnızca oyun akarken işler)
const CHEST_EVERY = 30 * 1000;
const CHEST_LAND = 1500; // ızgara doluyken gelen sandık bekler, yer açılınca bu kadar sonra iner
const OFFER_EVERY = 3 * 60 * 1000; // denizaltı teklifi yan menüde belirir
const OFFER_STAYS = 40 * 1000; // ilgilenilmezse sessizce gider
const AWAY_SHOW = 30 * 60 * 1000; // daha kısa ayrılığın kazancı pencere açmadan, kısa bir yazıyla bildirilir
const spell = (ms) => { const m = Math.floor(ms / 60e3), h = Math.floor(m / 60); if (h >= 72) return `${Math.floor(h / 24)} gün`; return [h && `${h} saat`, m % 60 && `${m % 60} dakika`].filter(Boolean).join(' '); };
const QUIZ_IDLE = 3 * 60 * 1000; // bu kadar süre hiç dokunulmazsa "Kaptan, orada mısın?" çıkar
// Elmasla altın: [elmas, kaç dakikalık kazanç]. Miktar filoyla büyür; elmas başına değeri 5x altın güçlendirmesiyle aynı tutuldu.
const GOLD_PACKS = [[5, 1, 'Bir Avuç Altın', 'altin'], [15, 3.5, 'Altın Yığını', 'kese'], [40, 10, 'Hazine Sandığı', 'sandik']];
const goldForMinutes = (minutes, maxLevel) => Math.floor(coinPerSecond(maxLevel) * 2.5 * 60 * minutes);
const getXpRequirement = (lvl) => Math.floor(200 * Math.pow(1.5, lvl - 1));

const BG_IMAGE = require('./assets/ocean_bg_v2.webp');
const SKIN_IMAGES = {
  mercan: BG_IMAGE,
  gunbatimi: require('./assets/temalar/gunbatimi.webp'),
  mehtap: require('./assets/temalar/mehtap.webp'),
  buzul: require('./assets/temalar/buzul.webp'),
  volkan: require('./assets/temalar/volkan.webp'),
  galaksi: require('./assets/temalar/galaksi.webp'),
  atlantis: require('./assets/temalar/atlantis.webp'),
  kutup: require('./assets/temalar/kutup.webp'),
  sakura: require('./assets/temalar/sakura.webp'),
  hayalet: require('./assets/temalar/hayalet.webp'),
  sonbahar: require('./assets/temalar/sonbahar.webp'),
  lavanta: require('./assets/temalar/lavanta.webp'),
  vaha: require('./assets/temalar/vaha.webp'),
  yagmur: require('./assets/temalar/yagmur.webp'),
  zafer: require('./assets/temalar/zafer.webp'),
};

const DAILY_REWARDS = [
  { day: 1, type: 'diamond', amount: 3, label: '3 💎' },
  { day: 2, type: 'speed_boost', duration: 120, label: '2 Dk x2 Hız' },
  { day: 3, type: 'coin_boost', duration: 60, label: '1 Dk 5x Altın' },
  { day: 4, type: 'diamond', amount: 5, label: '5 💎' },
  { day: 5, type: 'chest', count: 4, label: '4x Hediye Sandık' },
  { day: 6, type: 'diamond', amount: 8, label: '8 💎' },
  { day: 7, type: 'diamond', amount: 15, label: '15 💎 (Büyük Ödül)' },
  { day: 8, type: 'speed_boost', duration: 120, label: '2 Dk x2 Hız' },
  { day: 9, type: 'coin_boost', duration: 90, label: '90 Sn 5x Altın' },
  { day: 10, type: 'chest', count: 4, label: '4x Hediye Sandık' },
  { day: 11, type: 'diamond', amount: 10, label: '10 💎' },
  { day: 12, type: 'diamond', amount: 12, label: '12 💎' },
  { day: 13, type: 'speed_boost', duration: 180, label: '3 Dk x2 Hız' },
  { day: 14, type: 'chest', count: 6, label: '6x Hediye Sandık' },
  { day: 15, type: 'diamond', amount: 20, label: '20 💎' },
  { day: 16, type: 'coin_boost', duration: 120, label: '2 Dk 5x Altın' },
  { day: 17, type: 'diamond', amount: 15, label: '15 💎' },
  { day: 18, type: 'speed_boost', duration: 180, label: '3 Dk x2 Hız' },
  { day: 19, type: 'chest', count: 5, label: '5x Hediye Sandık' },
  { day: 20, type: 'diamond', amount: 25, label: '25 💎' },
  { day: 21, type: 'diamond', amount: 30, label: '30 💎' },
  { day: 22, type: 'coin_boost', duration: 180, label: '3 Dk 5x Altın' },
  { day: 23, type: 'speed_boost', duration: 240, label: '4 Dk x2 Hız' },
  { day: 24, type: 'chest', count: 6, label: '6x Hediye Sandık' },
  { day: 25, type: 'diamond', amount: 35, label: '35 💎' },
  { day: 26, type: 'coin_boost', duration: 300, label: '5 Dk 5x Altın' },
  { day: 27, type: 'speed_boost', duration: 300, label: '5 Dk x2 Hız' },
  { day: 28, type: 'diamond', amount: 40, label: '40 💎' },
  { day: 29, type: 'chest', count: 8, label: '8x Hediye Sandık' },
  { day: 30, type: 'diamond', amount: 50, label: '50 💎 (Aylık Ödül)' },
];

const SHIP_IMAGES = {
  1: require('./assets/ships/gemi_1.webp'),
  2: require('./assets/ships/gemi_2.webp'),
  3: require('./assets/ships/gemi_3.webp'),
  4: require('./assets/ships/gemi_4.webp'),
  5: require('./assets/ships/gemi_5.webp'),
  6: require('./assets/ships/gemi_6.webp'),
  7: require('./assets/ships/gemi_7.webp'),
  8: require('./assets/ships/gemi_8.webp'),
  9: require('./assets/ships/gemi_9.webp'),
  10: require('./assets/ships/gemi_10.webp'),
  11: require('./assets/ships/ship_11.webp'),
  12: require('./assets/ships/ship_12.webp'),
  13: require('./assets/ships/ship_13.webp'),
  14: require('./assets/ships/ship_14.webp'),
  15: require('./assets/ships/ship_15.webp'),
  16: require('./assets/ships/ship_16.webp'),
  17: require('./assets/ships/ship_17.webp'),
  18: require('./assets/ships/ship_18.webp'),
  19: require('./assets/ships/ship_19.webp'),
  20: require('./assets/ships/ship_20.webp'),
  21: require('./assets/ships/ship_21.webp'),
  22: require('./assets/ships/ship_22.webp'),
  23: require('./assets/ships/ship_23.webp'),
  24: require('./assets/ships/ship_24.webp'),
  25: require('./assets/ships/ship_25.webp'),
  26: require('./assets/ships/ship_26.webp'),
  27: require('./assets/ships/ship_27.webp'),
  28: require('./assets/ships/ship_28.webp'),
  29: require('./assets/ships/ship_29.webp'),
  30: require('./assets/ships/gemi_11.webp'),
  31: require('./assets/ships/ship_31.webp'),
  32: require('./assets/ships/ship_32.webp'),
  33: require('./assets/ships/ship_33.webp'),
  34: require('./assets/ships/ship_34.webp'),
  35: require('./assets/ships/gemi_12.webp'),
  36: require('./assets/ships/ship_36.webp'),
  37: require('./assets/ships/ship_37.webp'),
  38: require('./assets/ships/ship_38.webp'),
  39: require('./assets/ships/ship_39.webp'),
  40: require('./assets/ships/gemi_13.webp'),
  41: require('./assets/ships/ship_41.webp'),
  42: require('./assets/ships/ship_42.webp'),
  43: require('./assets/ships/ship_43.webp'),
  44: require('./assets/ships/ship_44.webp'),
  45: require('./assets/ships/gemi_14.webp'),
  46: require('./assets/ships/ship_46.webp'),
  47: require('./assets/ships/ship_47.webp'),
  48: require('./assets/ships/ship_48.webp'),
  49: require('./assets/ships/ship_49.webp'),
  50: require('./assets/ships/gemi_15.webp'),
  51: require('./assets/ships/ship_51.webp'),
  52: require('./assets/ships/ship_52.webp'),
  53: require('./assets/ships/ship_53.webp'),
  54: require('./assets/ships/ship_54.webp'),
  55: require('./assets/ships/ship_55.webp'),
  56: require('./assets/ships/ship_56.webp'),
  57: require('./assets/ships/ship_57.webp'),
  58: require('./assets/ships/ship_58.webp'),
  59: require('./assets/ships/ship_59.webp'),
  60: require('./assets/ships/ship_60.webp'),
  61: require('./assets/ships/ship_61.webp'),
  62: require('./assets/ships/ship_62.webp'),
  63: require('./assets/ships/ship_63.webp'),
  64: require('./assets/ships/ship_64.webp'),
  65: require('./assets/ships/ship_65.webp'),
  66: require('./assets/ships/ship_66.webp'),
  67: require('./assets/ships/ship_67.webp'),
  68: require('./assets/ships/ship_68.webp'),
  69: require('./assets/ships/ship_69.webp'),
  70: require('./assets/ships/ship_70.webp'),
  71: require('./assets/ships/ship_71.webp'),
  72: require('./assets/ships/ship_72.webp'),
  73: require('./assets/ships/ship_73.webp'),
  74: require('./assets/ships/ship_74.webp'),
  75: require('./assets/ships/ship_75.webp'),
  76: require('./assets/ships/ship_76.webp'),
  77: require('./assets/ships/ship_77.webp'),
  78: require('./assets/ships/ship_78.webp'),
  79: require('./assets/ships/ship_79.webp'),
  80: require('./assets/ships/ship_80.webp'),
  81: require('./assets/ships/ship_81.webp'),
  82: require('./assets/ships/ship_82.webp'),
  83: require('./assets/ships/ship_83.webp'),
  84: require('./assets/ships/ship_84.webp'),
  85: require('./assets/ships/ship_85.webp'),
  86: require('./assets/ships/ship_86.webp'),
  87: require('./assets/ships/ship_87.webp'),
  88: require('./assets/ships/ship_88.webp'),
  89: require('./assets/ships/ship_89.webp'),
  90: require('./assets/ships/ship_90.webp'),
  91: require('./assets/ships/ship_91.webp'),
  92: require('./assets/ships/ship_92.webp'),
  93: require('./assets/ships/ship_93.webp'),
  94: require('./assets/ships/ship_94.webp'),
  95: require('./assets/ships/ship_95.webp'),
  96: require('./assets/ships/ship_96.webp'),
  97: require('./assets/ships/ship_97.webp'),
  98: require('./assets/ships/ship_98.webp'),
  99: require('./assets/ships/ship_99.webp'),
  100: require('./assets/ships/ship_100.webp'),
  101: require('./assets/ships/ship_101.webp'),
  102: require('./assets/ships/ship_102.webp'),
  103: require('./assets/ships/ship_103.webp'),
  104: require('./assets/ships/ship_104.webp'),
  105: require('./assets/ships/ship_105.webp'),
  106: require('./assets/ships/ship_106.webp'),
  107: require('./assets/ships/ship_107.webp'),
  108: require('./assets/ships/ship_108.webp'),
  109: require('./assets/ships/ship_109.webp'),
  110: require('./assets/ships/ship_110.webp'),
  111: require('./assets/ships/ship_111.webp'),
  112: require('./assets/ships/ship_112.webp'),
  113: require('./assets/ships/ship_113.webp'),
  114: require('./assets/ships/ship_114.webp'),
  115: require('./assets/ships/ship_115.webp'),
  116: require('./assets/ships/ship_116.webp'),
  117: require('./assets/ships/ship_117.webp'),
  118: require('./assets/ships/ship_118.webp'),
  119: require('./assets/ships/ship_119.webp'),
  120: require('./assets/ships/ship_120.webp'),
  121: require('./assets/ships/ship_121.webp'),
  122: require('./assets/ships/ship_122.webp'),
  123: require('./assets/ships/ship_123.webp'),
  124: require('./assets/ships/ship_124.webp'),
  125: require('./assets/ships/ship_125.webp'),
  126: require('./assets/ships/ship_126.webp'),
  127: require('./assets/ships/ship_127.webp'),
  128: require('./assets/ships/ship_128.webp'),
  129: require('./assets/ships/ship_129.webp'),
  130: require('./assets/ships/ship_130.webp'),
  131: require('./assets/ships/ship_131.webp'),
  132: require('./assets/ships/ship_132.webp'),
  133: require('./assets/ships/ship_133.webp'),
  134: require('./assets/ships/ship_134.webp'),
  135: require('./assets/ships/ship_135.webp'),
  136: require('./assets/ships/ship_136.webp'),
  137: require('./assets/ships/ship_137.webp'),
  138: require('./assets/ships/ship_138.webp'),
  139: require('./assets/ships/ship_139.webp'),
  140: require('./assets/ships/ship_140.webp'),
  141: require('./assets/ships/ship_141.webp'),
  142: require('./assets/ships/ship_142.webp'),
  143: require('./assets/ships/ship_143.webp'),
  144: require('./assets/ships/ship_144.webp'),
  145: require('./assets/ships/ship_145.webp'),
  146: require('./assets/ships/ship_146.webp'),
  147: require('./assets/ships/ship_147.webp'),
  148: require('./assets/ships/ship_148.webp'),
  149: require('./assets/ships/ship_149.webp'),
  150: require('./assets/ships/ship_150.webp'),
  151: require('./assets/ships/ship_151.webp'),
  152: require('./assets/ships/ship_152.webp'),
  153: require('./assets/ships/ship_153.webp'),
  154: require('./assets/ships/ship_154.webp'),
  155: require('./assets/ships/ship_155.webp'),
  156: require('./assets/ships/ship_156.webp'),
  157: require('./assets/ships/ship_157.webp'),
  158: require('./assets/ships/ship_158.webp'),
  159: require('./assets/ships/ship_159.webp'),
  160: require('./assets/ships/ship_160.webp'),
  161: require('./assets/ships/ship_161.webp'),
  162: require('./assets/ships/ship_162.webp'),
  163: require('./assets/ships/ship_163.webp'),
  164: require('./assets/ships/ship_164.webp'),
  165: require('./assets/ships/ship_165.webp'),
  166: require('./assets/ships/ship_166.webp'),
  167: require('./assets/ships/ship_167.webp'),
  168: require('./assets/ships/ship_168.webp'),
  169: require('./assets/ships/ship_169.webp'),
  170: require('./assets/ships/ship_170.webp'),
  171: require('./assets/ships/ship_171.webp'),
  172: require('./assets/ships/ship_172.webp'),
  173: require('./assets/ships/ship_173.webp'),
  174: require('./assets/ships/ship_174.webp'),
  175: require('./assets/ships/ship_175.webp'),
  176: require('./assets/ships/ship_176.webp'),
  177: require('./assets/ships/ship_177.webp'),
  178: require('./assets/ships/ship_178.webp'),
  179: require('./assets/ships/ship_179.webp'),
  180: require('./assets/ships/ship_180.webp'),
  181: require('./assets/ships/ship_181.webp'),
  182: require('./assets/ships/ship_182.webp'),
  183: require('./assets/ships/ship_183.webp'),
  184: require('./assets/ships/ship_184.webp'),
  185: require('./assets/ships/ship_185.webp'),
  186: require('./assets/ships/ship_186.webp'),
  187: require('./assets/ships/ship_187.webp'),
  188: require('./assets/ships/ship_188.webp'),
  189: require('./assets/ships/ship_189.webp'),
  190: require('./assets/ships/ship_190.webp'),
  191: require('./assets/ships/ship_191.webp'),
  192: require('./assets/ships/ship_192.webp'),
  193: require('./assets/ships/ship_193.webp'),
  194: require('./assets/ships/ship_194.webp'),
  195: require('./assets/ships/ship_195.webp'),
  196: require('./assets/ships/ship_196.webp'),
  197: require('./assets/ships/ship_197.webp'),
  198: require('./assets/ships/ship_198.webp'),
  199: require('./assets/ships/ship_199.webp'),
  200: require('./assets/ships/ship_200.webp'),
};

const formatNumber = (num) => {
  let n = Number(num), u = 0;
  while (n >= 1000 && u < NUMBER_UNITS.length - 1) { n /= 1000; u++; }
  if (u === 0) return Math.floor(n).toString();
  const d = u === 1 ? (n < 100 ? 1 : 0) : n < 10 ? 2 : n < 100 ? 1 : 0; // en fazla 3 anlamlı hane
  return (Math.floor(n * 10 ** d) / 10 ** d).toFixed(d) + NUMBER_UNITS[u];
};
const formatGems = (n) => (n < 1e5 ? String(Math.floor(n)) : formatNumber(n)); // elmas tek tek sayılır: 1050, "1.0K" diye kısalmaz

const SWITCH = { trackColor: { false: '#46587a', true: '#1fae66' }, thumbColor: '#fff', activeThumbColor: '#fff' };
const BOOST_ON = ['#0b2f52', '#071d38']; // çalışan güçlendirmenin düğmesi: elmas yerine kalan süre yazar
const SHOP_AHEAD = 8; // markette görünen kilitli gemi sayısı; gerisinin resmi boşuna indirilmez
// Market açılınca listenin başı değil, oyuncunun en yüksek gemisi görünsün
const showRow = (el) => { if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); };

// Sayaç arttığında (yüklenirken değil) ses çalar
const useSoundOnRise = (value, name) => {
  const prev = useRef(value);
  useEffect(() => {
    if (value > prev.current) play(name);
    prev.current = value;
  }, [value]);
};

// isNarrow: ad sığmaz, isCompact: telefon (Ayarlar soldaki düğmede de olduğu için dişli gizlenir)
const Header = ({ look, stars, isNarrow, isCompact, name, coins, diamonds, playerLevel, playerXp, onOpenProfile, onOpenSettings, onOpenGold, onOpenGems }) => {
  const xpNeeded = getXpRequirement(playerLevel);
  const progress = Math.min(100, (playerXp / xpNeeded) * 100);
  
  return (
    <LinearGradient colors={look.top} style={styles.topBar}>
      <View style={styles.headerLeft}>
        <TouchableOpacity style={styles.profileSection} onPress={onOpenProfile}>
          <View style={styles.shieldIcon}>
            <Ico n="amblem" s={46} />
            <View style={styles.levelBadgeMini}>
              <Text style={styles.levelBadgeMiniText}>{playerLevel}</Text>
            </View>
          </View>
          <View style={[styles.profileInfo, isNarrow && { display: 'none' }]}>
            {stars > 0
              ? <><style>{NAME_CSS}</style><StarName stars={stars} style={{ maxWidth: 76, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', font: `800 ${name.length > 8 ? 11 : 14}px/1.25 system-ui, sans-serif` }}>{name}</StarName></>
              : <Text style={[styles.playerName, { maxWidth: 76, fontSize: name.length > 8 ? 11 : 14 }]} numberOfLines={1}>{name}</Text>}
            <View style={styles.xpContainer}>
              <View style={styles.xpBarBg}>
                <View style={[styles.xpBarFill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.xpText}>{formatNumber(playerXp)}/{formatNumber(xpNeeded)} ({Math.floor(progress)}%)</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.headerRight}>
        <View style={[styles.currencyPill, isCompact && { marginLeft: 5 }]}>
          <Ico n="altin" s={22} style={{ marginRight: isCompact ? 3 : 5 }} />
          <Text style={[styles.coinText, isCompact && { marginRight: 5 }]}>{formatNumber(coins)}</Text>
          <TouchableOpacity style={styles.plusButton} onPress={onOpenGold} aria-label="Altın al"><Text style={styles.plusButtonText}>+</Text></TouchableOpacity>
        </View>
        
        <View style={[styles.currencyPill, isCompact && { marginLeft: 5 }]}>
          <Ico n="elmas" s={22} style={{ marginRight: isCompact ? 3 : 5 }} />
          <Text style={[styles.diamondText, isCompact && { marginRight: 5 }]}>{formatGems(diamonds)}</Text>
          <TouchableOpacity style={styles.plusButton} onPress={onOpenGems} aria-label="Elmas al"><Text style={styles.plusButtonText}>+</Text></TouchableOpacity>
        </View>
        
        {!isCompact && <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.headerIconButton} onPress={onOpenSettings} aria-label="Ayarlar">
            <Ico n="ayar" s={32} />
          </TouchableOpacity>
        </View>}
      </View>
    </LinearGradient>
  );
};

const LevelBadge = ({ level, isLocked }) => (
  <View style={[styles.badgeContainer, isLocked && { backgroundColor: '#555' }]}>
    <Text style={styles.badgeText}>{isLocked ? '🔒' : level}</Text>
  </View>
);

const TRACK_SHIP = { position: 'absolute', display: 'flex', width: 45, height: 45, alignItems: 'center', justifyContent: 'center', zIndex: 10, willChange: 'transform' };
const TrackShip = memo(({ ship, topLevel, onLap, onRecall, speed, isPaused }) => (
  <LapRunner lapMs={getLapMs(ship.level, topLevel)} speed={speed} isPaused={isPaused} onLap={(share) => onLap(ship, lapPay(ship.level, topLevel) * share)} style={TRACK_SHIP}>
    <TouchableOpacity activeOpacity={0.8} onPress={() => onRecall(ship.id)} style={styles.shipTouchArea}>
      <Image source={SHIP_IMAGES[ship.level]} style={styles.strictImage} />
      <LevelBadge level={ship.level} />
    </TouchableOpacity>
  </LapRunner>
));

// canSell: filonun en yüksek seviyesindeki gemiler satılamaz
const DraggableShip = ({ glow, ship, index, canSell, onDrop }) => (
  <Draggable onDrop={(at, back) => onDrop(at, index, ship, back)} onHold={(at) => holdShip({ canSell, gold: sellPrice(ship.level) }, at)}>
    <View style={[styles.glowEffect, { shadowColor: glow }]} />
    <Image source={SHIP_IMAGES[ship.level]} style={styles.strictImage} />
    <LevelBadge level={ship.level} />
  </Draggable>
);

const GhostShip = ({ ship, onRecall }) => (
  <TouchableOpacity activeOpacity={0.5} onPress={() => onRecall(ship.id)} style={styles.ghostContainer}>
    <Image source={SHIP_IMAGES[ship.level]} style={[styles.strictImage, styles.ghostImage]} />
    <LevelBadge level={ship.level} />
  </TouchableOpacity>
);

const ChestCell = ({ cell, onOpen }) => <Chest onOpen={() => onOpen(cell.id)}><Ico n="sandik" s={50} /></Chest>;

const topOf = (grid) => Math.max(0, ...grid.map((s) => (s && !s.isChest ? Number(s.level) : 0)));

const GridSystem = ({ look, grid, gridRef, handleDrop, handleRecallGhost, handleOpenChest }) => (
  <View style={styles.trackInner}>
    <View ref={gridRef} style={styles.gridContainer}>
      {grid.map((cell, index) => (
        <View key={index} style={styles.gridCellBg}>
          {cell ? (
            cell.isChest ? (
              <ChestCell cell={cell} onOpen={handleOpenChest} />
            ) : cell.isGhost ? (
              <GhostShip ship={cell} onRecall={handleRecallGhost} />
            ) : (
              <DraggableShip glow={look.glow} key={`${cell.id}_${cell.level}`} ship={cell} index={index} canSell={Number(cell.level) < topOf(grid)} onDrop={handleDrop} />
            )
          ) : (
            <View style={[styles.emptySlot, { backgroundColor: look.slot[0], borderColor: look.slot[1] }]}>
               <Text style={[styles.emptyPlus, { color: look.slot[2] }]}>+</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  </View>
);

// memo: altın sayacı değişince pist ve ızgara yeniden çizilmez
// topLevel: filodaki en yüksek seviye; gemilerin hızı ona göre belirlenir (getLapMs)
const TrackSystem = memo(({ look, trackShips, topLevel, onLap, onRecall, trackRef, grid, gridRef, handleDrop, handleOpenChest, speed, isPaused }) => {
  return (
    <View ref={trackRef} style={styles.trackOuter}>
      <View style={[styles.dashedPath, { borderColor: look.path, shadowColor: look.glow }]} />
      
      <View style={styles.startArrows}>
        <Text style={[styles.arrowText, { color: look.arrow, textShadowColor: look.glow }]}>^</Text>
        <Text style={[styles.arrowText, { color: look.arrow, textShadowColor: look.glow }]}>^</Text>
        <Text style={[styles.arrowText, { color: look.arrow, textShadowColor: look.glow }]}>^</Text>
      </View>

      {trackShips.map(s => <TrackShip key={s.id} ship={s} topLevel={topLevel} onLap={onLap} onRecall={onRecall} speed={speed} isPaused={isPaused} />)}
      <Trash format={formatNumber} />
      <GridSystem look={look} grid={grid} gridRef={gridRef} handleDrop={handleDrop} handleRecallGhost={onRecall} handleOpenChest={handleOpenChest} />
    </View>
  );
});

// Kayıtlar adrese bağlı olduğu için herkes aynı güvenli adreste oynar (www ve http yönlenir)
if (!__DEV__ && (window.location.hostname.startsWith('www.') || (window.location.protocol === 'http:' && window.location.hostname !== 'localhost'))) {
  window.location.replace(`https://${window.location.hostname.replace(/^www\./, '')}${window.location.pathname}`);
}

// Telefonda basılı tutunca (bilgisayarda sağ tıkta) tarayıcının resim menüsü açılmasın; yazı kutularında yapıştırma çalışsın
window.addEventListener('contextmenu', (e) => { if (!(e.target.closest && e.target.closest('input, textarea'))) e.preventDefault(); });

// Hesap değişince ya da çıkış yapılınca oyun ekranı baştan kurulur (key), böylece hesaplar birbirine karışmaz.
export default function App() {
  const [session, setSession] = useState(() => ({ key: 0, ...readSession() }));
  useEffect(startTime, []);
  const open = (id, save) => setSession(s => ({ key: s.key + 1, id, save }));

  const handleGoogle = (id) => {
    const save = loadSave(id);
    if (!save) return false;
    startSession(id);
    open(id, save);
    return true;
  };
  const handleSignOut = () => {
    endSession();
    open(null, null);
  };

  return <GameScreen key={session.key} accountId={session.id} saved={session.save} onGoogle={handleGoogle} onSignOut={handleSignOut} onReload={(id) => open(id, loadSave(id))} />;
}

function GameScreen({ accountId, saved, onGoogle, onSignOut, onReload }) {
  const from = (key, fallback) => (saved && saved[key] !== undefined ? saved[key] : fallback);
  const { width, height } = useWindowDimensions();
  const appScale = Math.max(0.4, Math.min(1, width / 360, (height - 300) / 540));

  const [coins, setCoins] = useState(() => Math.max(0, from('coins', 50)));
  const [diamonds, setDiamonds] = useState(() => Math.max(0, from('diamonds', START_GEMS)));
  const coinsRef = useRef(coins);
  coinsRef.current = coins;
  const diamondsRef = useRef(diamonds);
  diamondsRef.current = diamonds;
  const [isSpeedBoost, setIsSpeedBoost] = useState(() => from('clock', {}).speedLeft > 0);
  const [isTurbo, setIsTurbo] = useState(() => from('clock', {}).turboLeft > 0); // 5x hız: uzun süre sonra dönen kaptanın hediyesi
  const [isIncomeBoost, setIsIncomeBoost] = useState(() => from('clock', {}).incomeLeft > 0);

  const [offer, setOffer] = useState(null); // denizaltı teklifi
  const dealRef = useRef(null); // teklif hesabının güncel girdileri
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  const offerOpenRef = useRef(false);
  offerOpenRef.current = isOfferOpen;

  // --- OYUN SAATİ ---
  // Sekme arka plandayken, soru ya da giriş ekranı açıkken durur: gelir, sandık, denizaltı ve güçlendirme süreleri birlikte bekler.
  const isSideways = useSideways();
  const [isHidden, setIsHidden] = useState(AppState.currentState !== 'active');
  const [isQuizOpen, setIsQuizOpen] = useState(() => from('isQuizOpen', false));
  const [isSpinning, setIsSpinning] = useState(false);
  // { name, type: 'misafir' | 'google', id }  (id: kayıt anahtarı, yalnızca Google'da)
  const [player, setPlayer] = useState(() => (!saved ? null : accountId === GUEST_ID ? { name: saved.name, type: 'misafir' } : { name: saved.name, type: 'google', id: accountId }));
  const [authView, setAuthView] = useState(() => (saved && accountId === GUEST_ID && hasReturned() ? 'login' : null)); // oyun içinden açılınca: 'menu' | 'nick'
  const isAuthOpen = !player || authView !== null;
  const playerName = player ? player.name : 'Kaptan';
  const [isTakenOver, setIsTakenOver] = useState(false); // aynı hesap başka sekmede açıldı
  const snapshotRef = useRef(null); // o anki kayıt: { id, data }; misafirde id GUEST_ID
  const cloud = useCloud({
    id: player && player.type === 'google' ? player.id : null,
    active: !isTakenOver,
    getData: () => (snapshotRef.current ? JSON.parse(JSON.stringify(snapshotRef.current.data)) : null),
    onLoad: onReload,
    onOff: () => toast('Cihazlar arası kayıt kapalı. İlerlemen yalnızca bu cihazda.'),
  });
  const [isCloudAsking, setIsCloudAsking] = useState(false);
  const [firstView] = useState(() => (!saved && hasReturned() ? 'login' : 'menu')); // Google'dan tam sayfa dönüldüyse giriş orada tamamlanır
  const [isLoginLater, setIsLoginLater] = useState(false); // oturumu düşen cihaz: "şimdi değil" dendi
  const isCloudOpen = !isAuthOpen && !isTakenOver && (isCloudAsking || !cloud.asked || (cloud.status === 'login' && !isLoginLater));
  const status = useStatus(player && player.type === 'google' ? player.id : null); // yönetici işlemleri: yasak, ad, elmas
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isExitOpen, setIsExitOpen] = useState(false); // geri tuşuyla çıkış sorusu
  const backRef = useRef(null);
  useEffect(() => { backRef.current = watchBack(() => setIsExitOpen(true)); return () => backRef.current.stop(); }, []);
  useBack(() => false, status.yasak || isSideways || isQuizOpen || isTakenOver || ['checking', 'conflict', 'taken'].includes(cloud.status)); // bunlar geri tuşuyla geçilemez
  const isPaused = isExitOpen || status.yasak || isHidden || isSideways || isQuizOpen || isAuthOpen || isTakenOver || isCloudOpen || ['checking', 'conflict', 'taken'].includes(cloud.status);
  const pausedRef = useRef(false);
  pausedRef.current = isPaused;
  const spinningRef = useRef(false);
  spinningRef.current = isSpinning;
  const clock = useRef({ chest: 0, submarine: 60 * 1000, offerLeft: 0, quiz: 0, turboLeft: 0, speedLeft: 0, incomeLeft: 0, owedChests: 0, owedWait: 0, owedShips: [], gemHeat: 0, gemLaps: 0, played: 0, raid: 0, scout: 0, scoutOut: 0, scoutGems: 0, tax: 0, boss: 5 * 60e3, calm: 0, seen: 0, since: 0, ...from('clock', {}), quiz: 0 }).current;
  // seen: oyunun en son aktığı an, sunucunun saatiyle (time.js). since: internet yokken o andan beri oynanan süre; saat öğrenilince ayrı kalınan süreden düşülür. Sayfa kapalıyken, arka plandayken ya da soru açıkken ilerlemez; aradaki süre "sen yokken kazanç" olur.
  const [away, setAway] = useState(null); // { ms, gold, gift: uzun ayrılığın hediye altını }
  const liveRef = useRef({}); // oyun saatinin okuduğu güncel değerler
  const [raid, setRaid] = useState(null); // { isFleet, ships: [{ hp, max, kind, end, loot }] }
  const raidRef = useRef(null);
  raidRef.current = raid;
  const [visitor, setVisitor] = useState(null); // { who: 'kasif' | 'bol' | 'az' | 'kaptan' | 'melih', gems }
  const visitorRef = useRef(null);
  visitorRef.current = visitor;

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') pausedRef.current = true;
      setIsHidden(s !== 'active');
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now(), dt = Math.min(1000, now - last); // bilgisayar uykudan dönerse geçen süre sayılmaz
      last = now;
      if (pausedRef.current) return;
      const time = trustedNow(), live = liveRef.current;
      const missed = time && clock.seen ? time - clock.seen - clock.since : 0;
      const isBack = missed >= RETURN.after && clock.since < RETURN.offline;
      if (time) { clock.seen = time; clock.since = 0; } else clock.since += dt;
      const gold = Math.floor(awayGold(live.levels, missed, live.bonus, AWAY_MAX_MS + awayHours(itemsRef.current) * 3600e3) * awayBoost(itemsRef.current) * perksRef.current.away);
      if (isBack) {
        const gift = goldForMinutes(RETURN.minutes, maxLevelRef.current);
        setCoins(c => c + gold + gift);
        setDiamonds(d => d + RETURN.gems);
        clock.turboLeft = Math.max(clock.turboLeft, RETURN.boost); setIsTurbo(true);
        clock.incomeLeft += RETURN.boost; setIsIncomeBoost(true);
        play('win');
        setAway({ ms: missed, gold, gift });
      } else if (gold > 0) {
        setCoins(c => c + gold);
        if (missed >= AWAY_SHOW) setAway({ ms: missed, gold }); else toast(`Sen yokken filon ${formatNumber(gold)} altın kazandı.`, 'altin');
      }
      clock.played += dt;
      // Baskın ve ziyaretçiler: aynı anda tek olay; açık pencere varken beklerler. clock.scoutGems: kaşifin getireceği elmas (yoldayken)
      if (!live.isGuide) {
        if (live.topLevel >= RAID_FROM) clock.raid += dt;
        if (live.topLevel >= SCOUT_FROM) clock.scout += dt;
        if (live.topLevel >= TAX_FROM) clock.tax += dt;
        if (live.topLevel >= BOSS_FROM) clock.boss += dt; // 5. dakikadan başlar: kaptanın haracıyla aynı ana denk gelmesin
        if (clock.scoutGems) clock.scoutOut -= dt;
        if (live.isBusy) { /* pencere kapanınca sürer */ }
        else if (raidRef.current) { if (raidRef.current.ships.some(s => !s.end) && (clock.raidLeft -= dt) <= 0) live.endRaid(); else if (raidRef.current.boss) live.turnBoss(); }
        else if (visitorRef.current) { if ((clock.visitLeft -= dt) <= 0) live.refuseVisitor(); }
        else if ((clock.calm = Math.max(0, clock.calm - dt)) > 0) { /* olaylar üst üste binmesin */ }
        else if (clock.scoutGems && clock.scoutOut <= 0) {
          const gems = clock.scoutGems;
          clock.scoutGems = 0;
          setDiamonds(d => d + gems);
          live.meet({ who: gems > SCOUT_COST ? 'bol' : 'az', gems });
        } else if (clock.boss >= BOSS_EVERY) live.meet({ who: 'melih', gems: BOSS_GEMS + perksRef.current.boss }); // sayaç savaş bitince sıfırlanır: sayfayı yenileyen kaçamaz
        else if (clock.tax >= TAX_EVERY) { clock.tax = 0; live.meet({ who: 'kaptan', gems: TAX_COST }); }
        else if (clock.scout >= SCOUT_EVERY && !clock.scoutGems && live.diamonds >= SCOUT_COST) { clock.scout = 0; live.meet({ who: 'kasif', gems: SCOUT_COST }); }
        else if (clock.raid >= RAID_EVERY) live.startRaid(false);
      }
      clock.gemHeat = Math.max(0, clock.gemHeat - dt / GEM_COOL_MS); // altınla alınan elmasın yükselen fiyatı oynadıkça iner

      if (clock.turboLeft > 0) { if ((clock.turboLeft -= dt) <= 0) { clock.turboLeft = 0; setIsTurbo(false); } } // 2x hız o sırada bekler
      else if (clock.speedLeft > 0 && (clock.speedLeft -= dt) <= 0) { clock.speedLeft = 0; setIsSpeedBoost(false); }
      if (clock.incomeLeft > 0 && (clock.incomeLeft -= dt) <= 0) { clock.incomeLeft = 0; setIsIncomeBoost(false); }
      // Çarktan ve günlük sandıktan çıkan gemiler sıraya girer, boş yere iner
      if (clock.owedShips.length > 0 && freeSlotsRef.current > 0) {
        const level = clock.owedShips.shift();
        freeSlotsRef.current -= 1;
        setGrid(prev => {
          const i = prev.indexOf(null);
          return i < 0 ? prev : prev.map((v, k) => (k === i ? { id: Date.now().toString() + Math.random(), level } : v));
        });
      }
      // Izgara doluyken sayaç inişe az kala durur: tek sandık bekler, birikmez; açılan yeri oyuncunun elinden hemen kapmaz
      const chestEvery = CHEST_EVERY * chestSpeed(itemsRef.current) * perksRef.current.chest;
      if (freeSlotsRef.current > 0 || clock.chest < chestEvery - CHEST_LAND) clock.chest += dt;
      if (clock.chest >= chestEvery && freeSlotsRef.current > 0) { clock.chest = 0; freeSlotsRef.current -= 1; dropChest(); }
      // Izgaraya sığmayan hediye sandıkları yer açıldıkça iner
      if (clock.owedChests > 0 && (clock.owedWait += dt) >= 3000 && freeSlotsRef.current > 0) { clock.owedWait = 0; clock.owedChests -= 1; dropChest(3); }
      if (clock.offerLeft > 0) {
        if (!offerOpenRef.current && (clock.offerLeft -= dt) <= 0) { clock.offerLeft = 0; setOffer(null); }
      } else if (!live.isGuide && (clock.submarine += dt) >= OFFER_EVERY) { clock.submarine = 0; clock.offerLeft = OFFER_STAYS; const next = pickOffer(dealRef.current, clock.lastOffer); clock.lastOffer = next.title; setOffer(next); play('sonar'); }
      if ((clock.quiz += dt) >= QUIZ_IDLE && !spinningRef.current && !unlockRef.current) { clock.quiz = 0; setIsQuizOpen(true); }
    }, 500);
    // Fare kıpırtısı sayılmaz: gemiler imlecin altından geçince tarayıcı kendiliğinden hareket olayı üretebilir
    const touched = () => { clock.quiz = 0; };
    const signs = ['pointerdown', 'keydown', 'wheel', 'visibilitychange'];
    signs.forEach((e) => document.addEventListener(e, touched, { capture: true, passive: true }));
    return () => { clearInterval(timer); signs.forEach((e) => document.removeEventListener(e, touched, { capture: true })); };
  }, []);

  // Görev sayaçları
  const [stats, setStats] = useState(() => ({ merges: 0, spins: 0, boosts: 0, deals: 0, fleet: 0, track: 0, dailies: 0, spent: 0, exchange: 0, combo: 0, income: 0, floor: 0, bigMerge: 0, hugeMerge: 0, lapGems: 0, raids: 0, boss: 0, marti: 0, ...from('stats', {}) }));
  const bump = (key, n = 1) => setStats(s => ({ ...s, [key]: s[key] + n }));
  const countMerge = (level) => { bump('merges'); if (level >= BIG_LEVEL) bump('bigMerge'); if (level >= HUGE_LEVEL) bump('hugeMerge'); score(mergePoints(level, liveRef.current.topLevel)); }; // level: birleşen gemilerin seviyesi
  const takeCoins = (n) => {
    if (!(n >= 0) || coinsRef.current < n) return false;
    coinsRef.current -= n;
    if (n > 0) setCoins(c => Math.max(0, c - n));
    return true;
  };
  const takeGems = (n, count = true) => {
    if (!(n >= 0) || diamondsRef.current < n) return false;
    diamondsRef.current -= n;
    if (n > 0) { setDiamonds(d => Math.max(0, d - n)); if (count) bump('spent', n); }
    return true;
  };
  const spendGems = (n) => takeGems(n, true);

  // Süreler üst üste eklenir
  const addSpeedBoost = (ms) => { clock.speedLeft += ms * boostLength(itemsRef.current) * perksRef.current.boost; setIsSpeedBoost(true); bump('boosts'); };
  const addIncomeBoost = (ms) => { clock.incomeLeft += ms * boostLength(itemsRef.current) * perksRef.current.boost; setIsIncomeBoost(true); bump('boosts'); };

  const dropChest = (below = 5) => {
    setGrid(prev => {
      const emptyIdxs = prev.map((v, i) => v === null ? i : -1).filter(i => i !== -1);
      if (emptyIdxs.length === 0) return prev;
      const ng = [...prev];
      ng[emptyIdxs[Math.floor(Math.random() * emptyIdxs.length)]] = { id: Date.now().toString() + Math.random(), isChest: true, level: Math.max(1, maxLevelRef.current - below + chestLevel(itemsRef.current)) };
      return ng;
    });
  };

  const closeOffer = () => {
    clock.offerLeft = 0;
    setIsOfferOpen(false);
    setOffer(null);
  };

  const offerTakenRef = useRef(null);
  const acceptOffer = () => {
    if (!offer || offerTakenRef.current === offer || freeSlotsRef.current < (offer.slots || 0)) return;
    if (offer.gold ? !takeCoins(offer.gold) : !takeGems(offer.cost)) return;
    offerTakenRef.current = offer;
    freeSlotsRef.current -= offer.slots || 0;
    if (offer.gems) { diamondsRef.current += offer.gems; setDiamonds(d => d + offer.gems); clock.gemHeat += offer.gems; bump('exchange', offer.gems); }
    bump('deals');
    if (offer.slots) {
      setGrid(prev => {
        let left = offer.slots;
        return prev.map(v => (v === null && left-- > 0 ? { id: Date.now().toString() + Math.random(), ...offer.cell } : v));
      });
    }
    if (offer.income) addIncomeBoost(offer.income);
    if (offer.speed) addSpeedBoost(offer.speed);
    play('reward');
    closeOffer();
  };

  const [playerLevel, setPlayerLevel] = useState(() => from('playerLevel', 1));

  const [playerXp, setPlayerXp] = useState(() => from('playerXp', 0));
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => from('soundEnabled', getAudioPrefs().soundEnabled));
  const [soundVolume, setSoundVolume] = useState(() => from('soundVolume', getAudioPrefs().soundVolume));
  const [musicEnabled, setMusicEnabled] = useState(() => from('musicEnabled', getAudioPrefs().musicEnabled));
  const [musicVolume, setMusicVolume] = useState(() => from('musicVolume', getAudioPrefs().musicVolume));
  const [vibrationEnabled, setVibrationEnabled] = useState(() => from('vibrationEnabled', getAudioPrefs().vibrationEnabled));
  useEffect(() => {
    setAudio({ soundEnabled, soundVolume, musicEnabled, musicVolume, vibrationEnabled });
  }, [soundEnabled, soundVolume, musicEnabled, musicVolume, vibrationEnabled]);
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const f = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);
  const toggleFullscreen = () => {
    const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    p.catch(() => toast('Tarayıcın tam ekrana izin vermedi.'));
  };
  const [registerDate, setRegisterDate] = useState(() => from('registerDate', new Date().toLocaleDateString('tr-TR')));
  const [totalEarnedCoins, setTotalEarnedCoins] = useState(() => from('totalEarnedCoins', 50));
  
  const [chestsOpened, setChestsOpened] = useState(() => from('chestsOpened', 0));
  const [shipsBought, setShipsBought] = useState(() => from('shipsBought', 0));

  const [isDailyOpen, setIsDailyOpen] = useState(false);
  const [currentDailyDay, setCurrentDailyDay] = useState(() => ((Math.max(1, Math.floor(from('currentDailyDay', 1))) - 1) % DAILY_REWARDS.length) + 1);
  const [lastClaimTime, setLastClaimTime] = useState(() => from('lastClaimTime', null));
  const [timeRemainingStr, setTimeRemainingStr] = useState('...'); // 'ALINABİLİR', 'İNTERNET' (saat bilinmiyor) ya da kalan süre

  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);

  const [daily, setDaily] = useState(() => { // günlük görevler: { day, base, gold, given, boxes }
    const d = from('gunluk', null), t = from('tur', null);
    return d && d.base && from('yildiz', 0) && !(t && Number.isFinite(t.kazanc)) ? { ...d, base: { ...d.base, earned: 0 } } : d; // yeni tur sayacı (tour) sıfırdan sayar
  });
  // Haftalık yarış (race.js): hafta 0 ise henüz öğrenilmedi. raceWon: ödülü alınan son hafta
  const [race, setRace] = useState(() => from('yaris', { hafta: 0, puan: 0 }));
  const [raceWon, setRaceWon] = useState(() => from('yarisOdul', 0));
  // Genel sıralama yıldızdan sonra son doğuştan beri kazanılan altına (kazanc) bakar; gecen: biten turların kazancı, bas: o andaki toplam kazanç.
  // kazanc ayrı sayılır: 1e65'lik toplamın yanında yeni turun altını yuvarlanıp kaybolur, farkı alınamaz
  const [tour, setTour] = useState(() => {
    const t = from('tur', null), n = from('yildiz', 0);
    if (t && Number.isFinite(t.kazanc)) return t;
    const kazanc = n ? Math.max(0, coins - 50, t ? totalEarnedCoins - t.bas : 0) : totalEarnedCoins; // sayaç gelmeden önce yeniden doğmuş oyuncu cüzdanındakiyle başlar
    return { bas: t ? t.bas : n ? totalEarnedCoins : 0, kazanc, gecen: t ? t.gecen : Array(n).fill(Math.floor(totalEarnedCoins)) };
  });
  const addEarned = (n) => { setTotalEarnedCoins(x => x + n); setTour(t => ({ ...t, kazanc: t.kazanc + n })); };
  const score = (n) => { if (n) setRace(r => ({ ...r, puan: r.puan + n })); };
  const [claimedStages, setClaimedStages] = useState(() => from('claimedStages', {})); // görev anahtarı -> alınan aşama sayısı

  const [purchaseCounts, setPurchaseCounts] = useState(() => from('purchaseCounts', {})); 
  const [grid, setGrid] = useState(() => from('grid', Array(10).fill(null)));
  const [trackShips, setTrackShips] = useState(() => from('trackShips', []));
  const [topLevel, setTopLevel] = useState(() => from('topLevel', [...grid, ...trackShips].reduce((m, s) => Math.max(m, (s && Number(s.level)) || 1), 1))); // şimdiye kadar ulaşılan en yüksek seviye
  const [unlockedLevel, setUnlockedLevel] = useState(null); // animasyonu oynayan yeni seviye
  const unlockRef = useRef(null);
  unlockRef.current = unlockedLevel;
  const [items, setItems] = useState(() => from('items', [])); // çarktan çıkan hazineler
  const itemsRef = useRef(items);
  itemsRef.current = items;
  // Deniz temaları (skins.js): skins alınanlar, skin kullanılan. Yalnızca kullanılan temanın avantajı işler
  const [skins, setSkins] = useState(() => from('temalar', []));
  const [skin, setSkin] = useState(() => skinOf(from('tema', DEFAULT_SKIN)).key);
  const [trying, setTrying] = useState(null); // mağazada önizlenen tema; kaydedilmez, avantajı işlemez
  const view = trying || skin;
  const look = LOOKS[view];
  const [port, setPort] = useState(() => from('liman', {})); // liman binalarının kademeleri (harbor.js)
  const [title, setTitle] = useState(() => from('unvan', null)); // seçili unvan (titles.js)
  const [isPortOpen, setIsPortOpen] = useState(false);
  const [isTitlesOpen, setIsTitlesOpen] = useState(false);
  const perks = useMemo(() => perksOf(skin, harborPerks(port)), [skin, port]);
  const perksRef = useRef(perks);
  perksRef.current = perks;
  const [stars, setStars] = useState(() => from('yildiz', 0)); // yeniden doğuş sayısı (rebirth.js)
  const bestLevel = stars ? MAX_LEVEL : topLevel; // topLevel yeniden doğunca 1'e döner; albüm, unvan ve görevler en iyisine bakar
  const [isRebirthOpen, setIsRebirthOpen] = useState(false);
  const [finalAt, setFinalAt] = useState(() => from('final', null)); // görevlerin tamamını bitirdiği an; sonradan görev eklense de silinmez
  const [isFinaleOpen, setIsFinaleOpen] = useState(false);
  const [rankTab, setRankTab] = useState('sira'); // sıralama penceresi: 'sira', 'hafta' (haftalık yarış) ya da 'duvar' (Efsaneler Duvarı)
  const baseBonus = itemBonus(items) + perks.bonus;
  const goldBonus = (100 + baseBonus) * starRate(stars) - 100; // yüzde
  const spinCost = perks.spin || SPIN_COST;
  const gemLaps = perks.laps || GEM_LAPS;
  const [isThemesOpen, setIsThemesOpen] = useState(false);
  const [starTaken, setStarTaken] = useState(() => { const t = from('yildizGorev', null); return t && t.yildiz === stars ? t : { yildiz: stars, alinan: 0 }; }); // Yıldız görevleri: bu turda alınan ödül sayısı
  const [isRepaid, setIsRepaid] = useState(() => !saved || from('telafi', false)); // eski kayıtlara bir kez verilen elmas (veteranGems)
  const [knowsTop, setKnowsTop] = useState(() => from('bilgi200', false)); // "oyun bitmedi" penceresini gördü mü
  const [isTopNewsOpen, setIsTopNewsOpen] = useState(false);
  const topNewsAt = useRef(0);
  const [knowsLaps, setKnowsLaps] = useState(() => from('turBilgi', false)); // elmas turu tanıtım kartını gördü mü
  const [keys, setKeys] = useState(() => from('hazineHakki', 0)); // henüz çevrilmemiş hazine çarkı
  const [boxes, setBoxes] = useState(() => from('sandikHakki', 0)); // henüz açılmamış çark sandığı
  const boxesRef = useRef(boxes);
  boxesRef.current = boxes;
  const [album, setAlbum] = useState(() => from('album', [])); // ödülü alınan temalar
  const [isAlbumOpen, setIsAlbumOpen] = useState(false);
  const [milestones, setMilestones] = useState(() => from('odul', [])); // elması verilen büyük seviyeler (economy.js MILESTONES)
  // Yöneticinin verdiği elmas toplamından bu kayda işlenen kısım. Elmasla aynı kayıtta durur: kayıt geri dönse de iki kez eklenmez.
  const [gift, setGift] = useState(() => from('hediye', null));
  const giftRef = useRef(gift);
  const canReceive = !isAuthOpen && !isTakenOver && !status.yasak && !['checking', 'conflict', 'taken'].includes(cloud.status);
  useEffect(() => {
    if (!canReceive) return;
    if (status.ad && player.name !== status.ad) {
      setPlayer(p => ({ ...p, name: status.ad }));
      toast(`Yönetici kaptan adını ${status.ad} yaptı.`);
    }
    const total = status.hediye;
    if (!total) return;
    const old = giftRef.current;
    const diff = total.elmas - (old && old.no === total.no ? old.elmas : 0);
    if (!diff && old && old.no === total.no) return;
    giftRef.current = total;
    setGift(total);
    if (!diff) return;
    setDiamonds(d => Math.max(0, d + diff));
    if (diff > 0) play('reward');
    toast(diff > 0 ? `Yöneticiden ${diff} elmas geldi!` : `Yönetici ${-diff} elmasını geri aldı.`, 'elmas');
  }, [status, canReceive]);
  const rename = () => {
    if (status.ad) toast('Kaptan adını yönetici belirledi, değiştirilemez.');
    else setAuthView('nick');
  };
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isGoldOpen, setIsGoldOpen] = useState(false);
  const freeSlots = grid.filter(v => v === null).length;
  const [isGemOpen, setIsGemOpen] = useState(false);
  const freeSlotsRef = useRef(0);
  freeSlotsRef.current = freeSlots;

  // --- KAYIT --- misafirinki yalnızca bu cihazda kalır; her 5 saniyede ve sayfa gizlenirken/kapanırken yazılır
  const [saveFailed, setSaveFailed] = useState(false);
  const saveId = !player ? null : player.type === 'google' ? player.id : GUEST_ID;
  const isMovingRef = useRef(false); // misafir oyunu yeni hesaba geçiyor
  snapshotRef.current = player ? {
    id: saveId,
    data: { name: player.name, stats, clock, coins, diamonds, playerLevel, playerXp, soundEnabled, soundVolume, musicEnabled, musicVolume, vibrationEnabled, topLevel, registerDate, totalEarnedCoins, chestsOpened, shipsBought, currentDailyDay, lastClaimTime, claimedStages, purchaseCounts, items, temalar: skins, tema: skin, liman: port, yildiz: stars, yildizGorev: starTaken, final: finalAt, unvan: title, telafi: isRepaid, bilgi200: knowsTop, turBilgi: knowsLaps, hazineHakki: keys, sandikHakki: boxes, album, odul: milestones, gunluk: daily, tur: tour, yaris: race, yarisOdul: raceWon, hediye: gift, grid, trackShips, isQuizOpen },
  } : null;
  const persist = () => {
    const s = snapshotRef.current;
    if (!s) return;
    if (!ownsTab()) { setIsTakenOver(true); return; }
    setSaveFailed(!writeSave(s.id, s.data));
  };
  useEffect(() => {
    if (!player) return;
    startSession(saveId);
    claimTab();
    keepStorage();
    persist();
    if (isMovingRef.current && loadSave(saveId)) { isMovingRef.current = false; deleteSave(GUEST_ID); } // hesaba yazıldı: aynı oyun başka hesaba da kopyalanmasın
    const offTabLost = onTabLost(() => setIsTakenOver(true));
    const timer = setInterval(() => { if (!document.hidden) persist(); }, 5000);
    const onHide = () => { if (document.hidden) persist(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', persist);
    return () => {
      clearInterval(timer);
      offTabLost();
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', persist);
    };
  }, [player]);

  // Temaların avantajı eskiden birikiyordu: teması olup avantajsız denizde oynayana bir kez söylenir
  useEffect(() => {
    if (!canReceive || !countFeatured(skins) || Object.keys(skinOf(skin).perks).length) return undefined;
    try { if (window.localStorage.getItem('shipmerge.temanot')) return undefined; window.localStorage.setItem('shipmerge.temanot', '1'); } catch (e) { return undefined; }
    const timer = setTimeout(() => toast('Artık yalnızca kullandığın temanın avantajı işliyor. Temalar\'dan birini seçebilirsin.', 'tema', 6000), 4000);
    return () => clearTimeout(timer);
  }, [canReceive]);

  // İnternetsiz oyun yalnızca kaydı olan, yani Google ile giren oyuncu için
  const isKept = !!player && player.type === 'google';
  useEffect(() => (isKept ? startOffline(() => maxLevelRef.current) : undefined), [isKept]);
  useEffect(() => {
    if (!isKept) return undefined;
    let toldAt = -Infinity, isAway = false; // dalgalı bağlantıda üst üste yazmasın
    const tell = () => {
      isAway = true;
      if (performance.now() - toldAt < 5 * 60e3) return;
      toldAt = performance.now();
      toast('İnternetin yok. Oynamaya devam et kaptan, verilerin internete bağlanınca güncellenecek.', 'kumsaati', 6000);
    };
    const back = () => { if (isAway) toast('İnternet geldi, verilerin güncelleniyor.', 'kumsaati'); isAway = false; };
    window.addEventListener('offline', tell);
    window.addEventListener('online', back);
    const timer = setTimeout(() => { if (navigator.onLine === false || !trustedNow()) tell(); }, 9000); // internetsiz açıldıysa
    return () => { clearTimeout(timer); window.removeEventListener('offline', tell); window.removeEventListener('online', back); };
  }, [isKept]);

  useSoundOnRise(stats.merges, 'merge');
  useSoundOnRise(shipsBought, 'buy');
  useSoundOnRise(chestsOpened, 'chest');
  useSoundOnRise(trackShips.length, 'splash');
  useSoundOnRise(playerLevel, 'levelup');

  const signOut = async () => {
    persist();
    await cloud.signOut();
    leaveRanking(player.id);
    onSignOut();
  };
  const toggleCloud = async (isOn) => {
    if (isOn) { setIsSettingsOpen(false); setIsCloudAsking(true); return; }
    toast(await cloud.disable() ? 'Sunucudaki kopya silindi. İlerlemen bu cihazda duruyor.' : 'Kapatılamadı. Bağlantını kontrol et ya da çıkıp yeniden gir.');
  };
  const [confirmDelete, setConfirmDelete] = useState(false);
  const deleteAccount = async () => {
    const s = snapshotRef.current;
    if (s && !((cloud.status === 'off' || await cloud.disable()) && await deleteRanking(s.id))) {
      play('error');
      toast('Sunucudaki kaydın silinemedi. Bağlantını kontrol et ya da çıkıp yeniden giriş yaptıktan sonra dene.');
      return;
    }
    snapshotRef.current = null; // silinen kayıt tekrar yazılmasın
    if (s) { deleteSave(s.id); forgetCloud(s.id); }
    onSignOut();
  };
  const leaveGuest = () => { persist(); onSignOut(); }; // oyunu cihazda kalır, misafir düğmesi kaldığı yerden açar
  const deleteGuest = () => {
    snapshotRef.current = null; // silinen kayıt tekrar yazılmasın
    deleteSave(GUEST_ID);
    onSignOut();
  };
  
  const gridRef = useRef(); 
  const trackRef = useRef();

  const maxLevel = useMemo(() => {
    let max = 1;
    grid.forEach(s => { if (s && s.level && Number(s.level) > max) max = Number(s.level); });
    trackShips.forEach(s => { if (s.level && Number(s.level) > max) max = Number(s.level); });
    return max;
  }, [grid, trackShips]);

  const maxLevelRef = useRef(1);
  useEffect(() => { maxLevelRef.current = maxLevel; }, [maxLevel]);
  useEffect(() => {
    if (maxLevel <= topLevel) return;
    setTopLevel(maxLevel);
    setUnlockedLevel(maxLevel);
  }, [maxLevel]);

  const ranking = useRanking({
    active: !!player && !isTakenOver && !status.yasak && cloud.status !== 'taken',
    account: player && player.type === 'google' ? player.id : null,
    name: playerName,
    title,
    stars,
    isLegend: !!finalAt,
    score: Math.floor(tour.kazanc),
    tours: tour.gecen,
    race,
    open: isLeaderboardOpen,
  });

  // Elmasın altın fiyatı ve denizaltı teklifleri filonun kazancına göre belirlenir
  const income = fleetIncome(grid.filter(s => s && !s.isChest).map(s => s.level), topLevel, goldBonus);
  dealRef.current = { maxLevel, income, purchaseCounts, gemHeat: clock.gemHeat, coins, diamonds, freeSlots, marketRate: marketRate(items) * perks.market };
  const shipCost = (level) => (shipsBought === 0 && level === 1 && !stars ? 0 : Math.floor(getShipCost(level, purchaseCounts[level] || 0) * marketRate(items) * perks.market)); // ilk gemi hediye

  const quickBuyLevel = maxLevel < 5 ? 1 : maxLevel - 4;
  const quickBuyCost = shipCost(quickBuyLevel);
  const canAffordQuick = coins >= quickBuyCost;

  const [isSpinOpen, setIsSpinOpen] = useState(false);
  const [wheel, setWheel] = useState('cark'); // çark penceresinde görünen: 'cark', 'hazine' (hazine çarkı) ya da 'sandik' (çark sandığı)
  const nextWheel = keys > 0 ? 'hazine' : boxes > 0 ? 'sandik' : 'cark';
  const spinCount = useRef(1); // son çevirişte kaç kez peş peşe döndü
  const openWheel = () => { setWheel(nextWheel); setIsSpinOpen(true); };
  // Hazine ya da sandık dilimi gelince ödül bir an görünür, sonra hazine çarkı ya da sandık açılır. Beklemek istemeyen düğmeye dokunup hemen açar
  const goNext = () => { play('reward'); setWheel(nextWheel); };
  useEffect(() => {
    if (!isSpinOpen || wheel !== 'cark' || isSpinning || nextWheel === 'cark') return;
    const timer = setTimeout(goNext, spinCount.current > 1 ? 1500 : isSkipOn() ? 250 : 500); // beşlinin sonuçları okunabilsin
    return () => clearTimeout(timer);
  }, [isSpinOpen, wheel, isSpinning, nextWheel]);

  const [isBoostMenuOpen, setIsBoostMenuOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const isPanelOpen = isAdminOpen || isShopOpen || isGoldOpen || isGemOpen || isSettingsOpen || isProfileOpen || isDailyOpen || isLeaderboardOpen || isSpinOpen || isBoostMenuOpen || isOfferOpen || isAlbumOpen || isThemesOpen || isPortOpen || isTitlesOpen || isRebirthOpen || isTopNewsOpen || isFinaleOpen || isShareOpen || away !== null;

  // İlk giriş rehberi yalnızca hiç birleştirme yapmamış yeni oyuncuya
  const [isGuide, setIsGuide] = useState(() => !isGuideSeen() && topLevel === 1 && stats.merges === 0);
  const guide = isGuide && !isAuthOpen ? guideStep({ grid, tracked: trackShips.length > 0 || stats.track > 0, bought: shipsBought > 0, merges: stats.merges, chests: chestsOpened, canAfford: canAffordQuick }) : null;
  const endGuide = () => { markGuideSeen(); setIsGuide(false); };
  const isWaitingChest = !!guide && guide.no === 3 && chestsOpened === 0;
  useEffect(() => { if (isWaitingChest) clock.chest = Math.max(clock.chest, CHEST_EVERY - 4000); }, [isWaitingChest]); // yeni oyuncu ilk sandığı beklemesin

  // Telefonda pencere denizin üstünü örter: arkadaki süsler durur, gemiler seyrek çizilir
  useEffect(() => { setCovered(isPanelOpen && width < 700); }, [isPanelOpen, width < 700]);
  useEffect(() => startPace(() => {
    try { if (window.localStorage.getItem('shipmerge.sadebilgi')) return; window.localStorage.setItem('shipmerge.sadebilgi', '1'); } catch (e) { return; }
    toast('Telefonun rahatlasın diye deniz sadeleşti. Ayarlar\'dan değiştirebilirsin.', 'ayar');
  }), []);

  liveRef.current = { levels: grid.filter(s => s && !s.isChest).map(s => Number(s.level)), bonus: goldBonus, topLevel, isGuide, diamonds, isBusy: isPanelOpen || unlockedLevel !== null };

  const hasWarned = useRef(false);
  const [sold, setSold] = useState(null);
  const [sunk, setSunk] = useState(null); // korsanların batırdığı gemi: { index, level, key }
  const startRaid = (isFleet) => {
    if (!isFleet) clock.raid = 0;
    clock.raidLeft = isFleet ? FLEET_STAYS : RAID_STAYS;
    raidRef.current = { isFleet, ships: isFleet ? makeFleet() : [{ hp: RAID_HITS, max: RAID_HITS, end: null }] };
    setRaid(raidRef.current);
    play('korsan');
    if (isFleet) toast('Korsan Emirhan filosuyla saldırıyor! Vur, yoksa altınını çalar, gemini batırırlar.', 'emirhan');
    else if (!stats.raids || !hasWarned.current) toast(isShielded(items) ? 'Korsan baskını! Batırmak için gemisine dokun.' : 'Korsan baskını! Gemisine dokun, hiç vurmazsan bir gemini batırır.', 'korsan');
    hasWarned.current = true;
  };
  const startBoss = () => {
    clock.raidLeft = BOSS_STAYS;
    raidRef.current = { isFleet: false, boss: { ...bossTurn(BOSS_STAYS), getLeft: () => clock.raidLeft }, ships: [{ hp: BOSS_HITS, max: BOSS_HITS, end: null }] };
    setRaid(raidRef.current);
    play('korsan');
    toast('Hızlı vur! Altın kalkanı kalkıkken vuruşların işlemez.', 'melih');
  };
  const turnBoss = () => {
    const r = raidRef.current, next = bossTurn(clock.raidLeft);
    if (next.isGuarded === r.boss.isGuarded && next.spot === r.boss.spot) return;
    raidRef.current = { ...r, boss: { ...r.boss, ...next } };
    setRaid(raidRef.current);
  };
  const giveLoot = (prize) => {
    if (prize.type === 'coin') {
      const gold = Math.floor(income * prize.seconds * perks.loot);
      setCoins(c => c + gold);
      addEarned(gold);
      return { icon: 'altin', text: `+${formatNumber(gold)}`, name: 'altın' };
    }
    if (prize.type === 'diamond') { setDiamonds(d => d + prize.val); return { icon: 'elmas', text: `+${prize.val}`, name: 'elmas' }; }
    if (prize.type === 'income') { addIncomeBoost(prize.val); return { icon: 'kese', text: `${prize.val / 1e3} sn 5x`, name: 'altın' }; }
    if (prize.type === 'speed') { addSpeedBoost(prize.val); return { icon: 'roket', text: `${prize.val / 1e3} sn 2x`, name: 'hız' }; }
    if (prize.type === 'ship') { const level = Math.max(1, maxLevel - prize.below); giveShip(level); return { icon: 'sandik', image: SHIP_IMAGES[level], text: `Seviye ${level}`, name: 'gemi' }; }
    clock.owedChests += 1;
    clock.owedWait = 3000;
    return { icon: 'sandik', text: 'Sandık', name: '' };
  };
  const hitRaid = (i) => {
    const r = raidRef.current, ship = r && r.ships[i];
    if (!ship || ship.end || pausedRef.current) return;
    if (r.boss && r.boss.isGuarded) { play('kalkan'); return; }
    const hp = Math.max(0, ship.hp - (r.boss ? bossPower(items) : hitPower(items)));
    const loot = hp > 0 ? null : giveLoot(r.boss ? { type: 'diamond', val: BOSS_GEMS + perks.boss } : r.isFleet ? rollLoot(!!ship.kind, Math.random(), isHooked(items)) : rollRaid(Math.random(), isHooked(items)));
    raidRef.current = { ...r, ships: r.ships.map((s, k) => (k === i ? { ...s, hp, end: hp > 0 ? null : 'batti', loot: r.isFleet || r.boss ? loot : null } : s)) }; // hızlı dokunuşlar ekran yenilenmeden de sayılsın
    setRaid(raidRef.current);
    play('top');
    if (hp > 0) return;
    bump('raids');
    score(POINTS.raid + (r.boss ? POINTS.boss : 0));
    play('win');
    if (r.boss) { clock.boss = 0; bump('boss'); toast(`Korsan Melih Tuğra'yı yendin! ${BOSS_GEMS + perks.boss} elmas senin.`, 'melih'); }
    else if (ship.kind === 'emirhan') toast(`Korsan Emirhan'ı batırdın! Ganimet: ${loot.text} ${loot.name}`, 'emirhan');
    else if (r.isFleet) { if (raidRef.current.ships.every(s => s.end)) toast('Korsan filosu battı, ganimet senin!', 'korsan'); }
    else if (loot.icon === 'sandik') toast(freeSlots > 0 ? 'Korsan battı: sandığı senin!' : 'Korsan battı. Sandığı yer açılınca inecek.', 'sandik');
    else toast(`Korsan battı: ${loot.text} ${loot.name}`, loot.icon);
  };
  // Hiç vurulmayan korsanlar bir gemi batırır (en yüksek seviyedekiler asla). Batan geminin seviyesi ya da null
  const sinkShip = () => {
    const victim = isShielded(items) ? null : pickVictim(grid.filter(s => s && !s.isChest));
    if (!victim) return null;
    setSunk({ index: grid.findIndex(s => s && s.id === victim.id), level: Number(victim.level), key: victim.id });
    setTimeout(() => setTrackShips(ts => ts.filter(s => s.id !== victim.id || s.level !== victim.level)), 0); // piste o anda gönderilen gemi de listeye girmiş olsun
    setGrid(prev => prev.map(s => (s && s.id === victim.id && s.level === victim.level ? null : s)));
    return Number(victim.level);
  };
  // Süre doldu: kalan gemiler kaçar. Filonun kaçan her gemisi eldeki altından küçük bir pay çalar; sıralama puanı düşmez.
  const endRaid = () => {
    const r = raidRef.current, left = r.ships.filter(s => !s.end).length;
    raidRef.current = { ...r, ships: r.ships.map(s => (s.end ? s : { ...s, end: 'kacti' })) };
    setRaid(raidRef.current);
    const lost = r.boss || r.ships.every(s => !s.end && s.hp === s.max) ? sinkShip() : null;
    if (r.boss) {
      clock.boss = 0;
      const hasGems = diamonds >= BOSS_TAKES, gold = hasGems ? 0 : Math.floor(coins * BOSS_STEAL);
      if (hasGems) setDiamonds(d => Math.max(0, d - BOSS_TAKES)); else setCoins(c => Math.max(0, c - gold));
      play('error');
      toast(`Melih Tuğra kazandı: ${lost ? `Seviye ${lost} gemini batırdı, ` : ''}${hasGems ? `${BOSS_TAKES} elmasını` : `${formatNumber(gold)} altınını`} aldı.`, 'melih');
      return;
    }
    if (!r.isFleet) {
      if (lost) { play('error'); toast(`Korsana hiç vurmadın: Seviye ${lost} gemini batırıp kaçtı.`, 'korsan'); }
      return;
    }
    const stolen = Math.floor(coins * FLEET_STEAL * left);
    setCoins(c => Math.max(0, c - stolen));
    play('error');
    toast(lost ? `Korsanlar Seviye ${lost} gemini batırdı, ${formatNumber(stolen)} altınla kaçtı.` : `${left} korsan gemisi ${formatNumber(stolen)} altınla kaçtı.`, lost ? 'korsan' : 'altin');
  };

  const meet = (v) => { clock.visitLeft = v.who === 'melih' ? BOSS_WAIT : VISIT_STAYS; setVisitor(v); play(v.who === 'kaptan' || v.who === 'melih' ? 'korsan' : v.who === 'kasif' ? 'sonar' : 'reward'); };
  // Kart hemen kapanır: çift dokunuş iki kez elmas almasın
  const dismiss = () => { const v = visitorRef.current; visitorRef.current = null; setVisitor(null); clock.calm = EVENT_GAP; return v; };
  const giveVisitor = () => {
    const v = visitorRef.current;
    if (!v || !takeGems(v.gems, v.who !== 'kasif')) return;
    dismiss();
    if (v.who === 'kasif') {
      clock.scoutGems = rollScout() + scoutExtra(items);
      clock.scoutOut = SCOUT_OUT;
      toast('Keşifçi Oruçhan yola çıktı. 2 dakikaya döner.', 'kasif');
    } else {
      toast('Korsan kaptan haracını aldı ve gitti.', 'kaptan');
    }
  };
  const refuseVisitor = () => { const v = dismiss(); if (v && v.who === 'kaptan') startRaid(true); else if (v && v.who === 'melih') startBoss(); };
  Object.assign(liveRef.current, { startRaid, endRaid, turnBoss, meet, refuseVisitor });
  useAutoUpdate(!!player && !saveFailed && !isExitOpen && !isSpinning && !isAuthOpen && !isCloudOpen && !isQuizOpen && unlockedLevel === null && cloud.status !== 'conflict' && !raid && !visitor && !isPanelOpen);


  useEffect(() => { // geri sayım yalnızca penceresi açıkken saniye saniye yazılır: kapalıyken bütün ekranı boşuna çizdiriyordu
    let timer;
    const look = () => {
      const now = trustedNow();
      if (!now) setTimeRemainingStr('İNTERNET');
      else if (!lastClaimTime) { setTimeRemainingStr('ALINABİLİR'); clearInterval(timer); } else {
        if (lastClaimTime > now + 60e3) { setLastClaimTime(now); return; } // saat ileri alınıp düzeltilmiş: ödül o tarihe kadar kilitli kalmasın, en çok bir gün beklenir
        const nextClaim = lastClaimTime + (24 * 60 * 60 * 1000); 
        if (now >= nextClaim) {
           setTimeRemainingStr('ALINABİLİR');
           clearInterval(timer);
        } else {
           const diff = nextClaim - now;
           const h = Math.floor(diff / (1000 * 60 * 60));
           const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
           const s = Math.floor((diff % (1000 * 60)) / 1000);
           setTimeRemainingStr(isDailyOpen ? `${h}s ${m}d ${s}sn` : '...');
        }
      }
    };
    timer = setInterval(look, 1000);
    look();
    return () => clearInterval(timer);
  }, [lastClaimTime, isDailyOpen]);

  const claimDailyReward = () => {
    const now = trustedNow();
    if (!now) { toast('Günlük ödülü almak için internete bağlan.', 'gunluk'); return; }
    if (lastClaimTime && now < lastClaimTime + 24 * 60 * 60 * 1000) return;

    const reward = DAILY_REWARDS[currentDailyDay - 1];
    if (!reward || !once(`gunluk:${currentDailyDay}:${lastClaimTime}`)) return;
    play('reward');

    if (reward.type === 'diamond') {
      diamondsRef.current += reward.amount;
      setDiamonds(d => d + reward.amount);
    } else if (reward.type === 'speed_boost') {
      addSpeedBoost(reward.duration * 1000);
    } else if (reward.type === 'coin_boost') {
      addIncomeBoost(reward.duration * 1000);
    } else if (reward.type === 'chest') {
      const fit = Math.min(reward.count, freeSlotsRef.current);
      freeSlotsRef.current -= fit;
      for (let i = 0; i < fit; i++) dropChest(3);
      if (fit < reward.count) {
        clock.owedChests += reward.count - fit;
        toast(`${reward.count - fit} sandık sığmadı. Izgarada yer açtıkça inecek.`, 'sandik');
      }
    }

    bump('dailies');
    setLastClaimTime(now);
    setCurrentDailyDay(d => (d < DAILY_REWARDS.length ? d + 1 : 1));
  };

  // Dilimin genişliği ödülün şansıdır; ince dilimler genişlerin arasına konur (tablo: economy.js)
  const spinTime = (ms) => (ms % 60e3 ? `${ms / 1e3} sn` : `${ms / 60e3} dk`);
  const SPIN_REWARDS = [
    ...SPIN_PRIZES.map((p) => {
      if (p.type === 'ship') { const val = Math.max(1, maxLevel - p.below); return { ...p, val, image: SHIP_IMAGES[val], label: `Seviye ${val} gemi`, tag: `Lv ${val}`, short: ['GEMİ', `LV ${val}`] }; }
      if (p.type === 'bos') return { ...p, label: 'Eski Çizme', tag: 'Boş', short: ['ÇİZME', 'BOŞ'] };
      if (p.type === 'marti' && perks.marti) return { ...p, val: 0, label: 'Martı hayaletten korkup kaçtı', tag: 'Kaçtı', short: ['MARTI', 'KAÇTI'] };
      if (p.type === 'marti') return { ...p, label: `Martı ${p.val} elmasını kaptı`, tag: `-${p.val}`, short: [`-${p.val}`, 'ELMAS'] };
      if (p.type === 'coin') { const val = spinCoins(p.base, maxLevel); return { ...p, val, label: `${formatNumber(val)} Altın`, tag: formatNumber(val), short: [formatNumber(val), 'ALTIN'] }; }
      if (p.type === 'treasure') return { ...p, image: ICONS.hazine, label: 'Hazine çarkı', tag: 'Hazine' };
      if (p.type === 'sandik') return { ...p, image: ICONS.carksandigi, label: 'Çark sandığı', tag: 'Tema' };
      const [amount, name] = p.type === 'diamond' ? [p.val, 'Elmas'] : [spinTime(p.val), p.type === 'income' ? '5x Altın' : '2x Hız'];
      return { ...p, label: `${amount} ${name}`, tag: String(amount), ...(p.weight > 5 && { short: [String(amount), name.toLocaleUpperCase('tr-TR')] }) };
    }),
  ];

  const TREASURES = ITEMS.map(it => ({ type: 'item', key: it.key, val: AGAIN_GEMS, weight: it.chance, image: ICONS[it.key], rarity: it.chance < 3 ? 'efsane' : it.chance < 10 ? 'nadir' : 'sik', label: items.includes(it.key) ? `${it.name} sende var: ${AGAIN_GEMS} elmas` : it.name }));

  const giveShip = (level) => {
    clock.owedShips.push(level);
    if (freeSlotsRef.current < clock.owedShips.length) toast('Izgara dolu. Gemin yer açılınca inecek.', 'sandik');
  };

  // Sonuçlar baştan bellidir ve sıraya yazılır: çark dönerken oyun kapanırsa kalan ödüller kaybolmaz
  const oweSpins = (list) => { clock.owedSpin = list.map(r => ({ type: r.type, val: r.val, key: r.key, rarity: r.rarity })); spinCount.current = list.length; setIsSpinning(true); };
  const handleSpinStart = (list) => {
    oweSpins(list);
    bump('spins', list.length);
    spendGems(spinCost * list.length);
  };

  const handleTreasureStart = (list) => {
    oweSpins(list);
    setKeys(n => Math.max(0, n - 1));
  };

  // list: çarkın durduğu ödül; animasyon atlanınca sırada kalanların hepsi
  const handleSpinFinish = (list) => {
    clock.owedSpin = [].concat(clock.owedSpin || []).slice(list.length);
    if (!clock.owedSpin.length) { clock.owedSpin = null; setIsSpinning(false); }
    play(list.every(r => r.rarity === 'trol') ? 'trol' : 'win');
    list.forEach(giveReward);
  };
  const giveReward = (reward) => {
    if (reward.type === 'coin') {
      setCoins(c => c + reward.val);
      addEarned(reward.val);
    } else if (reward.type === 'diamond') setDiamonds(d => d + reward.val);
    else if (reward.type === 'speed') addSpeedBoost(reward.val);
    else if (reward.type === 'income') addIncomeBoost(reward.val);
    else if (reward.type === 'ship') giveShip(reward.val);
    else if (reward.type === 'marti') { setDiamonds(d => Math.max(0, d - reward.val)); bump('marti'); }
    else if (reward.type === 'treasure') setKeys(n => n + 1);
    else if (reward.type === 'sandik') setBoxes(n => n + 1);
    else if (reward.type === 'item') {
      if (items.includes(reward.key)) setDiamonds(d => d + reward.val);
      else setItems(list => (list.includes(reward.key) ? list : [...list, reward.key]));
    }
  };
  // Çark sandığı: sonuç dokunulduğu an belli olur ve hesaba işlenir, animasyon yalnızca gösterir
  const openThemeChest = () => {
    if (boxesRef.current < 1) return null;
    boxesRef.current -= 1;
    const s = rollSkin();
    const isNew = !skins.includes(s.key);
    setBoxes(n => Math.max(0, n - 1));
    if (isNew) setSkins(list => (list.includes(s.key) ? list : [...list, s.key]));
    else { diamondsRef.current += againGems(s); setDiamonds(d => d + againGems(s)); }
    return { skin: s, isNew };
  };
  // Zaten girmiş oyuncu Google'dan döndü: belge bellekte tutulur, onayı yine düğmeye basarak kendisi verir
  useEffect(() => {
    if (!saved || accountId === GUEST_ID || !hasReturned()) return;
    const credential = takeReturned();
    accountIdFromCredential(credential).then((id) => {
      if (id !== accountId) { toast('Bu oyunda açık olan Google hesabını seçmelisin.'); return; }
      rememberCredential(id, credential);
      toast('Google doğrulaması tamam. Devam etmek için aynı düğmeye bir kez daha bas.');
    }).catch(() => toast('Google ile giriş yapılamadı, tekrar dene.'));
  }, []);
  useEffect(() => {
    const owed = [].concat(clock.owedSpin || []); // eski kayıtta tek ödül durur
    if (!owed.length) return;
    handleSpinFinish(owed);
    const { type, val } = owed[0];
    toast(owed.some(r => r.type === 'treasure') ? 'Hazine çarkı seni bekliyor: Çark düğmesine dokun.' : owed.some(r => r.type === 'sandik') ? 'Çark sandığı seni bekliyor: Çark düğmesine dokun.' : owed.length > 1 ? `Yarım kalan ${owed.length} çevirişin sonucu hesabına işlendi.` : type === 'bos' ? 'Yarım kalan çarktan eski bir çizme çıktı.' : type === 'marti' && val ? `Yarım kalan çarkta martı ${val} elmasını kaptı.` : 'Yarım kalan çarkın ödülü hesabına eklendi.', 'cark');
  }, []);

  const buyBoost = (type, minutes, cost) => {
    if (takeGems(cost)) {
      play('reward');
      const ms = minutes * 60 * 1000;
      if (type === 'speed') {
         addSpeedBoost(ms);
      } else {
         addIncomeBoost(ms);
      }
      toast(`${minutes} dakikalık güçlendirme başladı. Süre yalnızca oyun açıkken işler.`, 'simsek');
      setIsBoostMenuOpen(false);
    } else {
      play('error');
      toast(`Bunun için ${cost} elmas gerekli.`, 'elmas');
    }
  };

  // Satın alınan altın sıralamaya ve "altın kazan" görevine sayılmaz
  const buyGold = (minutes, cost) => {
    if (!takeGems(cost)) return;
    const gold = goldForMinutes(minutes, maxLevel);
    coinsRef.current += gold;
    setCoins(c => c + gold);
    play('reward');
    toast(`+${formatNumber(gold)} altın`, 'altin');
  };

  // Harcanan altın sıralama puanını düşürmez
  const buyGems = (gems, minutes) => {
    const gold = goldForGems(minutes, income, clock.gemHeat);
    if (!takeCoins(gold)) return;
    diamondsRef.current += gems;
    setDiamonds(d => d + gems);
    clock.gemHeat += gems;
    bump('exchange', gems);
    play('reward');
    toast(`+${gems} elmas`, 'elmas');
  };

  const addXp = (amount) => setPlayerXp(prev => prev + amount);

  useEffect(() => {
    let currentXp = playerXp;
    let currentLvl = playerLevel;
    let leveledUp = false;
    let earnedDiamonds = 0;
    let earnedCoins = 0;

    let xpNeeded = getXpRequirement(currentLvl);

    while (currentXp >= xpNeeded) {
      currentXp -= xpNeeded;
      currentLvl += 1;
      leveledUp = true;
      earnedDiamonds += 2; 
      earnedCoins += scaleCoins(currentLvl * 100, maxLevelRef.current); 
      xpNeeded = getXpRequirement(currentLvl);
    }

    if (leveledUp) {
      setPlayerLevel(currentLvl);
      setPlayerXp(currentXp);
      setDiamonds(prev => prev + earnedDiamonds);
      setCoins(prev => prev + earnedCoins);
      addEarned(earnedCoins);
    }
  }, [playerXp, playerLevel]);

  // "Aynı anda" görevleri için en yüksek değer tutulur (pisteki gemi ızgarada gölge olarak zaten sayılır)
  useEffect(() => {
    const levels = grid.filter(s => s && !s.isChest).map(s => Number(s.level));
    const now = { fleet: levels.length, track: trackShips.length, income: Math.floor(income), floor: levels.length === grid.length ? Math.min(...levels) : 0 };
    setStats(s => (Object.keys(now).some(k => now[k] > s[k]) ? { ...s, ...Object.fromEntries(Object.keys(now).map(k => [k, Math.max(s[k], now[k])])) } : s));
  }, [grid, trackShips, income]);

  // İki güçlendirme birlikte çalışmaya başlayınca sayılır; kayıt yüklenirken zaten çalışıyorsa sayılmaz
  const isCombo = (isSpeedBoost || isTurbo) && isIncomeBoost;
  const wasCombo = useRef(isCombo);
  useEffect(() => {
    if (isCombo && !wasCombo.current) bump('combo');
    wasCombo.current = isCombo;
  }, [isCombo]);

  const bigBuys = Object.keys(purchaseCounts).reduce((n, l) => n + (Number(l) >= BIG_LEVEL ? purchaseCounts[l] : 0), 0); // eskiAlim: önceki doğuşlardan
  const questProgress = { ...stats, maxLevel: bestLevel, playerLevel, earned: totalEarnedCoins, chests: chestsOpened, bought: shipsBought, played: Math.floor(clock.played / 60000), treasure: items.length, bigBuy: bigBuys + (stats.eskiAlim || 0) };
  // Unvanlar: yeni açılan duyurulur, girişte zaten açık olanlar duyurulmaz
  const titleProgress = { ...questProgress, top: bestLevel, star: stars, final: finalAt ? 1 : 0, skins: countFeatured(skins), port: harborTotal(port) };
  const earnedTitles = TITLES.filter(t => isEarned(t, titleProgress)).map(t => t.key).join();
  const knownTitles = useRef(earnedTitles);
  useEffect(() => {
    const old = knownTitles.current.split(',');
    const fresh = TITLES.find(t => earnedTitles.split(',').includes(t.key) && !old.includes(t.key));
    knownTitles.current = earnedTitles;
    if (fresh && fresh.stat !== 'star' && fresh.stat !== 'final') toast(`Yeni unvan: ${fresh.name}. Görevler penceresinden seçebilirsin.`, fresh.icon);
  }, [earnedTitles]);
  const questList = QUESTS.filter(q => !q.from || bestLevel >= q.from).map((q, order) => {
    const claimed = claimedStages[q.key] || 0;
    const done = claimed >= q.stages.length;
    const [target, diamondsReward, xpReward] = q.stages[Math.min(claimed, q.stages.length - 1)];
    const value = questProgress[q.key];
    return { ...q, order, claimed, done, target, diamondsReward, xpReward, value, next: (q.stages[claimed + 1] || [])[0], ready: !done && value >= target };
  }).sort((a, b) => (b.ready - a.ready) || (a.done - b.done) || (a.order - b.order));

  // --- GÜNLÜK GÖREVLER --- 00.00'da yenilenir (kurallar: daily.js); üçü bitince sandık gelir
  const counters = { merges: stats.merges, bought: shipsBought, chests: chestsOpened, played: clock.played, earned: tour.kazanc };
  const dailyRef = useRef(null);
  dailyRef.current = { daily, counters, income, race };
  useEffect(() => {
    const look = () => {
      const { daily: d, counters: c, income: i, race: r } = dailyRef.current, now = trustedNow();
      if (!now && d) return; // gün ve hafta yalnızca sunucunun saatiyle değişir
      const today = dayKey(now || Date.now());
      if (isStale(d, today)) setDaily(newDaily(today, c, i, d ? d.boxes : 0));
      const week = now ? weekOf(now) : r.hafta;
      if (r.hafta !== week) setRace(x => ({ hafta: week, puan: x.hafta ? 0 : x.puan }));
    };
    look();
    const timer = setInterval(look, 1000);
    return () => clearInterval(timer);
  }, []);
  const tasks = daily ? dailyList(daily, counters) : [];
  const isDayDone = !!daily && !daily.given && tasks.every(t => t.done);
  useEffect(() => {
    if (!isDayDone) return;
    setDaily(d => ({ ...d, given: true, boxes: d.boxes + 1 }));
    score(POINTS.tasks);
    play('reward');
    toast('Günlük görevler tamam! Sandığın Görevler sayfasında.', 'sandik');
  }, [isDayDone]);
  const boxText = (p) => {
    if (p.type === 'coin') return `${formatNumber(income * p.seconds)} altın`;
    if (p.type === 'diamond') return `${p.val} elmas`;
    if (p.type === 'ship') return `Seviye ${Math.max(1, maxLevel - p.below)} gemi`;
    return `${p.val / 60e3} dk ${p.type === 'speed' ? '2x hız' : '5x altın'}`;
  };
  const openBox = () => {
    if (!daily || daily.boxes < 1 || !once(`sandik${daily.day}.${daily.given}.${daily.boxes}`)) return null;
    setDaily(d => ({ ...d, boxes: d.boxes - 1 }));
    play('win');
    return rollBox(Math.random(), boxExtra(items)).map((p) => {
      if (p.type === 'coin') { const n = Math.floor(income * p.seconds); setCoins(c => c + n); addEarned(n); }
      else if (p.type === 'diamond') setDiamonds(d => d + p.val);
      else if (p.type === 'speed') addSpeedBoost(p.val);
      else if (p.type === 'income') addIncomeBoost(p.val);
      else giveShip(Math.max(1, maxLevel - p.below));
      return { label: boxText(p), icon: { coin: 'altin', diamond: 'elmas', speed: 'roket', income: 'kese' }[p.type], image: p.type === 'ship' ? Asset.fromModule(SHIP_IMAGES[Math.max(1, maxLevel - p.below)]).uri : undefined };
    });
  };

  // Ekran yenilenmeden gelen ikinci dokunuş aynı ödülü bir daha vermesin
  const claimedNow = useRef(new Set()).current;
  const once = (key) => !claimedNow.has(key) && !!claimedNow.add(key);

  // Büyük seviyelerin elması kendiliğinden gelir. Bu ödüllerden önce o seviyeyi geçmiş oyuncular da girişte alır.
  // Çoğu elmas ödülü sonradan geldi: o seviyeleri çoktan geçmiş kaptanlara bir kez telafi
  useEffect(() => {
    if (isRepaid || !canReceive || !once('telafi')) return;
    setIsRepaid(true);
    const gems = veteranGems(topLevel);
    if (!gems) return;
    setDiamonds(d => d + gems);
    play('reward');
    toast(`Usta kaptanlara hediye: ${gems} elmas! Tema mağazasına göz at.`, 'elmas');
  }, [isRepaid, canReceive]);
  const buyPort = (key) => {
    const b = harborList(port).find(x => x.key === key);
    if (!b || !b.cost || diamondsRef.current < b.cost || !once(`liman${key}${b.level}`) || !takeGems(b.cost)) return;
    setPort(p => ({ ...p, [key]: b.level + 1 }));
    play('win');
    toast(`${b.name} ${b.level + 1}. kademede: ${b.text((b.level + 1) * b.step)}`, key);
  };
  const buySkin = (key) => {
    const s = skinOf(key);
    if (isLocked(s, skins) || skins.includes(key) || diamondsRef.current < s.cost || !once(`gorunum${key}`) || !takeGems(s.cost)) return;
    setSkins(list => [...list, key]);
    setSkin(key);
    play('win');
    toast(`${s.name} artık senin.${Object.keys(s.perks).length ? ' Avantajları işlemeye başladı.' : ''}`, 'tema');
  };
  useEffect(() => {
    if (!canReceive) return;
    const due = Object.keys(MILESTONES).map(Number).filter(l => topLevel >= l && !milestones.includes(l) && once(`odul${l}`));
    if (!due.length) return;
    const gems = due.reduce((n, l) => n + MILESTONES[l], 0);
    setMilestones(list => [...list, ...due]);
    setDiamonds(d => d + gems);
    if (unlockRef.current === null) { play('reward'); toast(`${due.join(', ')}. seviye gemi ödülün: ${gems} elmas!`, 'elmas'); } // yeni gemi ekranı açıksa ödül orada yazar
  }, [topLevel, canReceive]);

  // Haftalık yarışın ödülü: biten haftalardan alınmamış olanlar, hafta numarasıyla bir kez
  useEffect(() => {
    if (!canReceive) return;
    const due = ranking.prizes.filter(p => p.hafta > raceWon && once(`yaris${p.hafta}`));
    if (!due.length) return;
    const gems = due.reduce((n, p) => n + p.elmas, 0);
    setRaceWon(Math.max(...due.map(p => p.hafta)));
    setDiamonds(d => d + gems);
    play('reward');
    toast(due.length > 1 ? `Haftalık yarış ödüllerin: ${gems} elmas!` : `Haftalık yarışta ${due[0].sira}. oldun: ${gems} elmas!`, 'kupa');
  }, [ranking.prizes, canReceive]);
  // Başka kayıtla devam eden oyuncunun sunucudaki puanı öndeyse oradan sürer, yoksa yeni puanları ona yetişene kadar sayılmazdı
  useEffect(() => {
    const w = ranking.week;
    if (w && w.saved && w.no === race.hafta && w.saved > race.puan) setRace({ hafta: w.no, puan: w.saved });
  }, [ranking.week, race]);

  // Yeniden doğuş (rebirth.js): eski filodan kalan her şey temizlenir, yoksa yeni filoya Seviye 200 kazancı ya da gemisi sızar
  const isRebirthReady = stars < STAR_CAP && canRebirth(grid);
  // İlk Seviye 200 gemiden sonra "bitirdim" sanıp bırakmasın diye sıradaki hedef bir kez anlatılır
  const isTopNews = topLevel >= MAX_LEVEL && !stars && !isRebirthReady && !knowsTop && !isPanelOpen && !isAuthOpen && !isCloudOpen && !raid && !visitor && !trying && unlockedLevel === null;
  useEffect(() => { if (isTopNews) { topNewsAt.current = Date.now(); setIsTopNewsOpen(true); } }, [isTopNews]);
  const closeTopNews = () => { if (Date.now() - topNewsAt.current < 700) return; setKnowsTop(true); setIsTopNewsOpen(false); }; // gemi gösterisini geçen dokunuş pencereyi okunmadan kapatmasın
  const nextStarTitle = (TITLES.find(t => t.stat === 'star' && t.need === stars + 1) || {}).key || null;
  const rebirth = () => {
    if (!isRebirthReady || isSpinning || !once(`dogus${stars}`)) return false;
    clearTimeout(incomeTimer.current);
    incomeTimer.current = null;
    incomeRef.current = 0;
    raidRef.current = null;
    setRaid(null);
    dismiss();
    closeOffer();
    setSunk(null);
    setSold(null);
    Object.assign(clock, { owedShips: [], owedChests: 0, chest: 0, submarine: 0, gemHeat: 0, gemLaps: 0, raid: 0, tax: 0, boss: 0 });
    maxLevelRef.current = perks.start;
    rebornAt.current = Date.now();
    setStats(s => ({ ...s, eskiAlim: (s.eskiAlim || 0) + bigBuys }));
    setGrid(grid.map((_, i) => (i === 0 && perks.start > 1 ? { id: `yeni-${Date.now()}`, level: perks.start } : null))); // Zafer Denizi'nin hediyesi
    setTrackShips([]);
    setCoins(50);
    setPurchaseCounts({});
    setTopLevel(perks.start);
    setDaily(d => (d && !d.given ? { ...d, base: { ...d.base, earned: Math.min(0, d.base.earned - tour.kazanc) }, gold: newDaily(d.day, counters, coinPerSecond(perks.start) * starRate(stars + 1)).gold } : d)); // günün altın hedefi yeni filoya göre
    setTour(t => ({ bas: totalEarnedCoins, kazanc: 0, gecen: [...t.gecen, Math.floor(t.kazanc)] }));
    setStars(stars + 1);
    setStarTaken({ yildiz: stars + 1, alinan: 0 });
    setDiamonds(d => d + starGems(stars + 1));
    score(POINTS.rebirth);
    if (nextStarTitle && title !== 'okyanus') setTitle(nextStarTitle);
    play('win');
    return true;
  };
  const written = useRef(`${stars},${finalAt},${raceWon},${starTaken.alinan}`);
  useEffect(() => { const now = `${stars},${finalAt},${raceWon},${starTaken.alinan}`; if (now !== written.current) { written.current = now; persist(); } }, [stars, finalAt, raceWon, starTaken]); // hemen yazılsın
  const rebornAt = useRef(0);
  const closeRebirth = () => { if (Date.now() - rebornAt.current > 900) setIsRebirthOpen(false); }; // çift dokunuşun ikincisi kutlamayı kapatmasın
  const share = questShare(claimedStages);
  // Bütün görevler bitti: ödüller hemen işlenir, final sahnesi bir kez kendiliğinden oynar
  const isAllDone = share.done === share.total;
  useEffect(() => {
    if (!isAllDone || finalAt || !canReceive || !once('final')) return;
    setFinalAt(trustedNow() || Date.now());
    setSkins(list => (list.includes('zafer') ? list : [...list, 'zafer']));
    setTitle('okyanus');
    setIsProfileOpen(false);
    setIsFinaleOpen(true);
  }, [isAllDone, finalAt, canReceive]);
  const nf = (n) => Math.floor(n || 0).toLocaleString('tr-TR');
  const finaleStats = [
    [nf(stats.merges), 'gemi birleştirdin', 'birleştirme'],
    [nf(shipsBought), 'gemi satın aldın'],
    [nf(chestsOpened), 'hediye sandığı açtın'],
    [nf(stats.raids), 'korsan gemisi batırdın', 'korsan'],
    ...(stats.boss > 0 ? [[nf(stats.boss), 'kez Korsan Melih Tuğra\'yı yendin']] : []),
    [nf(stats.spins), 'kez çarkı çevirdin'],
    [formatNumber(totalEarnedCoins), 'altın kazandın'],
    [nf(clock.played / 3600e3), 'saat denizdeydin', 'saat'],
  ];

  const claimTheme = (t) => {
    if (bestLevel < t.to || album.includes(t.id) || !once(`tema${t.id}`)) return;
    setAlbum(list => [...list, t.id]);
    setDiamonds(d => d + t.gems);
    play('reward');
    toast(`${t.name} tamamlandı: +${t.gems} elmas`, 'elmas');
  };

  const starQuest = starTask(stars, topLevel, starTaken.alinan);
  const claimStarTask = () => {
    if (!starQuest || !starQuest.ready || !canReceive || !once(`yildizgorev${stars}.${starTaken.alinan}`)) return;
    setStarTaken({ yildiz: stars, alinan: starQuest.count });
    setDiamonds(d => d + starQuest.gems);
    play('reward');
    toast(`+${starQuest.gems} elmas`, 'elmas');
  };
  const handleClaimQuest = (q) => {
    if (!q.ready || !once(`${q.key}${q.claimed}`)) return;
    play('reward');
    setClaimedStages(c => ({ ...c, [q.key]: q.claimed + 1 }));
    setDiamonds(d => d + q.diamondsReward);
    addXp(q.xpReward);
  };

  const incomeBoostRef = useRef(false);
  useEffect(() => { incomeBoostRef.current = isIncomeBoost; }, [isIncomeBoost]);

  const addIncome = (amount) => {
    if (pausedRef.current) return;
    // Aynı anda dönen gemilerin altını birlikte eklenir: ekran her gemi için ayrı ayrı çizilmez
    incomeRef.current += (incomeBoostRef.current ? amount * 5 : amount) * (1 + goldBonus / 100);
    if (incomeTimer.current) return;
    incomeTimer.current = setTimeout(() => {
      const earned = Math.floor(incomeRef.current);
      incomeRef.current -= earned; // kesir bir sonraki tura kalır
      incomeTimer.current = null;
      setCoins(prev => prev + earned);
      addEarned(earned);
    }, 500);
  };
  const incomeRef = useRef(0);
  const incomeTimer = useRef(null);
  // Elmas turu: pistteki en yüksek gemilerden yalnızca biri sayılır. Sayaç kayıtta durur, kaldığı yerden sürer.
  const gemsPerLaps = lapGems(maxLevel, extraLapGems(items));
  const gemShip = gemsPerLaps ? trackShips.find(s => Number(s.level) === maxLevel) : null;
  const [lapWin, setLapWin] = useState(null); // { n, key }
  const handleLap = (ship, amount) => {
    if (pausedRef.current) return;
    addIncome(amount);
    if (!gemShip || gemShip.id !== ship.id || (clock.gemLaps += 1) < gemLaps) return;
    clock.gemLaps = 0;
    setDiamonds(d => d + gemsPerLaps);
    bump('lapGems', gemsPerLaps);
    setLapWin({ n: gemsPerLaps, key: Date.now() });
  };
  const isLapNews = gemsPerLaps > 0 && !knowsLaps && !isAuthOpen && !raid && !visitor && !guide && !trying && unlockedLevel === null;
  const showLapInfo = () => toast(!gemShip ? `Seviye ${maxLevel} gemini piste çıkar: her ${gemLaps} turunda ${gemsPerLaps} elmas getirir.`
    : `En yüksek gemin (Seviye ${maxLevel}) her ${gemLaps} turda ${gemsPerLaps} elmas getirir.`, 'elmas');
  useEffect(() => () => clearTimeout(incomeTimer.current), []);

  const activateSpeedBoost = () => {
    if (isTurbo || isSpeedBoost || clock.speedLeft > 0) return;
    if (takeGems(5)) {
      play('reward');
      addSpeedBoost(60000);
    } else {
      play('error');
      toast('Hız güçlendirmesi için 5 elmas gerekli.', 'elmas');
    }
  };

  const activateIncomeBoost = () => {
    if (isIncomeBoost || clock.incomeLeft > 0) return;
    if (takeGems(5)) {
      play('reward');
      addIncomeBoost(30000);
    } else {
      play('error');
      toast('5x altın için 5 elmas gerekli.', 'elmas');
    }
  };

  const handleOpenChest = (chestId) => {
    setGrid(prev => {
      const ng = [...prev];
      const idx = ng.findIndex(s => s && s.id === chestId && s.isChest);
      if (idx !== -1) {
        ng[idx] = { id: Date.now().toString() + Math.random(), level: ng[idx].level };
      }
      return ng;
    });
    setChestsOpened(prev => prev + 1);
    score(POINTS.chest);
  };

  const boughtRef = useRef(shipsBought);
  boughtRef.current = shipsBought;
  const countsRef = useRef(purchaseCounts);
  countsRef.current = { ...purchaseCounts };
  const mergedNowRef = useRef(new Set());
  mergedNowRef.current.clear();
  const liveShipCost = (level) => (boughtRef.current === 0 && Number(level) === 1 && !stars ? 0 : Math.floor(getShipCost(level, countsRef.current[level] || 0) * marketRate(items) * perks.market));

  const handleBuyShip = (levelToBuy) => {
    const lvl = Number(levelToBuy);
    if (!Number.isInteger(lvl) || lvl < 1 || lvl > maxLevel || lvl > MAX_LEVEL) return false;
    const cost = liveShipCost(lvl);
    if (coinsRef.current < cost) return false;

    if (freeSlotsRef.current > 0) {
      const emptyIndex = grid.findIndex(slot => slot === null);
      if (emptyIndex !== -1 && takeCoins(cost)) {
        freeSlotsRef.current -= 1;
        countsRef.current[lvl] = (countsRef.current[lvl] || 0) + 1;
        boughtRef.current += 1;
        setPurchaseCounts(prev => ({ ...prev, [lvl]: (prev[lvl] || 0) + 1 }));
        setShipsBought(prev => prev + 1);
        addXp(lvl * 5);
        // Tam o anda sandık ya da kazanılan gemi inmiş olabilir: onu ezmeden başka boş göze konur, yer kalmadıysa sıraya girer
        const ship = { id: Date.now().toString() + Math.random(), level: lvl };
        setGrid(prev => {
          const at = prev[emptyIndex] === null ? emptyIndex : prev.indexOf(null);
          if (at < 0) { if (once(ship.id)) clock.owedShips.push(ship.level); return prev; }
          return prev.map((s, i) => (i === at ? ship : s));
        });
        return true;
      }
    }
    // Izgara doluysa alınan gemi aynı seviyedeki bir gemiyle birleşir (10 farklı gemiyle oyun kilitlenmesin)
    const mergeIndex = lvl < MAX_LEVEL ? grid.findIndex(s => s && !s.isChest && Number(s.level) === lvl && !mergedNowRef.current.has(s.id)) : -1;
    if (mergeIndex !== -1 && takeCoins(cost)) {
      const target = grid[mergeIndex];
      mergedNowRef.current.add(target.id);
      countsRef.current[lvl] = (countsRef.current[lvl] || 0) + 1;
      boughtRef.current += 1;
      setPurchaseCounts(prev => ({ ...prev, [lvl]: (prev[lvl] || 0) + 1 }));
      setShipsBought(prev => prev + 1);
      addXp(lvl * 15);
      countMerge(lvl);
      setGrid(prev => prev.map(s => (s && s.id === target.id ? { ...s, level: lvl + 1 } : s)));
      if (target.isGhost) setTrackShips(ts => ts.map(s => s.id === target.id ? { ...s, level: lvl + 1 } : s));
      return true;
    }
    play('error');
    toast('Izgara dolu. Önce gemi birleştir ya da sandık aç.', 'sandik');
    return false;
  };

  const handleRecallGhost = (shipId) => {
    setTrackShips(prev => prev.filter(s => s.id !== shipId));
    setGrid(prev => {
        const ng = [...prev];
        const idx = ng.findIndex(s => s && s.id === shipId && s.isGhost);
        if (idx !== -1) {
            ng[idx] = { ...ng[idx], isGhost: false };
        }
        return ng;
    });
  };

  // Gemi satma (Trash.js). sold: son satış, birkaç saniye geri alınabilir: { key, index, ship, gold }
  const sellShip = (index, ship, revert) => {
    const cell = grid[index];
    if (!cell || cell.id !== ship.id || cell.isGhost || cell.isChest || Number(cell.level) >= topOf(grid)) { revert(); return; }
    const gold = sellPrice(cell.level);
    setGrid(g => g.map(s => (s && s.id === cell.id ? null : s)));
    setCoins(c => c + gold); // kazanç sayılmaz: sıralama puanı ve görevler değişmez
    setSold({ key: Date.now(), index, ship: cell, gold });
    play('buy');
  };
  const undoSale = () => {
    if (!sold || !once(`geri${sold.key}`)) return;
    const { index, ship, gold } = sold, at = grid[index] ? grid.indexOf(null) : index;
    setSold(null);
    if (at < 0 || freeSlotsRef.current < 1 || !takeCoins(gold)) { play('error'); toast(at < 0 || freeSlotsRef.current < 1 ? 'Izgarada yer kalmadı, gemi geri alınamadı.' : 'Altını harcadın, gemi geri alınamadı.', 'cop'); return; }
    freeSlotsRef.current -= 1;
    setGrid(g => g.map((s, i) => (i === at ? ship : s)));
    play('click');
  };

  const handleDrop = (gestureState, sIndex, draggedShip, revert) => {
    const mx = gestureState.moveX;
    const my = gestureState.moveY;
    if (pausedRef.current) { revert(); return; } // sürüklerken soru açıldıysa gemi yerine döner
    if (isOnTrash(mx, my)) { sellShip(sIndex, draggedShip, revert); return; }

    if (gridRef.current && trackRef.current) {
      gridRef.current.measureInWindow((gx, gy, gw, gh) => {
        if (mx >= gx && mx <= gx + gw && my >= gy && my <= gy + gh) {
          
          const cellW = gw / 2;
          const cellH = gh / 5;
          const tCol = Math.max(0, Math.min(1, Math.floor((mx - gx) / cellW)));
          const tRow = Math.max(0, Math.min(4, Math.floor((my - gy) / cellH)));
          const tIndex = tRow * 2 + tCol;
          
          if (sIndex === tIndex) { revert(); return; }
          
          setGrid(prev => {
            const ng = [...prev];
            const tShip = ng[tIndex];
            const sShip = ng[sIndex];

            if (!sShip || sShip.id !== draggedShip.id || sShip.isGhost || sShip.isChest) {
              setTimeout(revert, 0); return prev;
            }
            if (tShip && tShip.isChest) {
              setTimeout(revert, 0); return prev;
            }

            if (tShip && tShip.isGhost) {
              if (Number(tShip.level) === Number(sShip.level)) {
                const currentLevel = Number(tShip.level);
                if (currentLevel < MAX_LEVEL) {
                  ng[sIndex] = null;
                  ng[tIndex] = { ...tShip, level: currentLevel + 1 };
                  addXp(currentLevel * 10);
                  countMerge(currentLevel);
                  
                  setTimeout(() => {
                    setTrackShips(ts => ts.map(s => s.id === tShip.id ? { ...s, level: currentLevel + 1 } : s));
                  }, 0);
                  return ng;
                }
              }
              setTimeout(revert, 0); return prev;
            }
            
            if (!tShip) {
              ng[sIndex] = null;
              ng[tIndex] = sShip;
              return ng;
            } else if (Number(tShip.level) === Number(sShip.level)) {
              const currentLevel = Number(tShip.level);
              if (currentLevel < MAX_LEVEL) {
                ng[sIndex] = null;
                ng[tIndex] = { id: Date.now().toString() + Math.random(), level: currentLevel + 1 };
                addXp(currentLevel * 10);
                countMerge(currentLevel);
                return ng;
              } else {
                setTimeout(revert, 0); return prev;
              }
            } else {
              setTimeout(revert, 0); return prev;
            }
          });
        } else {
          trackRef.current.measureInWindow((tx, ty, tw, th) => {
            if (mx >= tx && mx <= tx + tw && my >= ty && my <= ty + th) {
              setGrid(prev => {
                const ng = [...prev];
                const sShip = ng[sIndex];
                
                if (!sShip || sShip.id !== draggedShip.id || sShip.isGhost || sShip.isChest) {
                  setTimeout(revert, 0); return prev;
                }

                ng[sIndex] = { ...sShip, isGhost: true };
                setTimeout(() => {
                  setTrackShips(ts => [...ts, { ...sShip, isGhost: false }]);
                }, 0);
                
                return ng;
              });
            } else {
              revert();
            }
          });
        }
      });
    } else {
      revert();
    }
  };

  // Piste giden işlevler sabit kalır, içlerinde hep en güncel hâl çalışır
  const latest = useRef({});
  latest.current = { handleLap, handleRecallGhost, handleDrop, handleOpenChest };
  const track = useRef({
    onLap: (...a) => latest.current.handleLap(...a),
    onRecall: (...a) => latest.current.handleRecallGhost(...a),
    handleDrop: (...a) => latest.current.handleDrop(...a),
    handleOpenChest: (...a) => latest.current.handleOpenChest(...a),
  }).current;

  // Kısa ekranda soldaki beş düğme alt çubuğa binmesin
  const sideH = Math.max(44, Math.min(62, (height - 250) / 5 - 7));
  const sideGap = sideH < 62 ? 7 : 10;
  const renderSidebarButton = (icon, label, onPress, badge, pct) => ( // pct: verilirse düğmenin altında ince ilerleme çubuğu
    <TouchableOpacity style={[styles.sidebarBtn, { height: sideH }]} onPress={onPress}>
      <LinearGradient colors={look.btn} style={[styles.sidebarBtnBg, { borderColor: look.edge[0], borderBottomColor: look.edge[1] }]}>
        <View style={styles.sidebarShine} />
        <Ico n={icon} s={Math.min(36, sideH - 24)} />
        <Text style={styles.sidebarLabel} numberOfLines={1}>{label}</Text>
        {pct !== undefined && <View style={styles.sidebarBar}><View style={[styles.sidebarBarFill, { width: `${pct}%` }]} /></View>}
      </LinearGradient>
      {badge && <View style={styles.sidebarBadge}><Text style={styles.sidebarBadgeText}>!</Text></View>}
    </TouchableOpacity>
  );

  const cardLook = { backgroundColor: look.card.back, borderColor: look.card.line };
  const canTakeOffer = !!offer && canTake(offer, dealRef.current);
  const hasUnclaimedQuests = questList.some(q => q.ready) || (!!starQuest && starQuest.ready);

  return (
    <View style={[styles.container, { backgroundColor: look.base }]}>
      <StatusBar barStyle="light-content" backgroundColor="#040F23" />
      <Backdrop image={SKIN_IMAGES[view]} />
      {view === 'galaksi' && <Space />}
      
      {/* PROFESYONEl SU ANİMASYONU */}
      <Sea skin={view} />

      <Header look={look} isNarrow={width < 360} isCompact={width < 430} name={playerName} coins={coins} diamonds={diamonds} playerLevel={playerLevel} playerXp={playerXp} stars={stars} onOpenProfile={() => setIsProfileOpen(true)} onOpenSettings={() => setIsSettingsOpen(true)} onOpenGold={() => setIsGoldOpen(true)} onOpenGems={() => setIsGemOpen(true)} />
      
      {/* SOL YAN BAR */}
      <View style={[styles.leftSidebar, { gap: sideGap }]}>
        {renderSidebarButton('ayar', 'Ayarlar', () => setIsSettingsOpen(true))}
        {renderSidebarButton('gorev', share.percent === 100 ? '%100' : `Görev %${Math.floor(share.percent)}`, () => setIsProfileOpen(true), hasUnclaimedQuests || (!!daily && daily.boxes > 0), share.percent)}
        {renderSidebarButton('gunluk', 'Günlük', () => setIsDailyOpen(true), timeRemainingStr === 'ALINABİLİR')}
        {renderSidebarButton('album', 'Albüm', () => setIsAlbumOpen(true), readyThemes(bestLevel, album).length > 0)}
        {renderSidebarButton('liman', 'Liman', () => setIsPortOpen(true))}
      </View>

      {/* SAĞ YAN BAR */}
      <View style={[styles.rightSidebar, { gap: sideGap }]}>
        <TouchableOpacity style={[styles.sidebarBtn, { height: sideH }]} onPress={() => { setRankTab('sira'); setIsLeaderboardOpen(true); }} aria-label="Sıralama">
          <LinearGradient colors={['#8A5A12', '#4A2C08', '#2A1804']} style={[styles.sidebarBtnBg, { borderColor: '#FFD873', borderBottomColor: '#1C0F02' }]}>
            <View style={styles.sidebarShine} />
            <Ico n="madalya" s={Math.min(34, sideH - 24)} />
            <Text style={styles.rankNum}>{ranking.status === 'ok' && !ranking.joined ? 'Katıl' : ranking.rank ? `#${ranking.rank}` : 'Sıran'}</Text>
          </LinearGradient>
        </TouchableOpacity>

        {renderSidebarButton('cark', 'Çark', openWheel, keys > 0)}
        {renderSidebarButton('simsek', 'Güçlendir', () => setIsBoostMenuOpen(true))}
        {renderSidebarButton('tema', 'Temalar', () => setIsThemesOpen(true))}
        {offer && renderSidebarButton('denizalti', 'Teklif', () => setIsOfferOpen(true), true)}
      </View>

      <View style={styles.gameArea}>
        <View style={{ width: 340 * appScale, height: 540 * appScale, justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: 340, height: 540, transform: [{ scale: appScale }] }}>
            <TrackSystem look={look} trackShips={trackShips} topLevel={maxLevel} {...track} trackRef={trackRef} grid={grid} gridRef={gridRef} speed={isTurbo ? 5 : isSpeedBoost ? 2 : 1} isPaused={isPaused} />
            {gemsPerLaps > 0 && <GemLap laps={clock.gemLaps} total={gemLaps} won={lapWin} level={maxLevel} isAfloat={!!gemShip} isNew={isLapNews} onInfo={showLapInfo} />}
            {topShips(grid) > 0 && stars < STAR_CAP && !sold && <HideOnHold><RebirthPill ready={isRebirthReady} count={topShips(grid)} total={grid.length} onOpen={() => setIsRebirthOpen(true)} /></HideOnHold>}
            {sold && <HideOnHold><Undo key={sold.key} sold={sold} format={formatNumber} onUndo={undoSale} onDone={() => setSold(null)} /></HideOnHold>}
            {raid && <Raid raid={raid} skin={view} scale={appScale} onHit={hitRaid} onGone={() => { clock.calm = EVENT_GAP; setRaid(null); }} />}
            {sunk && <Sunk key={sunk.key} index={sunk.index} image={SHIP_IMAGES[sunk.level]} onDone={() => setSunk(null)} />}
            {guide && guide.from && <GuideHand from={guide.from} to={guide.to} />}
          </View>
        </View>
      </View>

      {trying && !isAuthOpen && <ThemeTry key={trying} skin={skinOf(trying)} diamonds={diamonds} onBuy={() => { buySkin(trying); setTrying(null); }} onBack={() => { setTrying(null); if (!isPanelOpen) setIsThemesOpen(true); }} />}
      {guide && <Guide step={guide} onEnd={endGuide} />}
      {isLapNews && <Visitor visitor={{ who: 'tur', gems: gemsPerLaps, laps: gemLaps }} onRefuse={() => setKnowsLaps(true)} />}
      {visitor && !isAuthOpen && <Visitor visitor={visitor} canPay={diamonds >= visitor.gems} onGive={giveVisitor} onRefuse={refuseVisitor} />}

      {/* ALT BAR */}
      <LinearGradient colors={look.bottom} style={styles.bottomBarContainer} pointerEvents="box-none">
        <View style={styles.bottomBarContent}>
          
          <TouchableOpacity style={[styles.mainActionBtn, { flex: 1.2 }]} onPress={() => setIsShopOpen(true)}>
            <LinearGradient colors={look.card.colors} style={[styles.mainActionBtnBg, { borderColor: look.card.edge }]}>
              <Image source={SHIP_IMAGES[maxLevel]} style={{ width: 34, height: 34, resizeMode: 'contain' }} />
              <Text style={styles.mainActionLabel}>GEMİLER</Text>
              <Text style={[styles.mainActionLvl, { color: look.card.edge }]}>Lv. {maxLevel}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.boostCard, cardLook]} onPress={() => {
              if (canAffordQuick) handleBuyShip(quickBuyLevel);
              else { play('error'); toast(`${formatNumber(quickBuyCost - coins)} altın daha gerekli.`, 'altin'); }
            }}>
            <Image source={SHIP_IMAGES[quickBuyLevel]} style={{ width: 28, height: 28, resizeMode: 'contain', marginBottom: 2, opacity: canAffordQuick ? 1 : 0.5 }} />
            <Text style={styles.boostTitle}>HIZLI AL</Text>
            <Text style={[styles.boostDuration, { color: look.card.edge }]}>Lv. {quickBuyLevel}</Text>
            <LinearGradient colors={canAffordQuick ? ['#FFD700', '#DAA520'] : ['#555', '#333']} style={styles.buyBoostBtn}>
              <Text style={styles.buyBoostText}>{quickBuyCost ? <><Ico n="altin" s={13} /> {formatNumber(quickBuyCost)}</> : 'HEDİYE'}</Text>
            </LinearGradient>
            {guide && guide.button && <GuideMark />}
          </TouchableOpacity>

          <TouchableOpacity style={[styles.boostCard, cardLook, isIncomeBoost && styles.boostCardOn]} onPress={activateIncomeBoost}>
            <Ico n="kese" s={30} />
            <Text style={styles.boostTitle}>5x ALTIN</Text>
            <Text style={[styles.boostDuration, { color: look.card.edge }]}>30 sn</Text>
            <LinearGradient colors={isIncomeBoost ? BOOST_ON : ['#00E5FF', '#0099AA']} style={styles.buyBoostBtn}>
              {isIncomeBoost ? <BoostLeft get={() => clock.incomeLeft} style={[styles.buyBoostText, styles.boostLeft]} /> : <Text style={styles.buyBoostText}>5 <Ico n="elmas" s={13} /></Text>}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.boostCard, cardLook, (isSpeedBoost || isTurbo) && styles.boostCardOn]} onPress={activateSpeedBoost}>
            <Ico n="roket" s={30} />
            <Text style={styles.boostTitle}>HIZ x{isTurbo ? 5 : 2}</Text>
            <Text style={[styles.boostDuration, { color: look.card.edge }]}>1 dk</Text>
            <LinearGradient colors={isSpeedBoost || isTurbo ? BOOST_ON : ['#00D150', '#008C36']} style={styles.buyBoostBtn}>
              {isSpeedBoost || isTurbo ? <BoostLeft get={() => clock.turboLeft || clock.speedLeft} style={[styles.buyBoostText, styles.boostLeft]} /> : <Text style={styles.buyBoostText}>5 <Ico n="elmas" s={13} /></Text>}
            </LinearGradient>
          </TouchableOpacity>

        </View>
      </LinearGradient>

      {/* DENİZALTI TEKLİFİ */}
      <Panel visible={isOfferOpen && !!offer} width={380} icon="denizalti" title="Denizaltı teklifi" subtitle="Kısa süreliğine" chip={offer && offer.gold ? ['altin', formatNumber(coins)] : ['elmas', formatGems(diamonds)]} onClose={closeOffer}>
            {offer && (
              <View style={{ alignItems: 'center', marginTop: 14 }}>
                {offer.ship ? <Image source={SHIP_IMAGES[offer.ship]} style={{ width: 90, height: 90, resizeMode: 'contain' }} /> : <Ico n={offer.icon} s={90} />}
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 8 }}>{offer.title}</Text>
                <Text style={{ color: '#b8c9e0', fontSize: 14, textAlign: 'center', marginTop: 3 }}>{offer.desc}</Text>
                <Text style={{ color: '#7dffb0', fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 6 }}>
                  {offer.market ? `Markette ${formatNumber(offer.market)} altın` : `Normalde ${formatNumber(offer.normal)} ${offer.gold ? 'altın' : 'elmas'}`}
                </Text>
                <Text style={{ color: '#ff9a9a', fontSize: 12, fontWeight: 'bold', minHeight: 18, marginTop: 8 }}>
                  {canTakeOffer ? '' : freeSlots < offer.slots ? `Izgarada ${offer.slots} boş yer gerekiyor.` : offer.gold ? 'Altının yetmiyor.' : 'Elmasın yetmiyor.'}
                </Text>
                <TouchableOpacity disabled={!canTakeOffer} style={[styles.goldBtn, !canTakeOffer && styles.goldBtnOff]} onPress={acceptOffer}>
                  <Text style={[styles.goldBtnText, !canTakeOffer && styles.goldBtnOffText]}>Al: {offer.gold ? formatNumber(offer.gold) : offer.cost} <Ico n={offer.gold ? 'altin' : 'elmas'} s={18} /></Text>
                </TouchableOpacity>
                <TouchableOpacity style={{ paddingTop: 16, paddingHorizontal: 20 }} onPress={closeOffer}>
                  <Text style={{ color: '#9fb6d6', fontWeight: 'bold' }}>İlgilenmiyorum</Text>
                </TouchableOpacity>
              </View>
            )}
      </Panel>

      {/* ELMASLA ALTIN */}
      <Panel visible={isGoldOpen} width={420} icon="altin" title="Altın al" subtitle="Paketler filonla büyür" chip={['elmas', formatGems(diamonds)]} footer="Satın alınan altın sıralama puanına eklenmez." onClose={() => setIsGoldOpen(false)}>
            <View>
              {GOLD_PACKS.map(([cost, minutes, name, icon]) => (
                <View key={cost} style={styles.shopItem}>
                  <View style={{ width: 54, alignItems: 'center', marginRight: 10 }}><Ico n={icon} s={48} /></View>
                  <View style={styles.shopItemInfo}>
                    <Text style={styles.shopItemNote}>{name}</Text>
                    <Text style={{ color: '#F4D03F', fontSize: 19, fontWeight: '900' }}>+{formatNumber(goldForMinutes(minutes, maxLevel))}</Text>
                  </View>
                  <TouchableOpacity disabled={diamonds < cost} style={[styles.goldBtn, styles.rowBtn, diamonds < cost && styles.goldBtnOff]} onPress={() => buyGold(minutes, cost)}>
                    <Text style={[styles.goldBtnText, diamonds < cost && styles.goldBtnOffText]}>{cost} <Ico n="elmas" s={18} /></Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>

      </Panel>

      {/* ALTINLA ELMAS */}
      <Panel visible={isGemOpen} width={420} icon="elmas" title="Elmas al" subtitle="Altınınla öde" chip={['altin', formatNumber(coins)]} footer="Art arda alınca fiyat yükselir, oynadıkça geri düşer. Harcadığın altın sıralama puanını düşürmez." onClose={() => setIsGemOpen(false)}>
            <View>
              {GEM_PACKS.map(([gems, minutes, name]) => {
                const gold = goldForGems(minutes, income, clock.gemHeat);
                const canBuy = coins >= gold;
                return (
                  <View key={gems} style={styles.shopItem}>
                    <View style={{ width: 54, alignItems: 'center', marginRight: 10 }}><Ico n="elmas" s={gems < 10 ? 32 : gems < 20 ? 40 : 50} /></View>
                    <View style={styles.shopItemInfo}>
                      <Text style={styles.shopItemNote}>{name}</Text>
                      <Text style={{ color: '#7dffb0', fontSize: 19, fontWeight: '900' }}>+{gems} elmas</Text>
                    </View>
                    <TouchableOpacity aria-label={`${gems} elmas al`} disabled={!canBuy} style={[styles.goldBtn, styles.rowBtn, !canBuy && styles.goldBtnOff]} onPress={() => buyGems(gems, minutes)}>
                      <Text style={[styles.goldBtnText, !canBuy && styles.goldBtnOffText]}><Ico n="altin" s={17} /> {formatNumber(gold)}</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
      </Panel>

      {/* --- MODALLAR --- */}
      <Panel visible={isProfileOpen} width={500} icon="gorev" title="Görevler" subtitle={`Seviye ${playerLevel}, ${formatNumber(playerXp)} / ${formatNumber(getXpRequirement(playerLevel))} XP`} chip={['elmas', formatGems(diamonds)]} onClose={() => setIsProfileOpen(false)}>
            <GameProgress share={share} onReplay={finalAt ? () => { setIsProfileOpen(false); setIsFinaleOpen(true); } : null} />
            {bestLevel >= 100 && <RebirthCard stars={stars} ready={isRebirthReady} count={topShips(grid)} total={grid.length} onOpen={() => { setIsProfileOpen(false); setIsRebirthOpen(true); }} />}
            {starQuest && <StarTasks task={starQuest} onClaim={claimStarTask} />}
            <TitleRow title={title} progress={titleProgress} onOpen={() => { setIsProfileOpen(false); setIsTitlesOpen(true); }} />
            {daily && <DailyTasks list={tasks} boxes={daily.boxes} format={formatNumber} describe={boxText} onOpen={openBox} />}
            <View>
              {questList.map(q => {
                const fmt = q.format ? (n => (n < q.target ? formatNumber(n) : q.format(q.target))) : (n => String(Math.min(n, q.target)));
                const pct = q.done ? 100 : Math.min(100, (q.value / q.target) * 100);
                return (
                  <View key={q.key} style={[styles.questItem, q.ready && { borderColor: '#FFC832' }, q.done && { opacity: 0.55 }]}>
                    <View style={styles.questIcon}><Ico n={q.icon} s={36} /></View>
                    <View style={styles.shopItemInfo}>
                      <Text style={styles.questTitle}>{q.title(q.target)}</Text>
                      <View style={styles.questBarBg}><View style={[styles.questBarFill, { width: `${pct}%` }, (q.ready || q.done) && { backgroundColor: '#00D150' }]} /></View>
                      <Text style={styles.questMeta}>{q.done ? 'Tüm aşamalar bitti' : `${fmt(q.value)} / ${q.format ? q.format(q.target) : q.target}   Aşama\u00a0${q.claimed + 1}/${q.stages.length}${q.next ? `   Sonra\u00a0${q.format ? q.format(q.next) : q.next}` : ''}`}</Text>
                    </View>
                    <TouchableOpacity style={[styles.questBtn, q.ready && { backgroundColor: '#FFC832' }]} onPress={() => handleClaimQuest(q)} disabled={!q.ready}>
                      {q.done ? <Text style={{ fontSize: 20, fontWeight: '900', color: '#3ee07f' }}>✓</Text> : (
                        <>
                          <Text style={[styles.questBtnText, q.ready && { color: '#3b2300' }]}>{q.diamondsReward} <Ico n="elmas" s={16} /></Text>
                          <Text style={[styles.questBtnSub, q.ready && { color: '#3b2300' }]}>{q.ready ? 'Al' : q.xpReward ? `${formatNumber(q.xpReward)} XP` : ''}</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
      </Panel>

      <Panel visible={isShopOpen} width={500} icon="kasa" title="Market" subtitle={`En iyi: Lv. ${maxLevel}`} chip={['altin', formatNumber(coins)]} onClose={() => setIsShopOpen(false)}>
            <View>
              {Array.from({length: Math.min(MAX_LEVEL, maxLevel + SHOP_AHEAD)}, (_, i) => i + 1).map(level => {
                const cost = shipCost(level);
                const isUnlocked = level <= maxLevel;
                const canAfford = coins >= cost;
                const rate = coinPerSecond(level);
                
                return (
                  <View key={level} ref={level === maxLevel ? showRow : undefined} style={[styles.shopItem, !isUnlocked && { backgroundColor: 'rgba(4,14,34,0.4)' }]}>
                    <View style={[styles.shopItemImgBox, !isUnlocked && { opacity: 0.45 }]}>
                        <Image source={SHIP_IMAGES[level]} style={[styles.shopItemImage, !isUnlocked && { tintColor: '#555' }]} />
                    </View>
                    <View style={styles.shopItemInfo}>
                      <Text style={[styles.shopItemLevel, !isUnlocked && { color: '#a9bddb' }]}>Seviye {level}</Text>
                      <Text style={styles.shopItemNote}>{isUnlocked ? <>Saniyede <Ico n="altin" s={14} /> {rate < 100 ? rate.toFixed(1) : formatNumber(rate)}</> : `Önce Seviye ${level} gemiye ulaş`}</Text>
                    </View>
                    {isUnlocked && (
                      <TouchableOpacity aria-label={`Seviye ${level} gemi al`} style={[styles.goldBtn, styles.rowBtn, !canAfford && styles.goldBtnOff]} onPress={() => handleBuyShip(level)} disabled={!canAfford}>
                        <Text style={[styles.goldBtnText, !canAfford && styles.goldBtnOffText]}>{cost ? <><Ico n="altin" s={17} /> {formatNumber(cost)}</> : 'Hediye'}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
              {maxLevel + SHOP_AHEAD < MAX_LEVEL && <Text style={[styles.shopItemNote, { textAlign: 'center', paddingVertical: 12 }]}>{MAX_LEVEL - maxLevel - SHOP_AHEAD} gemi daha keşfedilmeyi bekliyor</Text>}
            </View>
      </Panel>

      <Panel visible={isSettingsOpen} width={480} icon="ayar" title="Ayarlar" onClose={() => setIsSettingsOpen(false)}>
            
            <View>
              {status.yonetici && (
                <TouchableOpacity onPress={() => { setIsSettingsOpen(false); setIsAdminOpen(true); }} style={[styles.goldBtn, { paddingVertical: 12, marginBottom: 16, alignItems: 'center' }]}>
                  <Text style={styles.goldBtnText}>Yönetici paneli</Text>
                </TouchableOpacity>
              )}
              {/* Hesap Bilgileri */}
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Hesap</Text>
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Kaptan adı</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.settingsValue}>{playerName}</Text>
                    <TouchableOpacity
                      style={{ marginLeft: 10, backgroundColor: '#1E88D6', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 }}
                      onPress={() => { if (player && player.type === 'misafir') { setIsSettingsOpen(false); setAuthView('menu'); } else { setIsSettingsOpen(!!status.ad); rename(); } }}
                    >
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>{player && player.type === 'misafir' ? 'Giriş yap' : 'Değiştir'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                {player && player.type === 'misafir' && (
                  <Text style={{ color: saveFailed ? '#ff7a7a' : '#9fb6d6', fontSize: 12, marginTop: -4, marginBottom: 10 }}>{saveFailed ? 'İlerlemen kaydedilemiyor. Tarayıcında site verilerine izin ver.' : 'İlerlemen yalnızca bu cihazda kaydediliyor. Başka cihazda devam etmek ve sıralamaya girmek için giriş yap.'}</Text>
                )}
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Kayıt tarihi</Text>
                  <Text style={styles.settingsValue}>{registerDate}</Text>
                </View>
                {player && player.type === 'google' && (
                  <>
                    <Text style={{ color: saveFailed ? '#ff7a7a' : '#9fb6d6', fontSize: 12, marginBottom: 10 }}>
                      {saveFailed ? 'İlerlemen kaydedilemiyor. Tarayıcında site verilerine izin ver.' : 'İlerlemen bu tarayıcıda otomatik kaydediliyor.'}
                    </Text>
                    <View style={styles.settingsRow}>
                      <Text style={styles.settingsLabel}>Cihazlar arası kayıt</Text>
                      <Switch aria-label="Cihazlar arası kayıt" value={cloud.status !== 'off'} onValueChange={toggleCloud} {...SWITCH} />
                    </View>
                    <Text style={{ color: cloud.status === 'login' || cloud.status === 'offline' ? '#ffd27a' : '#9fb6d6', fontSize: 12, marginTop: -4, marginBottom: 12 }}>
                      {{ off: 'Açarsan telefonda ve bilgisayarda kaldığın yerden devam edersin.', login: 'Bu cihazın bağlantısı düştü. Yeniden bağlanmak için Google ile doğrula.', offline: 'Sunucuya ulaşılamıyor. Şimdilik bu cihaza kaydediliyor.' }[cloud.status] || 'Bağlı. Aynı Google hesabıyla girdiğin her cihazda kaldığın yerden devam edersin. Kapatırsan sunucudaki kopya silinir.'}
                    </Text>
                  </>
                )}
                {player && (
                  <>
                    {(player.type === 'google' || !saveFailed) && (
                      <TouchableOpacity onPress={player.type === 'google' ? signOut : leaveGuest} style={{ backgroundColor: '#1E88D6', borderRadius: 10, paddingVertical: 11, alignItems: 'center' }}>
                        <Text style={{ color: '#fff', fontSize: 14, fontWeight: '900' }}>Çıkış yap</Text>
                      </TouchableOpacity>
                    )}
                    {confirmDelete ? (
                      <View style={{ marginTop: 12 }}>
                        <Text style={{ color: '#ffb3b3', fontSize: 12, textAlign: 'center' }}>{player.type === 'google' ? 'Tüm ilerlemen ve sıralamadaki yerin kalıcı olarak silinecek. Emin misin?' : 'Misafir oyunun kalıcı olarak silinecek. Emin misin?'}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
                          <TouchableOpacity onPress={() => setConfirmDelete(false)} style={{ paddingHorizontal: 18, paddingVertical: 8 }}><Text style={{ color: '#fff', fontWeight: 'bold' }}>Vazgeç</Text></TouchableOpacity>
                          <TouchableOpacity onPress={player.type === 'google' ? deleteAccount : deleteGuest} style={{ backgroundColor: '#c62828', borderRadius: 8, paddingHorizontal: 18, paddingVertical: 8 }}><Text style={{ color: '#fff', fontWeight: 'bold' }}>Evet, sil</Text></TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <TouchableOpacity onPress={() => setConfirmDelete(true)} style={{ paddingTop: 12, alignItems: 'center' }}>
                        <Text style={{ color: '#ff8a8a', fontSize: 12 }}>{player.type === 'google' ? 'Hesap kaydımı sil' : 'Misafir oyunumu sil'}</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>

              {/* İstatistikler */}
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>İstatistikler</Text>
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Toplam kazanılan altın</Text>
                  <Text style={styles.settingsValue}><Ico n="altin" s={16} /> {formatNumber(totalEarnedCoins)}</Text>
                </View>
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Hazine ve tema bonusu</Text>
                  <Text style={styles.settingsValue}>+%{baseBonus} altın</Text>
                </View>
                {stars > 0 && (
                  <View style={styles.settingsRow}>
                    <Text style={styles.settingsLabel}>Yeniden doğuş ({stars} yıldız)</Text>
                    <Text style={styles.settingsValue}>{starRate(stars).toLocaleString('tr-TR')} kat altın</Text>
                  </View>
                )}
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Oyunun tamamı</Text>
                  <Text style={styles.settingsValue}>%{share.percent.toLocaleString('tr-TR')}</Text>
                </View>
              </View>

              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Uygulama olarak kur</Text>
                <InstallBox />
              </View>

              {/* Ses ve Müzik */}
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Görüntü</Text>
                <PaceSetting />
              </View>
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Ses ve müzik</Text>
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Oyun sesleri</Text>
                  <Switch aria-label="Oyun sesleri" value={soundEnabled} onValueChange={setSoundEnabled} {...SWITCH} />
                </View>
                {soundEnabled && (
                  <View style={styles.settingsRow}>
                    <Text style={styles.settingsLabel}>Ses seviyesi</Text>
                    <View style={styles.volumeControl}>
                      <TouchableOpacity onPress={() => setSoundVolume(Math.max(0, soundVolume - 1))} style={styles.volBtn}><Text style={styles.volBtnText}>-</Text></TouchableOpacity>
                      <Text style={styles.volText}>{soundVolume}</Text>
                      <TouchableOpacity onPress={() => setSoundVolume(Math.min(10, soundVolume + 1))} style={styles.volBtn}><Text style={styles.volBtnText}>+</Text></TouchableOpacity>
                    </View>
                  </View>
                )}
                
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Müzik</Text>
                  <Switch aria-label="Müzik" value={musicEnabled} onValueChange={setMusicEnabled} {...SWITCH} />
                </View>
                {musicEnabled && (
                  <View style={styles.settingsRow}>
                    <Text style={styles.settingsLabel}>Müzik seviyesi</Text>
                    <View style={styles.volumeControl}>
                      <TouchableOpacity onPress={() => setMusicVolume(Math.max(0, musicVolume - 1))} style={styles.volBtn}><Text style={styles.volBtnText}>-</Text></TouchableOpacity>
                      <Text style={styles.volText}>{musicVolume}</Text>
                      <TouchableOpacity onPress={() => setMusicVolume(Math.min(10, musicVolume + 1))} style={styles.volBtn}><Text style={styles.volBtnText}>+</Text></TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>

              {/* Ekran ve Titreşim */}
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Ekran ve titreşim</Text>
                {document.fullscreenEnabled ? (
                  <View style={styles.settingsRow}>
                    <Text style={styles.settingsLabel}>Tam ekran</Text>
                    <Switch aria-label="Tam ekran" value={isFullscreen} onValueChange={toggleFullscreen} {...SWITCH} />
                  </View>
                ) : (
                  <Text style={{ color: '#9fb6d6', fontSize: 12, marginBottom: 10 }}>Bu tarayıcı tam ekranı desteklemiyor.</Text>
                )}
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Titreşim</Text>
                  <Switch aria-label="Titreşim" value={vibrationEnabled} onValueChange={setVibrationEnabled} {...SWITCH} />
                </View>
                {!canVibrate && <Text style={{ color: '#9fb6d6', fontSize: 12 }}>Titreşim yalnızca Android telefonlarda çalışır.</Text>}
              </View>
            </View>
      </Panel>

      {/* GÜNLÜK ÖDÜL MODALI */}
      <Panel visible={isDailyOpen} width={500} icon="gunluk" title="Günlük ödüller" subtitle={timeRemainingStr === 'ALINABİLİR' ? 'Bugünün ödülü hazır' : timeRemainingStr === 'İNTERNET' ? 'Ödül internete bağlanınca alınır' : `Sıradaki: ${timeRemainingStr}`} chip={['elmas', formatGems(diamonds)]} onClose={() => setIsDailyOpen(false)}>
        <DailyGrid rewards={DAILY_REWARDS} day={currentDailyDay} isReady={timeRemainingStr === 'ALINABİLİR'} hasClaimed={lastClaimTime !== null} onClaim={claimDailyReward} />
      </Panel>

      {/* GEMİ ALBÜMÜ */}
      <Panel visible={isAlbumOpen} width={500} icon="album" title="Gemi albümü" subtitle={`${bestLevel} / ${MAX_LEVEL} gemi bulundu`} chip={['elmas', formatGems(diamonds)]} onClose={() => setIsAlbumOpen(false)}>
        <Album images={SHIP_IMAGES} topLevel={bestLevel} taken={album} rate={(l) => (coinPerSecond(l) < 100 ? coinPerSecond(l).toFixed(1) : formatNumber(coinPerSecond(l)))} onClaim={claimTheme} onShare={() => { setIsAlbumOpen(false); setIsShareOpen(true); }} />
      </Panel>

      {/* YENİDEN DOĞUŞ */}
      <Panel visible={isTopNewsOpen} width={420} icon="yildiz" title="Oyun bitmedi kaptan!" subtitle={`İlk Seviye ${MAX_LEVEL} gemini yaptın`} onClose={closeTopNews}>
        <KeepGoing image={SHIP_IMAGES[MAX_LEVEL]} count={topShips(grid)} total={grid.length} percent={share.percent} onClose={closeTopNews} />
      </Panel>
      <Panel visible={isRebirthOpen} width={420} icon="yildiz" title="Yeniden doğuş" subtitle={stars ? `${stars} yıldızın var` : 'Filonu sıfırla, yıldız kazan'} onClose={closeRebirth}>
        <Rebirth name={playerName} stars={stars} ready={isRebirthReady} count={topShips(grid)} total={grid.length} next={nextStarTitle} start={perks.start} onRebirth={rebirth} onClose={closeRebirth} />
      </Panel>

      {/* FİLONU PAYLAŞ */}
      <Panel visible={isShareOpen} width={420} icon="album" title="Filonu paylaş" subtitle="Arkadaşların da görsün" onClose={() => setIsShareOpen(false)}>
        <ShareFleet name={playerName} topLevel={topLevel} fleet={liveRef.current.levels.slice().sort((a, b) => b - a)} income={formatNumber(income)} images={SHIP_IMAGES} />
      </Panel>

      {/* TEMA MAĞAZASI */}
      <Panel visible={isPortOpen} width={460} icon="liman" title="Liman" subtitle="Binaları elmasla yükselt" chip={['elmas', formatGems(diamonds)]} footer="Etkiler kalıcıdır; hazinelerin ve kullandığın temanın etkisine eklenir." onClose={() => setIsPortOpen(false)}>
        <Harbor port={port} diamonds={diamonds} chest={[CHEST_EVERY / 1000, CHEST_EVERY / 1000 * chestSpeed(items) * perks.chest]} onBuy={buyPort} />
      </Panel>
      <Panel visible={isTitlesOpen} width={460} icon="madalya" title="Unvanlar" subtitle="Oynadıkça açılır" footer="Seçtiğin unvan, sıralamaya katıldıysan adının altında herkese görünür." onClose={() => setIsTitlesOpen(false)}>
        <Titles title={title} progress={titleProgress} onPick={(key) => { setTitle(key); play('buy'); }} />
      </Panel>
      <Panel visible={isThemesOpen} width={460} icon="tema" title="Temalar" subtitle="Denizini değiştir" chip={['elmas', formatGems(diamonds)]} footer="Yalnızca kullandığın temanın avantajı işler. İstediğin an değiştirebilirsin." onClose={() => setIsThemesOpen(false)}>
        <ThemeShop owned={skins} active={skin} diamonds={diamonds} onBuy={buySkin} onUse={(key) => { setSkin(key); play('buy'); if (Object.keys(skinOf(key).perks).length) toast(`${skinOf(key).name} kullanımda, avantajları işliyor.`, 'tema'); }} onTry={(key) => { setTrying(key); setIsThemesOpen(false); }} />
      </Panel>

      {/* SEN YOKKEN KAZANÇ */}
      <Panel visible={away !== null} width={380} icon={away && away.gift ? 'kaptan' : 'kumsaati'} title={away && away.gift ? 'Kaptan, neredeydin?' : 'Hoş geldin kaptan'} subtitle={away ? `${spell(away.ms)} yoktun` : ''} footer={`Sen yokken filon %${Math.round(AWAY_RATE * 100 * awayBoost(items) * perks.away)} hızla, en çok ${AWAY_MAX_MS / 3600e3 + awayHours(items)} saat çalışır. Bu altın sıralama puanına eklenmez.`} onClose={() => setAway(null)}>
        {away && (
          <View style={{ alignItems: 'center' }}>
            {away.gift ? <WelcomeBack gems={RETURN.gems} gold={formatNumber(away.gold + away.gift)} minutes={RETURN.boost / 60e3} /> : <>
              <Ico n="kese" s={92} />
              <Text style={{ color: '#c3d4ec', fontSize: 14, marginTop: 6 }}>Filon sen yokken kazandı</Text>
              <Text style={{ color: '#F4D03F', fontSize: 34, fontWeight: '900', marginTop: 2, marginBottom: 16 }}>+{formatNumber(away.gold)}</Text>
            </>}
            <TouchableOpacity style={styles.goldBtn} onPress={() => { play('reward'); setAway(null); }}><Text style={styles.goldBtnText}>{away.gift ? 'Denize açıl' : 'Teşekkürler'}</Text></TouchableOpacity>
          </View>
        )}
      </Panel>

      {/* SIRALAMA MODALI */}
      <Panel visible={isLeaderboardOpen} width={480} icon="kupa" title="Küresel sıralama" subtitle={rankTab === 'hafta' ? 'Her Pazartesi sıfırdan başlayan yarış' : rankTab === 'duvar' ? 'Görevlerin tamamını bitirenler' : 'Önce yıldız, eşitse kazanılan altın'} onClose={() => setIsLeaderboardOpen(false)}>
            <Leaderboard
              onTitles={() => { setIsLeaderboardOpen(false); setIsTitlesOpen(true); }}
              ranking={ranking}
              isLegend={!!finalAt}
              percent={share.percent}
              tab={rankTab}
              onTab={setRankTab}
              account={player && player.type === 'google' ? player.id : null}
              format={formatNumber}
              onLogin={() => { setIsLeaderboardOpen(false); setAuthView('menu'); }}
              onRename={() => { setIsLeaderboardOpen(false); rename(); }}
            />
      </Panel>

      {/* YÖNETİCİ PANELİ */}
      <Panel visible={isAdminOpen && status.yonetici} width={500} icon="amblem" title="Yönetici paneli" subtitle="Oyuncuları yönet" onClose={() => setIsAdminOpen(false)}>
        <AdminPanel account={player && player.id} format={formatNumber} />
      </Panel>

      {/* ÇARK MODALI */}
      <Panel visible={isSpinOpen} width={400} icon={wheel === 'sandik' ? 'carksandigi' : wheel} title={{ cark: 'Kaptanın çarkı', hazine: 'Hazine çarkı', sandik: 'Çark sandığı' }[wheel]} subtitle={{ cark: 'Dümeni çevir', hazine: 'Kalıcı bir hazine kazan', sandik: 'İçinde tema var' }[wheel]} chip={['elmas', formatGems(diamonds)]} onClose={() => { if (!isSpinning) setIsSpinOpen(false); }}>
        {wheel === 'sandik'
          ? <ThemeChest left={boxes} active={skin} isQuick={isSkipOn()} onOpen={openThemeChest} onUse={(key) => { setSkin(key); play('buy'); }} onBack={() => setWheel('cark')} />
          : wheel === 'hazine'
          ? <SpinWheel key="hazine" isTreasure spins={keys} rewards={TREASURES} owned={items} onStart={handleTreasureStart} onFinish={handleSpinFinish} onBack={() => setWheel(nextWheel)} />
          : <SpinWheel key="cark" rewards={SPIN_REWARDS} diamonds={diamonds} cost={spinCost} spins={0} nextText={{ hazine: 'Hazine çarkını aç', sandik: 'Çark sandığını aç' }[nextWheel]} onNext={goNext} owned={items} onStart={handleSpinStart} onFinish={handleSpinFinish} />}
      </Panel>

      {/* GÜÇLENDİRME MODALI */}
      <Panel visible={isBoostMenuOpen} width={460} icon="simsek" title="Güçlendirmeler" subtitle="Oyun açıkken işler" chip={['elmas', formatGems(diamonds)]} footer="Elmas; görevlerden, günlük ödülden ve çarktan gelir." onClose={() => setIsBoostMenuOpen(false)}>
        <BoostMenu diamonds={diamonds} getLeft={(type) => (type === 'speed' ? clock.speedLeft : clock.incomeLeft)} onBuy={buyBoost} />
      </Panel>

      {isFinaleOpen && (
        <Finale name={playerName} at={finalAt || Date.now()} stats={finaleStats} ships={[200, 185, 170, 150, 130, 110, 80, 50].map(l => SHIP_IMAGES[l])} isUsed={skin === 'zafer'} canJoin={!ranking.joined}
          onUse={() => { setSkin('zafer'); play('buy'); }} onWall={() => { setIsFinaleOpen(false); setRankTab('duvar'); setIsLeaderboardOpen(true); }} onClose={() => setIsFinaleOpen(false)} />
      )}
      {unlockedLevel && (
        <UnlockShow
          key={unlockedLevel}
          level={unlockedLevel}
          oldImage={SHIP_IMAGES[unlockedLevel - 1]}
          newImage={SHIP_IMAGES[unlockedLevel]}
          gems={stars ? 0 : MILESTONES[unlockedLevel]}
          lapText={unlockedLevel === GEM_LAP_FROM ? `Artık her ${gemLaps} turda ${gemsPerLaps} elmas!` : null}
          isLast={unlockedLevel === MAX_LEVEL}
          income={coinPerSecond(unlockedLevel) < 100 ? coinPerSecond(unlockedLevel).toFixed(1) : formatNumber(coinPerSecond(unlockedLevel))}
          onDone={() => setUnlockedLevel(null)}
        />
      )}
      <ToastHost />
      {isExitOpen && <ExitAsk isSaved={!!player && !saveFailed} onStay={() => { setIsExitOpen(false); backRef.current.resume(); }} />}
      {isSideways && <TurnPhone />}
      {status.yasak ? <Banned onSignOut={signOut} />
        : isTakenOver ? <OtherTab />
        : cloud.status === 'taken' ? <OtherTab isDevice onContinue={cloud.resume} />
        : isCloudOpen ? <CloudAsk account={player.id} cloud={cloud} joined={ranking.joined} onClose={() => { setIsCloudAsking(false); setIsLoginLater(true); }} />
          : cloud.status === 'conflict' ? <CloudConflict cloud={cloud} mine={snapshotRef.current.data} format={formatNumber} />
            : cloud.status === 'checking' && <CloudChecking />}

      {/* Son sırada: açık olan diğer pencerelerin üstüne çıkar */}
      <MathCheck visible={isQuizOpen} onCorrect={() => setIsQuizOpen(false)} />
      <AuthScreen
        visible={isAuthOpen}
        startView={authView || firstView}
        player={player}
        background={BG_IMAGE}
        ships={[SHIP_IMAGES[175], SHIP_IMAGES[200], SHIP_IMAGES[192]]}
        onDone={(p) => { isMovingRef.current = !!player && player.type === 'misafir' && p.type === 'google'; setPlayer(p); setAuthView(null); }}
        onGoogle={(id) => { persist(); return onGoogle(id); }}
        onClose={() => setAuthView(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#04122b', width: '100%', height: '100%', overflow: 'hidden' },
  
  // HEADER YENİ TASARIM
  topBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, paddingTop: 45, paddingBottom: 15, zIndex: 99 },
  headerLeft: { flex: 1 },
  profileSection: { flexDirection: 'row', alignItems: 'center' },
  shieldIcon: { width: 46, height: 46, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  levelBadgeMini: { position: 'absolute', bottom: -2, right: -2, backgroundColor: '#FFD700', borderRadius: 8, paddingHorizontal: 4, paddingVertical: 1, borderWidth: 1, borderColor: '#000' },
  levelBadgeMiniText: { fontSize: 10, fontWeight: '900', color: '#000' },
  profileInfo: { justifyContent: 'center' },
  playerName: { color: '#fff', fontSize: 14, fontWeight: 'bold', textShadowColor: '#000', textShadowRadius: 3, textShadowOffset: { width: 1, height: 1 } },
  xpContainer: { marginTop: 4 },
  xpBarBg: { width: 62, height: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 5, overflow: 'hidden', borderWidth: 1, borderColor: '#00E5FF' },
  xpBarFill: { height: '100%', backgroundColor: '#00E5FF' },
  xpText: { color: '#fff', fontSize: 9, fontWeight: 'bold', marginTop: 2 },
  
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  currencyPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, paddingLeft: 4, paddingRight: 3, minHeight: 28, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', marginLeft: 8 },
  coinText: { color: '#F4D03F', fontSize: 13, fontWeight: '900', textShadowColor: 'rgba(244, 208, 63, 0.5)', textShadowRadius: 5, marginRight: 8 },
  diamondText: { color: '#00FF66', fontSize: 13, fontWeight: '900', textShadowColor: 'rgba(0, 255, 102, 0.5)', textShadowRadius: 5, marginRight: 8 },
  plusButton: { backgroundColor: '#00D150', width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },
  plusButtonText: { color: '#fff', fontWeight: '900', fontSize: 14, lineHeight: 16 },
  
  headerIcons: { flexDirection: 'row', marginLeft: 8 },
  headerIconButton: {},
  
  // YAN BARLAR
  leftSidebar: { position: 'absolute', left: 10, top: 120, zIndex: 90, gap: 10 },
  rightSidebar: { position: 'absolute', right: 10, top: 120, zIndex: 90, gap: 10, alignItems: 'flex-end' },
  sidebarBtn: { width: 58, height: 62 },
  sidebarBtnBg: { flex: 1, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderBottomWidth: 4, borderColor: '#6FB4E8', borderBottomColor: '#071A38', overflow: 'hidden' },
  sidebarShine: { position: 'absolute', top: 0, left: 0, right: 0, height: 22, backgroundColor: 'rgba(255,255,255,0.10)' },
  sidebarLabel: { color: '#fff', fontSize: 10, fontWeight: '800', textShadowColor: '#04122b', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } },
  sidebarBadge: { position: 'absolute', top: -5, right: -5, width: 18, height: 18, backgroundColor: '#E8362E', borderRadius: 9, borderWidth: 1.5, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  sidebarBadgeText: { color: '#fff', fontSize: 11, fontWeight: '900', lineHeight: 13 },
  
  sidebarBar: { alignSelf: 'stretch', height: 4, marginTop: 2, marginHorizontal: 6, borderRadius: 2, backgroundColor: 'rgba(0,0,0,0.45)', overflow: 'hidden' },
  sidebarBarFill: { height: '100%', borderRadius: 2, backgroundColor: '#FFC832' },
  rankNum: { color: '#FFE08A', fontSize: 12, fontWeight: '900' },

  gameArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  trackOuter: { width: 340, height: 540, justifyContent: 'center', alignItems: 'center', backgroundColor: 'transparent' },
  dashedPath: { position: 'absolute', width: 260, height: 460, borderRadius: 130, borderWidth: 4, borderColor: 'rgba(0, 255, 200, 0.7)', borderStyle: 'dashed', zIndex: 1, shadowColor: '#00FFC8', shadowOpacity: 0.8, shadowRadius: 10 },
  trackInner: { justifyContent: 'center', alignItems: 'center', zIndex: 5 },
  startArrows: { position: 'absolute', left: 2, top: '50%', marginTop: -20, justifyContent: 'center', alignItems: 'center', zIndex: 2 },
  arrowText: { color: '#00E5FF', fontSize: 22, fontWeight: '900', lineHeight: 20, textShadowColor: '#00E5FF', textShadowRadius: 10 },
  
  shipTouchArea: { width: 45, height: 45, justifyContent: 'center', alignItems: 'center' },
  
  gridContainer: { width: 140, height: 350, flexDirection: 'row', flexWrap: 'wrap' },
  gridCellBg: { width: 70, height: 70, justifyContent: 'center', alignItems: 'center' },
  
  emptySlot: { width: 45, height: 45, backgroundColor: 'rgba(0, 229, 255, 0.05)', borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(0, 229, 255, 0.2)', borderStyle: 'dashed' },
  emptyPlus: { color: 'rgba(0, 229, 255, 0.3)', fontSize: 24, fontWeight: 'bold' },
  
  glowEffect: { position: 'absolute', width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0,229,255,0.2)', shadowColor: '#00E5FF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 10 },
  
  strictImage: { position: 'absolute', width: 45, height: 45, resizeMode: 'contain', backgroundColor: 'transparent' },
  
  settingsSection: { marginBottom: 12, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(133,190,240,0.16)', padding: 15 },
  settingsSectionTitle: { color: '#fff', fontSize: 15.5, fontWeight: '800', marginBottom: 12 },
  settingsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  settingsLabel: { color: '#c3d4ec', fontSize: 14 },
  settingsValue: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  volumeControl: { flexDirection: 'row', alignItems: 'center' },
  volBtn: { backgroundColor: 'rgba(255,255,255,0.2)', width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  volBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', lineHeight: 22 },
  volText: { color: '#fff', fontSize: 14, fontWeight: 'bold', width: 24, textAlign: 'center' },

  ghostContainer: { width: 45, height: 45, justifyContent: 'center', alignItems: 'center' },
  ghostImage: { opacity: 0.3, tintColor: '#00E5FF' },
  
  chestContainer: { width: 60, height: 60, justifyContent: 'center', alignItems: 'center', zIndex: 20 },
  chestTouch: { width: 60, height: 60, justifyContent: 'center', alignItems: 'center' },

  badgeContainer: { position: 'absolute', top: -5, right: -5, width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFD700', borderWidth: 1, borderColor: '#000', justifyContent: 'center', alignItems: 'center', zIndex: 99 },
  badgeText: { color: '#000', fontSize: 10, fontWeight: '900' },

  // ALT BAR
  bottomBarContainer: { width: '100%', position: 'absolute', bottom: 0, zIndex: 2, paddingTop: 40, paddingBottom: 25 },
  bottomBarContent: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10, alignItems: 'flex-end', height: 80, gap: 6 },
  
  mainActionBtn: { height: 70 },
  mainActionBtnBg: { flex: 1, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#00E5FF' },
  mainActionLabel: { color: '#fff', fontSize: 11, fontWeight: '900', marginTop: 2 },
  mainActionLvl: { color: '#00E5FF', fontSize: 10, fontWeight: 'bold' },
  freeBadge: { position: 'absolute', top: -8, right: -10, backgroundColor: 'red', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, zIndex: 10, borderWidth: 1, borderColor: '#fff' },
  freeBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900' },

  boostCard: { flex: 1, backgroundColor: 'rgba(10, 25, 55, 0.9)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(0,229,255,0.3)', alignItems: 'center', padding: 5, height: 85, justifyContent: 'space-between' },
  boostTitle: { color: '#fff', fontSize: 9, fontWeight: '900', textAlign: 'center' },
  boostDuration: { color: '#00E5FF', fontSize: 8, fontWeight: 'bold' },
  buyBoostBtn: { width: '100%', borderRadius: 6, paddingVertical: 4, alignItems: 'center' },
  buyBoostText: { color: '#fff', fontSize: 10, fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 2, textShadowOffset: {width: 1, height: 1} },
  
  boostCardOn: { borderColor: '#FFC832' },
  boostLeft: { color: '#FFE08A', fontSize: 12, lineHeight: 13, fontVariant: ['tabular-nums'] },

  // MODALLAR
  goldBtn: { alignSelf: 'stretch', backgroundColor: '#FBC63A', borderBottomWidth: 3, borderBottomColor: '#A96F08', borderRadius: 13, paddingVertical: 11, paddingHorizontal: 12, alignItems: 'center' },
  goldBtnOff: { backgroundColor: 'rgba(4,14,34,0.55)', borderBottomColor: 'transparent' },
  goldBtnText: { color: '#3b2300', fontSize: 15, fontWeight: '800' },
  goldBtnOffText: { color: '#ffb4a8' },
  rowBtn: { alignSelf: 'center', minWidth: 92, paddingVertical: 9, marginLeft: 10 },
  
  shopItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(133,190,240,0.16)', padding: 11, marginBottom: 9 },
  shopItemImgBox: { width: 54, height: 54, backgroundColor: 'rgba(4,14,34,0.5)', borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  shopItemImage: { width: 46, height: 46, resizeMode: 'contain' },
  shopItemInfo: { flex: 1 },
  shopItemNote: { color: '#a9bddb', fontSize: 12.5, marginTop: 2 },
  shopItemLevel: { color: '#fff', fontSize: 15, fontWeight: '700' },
  
  questItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(133,190,240,0.16)', padding: 10, marginBottom: 9 },
  questIcon: { width: 50, height: 50, borderRadius: 13, marginRight: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(4,14,34,0.5)' },
  questTitle: { color: '#fff', fontSize: 14, fontWeight: '700' },
  questBarBg: { height: 7, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 4, overflow: 'hidden', marginTop: 6 },
  questBarFill: { height: '100%', backgroundColor: '#00E5FF', borderRadius: 4 },
  questMeta: { color: '#a9bddb', fontSize: 11.5, marginTop: 4 },
  questBtn: { width: 70, minHeight: 46, marginLeft: 10, borderRadius: 12, backgroundColor: 'rgba(4,14,34,0.5)', justifyContent: 'center', alignItems: 'center' },
  questBtnText: { color: '#fff', fontSize: 13, fontWeight: '900' },
  questBtnSub: { color: '#9fb6d6', fontSize: 10, fontWeight: 'bold' },
  


});