/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OmarPose } from '../types/game';

// Base directories for assets
const ASSET_BASE = `${import.meta.env.BASE_URL}assets/aistudio`;
const ASSET_COMMON = `${import.meta.env.BASE_URL}assets/common`;
const ASSET_WORLDS = `${import.meta.env.BASE_URL}assets/worlds`;

export const ASSETS = {
  // New crisp Figma assets
  common: {
    omar: `${ASSET_COMMON}/omar.png`,
    titleOmar: `${ASSET_COMMON}/title-omar.png`,
    titleForest: `${ASSET_COMMON}/title-forest.jpg`,
    startBtn: `${ASSET_COMMON}/start-btn.webm`,
  trophy: `${ASSET_BASE}/106_golden_trophy.png`,   // بدل ${ASSET_COMMON}/trophy.jpg
    treasure: `${ASSET_COMMON}/treasure.jpg`,
    atlas: `${ASSET_COMMON}/answer-atlas.jpg`,
    story1: `${ASSET_COMMON}/story-1.jpg`,
    story2: `${ASSET_COMMON}/story-2.jpg`,
    story3: `${ASSET_COMMON}/story-3.jpg`,
  },

  worldBackgrounds: {
    1: `${ASSET_WORLDS}/world-1-forest/background.jpg`,
    2: `${ASSET_WORLDS}/world-2-factory/background.jpg`,
    3: `${ASSET_WORLDS}/world-3-village/background.jpg`,
    4: `${ASSET_WORLDS}/world-4-bridge/background.jpg`,
    5: `${ASSET_WORLDS}/world-5-castle/background.jpg`,
  },

  // Story Videos
  videos: {
    scene1_sleep: `${ASSET_BASE}/scen_1_e5698958.mp4`,
    scene2_book: `${ASSET_BASE}/scen_2_02b94b44.mp4`,
    scene3_forest: `${ASSET_BASE}/scen_3_caf41cc6.mp4`,
    scene4_factory: `${ASSET_BASE}/scen_4_21728683.mp4`,
    scene5_music: `${ASSET_BASE}/scen_5_47e0d641.mp4`,
    scene6_castle: `${ASSET_BASE}/scen_6_f9da1471.mp4`,
  },

  // Background Scenes (Each world now uses its designated background from the new design)
  backgrounds: {
    classroom: `${ASSET_BASE}/class_948d3a87.jpg`,
    classroom2: `${ASSET_BASE}/class_2_ac42f8c4.jpg`,
    forest: `${ASSET_WORLDS}/world-1-forest/background.jpg`,
    factory: `${ASSET_WORLDS}/world-2-factory/background.jpg`,
    musicVillage: `${ASSET_WORLDS}/world-3-village/background.jpg`,
    crystalBridge: `${ASSET_WORLDS}/world-4-bridge/background.jpg`,
    crystalRiver: `${ASSET_BASE}/reviver_e8ef1c60.jpg`,
    castle: `${ASSET_WORLDS}/world-5-castle/background.jpg`,
    gateRound: `${ASSET_BASE}/gate_round_to_move_boy_6a73c826.jpg`,
    gateOpen: `${ASSET_BASE}/gate_open_1ed811f8.jpg`,
  },

  // Omar Character Poses (STRICT identity preservation)
  character: {
    sleep: `${ASSET_BASE}/photo_scen_1_sleep_boy_41ab53a4.jpg`,
    listen: `${ASSET_BASE}/listen_boy_d3a2ee47.png`,
    talk: `${ASSET_BASE}/talk_boy_17b97bc8.png`,
    stand: `${ASSET_BASE}/stand_up_boy_cca2bb8d.png`,
    walk: `${ASSET_BASE}/walk_boy_a173ce1c.png`,
    explain: `${ASSET_BASE}/explian_boy_30b4b759.png`,
    happy: `${ASSET_BASE}/correct_answer_boy_happy_9883deff.png`,
    fullModel: `${ASSET_BASE}/Adam__G3_088dc63f.png`,
  },

  // 3D Cartoon UI Buttons & Elements
  ui: {
    playBtn: `${ASSET_BASE}/plaay_btn_cc359879.png`,
    replayBtn: `${ASSET_BASE}/replay_btn_4fef9738.png`,
    nextBtn: `${ASSET_BASE}/next_btn_9799c9b7.png`,
    homeBtn: `${ASSET_BASE}/home_btn_b8d94a61.png`,
    exitBtn: `${ASSET_BASE}/exit_btn_6979167c.png`,
    playSoundBtn: `${ASSET_BASE}/play_sound_btn_7f9acb62.png`,
    stopSoundBtn: `${ASSET_BASE}/stop_sound_btn_72484d0a.png`,
    checkCorrect: `${ASSET_BASE}/coreect_answor_check_ad4a95d1.png`,
    wrongCross: `${ASSET_BASE}/wrong_43d3a251.png`,
    smileFace: `${ASSET_BASE}/smaile_face_649f86bc.png`,
    woodSign: `${ASSET_BASE}/lavta_81562394.png`,
    magnifier: `${ASSET_BASE}/manzar_7f203185.png`,
  },

  // 3D Cartoon Objects
  objects: {
    lion: `${ASSET_BASE}/lion_3f87e048.png`,
    bus: `${ASSET_BASE}/bus_f5f0799b.png`,
    plane: `${ASSET_BASE}/plane_2f020fe7.png`,
    butterfly: `${ASSET_BASE}/buterfly_2be20f9c.png`,
    door: `${ASSET_BASE}/door_2be29b1d.png`,
  },
  // Icon images (replace small lucide icons)
  icons: {
    bird: `${ASSET_BASE}/bird.png`,
    cat: `${ASSET_BASE}/cat.png`,
    dog: `${ASSET_BASE}/dog.png`,
    apple: `${ASSET_BASE}/apple.jpg`,
    alarmclock: `${ASSET_BASE}/alarmclock.png`,
    bell: `${ASSET_BASE}/bell.png`,
    drum: `${ASSET_BASE}/drum.png`,
    trophy: `${ASSET_BASE}/106_golden_trophy.png`,
  },

  islands: {
    island1: `${ASSET_BASE}/island_1.png`,
    island2: `${ASSET_BASE}/island_2.png`,
  },
  // 3D Cartoon Arabic Letters
  letters: {
    alef: `${ASSET_BASE}/alef_71875aa8.png`,
    baa: `${ASSET_BASE}/baaa_f6661365.png`,
    taa: `${ASSET_BASE}/taaa_5e11278e.png`,
    thaa: `${ASSET_BASE}/thaaa_3eab7fc5.png`,
    jeem: `${ASSET_BASE}/geem_7aa8488e.png`,
    haa: `${ASSET_BASE}/haaa_5dd661a2.png`,
    khaa: `${ASSET_BASE}/haaee_7dfd5c62.png`,
    daal: `${ASSET_BASE}/daal_56686676.png`,
    thaal: `${ASSET_BASE}/zaal_1c680673.png`,
    raa: `${ASSET_BASE}/raaa_18c13c66.png`,
    zay: `${ASSET_BASE}/zeen_03a24a9c.png`,
    seen: `${ASSET_BASE}/seen_cabc471b.png`,
    sheen: `${ASSET_BASE}/sheen_7f828bb3.png`,
    saad: `${ASSET_BASE}/thadee_b3ac632f.png`,
    daad: `${ASSET_BASE}/daadeed_aad096a4.png`,
    taa_emphatic: `${ASSET_BASE}/toaaa_8175c56f.png`,
    zaa_emphatic: `${ASSET_BASE}/zouaaa_f4c74e32.png`,
    ayn: `${ASSET_BASE}/ayen_c2402de6.png`,
    ghayn: `${ASSET_BASE}/ghaan_5ede62fa.png`,
    faa: `${ASSET_BASE}/faaa_22f1c3f8.png`,
    qaaf: `${ASSET_BASE}/qaaf_e7aaa6d4.png`,
    kaaf: `${ASSET_BASE}/kaaf_133c38b2.png`,
    laam: `${ASSET_BASE}/laam_926133a2.png`,
    meem: `${ASSET_BASE}/meeme_1f7d6bd3.png`,
    noon: `${ASSET_BASE}/none_17c7227a.png`,
    haa_letter: `${ASSET_BASE}/haaa_5dd661a2.png`,
    waaw: `${ASSET_BASE}/waw_134e3031.png`,
    yaa: `${ASSET_BASE}/yaaa_9d569eb5.png`,
  },

  // World artwork (from the redesigned "رحلة عمر" version) — one folder per world
  worlds: {
    1: `${ASSET_WORLDS}/world-1-forest/background.jpg`,
    2: `${ASSET_WORLDS}/world-2-factory/background.jpg`,
    3: `${ASSET_WORLDS}/world-3-village/background.jpg`,
    4: `${ASSET_WORLDS}/world-4-bridge/background.jpg`,
    5: `${ASSET_WORLDS}/world-5-castle/background.jpg`,
  },
  answers: {
    car: `${ASSET_BASE}/answers/car.png`,
    same: `${ASSET_BASE}/answers/same.png`,
    diff: `${ASSET_BASE}/answers/diff.png`,
    nur: `${ASSET_BASE}/answers/nur.png`,
    moon: `${ASSET_BASE}/answers/moon.png`,
    sea: `${ASSET_BASE}/answers/sea.png`,
    book: `${ASSET_BASE}/answers/book.png`,
    pen: `${ASSET_BASE}/answers/pen.png`,
    notebook: `${ASSET_BASE}/answers/notebook.png`,
    school: `${ASSET_BASE}/answers/school.png`,
    park: `${ASSET_BASE}/answers/park.png`,
    market: `${ASSET_BASE}/answers/market.png`,
    home: `${ASSET_BASE}/answers/home.png`,
    street: `${ASSET_BASE}/answers/street.png`,
    sky: `${ASSET_BASE}/answers/sky.png`,
    water: `${ASSET_BASE}/answers/water.png`,
    wind: `${ASSET_BASE}/answers/wind.png`,
  },
  // Shared celebration artwork
  celebration: {
    omar: `${ASSET_COMMON}/omar.png`,
  trophy: `${ASSET_BASE}/106_golden_trophy.png`,
    treasure: `${ASSET_COMMON}/treasure.jpg`,
  },
};

export function getWorldArtwork(worldId: number): string {
  return ASSETS.worlds[worldId as keyof typeof ASSETS.worlds] || ASSETS.worlds[1];
}

export function getOmarPoseImage(pose: OmarPose): string {
  switch (pose) {
    case 'listen':
      return ASSETS.character.listen;
    case 'talk':
      return ASSETS.character.talk;
    case 'stand':
      return ASSETS.character.stand;
    case 'walk':
      return ASSETS.character.walk;
    case 'explain':
      return ASSETS.character.explain;
    case 'happy':
      return ASSETS.character.happy;
    case 'sleep':
      return ASSETS.character.sleep;
    default:
      return ASSETS.character.talk;
  }
}
