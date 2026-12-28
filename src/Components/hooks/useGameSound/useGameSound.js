// music
import jawaTheme from "@sounds/the-little-people-work.mp3";
import starWarsThemeSong from "@sounds/star-wars-main-theme.mp3";
import binarySunet from "@sounds/binary-sunset.mp3";
import droidTheme from "@sounds/droid-theme.mp3";

import tatooineEbonHawk from "@sounds/tatooine-ebon-hawk.mp3";
import tatooineDuneSea from "@sounds/tatooine-dune-sea.mp3";
import desertAndRobotAuction from "@sounds/desert-and-robot-auction.mp3";

// fx

import select from "@sounds/fx/select.mp3";
import confirm from "@sounds/fx/confirm.mp3";
import click from "@sounds/fx/click.mp3";
import working from "@sounds/fx/working.mp3";
import working2 from "@sounds/fx/working2.mp3";
import error from "@sounds/fx/error.mp3";
import success from "@sounds/fx/success.mp3";
import binaryDecoder from "@sounds/fx/binary-decoder.mp3";
import powerDown from "@sounds/fx/power-down.mp3";
import pazaakWin from "@sounds/fx/pazaak-win.mp3";
import pazaakLose from "@sounds/fx/pazaak-lose.mp3";
import pazaakBuff from "@sounds/fx/pazaak-buff.mp3";
import powerUp from "@sounds/fx/power-up.mp3";
import powerUpFast from "@sounds/fx/power-up-fast.mp3";
import heal from "@sounds/fx/heal.mp3";
import examine from "@sounds/fx/examine.mp3";
import flick from "@sounds/fx/flick.mp3";
import chirp from "@sounds/fx/chirp.mp3";
import process from "@sounds/fx/process.mp3";
import deal from "@sounds/fx/deal.mp3";
import release from "@sounds/fx/release.mp3";
import dump from "@sounds/fx/dump.mp3";
import controlBoardTransact from "@sounds/fx/control-board-transact.mp3";
import controlBoardBlip from "@sounds/fx/control-board-blip.mp3";
import controlBoardBeepFlick from "@sounds/fx/control-board-beep-flick.mp3";
import imperialProbeSlow from "@sounds/fx/imperial-probe-slow.mp3";
// c3po
import binaryError from "@sounds/fx/binary-error.mp3";
import hello from "@sounds/fx/c3po-hello.mp3";
import helloIThink from "@sounds/fx/c3po-hello-i-think.mp3";
import atLast from "@sounds/fx/c3po-at-last.mp3";
import ohhh from "@sounds/fx/c3po-ohhh.mp3";
import goodnessGraciousMe from "@sounds/fx/c3po-goodness-gracious-me.mp3";
// r2
import r2Beep from "@sounds/fx/r2d2.mp3";
import r2Assert from "@sounds/fx/r2-assert.mp3";

import r2Sarcastic from "@sounds/fx/r2-sarcastic.mp3";
import r2Okay from "@sounds/fx/r2-okay.mp3";
import r2Whistle from "@sounds/fx/r2-whistle.mp3";
import r2Drive from "@sounds/fx/r2-drive.mp3";
import r2Process from "@sounds/fx/r2-process.mp3";
import r2Laugh from "@sounds/fx/r2-laugh.mp3";
import r2Agrees from "@sounds/fx/r2-agrees.mp3";
import r2Hurt from "@sounds/fx/r2-hurt.mp3";
import r2Sad from "@sounds/fx/r2-sad.mp3";

/**
 * TODO: refactor cueSoundFx/cueMusic to return track and then play
 * There should be a convenience method to play music immediately
 */
export const fx = {
  select,
  confirm,
  click,
  working,
  working2,
  error,
  success,
  binaryDecoder,
  heal,
  powerDown,
  pazaakBuff,
  pazaakLose,
  pazaakWin,
  powerUp,
  powerUpFast,
  examine,
  flick,
  chirp,
  process,
  deal,
  release,
  dump,
  controlBoardTransact,
  controlBoardBlip,
  controlBoardBeepFlick,
  hello,
  helloIThink,
  ohhh,
  goodnessGraciousMe,
  atLast,
  binaryError,
  imperialProbeSlow,
  r2Beep,
  r2Assert,
  r2Sarcastic,
  r2Okay,
  r2Whistle,
  r2Drive,
  r2Process,
  r2Laugh,
  r2Agrees,
  r2Hurt,
  r2Sad,
};

export const music = {
  jawaTheme,
  starWarsThemeSong,
  binarySunet,
  tatooineEbonHawk,
  tatooineDuneSea,
  desertAndRobotAuction,
  droidTheme,
};

const trackGainModulatio = {
  [fx.binaryDecoder]: 0.4,
  [music.jawaTheme]: 1.5,
};

export const TRACK_TYPES = {
  MUSIC: "music",
  FX: "fx",
};
import GameSoundContext from "./context";
import { useContext } from "react";
import MusicTrack from "./classes/MusicTrack";
import SoundFXTrack from "./classes/SoundFXTrack";
import { GAME_SOUND_ACTIONS } from "./Reducer";
import useGamePlayer from "../../GamePlayer/hooks/useGamePlayer";
import Track from "./classes/Track";

export const useGameSound = () => {
  /**
   * @type {Array<Object,Function,React.RefObject,React.RefObject>}
   */
  const [state, dispatch, audioContextRef, trackManagerRef] =
    useContext(GameSoundContext);

  const { musicGain, fxGain, isMuted } = state;

  const { player } = useGamePlayer();

  /**
   * @param {*} src
   * @param {*} type
   * @returns {Promise<Track>|null}
   */
  const cueTrack = async (src, type, options = { loop: false }) => {
    // balance/module the individual track gain

    const balance = trackGainModulatio[src] ?? 1;
    const destination = trackManagerRef.current.getMasterGainNode();
    // find or create new music track
    let track = trackManagerRef.current.findTrack(src, type);

    if (!track) {
      switch (type) {
        case TRACK_TYPES.FX:
          track = new SoundFXTrack(
            src, // the audio src
            audioContextRef.current, // the audio context
            fxGain * balance, // the gain (with balance)
            destination, // the node destination (master gain)
            options,
          );
          break;
        case TRACK_TYPES.MUSIC:
          track = new MusicTrack(
            src, // ibid...
            audioContextRef.current,
            musicGain * balance,
            destination,
            options, // not implementd
          );

          break;
      }
      trackManagerRef.current.addTrack(track);
      await track.load();
    } else {
      track.setLoop(options?.loop);
    }
    return track;
  };

  const cueMultipleMusicTracks = async (src) => {
    return new Promise(async (resolve) => {
      let tracks = [];
      for (let i = 0; i < src.length; i++) {
        const trackSrc = src[i];
        /** @type {MusicTrack} */
        const track = await cueTrack(trackSrc, TRACK_TYPES.MUSIC);
        const audio = track.getAudioElement();
        audio.onended = () => {
          const nextTrack = tracks[i + 1];
          if (nextTrack) {
            nextTrack.play();
          } else {
            resolve();
          }
        };
        track.seek(0);
        tracks.push(track);
      }
      tracks[0].play();
    });
  };

  /**
   * @param {Array|string} src
   * @param {*} options
   */
  const cueMusic = async (src, options = { loop: false }) => {
    // pause any other music tracks
    trackManagerRef.current.pauseBackgroundMusic();
    if (Array.isArray(src)) {
      return cueMultipleMusicTracks(src);
    } else {
      let track = await cueTrack(src, TRACK_TYPES.MUSIC, options);
      track.seek(0);
      return track.play();
    }
  };

  const cueSoundFx = async (src, options = { loop: false }) => {
    if (!src) {
      throw new Error(`Invalid sound fx src :'${src}'`);
    }
    let track = await cueTrack(src, TRACK_TYPES.FX, options);
    track.play();
    return track;
  };

  const resume = () => {
    // check if context is suspended
    const ctx = audioContextRef.current;
    if (ctx.state === "suspended") {
      return ctx.resume();
    }
  };

  const pause = () => {
    const ctx = audioContextRef.current;
    if (ctx.state === "running") {
      return ctx.suspend();
    }
  };

  const pauseMusic = () => {
    const musicTracks = trackManagerRef.current.pauseBackgroundMusic();
  };

  const setMusicGain = (value) => {
    trackManagerRef.current.setMusicGain(value);
    player.options.setMusicGain(value);
    // Note: we save when closing options menu
    dispatch({ type: GAME_SOUND_ACTIONS.setMusicGain, payload: value });
  };

  const setFXGain = (value) => {
    trackManagerRef.current.setFXGain(value);
    player.options.setFXGain(value);
    // Note: we save when closing options menu
    dispatch({ type: GAME_SOUND_ACTIONS.setFXGain, payload: value });
  };

  const toggleMute = () => {
    trackManagerRef.current.setIsMuted(!state.isMuted);
    if (player) {
      player.options.setIsMuted(!state.isMuted);
    }
    dispatch({ type: GAME_SOUND_ACTIONS.setMute, payload: !state.isMuted });
  };

  return {
    cueSoundFx,
    cueMusic,
    setMusicGain,
    setFXGain,
    musicGain,
    fxGain,
    music,
    fx,
    resume,
    pause,
    trackManagerRef,
    pauseMusic,
    toggleMute,
    isMuted,
    cueTrack,
  };
};
