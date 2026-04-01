import { useRef, useCallback } from 'react';

/**
 * Manages Web Audio API nodes for ambient sounds.
 * Each active sound is white noise passed through a biquad filter.
 */
export function useAudio() {
  const ctxRef = useRef(null);
  const nodesRef = useRef({}); // { [soundId]: { source, filter?, gain } }

  function getCtx() {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }

  function buildNoiseBuffer(ctx) {
    const seconds = 3;
    const frameCount = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, frameCount, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < frameCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return buffer;
  }

  const activate = useCallback((soundId, config, volume) => {
    deactivate(soundId);

    const ctx = getCtx();
    const gain = ctx.createGain();
    gain.gain.value = volume * (config.gain ?? 1);
    gain.connect(ctx.destination);

    const source = ctx.createBufferSource();
    source.buffer = buildNoiseBuffer(ctx);
    source.loop = true;

    const nodeEntry = { source, gain };

    if (config.filterType) {
      const filter = ctx.createBiquadFilter();
      filter.type = config.filterType;
      filter.frequency.value = config.frequency;
      if (config.Q != null) filter.Q.value = config.Q;
      source.connect(filter);
      filter.connect(gain);
      nodeEntry.filter = filter;
    } else {
      source.connect(gain);
    }

    source.start();
    nodesRef.current[soundId] = nodeEntry;
  }, []);

  const deactivate = useCallback((soundId) => {
    const entry = nodesRef.current[soundId];
    if (!entry) return;
    try {
      entry.source.stop();
      entry.source.disconnect();
      if (entry.filter) entry.filter.disconnect();
      entry.gain.disconnect();
    } catch {}
    delete nodesRef.current[soundId];
  }, []);

  const setVolume = useCallback((soundId, volume, config) => {
    const entry = nodesRef.current[soundId];
    if (entry) {
      entry.gain.gain.value = volume * (config?.gain ?? 1);
    }
  }, []);

  const deactivateAll = useCallback(() => {
    Object.keys(nodesRef.current).forEach(id => deactivate(id));
  }, [deactivate]);

  return { activate, deactivate, setVolume, deactivateAll };
}
