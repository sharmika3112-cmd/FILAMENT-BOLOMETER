(() => {
  "use strict";

  const GAME_STATES = Object.freeze({
    MAIN_MENU: "MAIN_MENU",
    LEVEL_SELECT: "LEVEL_SELECT",
    HOW_TO_PLAY: "HOW_TO_PLAY",
    SETTINGS: "SETTINGS",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETED: "LEVEL_COMPLETED",
    GAME_OVER: "GAME_OVER",
    VICTORY: "VICTORY"
  });

  const STORAGE_KEY = "vacuumPulseProgress";
  const SETTINGS_STORAGE_KEY = "vacuumPulseSettings";
  const RESULTS_STORAGE_KEY = "vacuumPulseResults";
  const DEFAULT_SETTINGS = { musicEnabled: true, effectsEnabled: true, masterVolume: 70 };
  const RHYTHM_CONFIGS = [
    { intervalsMs: [1800], perfectWindowMs: 100, goodWindowMs: 250, maxMultiplier: 2 },
    { intervalsMs: [1650], perfectWindowMs: 100, goodWindowMs: 250, maxMultiplier: 2 },
    { intervalsMs: [1500], perfectWindowMs: 100, goodWindowMs: 250, maxMultiplier: 2 },
    { intervalsMs: [1400, 1750, 1250, 1600], perfectWindowMs: 100, goodWindowMs: 250, maxMultiplier: 2 },
    { intervalsMs: [1250, 950, 1500, 1100, 850, 1700], perfectWindowMs: 100, goodWindowMs: 250, maxMultiplier: 2 }
  ];
  const PLAYABLE_LEVEL_IDS = new Set([1, 2, 3, 4, 5]);
  const LEVELS = [
    { id: 1, title: "SENSOR TRAINING", difficulty: "EASY", description: "Learn to aim, scan, and map a single hidden heat source.", objective: "MAP THE HIDDEN HEAT SOURCE", duration: 90, targetCount: 1, anodeCount: 1, sourceConfig: { positions: [{ x: .72, y: .38 }], intensities: [.72], requiredProgress: 3 }, scoreConfig: { scanPoints: 100, mappedPoints: 1000 }, empEnabled: false, temperature: { ambient: 22, heatRate: 10, sustainedHeatBonus: 6, rampSeconds: 8, anodeHeatRate: 5, coolRate: 10, activeCoolingRate: 8, recoveryBoost: 16, warning: 65, critical: 90, recovery: 58, lockoutSeconds: 2, max: 100 }, anodeConfig: { heatRate: .24, coolRate: .08, warning: .65, danger: .78, dangerDuration: 2.5, dangerRadius: 1.8, damage: 18 } },
    { id: 2, title: "DUAL TARGET CHAMBER", difficulty: "EASY+", description: "Locate two separate signatures in one chamber.", objective: "MAP BOTH TARGET LANES", duration: 100, targetCount: 2, anodeCount: 1, sourceConfig: { positions: [{ x: .36, y: .42 }, { x: .66, y: .56 }], intensities: [.68, .84], requiredProgress: 4 }, scoreConfig: { scanPoints: 150, mappedPoints: 1500 }, empEnabled: true, empConfig: { enabled: true, firstPulseAt: 24, intervals: [22], duration: 1.8, warningLead: 2 }, temperature: { ambient: 22, heatRate: 11, sustainedHeatBonus: 7, rampSeconds: 7, anodeHeatRate: 5, coolRate: 9, activeCoolingRate: 8, recoveryBoost: 15, warning: 65, critical: 90, recovery: 58, lockoutSeconds: 2.2, max: 100 }, anodeConfig: { heatRate: .22, coolRate: .07, warning: .64, danger: .8, dangerDuration: 2.8, dangerRadius: 1.9, damage: 20 } },
    { id: 3, title: "OVERHEAT PROTOCOL", difficulty: "MEDIUM", description: "Manage sensor heat while mapping multiple targets.", objective: "MAP ALL SOURCES · MANAGE HEAT", duration: 105, targetCount: 2, anodeCount: 2, sourceConfig: { positions: [{ x: .32, y: .37 }, { x: .74, y: .61 }], intensities: [.78, .92], requiredProgress: 4 }, scoreConfig: { scanPoints: 180, mappedPoints: 1800 }, empEnabled: false, temperature: { ambient: 22, heatRate: 12, sustainedHeatBonus: 8, rampSeconds: 6, anodeHeatRate: 6, coolRate: 8, activeCoolingRate: 8, recoveryBoost: 14, warning: 62, critical: 88, recovery: 56, lockoutSeconds: 2.5, max: 100 }, anodeConfig: { heatRate: .25, coolRate: .05, warning: .6, danger: .78, dangerDuration: 3, dangerRadius: 2, damage: 22 } },
    { id: 4, title: "EMP DISTORTION", difficulty: "MEDIUM+", description: "Track the signal while EMP pulses disrupt controls.", objective: "MAP THE SPECTRUM · RIDE OUT EMP", duration: 110, targetCount: 3, anodeCount: 2, sourceConfig: { positions: [{ x: .27, y: .34 }, { x: .56, y: .46 }, { x: .78, y: .63 }], intensities: [.76, .88, .98], requiredProgress: 4 }, scoreConfig: { scanPoints: 220, mappedPoints: 2200 }, empEnabled: true, empConfig: { enabled: true, firstPulseAt: 12, intervals: [17, 13, 19, 12], duration: 2.5, warningLead: 2 }, temperature: { ambient: 22, heatRate: 13, sustainedHeatBonus: 8, rampSeconds: 6, anodeHeatRate: 7, coolRate: 8, activeCoolingRate: 8, recoveryBoost: 14, warning: 62, critical: 86, recovery: 55, lockoutSeconds: 2.8, max: 100 }, anodeConfig: { heatRate: .24, coolRate: .05, warning: .58, danger: .76, dangerDuration: 3.2, dangerRadius: 2.1, damage: 24 } },
    { id: 5, title: "THE FINAL SPECTRUM", difficulty: "ADVANCED", description: "Face the full spectrum of targets and chamber hazards.", objective: "MAP THE FINAL SPECTRUM", duration: 120, targetCount: 4, anodeCount: 3, sourceConfig: { positions: [{ x: .28, y: .34 }, { x: .43, y: .62 }, { x: .65, y: .62 }, { x: .79, y: .34 }], intensities: [.8, .88, .94, 1], requiredProgress: 5 }, scoreConfig: { scanPoints: 280, mappedPoints: 2800 }, empEnabled: true, empConfig: { enabled: true, firstPulseAt: 9, intervals: [12, 10, 8, 14, 9], duration: 3, warningLead: 2.2 }, temperature: { ambient: 22, heatRate: 14, sustainedHeatBonus: 9, rampSeconds: 5, anodeHeatRate: 8, coolRate: 7, activeCoolingRate: 8, recoveryBoost: 12, warning: 60, critical: 84, recovery: 54, lockoutSeconds: 3, max: 100 }, anodeConfig: { heatRate: .28, coolRate: .04, warning: .55, danger: .74, dangerDuration: 3.5, dangerRadius: 2.2, damage: 26 } }
  ];
  const ENVIRONMENT_THEMES = [
    { layout: "clean", background: ["#0b202b", "#071018"], glow: "rgba(59, 182, 183, .18)", accent: "#62f4e3", secondary: "#389fff", warm: "#ff9a57", warning: "#ff765e", particles: "#76f8e9" },
    { layout: "split", background: ["#0a1c2a", "#060e18"], glow: "rgba(45, 132, 190, .19)", accent: "#64dff4", secondary: "#3d9dff", warm: "#ffac69", warning: "#ff785e", particles: "#76e8ff" },
    { layout: "overheat", background: ["#211a20", "#100d14"], glow: "rgba(177, 69, 45, .2)", accent: "#ffae6c", secondary: "#63d7df", warm: "#ff8b45", warning: "#ff514c", particles: "#ffc077" },
    { layout: "emp", background: ["#091522", "#050b14"], glow: "rgba(54, 91, 220, .22)", accent: "#77a7ff", secondary: "#55e5ff", warm: "#ff9b67", warning: "#ff6d79", particles: "#a6c4ff" },
    { layout: "reactor", background: ["#0c1924", "#080d17"], glow: "rgba(40, 161, 168, .23)", accent: "#70f3dd", secondary: "#58aaff", warm: "#ffb36b", warning: "#ff7864", particles: "#8bf8e4" }
  ];
  const TRAINING_TUTORIAL = [
    { title: "MOVE & AIM", text: "Use WASD or the arrow keys to move. Aim at the hidden signature with your mouse, or use Q and E to rotate." },
    { title: "READ THE RHYTHM", text: "Keep your beam on the signature and activate near a pulse. PERFECT and GOOD hits build scan progress, combo, and score." },
    { title: "SCAN & COOL", text: "Hold SPACE or left click to scan, then release to cool the sensor. Use switch 1 for extra cooling when needed." },
    { title: "MAP THE SOURCE", text: "Follow the objective and map the single hidden source before time runs out. Watch temperature and use the heat map to track your survey." }
  ];

  class Sensor {
    constructor(x, y) {
      this.width = 54;
      this.height = 30;
      this.rotationSpeed = 2.6;
      this.moveSpeed = 340;
      this.detectionRange = .95;
      this.detectionBeamLength = 0;
      this.reset(x, y);
    }

    reset(x, y) {
      this.x = x;
      this.y = y;
      this.angle = -.3;
      this.active = false;
      this.temperature = 22;
      this.continuousUseTime = 0;
      this.gain = false;
      this.aimMode = "mouse";
    }

    configureTemperature(config) {
      this.temperatureConfig = config;
      this.temperature = config.ambient;
      this.continuousUseTime = 0;
      this.overheated = false;
      this.lockoutRemaining = 0;
    }

    updateTemperature(dt, active, nearAnode, coolingSwitchActive) {
      const config = this.temperatureConfig;
      if (active) {
        this.continuousUseTime += dt;
        const ramp = Math.min(1, this.continuousUseTime / config.rampSeconds);
        const heatRate = config.heatRate + config.sustainedHeatBonus * ramp
          + (nearAnode ? config.anodeHeatRate : 0)
          - (coolingSwitchActive ? config.activeCoolingRate : 0);
        this.temperature = Math.min(config.max, this.temperature + heatRate * dt);
      } else {
        this.continuousUseTime = 0;
        const recoveryRate = config.coolRate + (coolingSwitchActive ? config.recoveryBoost : 0);
        this.temperature = Math.max(config.ambient, this.temperature - recoveryRate * dt);
      }
      if (!this.overheated && this.temperature >= config.critical) {
        this.overheated = true;
        this.lockoutRemaining = config.lockoutSeconds;
      } else if (this.overheated) {
        this.lockoutRemaining = Math.max(0, this.lockoutRemaining - dt);
        if (this.lockoutRemaining === 0 && this.temperature <= config.recovery) {
          this.overheated = false;
        }
      }
    }

    resize(width, height) {
      if (!width || !height) return;
      const size = Math.max(42, Math.min(64, Math.min(width, height) * .095));
      this.width = size;
      this.height = size * .54;
      this.detectionBeamLength = Math.min(width, height) * this.detectionRange;
      this.keepInBounds(width, height);
    }

    keepInBounds(width, height) {
      if (!width || !height) return;
      const marginX = Math.max(.045, this.width * .55 / width);
      const marginY = Math.max(.18, this.height * .6 / height);
      this.x = Math.max(marginX, Math.min(1 - marginX, this.x));
      this.y = Math.max(marginY, Math.min(.78, this.y));
    }

    update(dt, keys, pointer, width, height) {
      if (!width || !height) return;
      const horizontal = Number(keys.has("d") || keys.has("ArrowRight"))
        - Number(keys.has("a") || keys.has("ArrowLeft"));
      const vertical = Number(keys.has("s") || keys.has("ArrowDown"))
        - Number(keys.has("w") || keys.has("ArrowUp"));
      this.x += horizontal * this.moveSpeed * dt / width;
      this.y += vertical * this.moveSpeed * dt / height;
      this.keepInBounds(width, height);

      const rotation = Number(keys.has("e")) - Number(keys.has("q"));
      if (rotation) {
        this.aimMode = "keyboard";
        this.angle += rotation * this.rotationSpeed * dt;
      } else if (this.aimMode === "mouse" && pointer.inside) {
        const sensorX = this.x * width;
        const sensorY = this.y * height;
        const targetAngle = Math.atan2(pointer.y - sensorY, pointer.x - sensorX);
        const difference = Math.atan2(Math.sin(targetAngle - this.angle), Math.cos(targetAngle - this.angle));
        this.angle += difference * Math.min(1, dt * 10);
      }
      this.angle = Math.atan2(Math.sin(this.angle), Math.cos(this.angle));
    }
  }

  class HeatSource {
    constructor({ id, x, y, intensity = 0.75, requiredProgress = 3 }) {
      this.id = id;
      this.x = x;
      this.y = y;
      this.intensity = intensity;
      this.requiredProgress = requiredProgress;
      this.progress = 0;
      this.mapped = false;
      this.revealed = false;
      this.detectionAngle = 0.105;
      this.flashRemaining = 0;
      this.animationTime = 0;
    }

    isInBeam(sensor, width, height) {
      return isPointInSensorBeam(this.x, this.y, sensor, width, height, this.detectionAngle);
    }

    addProgress(quality = "GOOD") {
      if (this.mapped || (quality !== "PERFECT" && quality !== "GOOD")) return false;
      this.revealed = true;
      this.lastQuality = quality;
      this.progress = Math.min(this.requiredProgress, this.progress + (quality === "PERFECT" ? 2 : 1));
      this.animationTime = 0;
      this.flashRemaining = 0.65;
      return this.progress >= this.requiredProgress && (this.mapped = true);
    }

    update(dt) {
      this.animationTime += dt;
      this.flashRemaining = Math.max(0, this.flashRemaining - dt);
    }
  }

  class HeatMapManager {
    constructor(columns = 12, rows = 6) {
      this.columns = columns;
      this.rows = rows;
      this.reset();
    }

    reset(sources = []) {
      this.cells = Array.from({ length: this.rows }, () => Array(this.columns).fill(false));
      this.scannedCellCount = 0;
      this.targetCount = sources.length;
      this.discoveredSources = new Map();
    }

    scan(sensor, width, height) {
      let newlyScanned = 0;
      this.cells.forEach((row, rowIndex) => {
        row.forEach((scanned, columnIndex) => {
          if (scanned) return;
          const x = (columnIndex + 0.5) / this.columns;
          const y = (rowIndex + 0.5) / this.rows;
          if (isPointInSensorBeam(x, y, sensor, width, height, 0.16)) {
            row[columnIndex] = true;
            newlyScanned += 1;
          }
        });
      });
      this.scannedCellCount += newlyScanned;
      return newlyScanned;
    }

    revealSource(source) {
      if (!source.revealed) return false;
      this.discoveredSources.set(source.id, {
        id: source.id,
        x: source.x,
        y: source.y,
        intensity: source.intensity,
        progress: source.progress,
        requiredProgress: source.requiredProgress,
        mapped: source.mapped
      });
      return true;
    }

    getCoverage() {
      const totalCells = this.columns * this.rows;
      return totalCells ? Math.round(this.scannedCellCount / totalCells * 100) : 0;
    }

    draw(context, width, height, sensor, worldWidth, worldHeight) {
      if (!context || !width || !height || !worldWidth || !worldHeight) return;
      const padding = 4;
      const mapWidth = width - padding * 2;
      const mapHeight = height - padding * 2;
      const cellWidth = mapWidth / this.columns;
      const cellHeight = mapHeight / this.rows;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "rgba(4, 12, 18, .92)";
      context.fillRect(0, 0, width, height);

      this.cells.forEach((row, rowIndex) => {
        row.forEach((scanned, columnIndex) => {
          const x = padding + columnIndex * cellWidth;
          const y = padding + rowIndex * cellHeight;
          context.fillStyle = scanned ? "rgba(69, 211, 199, .2)" : "rgba(105, 132, 145, .045)";
          context.fillRect(x, y, cellWidth, cellHeight);
          context.strokeStyle = "rgba(132, 173, 180, .15)";
          context.lineWidth = 0.5;
          context.strokeRect(x, y, cellWidth, cellHeight);
        });
      });

      context.save();
      context.beginPath();
      context.rect(padding, padding, mapWidth, mapHeight);
      context.clip();
      const sensorX = padding + sensor.x * mapWidth;
      const sensorY = padding + sensor.y * mapHeight;
      const rayX = Math.cos(sensor.angle) * sensor.detectionBeamLength / worldWidth * mapWidth;
      const rayY = Math.sin(sensor.angle) * sensor.detectionBeamLength / worldHeight * mapHeight;
      context.beginPath();
      context.moveTo(sensorX, sensorY);
      context.lineTo(sensorX + rayX, sensorY + rayY);
      context.strokeStyle = "rgba(98, 244, 227, .48)";
      context.lineWidth = 1;
      context.stroke();

      this.discoveredSources.forEach((source) => {
        const x = padding + source.x * mapWidth;
        const y = padding + source.y * mapHeight;
        context.beginPath();
        context.arc(x, y, source.mapped ? 3.2 : 2.5, 0, Math.PI * 2);
        context.fillStyle = source.mapped ? "#ff9a57" : "#62f4e3";
        context.shadowColor = context.fillStyle;
        context.shadowBlur = 7;
        context.fill();
        context.shadowBlur = 0;
        if (!source.mapped) {
          context.beginPath();
          context.arc(x, y, 4 + source.progress, 0, Math.PI * 2);
          context.strokeStyle = "rgba(98, 244, 227, .5)";
          context.stroke();
        }
      });

      context.save();
      context.translate(sensorX, sensorY);
      context.rotate(sensor.angle);
      context.beginPath();
      context.moveTo(5, 0);
      context.lineTo(-3, -3);
      context.lineTo(-2, 0);
      context.lineTo(-3, 3);
      context.closePath();
      context.fillStyle = "#d9fff8";
      context.shadowColor = "#62f4e3";
      context.shadowBlur = 6;
      context.fill();
      context.restore();
      context.restore();
      context.strokeStyle = "rgba(117, 184, 191, .45)";
      context.lineWidth = 1;
      context.strokeRect(padding, padding, mapWidth, mapHeight);
    }
<<<<<<< HEAD
  }

  class GlassAnode {
    constructor({ x, y, radius, heatRate, coolRate, warningThreshold, dangerThreshold, dangerDuration, dangerRadius, contactDamage }) {
      this.x = x;
      this.y = y;
      this.radius = radius;
      this.heatRate = heatRate;
      this.coolRate = coolRate;
      this.warningThreshold = warningThreshold;
      this.dangerThreshold = dangerThreshold;
      this.dangerDuration = dangerDuration;
      this.dangerRadius = dangerRadius;
      this.contactDamage = contactDamage;
      this.temperature = 0;
      this.warning = false;
      this.dangerRemaining = 0;
      this.contactCooldown = 0;
      this.damageFlashRemaining = 0;
      this.animationTime = 0;
    }

    update(dt, sensor, width, height, active) {
      const exposed = active
        && isPointInSensorBeam(this.x, this.y, sensor, width, height, 0.07);
      this.temperature = exposed
        ? Math.min(1, this.temperature + this.heatRate * dt)
        : Math.max(0, this.temperature - this.coolRate * dt);
      this.warning = this.temperature >= this.warningThreshold;
      this.dangerRemaining = this.temperature >= this.dangerThreshold
        ? this.dangerDuration
        : Math.max(0, this.dangerRemaining - dt);
      this.contactCooldown = Math.max(0, this.contactCooldown - dt);
      this.damageFlashRemaining = Math.max(0, this.damageFlashRemaining - dt);
      this.animationTime += dt;
      return exposed;
    }

    get isDangerous() {
      return this.temperature >= this.dangerThreshold || this.dangerRemaining > 0;
    }

    collide(sensor, width, height) {
      if (!this.isDangerous || this.contactCooldown > 0) return 0;
      const dx = (sensor.x - this.x) * width;
      const dy = (sensor.y - this.y) * height;
      const distance = Math.hypot(dx, dy);
      const collisionRadius = this.radius * this.dangerRadius + sensor.width * .3;
      if (distance >= collisionRadius) return 0;

      const directionX = distance ? dx / distance : 1;
      const directionY = distance ? dy / distance : 0;
      const safeDistance = collisionRadius + 6;
      sensor.x = this.x + directionX * safeDistance / width;
      sensor.y = this.y + directionY * safeDistance / height;
      sensor.keepInBounds(width, height);
      this.contactCooldown = .9;
      this.damageFlashRemaining = .45;
      return this.contactDamage;
    }

    draw(width, height, time, theme) {
      const x = this.x * width;
      const y = this.y * height;
      drawGlassAnode(x, y, this.radius * 2.7, this.radius * 3.1,
        this.temperature, time + this.animationTime, theme, this.warningThreshold);
      if (this.warning) {
        ctx.save();
        ctx.globalAlpha = .5 + (Math.sin(time * 7) + 1) * .2;
        ctx.strokeStyle = theme.warning;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(x, y, this.radius * 1.65, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      if (this.isDangerous) {
        const pulse = .07 + (Math.sin(time * 5) + 1) * .035;
        ctx.save();
        ctx.fillStyle = `rgba(255, 74, 67, ${pulse})`;
        ctx.beginPath();
        ctx.arc(x, y, this.radius * this.dangerRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = theme.warning;
        ctx.globalAlpha = .55 + (Math.sin(time * 7) + 1) * .2;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(x, y, this.radius * this.dangerRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      if (this.damageFlashRemaining > 0) {
        ctx.save();
        ctx.globalAlpha = this.damageFlashRemaining / .45;
        ctx.strokeStyle = "#fff4df";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, this.radius * 1.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = this.warning ? theme.warning : theme.warm;
      ctx.font = "7px monospace";
      ctx.fillText(this.isDangerous ? "DANGER ZONE" : this.warning ? "ANODE HOT" : "ANODE",
        x - (this.isDangerous ? 29 : 20), y + this.radius + 12);
    }
=======
>>>>>>> 8d7dcc3b41bd05ba466b805ba68e53aced9ddb55
  }

  class RhythmManager {
    constructor(onPulse) {
      this.onPulse = onPulse;
      this.start(RHYTHM_CONFIGS[0]);
    }

    start(config) {
      this.config = config;
      this.elapsed = 0;
      this.beatCount = 0;
      this.patternIndex = 0;
      this.nextBeatAt = config.intervalsMs[0] / 1000;
      this.beatTimes = [];
      this.judgedBeats = new Set();
      this.missedBeatNumbers = new Set();
      this.successfulActivations = 0;
      this.missedBeats = 0;
      this.combo = 0;
      this.bestCombo = 0;
      this.multiplier = 1;
      this.score = 0;
      this.lastResult = "";
      this.lastOffsetMs = null;
      this.lastPoints = 0;
      this.feedbackRemaining = 0;
      this.comboFlashRemaining = 0;
    }

    update(dt) {
      this.elapsed += dt;
      this.feedbackRemaining = Math.max(0, this.feedbackRemaining - dt);
      this.comboFlashRemaining = Math.max(0, this.comboFlashRemaining - dt);
      if (this.feedbackRemaining === 0) this.lastResult = "";

      while (this.elapsed >= this.nextBeatAt) {
        const beat = { number: this.beatCount + 1, time: this.nextBeatAt };
        this.beatTimes.push(beat);
        this.beatCount = beat.number;
        this.onPulse(beat.number);
        const intervals = this.config.intervalsMs;
        this.nextBeatAt = beat.time + intervals[this.patternIndex % intervals.length] / 1000;
        this.patternIndex += 1;
      }

      this.beatTimes.forEach((beat) => {
        const lateByMs = (this.elapsed - beat.time) * 1000;
        if (lateByMs > this.config.goodWindowMs && !this.judgedBeats.has(beat.number)) {
          this.registerMiss(beat, null);
        }
      });
    }

    recordActivation() {
      const beat = this.findNearestBeat();
      const offsetMs = (this.elapsed - beat.time) * 1000;
      const distanceMs = Math.abs(offsetMs);
      if (this.judgedBeats.has(beat.number) || distanceMs > this.config.goodWindowMs) {
        return this.registerMiss(beat, offsetMs);
      }

      const result = distanceMs <= this.config.perfectWindowMs ? "PERFECT" : "GOOD";
      this.judgedBeats.add(beat.number);
      this.successfulActivations += 1;
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.multiplier = Math.min(this.config.maxMultiplier,
        1 + Math.floor(this.combo / 5) * 0.25);
      const basePoints = result === "PERFECT" ? 100 : 50;
      this.lastPoints = Math.round(basePoints * this.multiplier);
      this.score += this.lastPoints;
      this.lastResult = result;
      this.lastOffsetMs = Math.round(offsetMs);
      this.feedbackRemaining = 1;
      this.comboFlashRemaining = 0.32;
      return { result, points: this.lastPoints, offsetMs: this.lastOffsetMs };
    }

    findNearestBeat() {
      let nearest = { number: this.beatCount + 1, time: this.nextBeatAt };
      let nearestDistance = Math.abs(this.elapsed - nearest.time);
      this.beatTimes.forEach((beat) => {
        const distance = Math.abs(this.elapsed - beat.time);
        if (distance < nearestDistance) {
          nearest = beat;
          nearestDistance = distance;
        }
      });
      return nearest;
    }

    registerMiss(beat, offsetMs) {
      this.judgedBeats.add(beat.number);
      if (!this.missedBeatNumbers.has(beat.number)) {
        this.missedBeatNumbers.add(beat.number);
        this.missedBeats += 1;
      }
      this.combo = 0;
      this.multiplier = 1;
      this.lastResult = "MISS";
      this.lastOffsetMs = offsetMs === null ? null : Math.round(offsetMs);
      this.lastPoints = 0;
      this.feedbackRemaining = 1;
      this.comboFlashRemaining = 0;
      return { result: "MISS", points: 0, offsetMs: this.lastOffsetMs };
    }

    getProgress() {
      if (!this.beatTimes.length) return Math.max(0, Math.min(1, this.elapsed / this.nextBeatAt));
      const previousBeat = this.beatTimes[this.beatTimes.length - 1].time;
      const interval = this.nextBeatAt - previousBeat;
      return Math.max(0, Math.min(1, (this.elapsed - previousBeat) / interval));
    }

    getBeatsPerMinute() {
      const intervals = this.config.intervalsMs;
      const averageInterval = intervals.reduce((total, interval) => total + interval, 0) / intervals.length;
      return Math.round(60000 / averageInterval);
    }

    getAccuracy() {
      const attempts = this.successfulActivations + this.missedBeats;
      return attempts ? Math.round(this.successfulActivations / attempts * 100) : 0;
    }
  }

  class EMPManager {
    configure(config = { enabled: false }) {
      this.config = config;
      this.elapsed = 0;
      this.active = false;
      this.remaining = 0;
      this.warningActive = false;
      this.patternIndex = 0;
      this.nextAt = config.enabled ? config.firstPulseAt : Infinity;
      this.lastSwitch = null;
      this.lockedSwitchId = null;
    }

    update(dt, lastSwitchId) {
      const events = { warning: false, started: false, ended: false };
      if (!this.config.enabled) return events;

      this.elapsed += dt;
      if (this.active) {
        this.remaining = Math.max(0, this.remaining - dt);
        if (this.remaining === 0) {
          this.active = false;
          this.lockedSwitchId = null;
          this.nextAt += this.config.intervals[this.patternIndex % this.config.intervals.length];
          this.patternIndex += 1;
          events.ended = true;
        }
      }

      if (!this.active && !this.warningActive
        && this.elapsed >= this.nextAt - this.config.warningLead
        && this.elapsed < this.nextAt) {
        this.warningActive = true;
        events.warning = true;
      }
      if (!this.active && this.elapsed >= this.nextAt) {
        this.active = true;
        this.warningActive = false;
        this.remaining = this.config.duration;
        this.lockedSwitchId = lastSwitchId;
        events.started = true;
      }
      return events;
    }

    getWarningRemaining() {
      return this.warningActive ? Math.max(0, this.nextAt - this.elapsed) : 0;
    }
  }

  class SoundManager {
    constructor() {
      this.context = null;
      this.failed = false;
      this.musicVoices = [];
    }

    unlock() {
      if (this.failed) return;
      if (!this.context) {
        const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextConstructor) {
          this.failed = true;
          return;
        }
        try {
          this.context = new AudioContextConstructor();
        } catch (error) {
          this.failed = true;
          console.warn("Optional game audio is unavailable.", error);
          return;
        }
      }
      if (this.context.state === "suspended") this.context.resume().catch((error) => {
        console.warn("Unable to resume optional game audio.", error);
      });
    }

    playTone(frequency, duration, offset = 0) {
      if (!settings.effectsEnabled || !settings.masterVolume || this.failed) return;
      this.unlock();
      if (!this.context || this.context.state !== "running") return;
      try {
        const startAt = this.context.currentTime + offset;
        const oscillator = this.context.createOscillator();
        const volume = this.context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, startAt);
        volume.gain.setValueAtTime(settings.masterVolume / 100 * .055, startAt);
        volume.gain.exponentialRampToValueAtTime(.0001, startAt + duration);
        oscillator.connect(volume);
        volume.connect(this.context.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + duration);
      } catch (error) {
        this.failed = true;
        this.stopMusic();
        console.warn("Unable to play optional game audio.", error);
      }
    }

    playTimingResult(result) {
      const cues = {
        PERFECT: [[880, .1], [1175, .15, .09]],
        GOOD: [[660, .14]],
        MISS: [[220, .18]]
      };
      (cues[result] || []).forEach(([frequency, duration, offset]) => {
        this.playTone(frequency, duration, offset || 0);
      });
    }

    playEvent(event) {
      const cues = {
        scan: [[520, .08]],
        discovery: [[523, .12], [784, .2, .12]],
        overheat: [[196, .2], [164, .28, .18]],
        damage: [[150, .18]],
        levelComplete: [[660, .12], [880, .24, .12]],
        victory: [[523, .12], [659, .12, .13], [784, .3, .26]],
        failure: [[330, .14], [220, .28, .16]]
      };
      (cues[event] || []).forEach(([frequency, duration, offset]) => {
        this.playTone(frequency, duration, offset || 0);
      });
    }

    playEmpWarning() {
      this.playTone(680, .12);
      this.playTone(920, .12, .16);
    }

    syncMusic(playing) {
      const shouldPlay = playing && settings.musicEnabled && settings.masterVolume > 0;
      if (!shouldPlay) {
        this.stopMusic();
        return;
      }
      this.unlock();
      if (!this.context || this.failed) return;
      if (this.context.state !== "running") {
        this.context.resume().then(() => this.syncMusic(playing)).catch((error) => {
          console.warn("Unable to resume optional laboratory music.", error);
        });
        return;
      }
      if (this.musicVoices.length) {
        this.musicVoices.forEach(({ volume }) => {
          volume.gain.setTargetAtTime(settings.masterVolume / 100 * .012,
            this.context.currentTime, .05);
        });
        return;
      }

      try {
        [110, 164.81, 220].forEach((frequency, index) => {
          const oscillator = this.context.createOscillator();
          const volume = this.context.createGain();
          oscillator.type = index === 1 ? "triangle" : "sine";
          oscillator.frequency.value = frequency;
          volume.gain.value = settings.masterVolume / 100 * .012;
          oscillator.connect(volume);
          volume.connect(this.context.destination);
          oscillator.start();
          this.musicVoices.push({ oscillator, volume });
        });
      } catch (error) {
        this.failed = true;
        this.stopMusic();
        console.warn("Unable to start optional laboratory music.", error);
      }
    }

    stopMusic() {
      if (!this.context || !this.musicVoices.length) return;
      const stopAt = this.context.currentTime + .3;
      const voices = this.musicVoices;
      this.musicVoices = [];
      voices.forEach(({ oscillator, volume }) => {
        try {
          volume.gain.setTargetAtTime(0, this.context.currentTime, .06);
          oscillator.stop(stopAt);
        } catch (error) {
          console.warn("Unable to stop optional laboratory music cleanly.", error);
        }
      });
    }
  }

  const canvas = document.querySelector("#gameCanvas");
  const ctx = canvas.getContext("2d");
  const settings = loadSettings();
  const soundManager = new SoundManager();
  const elements = {
    gameFrame: document.querySelector(".game-frame"),
    hud: document.querySelector("#hud"),
    hudLevel: document.querySelector("#hudLevel"),
    hudTitle: document.querySelector("#hudTitle"),
    frameChamber: document.querySelector("#frameChamber"),
    hudScore: document.querySelector("#hudScore"),
    hudTimer: document.querySelector("#hudTimer"),
    hudSensorStatus: document.querySelector("#hudSensorStatus"),
    hudSensorAngle: document.querySelector("#hudSensorAngle"),
    hudSensorPosition: document.querySelector("#hudSensorPosition"),
    hudTemperature: document.querySelector("#hudTemperature"),
    temperatureCard: document.querySelector(".temperature-card"),
    temperatureWarning: document.querySelector("#temperatureWarning"),
    temperatureFill: document.querySelector("#temperatureFill"),
    pulseReadout: document.querySelector(".pulse-readout"),
    pulseStatus: document.querySelector("#pulseStatus"),
    rhythmHud: document.querySelector("#rhythmHud"),
    heatMapCanvas: document.querySelector("#heatMapCanvas"),
    heatMapCoverage: document.querySelector("#heatMapCoverage"),
    rhythmSpeed: document.querySelector("#rhythmSpeed"),
    rhythmProgressTrack: document.querySelector("#rhythmProgressTrack"),
    rhythmBeat: document.querySelector("#rhythmBeat"),
    rhythmHits: document.querySelector("#rhythmHits"),
    rhythmMisses: document.querySelector("#rhythmMisses"),
    rhythmAccuracy: document.querySelector("#rhythmAccuracy"),
    rhythmFeedback: document.querySelector("#rhythmFeedback"),
    rhythmMultiplier: document.querySelector("#rhythmMultiplier"),
    rhythmStats: document.querySelector("#rhythmStats"),
    rhythmScore: document.querySelector("#rhythmScore"),
    rhythmTotalScore: document.querySelector("#rhythmTotalScore"),
    rhythmCombo: document.querySelector("#rhythmCombo"),
    rhythmBestCombo: document.querySelector("#rhythmBestCombo"),
    hudTargets: document.querySelector("#hudTargets"),
    hudObjective: document.querySelector("#hudObjective"),
    hudDetectionStatus: document.querySelector("#hudDetectionStatus"),
    controlsGuide: document.querySelector("#controlsGuide"),
    trainingTutorial: document.querySelector("#trainingTutorial"),
    tutorialProgress: document.querySelector("#tutorialProgress"),
    tutorialTitle: document.querySelector("#tutorialTitle"),
    tutorialCopy: document.querySelector("#tutorialCopy"),
    tutorialNext: document.querySelector("#tutorialNext"),
    tutorialDismiss: document.querySelector("#tutorialDismiss"),
    touchActivateButton: document.querySelector("#touchActivateButton"),
    controlMove: document.querySelector("#controlMove"),
    controlAim: document.querySelector("#controlAim"),
    controlActivate: document.querySelector("#controlActivate"),
    controlRotate: document.querySelector("#controlRotate"),
    mainMenu: document.querySelector("#mainMenu"),
    levelSelect: document.querySelector("#levelSelect"),
    howToPlayScreen: document.querySelector("#howToPlayScreen"),
    settingsScreen: document.querySelector("#settingsScreen"),
    musicToggle: document.querySelector("#musicToggle"),
    effectsToggle: document.querySelector("#effectsToggle"),
    volumeSlider: document.querySelector("#volumeSlider"),
    volumeValue: document.querySelector("#volumeValue"),
    resetProgressButton: document.querySelector("#resetProgressButton"),
    settingsNote: document.querySelector(".settings-note"),
    pauseScreen: document.querySelector("#pauseScreen"),
    resultScreen: document.querySelector("#resultScreen"),
    resultEyebrow: document.querySelector("#resultEyebrow"),
    resultTitle: document.querySelector("#resultTitle"),
    resultCopy: document.querySelector("#resultCopy"),
    resultPrimary: document.querySelector("#resultPrimary"),
    resultReplayButton: document.querySelector("#resultReplayButton"),
    resultMenuButton: document.querySelector("#resultMenuButton"),
    levelList: document.querySelector("#levelList")
  };
  const heatMapContext = elements.heatMapCanvas.getContext("2d");

  const state = {
    screen: GAME_STATES.MAIN_MENU,
    levelIndex: 0,
    environmentLevelIndex: 0,
    unlockedLevel: loadProgress(),
    levelResults: loadLevelResults(),
    score: 0,
    detectionStatus: "AIM AT A SIGNATURE",
    remaining: LEVELS[0].duration,
    elapsed: 0,
    lastFrame: 0,
    beatFlash: 0,
    scoreFlashRemaining: 0,
<<<<<<< HEAD
    damageFlashRemaining: 0,
    lastAnodeDamage: 0,
    tutorialStep: 0,
    tutorialDismissed: false,
=======
>>>>>>> 8d7dcc3b41bd05ba466b805ba68e53aced9ddb55
    sensor: new Sensor(0, 0),
    sources: [],
    mappedSources: 0,
    anodes: [],
    switches: [],
    emp: new EMPManager(),
    keys: new Set(),
    pointer: { x: 0, y: 0, clientX: 0, clientY: 0, inside: false },
    dimensions: { width: 0, height: 0, dpr: 1 },
    heatMapDimensions: { width: 0, height: 0, dpr: 1 }
  };

  const heatMapManager = new HeatMapManager();
  const rhythmManager = new RhythmManager(() => {
    triggerPulseFeedback();
  });

  class InputManager {
    constructor() {
      this.canvas = canvas;
      this.keys = state.keys;
      this.pointer = state.pointer;
      this.activationSources = new Set();
      this.bound = false;
      this.bind();
    }

    bind() {
      if (this.bound) return;
      this.bound = true;
      this.canvasPointerMove = this.onCanvasPointerMove.bind(this);
      this.canvasPointerDown = this.onCanvasPointerDown.bind(this);
      this.canvasPointerUp = this.onCanvasPointerUp.bind(this);
      this.canvasPointerCancel = this.onCanvasPointerCancel.bind(this);
      this.canvasPointerLeave = this.onCanvasPointerLeave.bind(this);
      this.activationPointerDown = this.onActivationPointerDown.bind(this);
      this.activationPointerUp = this.onActivationPointerUp.bind(this);
      this.activationPointerCancel = this.onActivationPointerCancel.bind(this);
      this.keyDown = this.onKeyDown.bind(this);
      this.keyUp = this.onKeyUp.bind(this);
      this.windowBlur = this.onWindowBlur.bind(this);
      this.visibilityChange = this.onVisibilityChange.bind(this);

      this.canvas.addEventListener("pointermove", this.canvasPointerMove);
      this.canvas.addEventListener("pointerdown", this.canvasPointerDown, { passive: false });
      this.canvas.addEventListener("pointerup", this.canvasPointerUp);
      this.canvas.addEventListener("pointercancel", this.canvasPointerCancel);
      this.canvas.addEventListener("lostpointercapture", this.canvasPointerCancel);
      this.canvas.addEventListener("pointerleave", this.canvasPointerLeave);
      elements.touchActivateButton.addEventListener("pointerdown", this.activationPointerDown, { passive: false });
      elements.touchActivateButton.addEventListener("pointerup", this.activationPointerUp);
      elements.touchActivateButton.addEventListener("pointercancel", this.activationPointerCancel);
      elements.touchActivateButton.addEventListener("lostpointercapture", this.activationPointerCancel);
      window.addEventListener("keydown", this.keyDown);
      window.addEventListener("keyup", this.keyUp);
      window.addEventListener("blur", this.windowBlur);
      window.addEventListener("resize", resizeCanvas);
      document.addEventListener("visibilitychange", this.visibilityChange);
    }

    isTextInput(target) {
      if (!(target instanceof HTMLElement)) return false;
      if (target.isContentEditable || target.closest("textarea, [contenteditable='true'], [role='textbox']")) return true;
      const input = target.closest("input");
      return input instanceof HTMLInputElement
        && !["button", "checkbox", "color", "file", "hidden", "image", "radio", "range", "reset", "submit"].includes(input.type);
    }

    isInteractiveControl(target) {
      return target instanceof HTMLElement && Boolean(target.closest("button, a, summary, input, textarea, select"));
    }

    updatePointer(event) {
      const rect = this.canvas.getBoundingClientRect();
      if (event.pointerType === "touch") elements.gameFrame.classList.add("has-touch");
      this.pointer.clientX = event.clientX;
      this.pointer.clientY = event.clientY;
      this.pointer.x = event.clientX - rect.left;
      this.pointer.y = event.clientY - rect.top;
      this.pointer.inside = true;
      state.sensor.aimMode = "mouse";
    }

    setActivationSource(source, active) {
      const wasActive = state.sensor.active;
      if (active && state.screen === GAME_STATES.PLAYING && state.sensor.overheated) {
        this.activationSources.delete(source);
        state.detectionStatus = "OVERHEAT LOCKOUT · COOLING REQUIRED";
        updateHud();
        return;
      }
      if (active && state.screen === GAME_STATES.PLAYING) this.activationSources.add(source);
      else this.activationSources.delete(source);
      state.sensor.active = this.activationSources.size > 0 && state.screen === GAME_STATES.PLAYING
        && !state.sensor.overheated;
      elements.touchActivateButton.setAttribute("aria-pressed", String(state.sensor.active));
      if (!wasActive && state.sensor.active) {
        const timingResult = rhythmManager.recordActivation();
        soundManager.playTimingResult(timingResult.result);
        scanHeatSources(timingResult.result);
      }
      if (wasActive !== state.sensor.active) updateHud();
    }

    releasePointer(event) {
      this.setActivationSource(`pointer-${event.pointerId}`, false);
    }

    onCanvasPointerMove(event) {
      this.updatePointer(event);
    }

    onCanvasPointerDown(event) {
      this.updatePointer(event);
      if (state.screen !== GAME_STATES.PLAYING) return;
      if (event.pointerType === "touch") {
        event.preventDefault();
      } else if (event.button === 0) {
        this.setActivationSource(`pointer-${event.pointerId}`, true);
        this.canvas.setPointerCapture(event.pointerId);
      }
    }

    onCanvasPointerUp(event) {
      this.updatePointer(event);
      this.releasePointer(event);
    }

    onCanvasPointerCancel(event) {
      this.releasePointer(event);
      if (event.pointerType === "touch") this.pointer.inside = false;
    }

    onCanvasPointerLeave(event) {
      if (event.pointerType !== "touch") this.pointer.inside = false;
    }

    onActivationPointerDown(event) {
      if (state.screen !== GAME_STATES.PLAYING || (event.pointerType !== "touch" && event.button !== 0)) return;
      event.preventDefault();
      if (event.pointerType !== "touch") elements.touchActivateButton.setPointerCapture(event.pointerId);
      this.setActivationSource(`pointer-${event.pointerId}`, true);
    }

    onActivationPointerUp(event) {
      this.releasePointer(event);
    }

    onActivationPointerCancel(event) {
      this.releasePointer(event);
    }

    onKeyDown(event) {
      if (this.isTextInput(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const interactiveControl = event.target !== elements.touchActivateButton && this.isInteractiveControl(event.target);
      const gameplayKeys = ["w", "a", "s", "d", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "q", "e", " "];
      if ((state.screen === GAME_STATES.PLAYING || state.screen === GAME_STATES.PAUSED)
        && gameplayKeys.includes(key) && !interactiveControl) {
        event.preventDefault();
      }

      if (key === "Escape" && !event.repeat) {
        this.handleEscape();
        return;
      }
      if (key === "r" && !event.repeat
        && !interactiveControl
        && [GAME_STATES.PLAYING, GAME_STATES.PAUSED, GAME_STATES.LEVEL_COMPLETED,
          GAME_STATES.GAME_OVER, GAME_STATES.VICTORY].includes(state.screen)) {
        event.preventDefault();
        this.clearHeld();
        startLevel(state.levelIndex);
        return;
      }
      if (state.screen !== GAME_STATES.PLAYING || interactiveControl) return;

      if (["w", "a", "s", "d", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "q", "e"].includes(key)) {
        this.keys.add(key);
      } else if (key === " " && !event.repeat) {
        this.setActivationSource("keyboard-space", true);
      } else if (!event.repeat && (key === "1" || key === "2")) {
        activateSwitch(key);
      }
    }

    onKeyUp(event) {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      this.keys.delete(key);
      if (key === " ") this.setActivationSource("keyboard-space", false);
    }

    handleEscape() {
      if (state.screen === GAME_STATES.PLAYING) {
        this.clearHeld();
        setScreen(GAME_STATES.PAUSED);
      } else if (state.screen === GAME_STATES.PAUSED) {
        this.clearHeld();
        setScreen(GAME_STATES.PLAYING);
      } else if ([GAME_STATES.LEVEL_SELECT, GAME_STATES.HOW_TO_PLAY, GAME_STATES.SETTINGS].includes(state.screen)) {
        setScreen(GAME_STATES.MAIN_MENU);
      }
    }

    clearHeld() {
      this.keys.clear();
      this.clearActivation();
      if (state.screen === GAME_STATES.PLAYING || state.screen === GAME_STATES.PAUSED) updateHud();
    }

    clearActivation() {
      this.activationSources.clear();
      state.sensor.active = false;
      elements.touchActivateButton.setAttribute("aria-pressed", "false");
    }

    onWindowBlur() {
      this.clearHeld();
      this.pointer.inside = false;
    }

    onVisibilityChange() {
      if (document.hidden) this.onWindowBlur();
    }
  }

  function loadProgress() {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      return Number.isInteger(saved) ? Math.min(5, Math.max(1, saved)) : 1;
    } catch (error) {
      console.warn("Unable to read saved Vacuum Pulse progress.", error);
      return 1;
    }
  }

  function loadLevelResults() {
    try {
      const saved = JSON.parse(localStorage.getItem(RESULTS_STORAGE_KEY) || "null");
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
      const results = {};
      LEVELS.forEach((level) => {
        const record = saved[level.id];
        if (!record || typeof record !== "object" || Array.isArray(record)) return;
        const count = (value, maximum = Number.MAX_SAFE_INTEGER) => Number.isFinite(value)
          ? Math.min(maximum, Math.max(0, Math.floor(value)))
          : 0;
        results[level.id] = {
          bestScore: count(record.bestScore),
          bestCombo: count(record.bestCombo),
          bestCoverage: count(record.bestCoverage, 100),
          completions: count(record.completions)
        };
      });
      return results;
    } catch (error) {
      console.warn("Unable to read saved Vacuum Pulse results.", error);
      return {};
    }
  }

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || "null");
      if (!saved || typeof saved !== "object") return { ...DEFAULT_SETTINGS };
      return {
        musicEnabled: typeof saved.musicEnabled === "boolean" ? saved.musicEnabled : DEFAULT_SETTINGS.musicEnabled,
        effectsEnabled: typeof saved.effectsEnabled === "boolean" ? saved.effectsEnabled : DEFAULT_SETTINGS.effectsEnabled,
        masterVolume: Number.isFinite(saved.masterVolume)
          ? Math.max(0, Math.min(100, Math.round(saved.masterVolume)))
          : DEFAULT_SETTINGS.masterVolume
      };
    } catch (error) {
      console.warn("Unable to read saved Vacuum Pulse settings.", error);
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.warn("Unable to save Vacuum Pulse settings.", error);
    }
  }

  function updateSettingsUI() {
    elements.musicToggle.setAttribute("aria-pressed", String(settings.musicEnabled));
    elements.musicToggle.textContent = settings.musicEnabled ? "ON" : "OFF";
    elements.effectsToggle.setAttribute("aria-pressed", String(settings.effectsEnabled));
    elements.effectsToggle.textContent = settings.effectsEnabled ? "ON" : "OFF";
    elements.volumeSlider.value = String(settings.masterVolume);
    elements.volumeValue.textContent = `${settings.masterVolume}%`;
  }

  function saveProgress(level) {
    state.unlockedLevel = Math.max(state.unlockedLevel, Math.min(5, level));
    try {
      localStorage.setItem(STORAGE_KEY, String(state.unlockedLevel));
    } catch (error) {
      console.warn("Unable to save Vacuum Pulse progress.", error);
    }
  }

<<<<<<< HEAD
  function resetSavedProgress() {
    if (!window.confirm("Reset all unlocked levels and saved score records? This cannot be undone.")) return;
    state.unlockedLevel = 1;
    state.levelResults = {};
    try {
      localStorage.setItem(STORAGE_KEY, "1");
      localStorage.removeItem(RESULTS_STORAGE_KEY);
      elements.settingsNote.textContent = "Progress reset. Sensor Training is now available.";
    } catch (error) {
      console.warn("Unable to reset saved Vacuum Pulse progression.", error);
      elements.settingsNote.textContent = "Progress reset for this session, but browser storage could not be updated.";
    }
    renderLevelList();
  }

=======
>>>>>>> 8d7dcc3b41bd05ba466b805ba68e53aced9ddb55
  function saveLevelResult(completed) {
    const levelId = LEVELS[state.levelIndex].id;
    const previous = state.levelResults[levelId] || {
      bestScore: 0,
      bestCombo: 0,
      bestCoverage: 0,
      completions: 0
    };
    const currentScore = state.score + rhythmManager.score;
    const result = {
      bestScore: Math.max(previous.bestScore, currentScore),
      bestCombo: Math.max(previous.bestCombo, rhythmManager.bestCombo),
      bestCoverage: Math.max(previous.bestCoverage, heatMapManager.getCoverage()),
      completions: previous.completions + (completed ? 1 : 0)
    };
    state.levelResults[levelId] = result;
    try {
      localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(state.levelResults));
    } catch (error) {
      console.warn("Unable to save Vacuum Pulse results.", error);
    }
    return result;
  }

  function setScreen(next) {
    state.screen = next;
    soundManager.syncMusic(next === GAME_STATES.PLAYING);
    if (next !== GAME_STATES.LEVEL_SELECT) state.environmentLevelIndex = state.levelIndex;
    elements.gameFrame.classList.toggle("is-playing", next === GAME_STATES.PLAYING);
    elements.controlsGuide.hidden = next !== GAME_STATES.PLAYING;
    elements.touchActivateButton.hidden = next !== GAME_STATES.PLAYING;
    elements.rhythmHud.hidden = next !== GAME_STATES.PLAYING && next !== GAME_STATES.PAUSED;
    elements.rhythmHud.classList.toggle("is-paused", next === GAME_STATES.PAUSED);
    elements.pulseReadout.classList.toggle("is-paused", next === GAME_STATES.PAUSED);
    elements.touchActivateButton.setAttribute("aria-pressed", String(state.sensor.active));
    elements.mainMenu.hidden = next !== GAME_STATES.MAIN_MENU;
    elements.levelSelect.hidden = next !== GAME_STATES.LEVEL_SELECT;
    elements.howToPlayScreen.hidden = next !== GAME_STATES.HOW_TO_PLAY;
    elements.settingsScreen.hidden = next !== GAME_STATES.SETTINGS;
    elements.trainingTutorial.hidden = next !== GAME_STATES.PLAYING
      || state.levelIndex !== 0 || state.tutorialDismissed;
    elements.pauseScreen.hidden = next !== GAME_STATES.PAUSED;
    elements.resultScreen.hidden = next !== GAME_STATES.LEVEL_COMPLETED
      && next !== GAME_STATES.GAME_OVER
      && next !== GAME_STATES.VICTORY;
    elements.hud.hidden = next !== GAME_STATES.PLAYING && next !== GAME_STATES.PAUSED;
  }

  function updateTrainingTutorial() {
    const step = TRAINING_TUTORIAL[state.tutorialStep];
    if (!step) return;
    elements.tutorialProgress.textContent = `${String(state.tutorialStep + 1).padStart(2, "0")} / ${String(TRAINING_TUTORIAL.length).padStart(2, "0")}`;
    elements.tutorialTitle.textContent = step.title;
    elements.tutorialCopy.textContent = step.text;
    elements.tutorialNext.textContent = state.tutorialStep === TRAINING_TUTORIAL.length - 1
      ? "FINISH BRIEF" : "NEXT TIP";
  }

  function createLevelSystems(level) {
    const defaultSourceConfig = {
      positions: [
        { x: 0.72, y: 0.38 },
        { x: 0.68, y: 0.65 },
        { x: 0.81, y: 0.48 },
        { x: 0.58, y: 0.33 }
      ],
      requiredProgress: 3
    };
    const sourceConfig = level.sourceConfig || defaultSourceConfig;
    state.sources = Array.from({ length: level.targetCount }, (_, index) => new HeatSource({
      id: `heat-source-${level.id}-${index + 1}`,
      x: sourceConfig.positions[index].x,
      y: sourceConfig.positions[index].y,
      intensity: sourceConfig.intensities ? sourceConfig.intensities[index] : 0.72 + index * 0.05,
      requiredProgress: sourceConfig.requiredProgress
    }));
    state.anodes = Array.from({ length: level.anodeCount }, (_, index) => new GlassAnode({
      x: 0.46 + index * 0.17,
      y: index % 2 === 0 ? 0.23 : 0.75,
      radius: 21 + (index % 2) * 3,
      heatRate: level.anodeConfig.heatRate,
      coolRate: level.anodeConfig.coolRate,
      warningThreshold: level.anodeConfig.warning,
      dangerThreshold: level.anodeConfig.danger,
      dangerDuration: level.anodeConfig.dangerDuration,
      dangerRadius: level.anodeConfig.dangerRadius,
      contactDamage: level.anodeConfig.damage
    }));
    state.switches = [
      { id: "COOLING", x: 0.12, y: 0.81, locked: false, lockedRemaining: 0, active: false },
      { id: "GAIN", x: 0.88, y: 0.81, locked: false, lockedRemaining: 0, active: false }
    ];
    state.mappedSources = 0;
    state.detectionStatus = "AIM AT A SIGNATURE";
    state.beatFlash = 0;
    state.emp.configure(level.empConfig || { enabled: level.empEnabled, firstPulseAt: 12,
      intervals: [17], duration: 2.5, warningLead: 2 });
  }

  function startLevel(index) {
    const level = LEVELS[index];
    if (!level || !PLAYABLE_LEVEL_IDS.has(level.id) || level.id > state.unlockedLevel) return;
    soundManager.unlock();
    state.levelIndex = index;
    state.environmentLevelIndex = index;
    state.score = 0;
    state.scoreFlashRemaining = 0;
<<<<<<< HEAD
    state.damageFlashRemaining = 0;
    state.lastAnodeDamage = 0;
=======
>>>>>>> 8d7dcc3b41bd05ba466b805ba68e53aced9ddb55
    state.remaining = level.duration;
    state.elapsed = 0;
    state.sensor.reset(0.28, 0.57);
    state.sensor.configureTemperature(level.temperature);
    state.tutorialStep = 0;
    state.tutorialDismissed = false;
    updateTrainingTutorial();
    state.pointer.inside = false;
    rhythmManager.start(RHYTHM_CONFIGS[index]);
    inputManager.clearHeld();
    createLevelSystems(level);
    heatMapManager.reset(state.sources);
    setScreen(GAME_STATES.PLAYING);
    resizeHeatMapCanvas();
    renderLevelList();
    updateHud();
  }

  function renderLevelList() {
    elements.levelList.replaceChildren();
    LEVELS.forEach((level, index) => {
      const unlocked = level.id <= state.unlockedLevel;
      const available = PLAYABLE_LEVEL_IDS.has(level.id);
      const card = document.createElement("div");
      card.className = "level-card-preview";
      card.addEventListener("pointerenter", () => { state.environmentLevelIndex = index; });
      const button = document.createElement("button");
      button.className = "level-option";
      button.type = "button";
      button.disabled = !unlocked || !available;
      button.classList.add(available ? "is-available" : unlocked ? "is-coming-soon" : "is-locked");
      button.setAttribute("aria-label", `Level ${level.id}: ${level.title}, ${level.difficulty}. ${unlocked ? available ? "Unlocked and playable." : "Unlocked, gameplay coming soon." : "Locked."} ${level.description}`);
      const number = document.createElement("span");
      number.className = "level-number";
      number.textContent = `0${level.id}`;
      const name = document.createElement("span");
      name.className = "level-name";
      name.textContent = level.title;
      const tag = document.createElement("span");
      tag.className = "level-tag";
      tag.textContent = !unlocked ? "LOCKED" : available ? "PLAY" : "UNLOCKED · COMING SOON";
      const difficulty = document.createElement("span");
      difficulty.className = "level-difficulty";
      difficulty.textContent = level.difficulty;
      const description = document.createElement("span");
      description.className = "level-description";
      description.textContent = level.description;
      button.append(number, name, tag, difficulty, description);
      button.addEventListener("focus", () => { state.environmentLevelIndex = index; });
      if (unlocked && available) button.addEventListener("click", () => startLevel(index));
      card.append(button);
      elements.levelList.append(card);
    });
  }

  function updateHud() {
    const level = LEVELS[state.levelIndex];
    elements.hudLevel.textContent = `0${level.id} / 05`;
    elements.hudTitle.textContent = level.title;
    elements.frameChamber.textContent = `VACUUM CHAMBER · 0${level.id}`;
    elements.hudScore.textContent = String(state.score + rhythmManager.score).padStart(6, "0");
    elements.hudScore.classList.toggle("is-score-flash", state.scoreFlashRemaining > 0);
    elements.rhythmTotalScore.textContent = `TOTAL ${String(state.score + rhythmManager.score).padStart(6, "0")}`;
    elements.rhythmTotalScore.classList.toggle("is-score-flash", state.scoreFlashRemaining > 0);
    const seconds = Math.max(0, Math.ceil(state.remaining));
    elements.hudTimer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    const angle = Math.round(((state.sensor.angle * 180 / Math.PI) % 360 + 360) % 360);
    elements.hudSensorStatus.classList.toggle("is-active", state.sensor.active);
    elements.hudSensorAngle.textContent = `ANGLE ${String(angle).padStart(3, "0")}°`;
    elements.hudSensorPosition.textContent = `X ${Math.round(state.sensor.x * 100)}% Y ${Math.round(state.sensor.y * 100)}%`;
    elements.hudTemperature.textContent = `${Math.round(state.sensor.temperature)}°C`;
    const temperatureConfig = state.sensor.temperatureConfig;
    const warning = state.sensor.temperature >= temperatureConfig.warning;
    const critical = state.sensor.temperature >= temperatureConfig.critical || state.sensor.overheated;
    const heat = Math.max(0, Math.min(100,
      (state.sensor.temperature - temperatureConfig.ambient)
        / (temperatureConfig.critical - temperatureConfig.ambient) * 100));
    elements.temperatureFill.style.width = `${heat}%`;
    const temperatureColor = critical ? "#ff5b56" : warning ? "var(--orange)" : "var(--cyan)";
    elements.temperatureFill.style.background = temperatureColor;
    elements.temperatureFill.style.boxShadow = `0 0 8px ${temperatureColor}`;
    elements.temperatureCard.classList.toggle("is-warning", warning);
    elements.temperatureCard.classList.toggle("is-critical", critical);
    const damageWarning = state.damageFlashRemaining > 0;
    elements.temperatureWarning.hidden = !warning && !state.sensor.overheated && !damageWarning;
    elements.temperatureWarning.textContent = state.sensor.overheated
      ? `LOCKOUT · COOL TO ${temperatureConfig.recovery}°C`
      : damageWarning ? `ANODE DISCHARGE · +${state.lastAnodeDamage}°C`
        : warning ? "HIGH TEMP · COOL SOON" : "";
    elements.temperatureWarning.classList.toggle("is-critical", critical || damageWarning);
    elements.hudSensorStatus.textContent = state.sensor.overheated
      ? "LOCKED" : state.sensor.active ? "ACTIVE" : "IDLE";
    elements.hudSensorStatus.classList.toggle("is-locked", state.sensor.overheated);
    elements.pulseReadout.classList.toggle("beat", state.beatFlash > 0);
    const lockedSwitch = state.switches.find((labSwitch) => labSwitch.locked);
    elements.pulseStatus.textContent = lockedSwitch
      ? `${lockedSwitch.id} LOCK · ${lockedSwitch.lockedRemaining.toFixed(1)}s`
      : state.emp.warningActive ? `EMP IN ${state.emp.getWarningRemaining().toFixed(1)}s`
        : state.sensor.active ? "SCANNING" : "READY";
    elements.pulseReadout.classList.toggle("is-emp", Boolean(lockedSwitch));
    elements.pulseReadout.classList.toggle("is-warning", state.emp.warningActive);
    const rhythmProgress = rhythmManager.getProgress();
    elements.rhythmSpeed.textContent = `${rhythmManager.getBeatsPerMinute()} BPM`;
    elements.rhythmProgressTrack.style.setProperty("--pulse-position", `${94 - rhythmProgress * 44}%`);
    elements.rhythmProgressTrack.setAttribute("aria-valuenow", String(Math.round(rhythmProgress * 100)));
    elements.rhythmBeat.textContent = `BEAT ${String(rhythmManager.beatCount).padStart(3, "0")}`;
    elements.rhythmHits.textContent = `HITS ${String(rhythmManager.successfulActivations).padStart(2, "0")}`;
    elements.rhythmMisses.textContent = `MISSES ${String(rhythmManager.missedBeats).padStart(2, "0")}`;
    elements.rhythmAccuracy.textContent = `ACC ${rhythmManager.getAccuracy()}%`;
    if (rhythmManager.lastResult === "MISS" && rhythmManager.lastOffsetMs === null) {
      state.detectionStatus = "MISSED PULSE · NO PROGRESS";
    }
    const detectionPercent = state.sources.length
      ? Math.round(state.mappedSources / state.sources.length * 100)
      : 0;
    elements.hudTargets.textContent = `${String(state.mappedSources).padStart(2, "0")} / ${String(state.sources.length).padStart(2, "0")} · ${detectionPercent}%`;
<<<<<<< HEAD
    elements.hudObjective.textContent = level.objective;
    elements.hudObjective.classList.toggle("is-complete",
      state.sources.length > 0 && state.mappedSources === state.sources.length);
=======
>>>>>>> 8d7dcc3b41bd05ba466b805ba68e53aced9ddb55
    elements.hudDetectionStatus.textContent = state.detectionStatus;
    elements.hudDetectionStatus.classList.toggle("is-detected", state.sources.some((source) => source.revealed));
    elements.hudDetectionStatus.classList.toggle("is-complete", state.sources.length > 0 && state.mappedSources === state.sources.length);
    const feedback = rhythmManager.lastResult
      ? rhythmManager.lastResult === "MISS" && rhythmManager.lastOffsetMs === null
        ? "MISS · NO HIT · +0"
        : `${rhythmManager.lastResult} · ${rhythmManager.lastPoints > 0 ? `+${rhythmManager.lastPoints} PTS · ` : ""}${rhythmManager.lastOffsetMs > 0 ? "+" : ""}${rhythmManager.lastOffsetMs}MS`
      : "WAIT FOR THE SIGNAL";
    elements.rhythmFeedback.textContent = feedback;
    elements.rhythmFeedback.classList.toggle("is-perfect", rhythmManager.lastResult === "PERFECT");
    elements.rhythmFeedback.classList.toggle("is-good", rhythmManager.lastResult === "GOOD");
    elements.rhythmFeedback.classList.toggle("is-miss", rhythmManager.lastResult === "MISS");
    elements.rhythmMultiplier.textContent = `x${rhythmManager.multiplier.toFixed(2)}`;
    elements.rhythmScore.textContent = `RHYTHM ${String(rhythmManager.score).padStart(6, "0")}`;
    elements.rhythmCombo.textContent = `COMBO ${String(rhythmManager.combo).padStart(2, "0")}`;
    elements.rhythmBestCombo.textContent = `BEST ${String(rhythmManager.bestCombo).padStart(2, "0")}`;
    elements.rhythmStats.classList.toggle("is-combo", rhythmManager.comboFlashRemaining > 0);
    elements.rhythmHud.classList.toggle("is-beat", state.beatFlash > 0);
    elements.heatMapCoverage.textContent = `${heatMapManager.getCoverage()}% SURVEYED`;
    const map = state.heatMapDimensions;
    heatMapManager.draw(heatMapContext, map.width, map.height, state.sensor,
      state.dimensions.width, state.dimensions.height);
    elements.controlMove.classList.toggle("is-active", state.keys.has("w") || state.keys.has("a")
      || state.keys.has("s") || state.keys.has("d") || state.keys.has("ArrowUp")
      || state.keys.has("ArrowLeft") || state.keys.has("ArrowDown") || state.keys.has("ArrowRight"));
    elements.controlAim.classList.toggle("is-active", state.sensor.aimMode === "mouse" && state.pointer.inside);
    elements.controlActivate.classList.toggle("is-active", state.sensor.active);
    elements.controlRotate.classList.toggle("is-active", state.keys.has("q") || state.keys.has("e"));
    elements.touchActivateButton.setAttribute("aria-pressed", String(state.sensor.active));
  }

  function finishLevel() {
    const completedLevel = LEVELS[state.levelIndex];
<<<<<<< HEAD
    const finalLevel = completedLevel.id === LEVELS.length;
=======
>>>>>>> 8d7dcc3b41bd05ba466b805ba68e53aced9ddb55
    const result = saveLevelResult(true);
    inputManager.clearHeld();
    soundManager.playEvent(finalLevel ? "victory" : "levelComplete");
    saveProgress(completedLevel.id + 1);
<<<<<<< HEAD
    setScreen(finalLevel ? GAME_STATES.VICTORY : GAME_STATES.LEVEL_COMPLETED);
    elements.resultEyebrow.innerHTML = finalLevel
      ? '<span class="eyebrow-line"></span> FINAL CHAMBER REPORT'
      : '<span class="eyebrow-line"></span> CHAMBER REPORT';
    elements.resultTitle.innerHTML = finalLevel
      ? "FINAL<br><span>VICTORY</span>"
      : completedLevel.id === 1 ? "TRAINING<br><span>COMPLETE</span>" : "SPECTRUM<br><span>MAPPED</span>";
    const nextLevel = LEVELS[state.levelIndex + 1];
    const progressMessage = finalLevel ? "All five chambers complete. Final progress saved."
      : `Level 0${nextLevel.id} unlocked and progress saved.`;
    elements.resultCopy.textContent = `${completedLevel.title} objective complete. Total score ${String(state.score + rhythmManager.score).padStart(6, "0")}; rhythm ${String(rhythmManager.score).padStart(6, "0")}; best combo ${rhythmManager.bestCombo}; accuracy ${rhythmManager.getAccuracy()}%. Personal best ${String(result.bestScore).padStart(6, "0")} · ${result.bestCombo} combo · ${result.bestCoverage}% surveyed · ${result.completions} completions. ${progressMessage}`;
    elements.resultReplayButton.hidden = false;
    elements.resultReplayButton.textContent = finalLevel ? "REPLAY FINAL SPECTRUM"
      : completedLevel.id === 1 ? "REPLAY TRAINING" : "REPLAY CHAMBER";
    if (finalLevel) {
      elements.resultPrimary.textContent = "VIEW FINAL REPORT";
      elements.resultPrimary.onclick = () => {
        renderLevelList();
        setScreen(GAME_STATES.LEVEL_SELECT);
      };
    } else {
      elements.resultPrimary.textContent = `CONTINUE · LEVEL 0${nextLevel.id}`;
      elements.resultPrimary.onclick = () => startLevel(state.levelIndex + 1);
    }
    elements.resultMenuButton.textContent = "RETURN TO MAIN MENU";
=======
    setScreen(GAME_STATES.LEVEL_COMPLETED);
    elements.resultEyebrow.innerHTML = '<span class="eyebrow-line"></span> CHAMBER REPORT';
    elements.resultTitle.innerHTML = "SPECTRUM<br><span>MAPPED</span>";
    elements.resultCopy.textContent = `${completedLevel.title} complete. Total score ${String(state.score + rhythmManager.score).padStart(6, "0")}; rhythm ${String(rhythmManager.score).padStart(6, "0")}; best combo ${rhythmManager.bestCombo}. Personal best ${String(result.bestScore).padStart(6, "0")} · ${result.bestCombo} combo · ${result.bestCoverage}% surveyed · ${result.completions} completions. Progress saved; additional chambers are coming soon.`;
    elements.resultPrimary.textContent = "RETURN TO ARCHIVE";
    elements.resultPrimary.onclick = () => {
      renderLevelList();
      setScreen(GAME_STATES.LEVEL_SELECT);
    };
>>>>>>> 8d7dcc3b41bd05ba466b805ba68e53aced9ddb55
  }

  function endGame(reason) {
    const result = saveLevelResult(false);
    inputManager.clearHeld();
    soundManager.playEvent("failure");
    setScreen(GAME_STATES.GAME_OVER);
    elements.resultEyebrow.innerHTML = '<span class="eyebrow-line"></span> SIGNAL LOST';
    elements.resultTitle.innerHTML = "SCAN<br><span>ABORTED</span>";
    elements.resultCopy.textContent = `${reason} Your current spectrum score was ${String(state.score + rhythmManager.score).padStart(6, "0")}. Personal best ${String(result.bestScore).padStart(6, "0")} · ${result.bestCombo} combo · ${result.bestCoverage}% surveyed.`;
    elements.resultPrimary.innerHTML = 'RETRY CHAMBER <span>↗</span>';
    elements.resultPrimary.onclick = () => startLevel(state.levelIndex);
    elements.resultReplayButton.hidden = true;
    elements.resultMenuButton.textContent = "RETURN TO MAIN MENU";
  }

  function angleDifference(a, b) {
    return Math.atan2(Math.sin(a - b), Math.cos(a - b));
  }

  function isPointInSensorBeam(x, y, sensor, width, height, angleThreshold) {
    const dx = (x - sensor.x) * width;
    const dy = (y - sensor.y) * height;
    const distance = Math.hypot(dx, dy);
    if (distance > sensor.detectionBeamLength || distance === 0) return false;
    const targetAngle = Math.atan2(dy, dx);
    return Math.abs(angleDifference(targetAngle, sensor.angle)) <= angleThreshold;
  }

  function scanHeatSources(quality) {
    if (quality === "MISS") {
      state.detectionStatus = "TIMING MISS · NO PROGRESS";
      return;
    }
    if (state.emp.active) {
      state.detectionStatus = "EMP INTERFERENCE · NO PROGRESS";
      return;
    }

    const width = state.dimensions.width;
    const height = state.dimensions.height;
    heatMapManager.scan(state.sensor, width, height);
    const source = state.sources.find((candidate) => !candidate.mapped
      && candidate.isInBeam(state.sensor, width, height));
    if (!source) {
      const alreadyMapped = state.sources.some((candidate) => candidate.mapped
        && candidate.isInBeam(state.sensor, width, height));
      state.detectionStatus = alreadyMapped ? "TARGET ALREADY MAPPED" : "NO SIGNATURE IN BEAM";
      return;
    }

    const mapped = source.addProgress(quality);
    heatMapManager.revealSource(source);
<<<<<<< HEAD
    const scoreConfig = LEVELS[state.levelIndex].scoreConfig || { scanPoints: 100, mappedPoints: 1000 };
    const basePoints = mapped
      ? state.sensor.gain ? Math.round(scoreConfig.mappedPoints * 1.5) : scoreConfig.mappedPoints
      : state.sensor.gain ? Math.round(scoreConfig.scanPoints * 1.5) : scoreConfig.scanPoints;
=======
    const basePoints = mapped
      ? state.sensor.gain ? 1500 : 1000
      : state.sensor.gain ? 150 : 100;
>>>>>>> 8d7dcc3b41bd05ba466b805ba68e53aced9ddb55
    const points = calculateScanPoints(basePoints, quality);
    state.score += points;
    state.scoreFlashRemaining = 0.55;
    if (mapped) {
      state.mappedSources += 1;
<<<<<<< HEAD
      soundManager.playEvent("discovery");
      state.detectionStatus = `HEAT SIGNATURE MAPPED · +${points} PTS`;
      if (state.mappedSources === state.sources.length) finishLevel();
    } else {
      soundManager.playEvent("scan");
=======
      state.detectionStatus = `HEAT SIGNATURE MAPPED · +${points} PTS`;
      if (state.mappedSources === state.sources.length) finishLevel();
    } else {
>>>>>>> 8d7dcc3b41bd05ba466b805ba68e53aced9ddb55
      state.detectionStatus = `${quality} LOCK · ${source.progress}/${source.requiredProgress} · +${points} PTS`;
    }
  }

  function calculateScanPoints(basePoints, quality) {
    const accuracyBonus = quality === "PERFECT" ? Math.round(basePoints * 0.5) : 0;
    const comboBonus = Math.round(basePoints * (rhythmManager.multiplier - 1));
    return basePoints + accuracyBonus + comboBonus;
  }

  function activateSwitch(key) {
    if (state.screen !== GAME_STATES.PLAYING) return;
    const labSwitch = state.switches[Number(key) - 1];
    if (!labSwitch || labSwitch.locked) {
      if (labSwitch && labSwitch.locked) elements.pulseStatus.textContent = "LOCKED";
      return;
    }
    labSwitch.active = !labSwitch.active;
    state.emp.lastSwitch = labSwitch.id;
    if (labSwitch.id === "COOLING" && labSwitch.active) {
      state.sensor.temperature = Math.max(state.sensor.temperatureConfig.ambient, state.sensor.temperature - 15);
      state.detectionStatus = `COOLING ACTIVE · ${Math.round(state.sensor.temperature)}°C`;
    } else if (labSwitch.id === "COOLING") {
      state.detectionStatus = "COOLING SYSTEM STANDBY";
    }
    if (labSwitch.id === "GAIN") state.sensor.gain = labSwitch.active;
  }

  function triggerPulseFeedback() {
    state.beatFlash = 0.55;
  }

  function update(dt) {
    if (state.screen !== GAME_STATES.PLAYING) return;
    const level = LEVELS[state.levelIndex];
    state.elapsed += dt;
    state.remaining -= dt;
    state.beatFlash = Math.max(0, state.beatFlash - dt);
    state.scoreFlashRemaining = Math.max(0, state.scoreFlashRemaining - dt);
<<<<<<< HEAD
    state.damageFlashRemaining = Math.max(0, state.damageFlashRemaining - dt);
=======
>>>>>>> 8d7dcc3b41bd05ba466b805ba68e53aced9ddb55
    rhythmManager.update(dt);
    if (state.screen !== GAME_STATES.PLAYING) return;

    const empEvents = state.emp.update(dt, state.emp.lastSwitch);
    if (empEvents.warning) soundManager.playEmpWarning();
    if (empEvents.started) soundManager.playTone(260, .2);
    if (empEvents.started || empEvents.ended) {
      state.switches.forEach((labSwitch) => {
        labSwitch.locked = empEvents.started && labSwitch.id === state.emp.lockedSwitchId;
        labSwitch.lockedRemaining = labSwitch.locked ? state.emp.remaining : 0;
      });
    } else if (state.emp.active) {
      state.switches.forEach((labSwitch) => {
        if (labSwitch.locked) labSwitch.lockedRemaining = state.emp.remaining;
      });
    }

    const sensor = state.sensor;
    sensor.update(dt, state.keys, state.pointer, state.dimensions.width, state.dimensions.height);
    state.sources.forEach((source) => source.update(dt));
    let nearAnode = false;
    const wasOverheated = sensor.overheated;
    for (const anode of state.anodes) {
      if (anode.update(dt, sensor, state.dimensions.width, state.dimensions.height,
        sensor.active && !state.emp.active)) {
        nearAnode = true;
      }
      const damage = anode.collide(sensor, state.dimensions.width, state.dimensions.height);
      if (damage) {
        sensor.temperature = Math.min(sensor.temperatureConfig.max, sensor.temperature + damage);
        state.damageFlashRemaining = .45;
        state.lastAnodeDamage = damage;
        soundManager.playEvent("damage");
        state.detectionStatus = `ANODE DISCHARGE · +${damage}°C`;
      }
    }
    sensor.updateTemperature(dt, sensor.active && !state.emp.active, nearAnode,
      Boolean(state.switches[0] && state.switches[0].active));
    if (!wasOverheated && sensor.overheated) {
      inputManager.clearActivation();
      soundManager.playEvent("overheat");
      state.detectionStatus = "OVERHEAT LOCKOUT · COOLING REQUIRED";
    } else if (wasOverheated && !sensor.overheated) {
      state.detectionStatus = "SENSOR RECOVERED · READY";
    }

    if (sensor.temperature >= 100) {
      endGame("Sensor temperature exceeded the safe limit.");
    } else if (state.remaining <= 0) {
      endGame("Chamber timer expired before the spectrum was mapped.");
    }
    updateHud();
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.dimensions = { width: rect.width, height: rect.height, dpr };
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.sensor.resize(rect.width, rect.height);
    resizeHeatMapCanvas();
    if (state.pointer.inside) {
      state.pointer.x = state.pointer.clientX - rect.left;
      state.pointer.y = state.pointer.clientY - rect.top;
    }
  }

  function resizeHeatMapCanvas() {
    const rect = elements.heatMapCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    elements.heatMapCanvas.width = Math.round(rect.width * dpr);
    elements.heatMapCanvas.height = Math.round(rect.height * dpr);
    heatMapContext.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.heatMapDimensions = { width: rect.width, height: rect.height, dpr };
  }

  function drawBackground(width, height, time) {
    const theme = ENVIRONMENT_THEMES[state.environmentLevelIndex] || ENVIRONMENT_THEMES[0];
    ctx.save();

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, theme.background[0]);
    gradient.addColorStop(.55, "#09131d");
    gradient.addColorStop(1, theme.background[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(width * .51, height * .43, 4, width * .51, height * .43, width * .63);
    glow.addColorStop(0, theme.glow);
    glow.addColorStop(1, "rgba(3, 8, 14, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    drawWallStructure(width, height, theme);
    drawCircuitLines(width, height, time, theme);
    drawWallPanel(width * .055, height * .19, width * .22, height * .48, time, theme);
    drawInstrumentRack(width * .75, height * .17, width * .19, height * .5, time, theme);

    if (theme.layout === "split") drawSplitLanes(width, height, time, theme);
    if (theme.layout === "reactor") drawReactorCore(width, height, time, theme);

    drawVacuumTube(width * .49, height * .27, Math.min(width, height) * .075, time, theme, 0);
    drawVacuumTube(width * .37, height * .58, Math.min(width, height) * .06, time + 1.2, theme, .35);
    if (theme.layout === "split") {
      drawVacuumTube(width * .66, height * .35, Math.min(width, height) * .048, time + .7, theme, .7);
    }

    const anodeHeat = theme.layout === "overheat" ? .86 : theme.layout === "emp" ? .42 : .12;
    drawGlassAnode(width * .61, height * .55, Math.min(width, height) * .065, Math.min(width, height) * .15, anodeHeat, time, theme);
    if (theme.layout === "overheat") {
      drawGlassAnode(width * .39, height * .48, Math.min(width, height) * .05, Math.min(width, height) * .12, .72, time + .5, theme);
      drawWarningBeacon(width * .33, height * .19, time, theme);
      drawWarningBeacon(width * .69, height * .2, time + .8, theme);
    } else if (theme.layout === "emp") {
      drawElectricalSparks(width, height, time, theme);
    } else if (theme.layout === "reactor") {
      drawGlassAnode(width * .68, height * .6, Math.min(width, height) * .045, Math.min(width, height) * .11, .26, time, theme);
    }

    drawBench(width, height, time, theme);
    drawAmbientParticles(width, height, time, theme);
    drawVignette(width, height);
    ctx.restore();
  }

  function drawWallStructure(width, height, theme) {
    ctx.fillStyle = "rgba(2, 8, 14, .42)";
    ctx.fillRect(0, 0, width, height * .13);
    ctx.fillRect(0, height * .78, width, height * .04);
    ctx.strokeStyle = "rgba(122, 172, 190, .12)";
    ctx.lineWidth = 2;
    for (let index = 0; index < 5; index += 1) {
      const x = width * index / 4;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height * .14);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(98, 154, 170, .08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 58) {
      ctx.beginPath(); ctx.moveTo(x, height * .14); ctx.lineTo(x, height * .78); ctx.stroke();
    }
    for (let y = height * .17; y < height * .78; y += 46) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = .45;
    ctx.fillRect(width * .06, height * .135, width * .88, 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(24, 42, 52, .75)";
    ctx.fillRect(width * .03, height * .15, width * .018, height * .62);
    ctx.fillRect(width * .952, height * .15, width * .018, height * .62);
  }

  function drawCircuitLines(width, height, time, theme) {
    ctx.save();
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = .22;
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 11]);
    ctx.lineDashOffset = -time * 13;
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 5;
    const paths = [
      [[width * .28, height * .22], [width * .32, height * .22], [width * .35, height * .27], [width * .44, height * .27]],
      [[width * .57, height * .2], [width * .67, height * .2], [width * .71, height * .25], [width * .75, height * .25]],
      [[width * .27, height * .68], [width * .32, height * .68], [width * .35, height * .63], [width * .42, height * .63]],
      [[width * .69, height * .68], [width * .73, height * .68], [width * .76, height * .63], [width * .82, height * .63]]
    ];
    paths.forEach((points) => {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      points.slice(1).forEach((point) => ctx.lineTo(point[0], point[1]));
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawSplitLanes(width, height, time, theme) {
    ctx.save();
    ctx.strokeStyle = theme.secondary;
    ctx.globalAlpha = .32 + Math.sin(time * 1.5) * .08;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(width * .5, height * .18);
    ctx.lineTo(width * .5, height * .77);
    ctx.stroke();
    ctx.setLineDash([]);
    [width * .36, width * .64].forEach((x, index) => {
      ctx.beginPath();
      ctx.ellipse(x, height * .51, width * .095, height * .19, 0, 0, Math.PI * 2);
      ctx.strokeStyle = index === 0 ? theme.accent : theme.secondary;
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawReactorCore(width, height, time, theme) {
    const x = width * .51;
    const y = height * .47;
    const radius = Math.min(width, height) * .17;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, radius * 1.55);
    glow.addColorStop(0, "rgba(86, 255, 229, .2)");
    glow.addColorStop(.55, "rgba(50, 166, 196, .09)");
    glow.addColorStop(1, "rgba(5, 13, 22, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius * 1.6, y - radius * 1.6, radius * 3.2, radius * 3.2);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * .08);
    [radius, radius * .77, radius * .53].forEach((ring, index) => {
      ctx.beginPath();
      ctx.arc(0, 0, ring, index * .7, Math.PI * (1.35 + index * .12));
      ctx.strokeStyle = index === 1 ? theme.secondary : theme.accent;
      ctx.globalAlpha = .4 - index * .08;
      ctx.lineWidth = index === 0 ? 2 : 1;
      ctx.shadowColor = theme.accent;
      ctx.shadowBlur = 11;
      ctx.stroke();
    });
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(x, y, radius * .28, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(98, 244, 227, .18)";
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function drawWarningBeacon(x, y, time, theme) {
    const blink = .35 + (Math.sin(time * 5) + 1) * .28;
    ctx.save();
    ctx.globalAlpha = blink;
    ctx.fillStyle = theme.warning;
    ctx.shadowColor = theme.warning;
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(x, y, 3 + blink * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawElectricalSparks(width, height, time, theme) {
    ctx.save();
    ctx.strokeStyle = theme.secondary;
    ctx.fillStyle = theme.accent;
    ctx.shadowColor = theme.secondary;
    ctx.shadowBlur = 9;
    for (let index = 0; index < 4; index += 1) {
      const phase = (time * .32 + index * .27) % 1;
      const x = width * (.27 + index * .15) + Math.sin(time * 8 + index) * 5;
      const y = height * (.27 + phase * .32);
      ctx.globalAlpha = phase < .18 ? .85 : .2;
      ctx.beginPath();
      ctx.moveTo(x - 4, y - 5);
      ctx.lineTo(x + 2, y);
      ctx.lineTo(x - 1, y + 3);
      ctx.lineTo(x + 5, y + 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAmbientParticles(width, height, time, theme) {
    ctx.save();
    for (let index = 0; index < 22; index += 1) {
      const x = (index * 127 + time * (7 + index % 5)) % width;
      const y = (index * 71 + Math.sin(time * .35 + index) * 18 + height) % height;
      const alpha = .1 + (Math.sin(time * 1.4 + index * 2) + 1) * .12;
      ctx.beginPath();
      ctx.arc(x, y, index % 7 === 0 ? 1.5 : 1, 0, Math.PI * 2);
      ctx.fillStyle = index % 8 === 0 ? theme.warm : theme.particles;
      ctx.globalAlpha = alpha;
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 4;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWallPanel(x, y, width, height, time, theme) {
    ctx.fillStyle = "rgba(9, 22, 30, .72)";
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = "rgba(101, 151, 160, .2)";
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = "rgba(105, 167, 174, .52)";
    ctx.fillRect(x + 13, y + 13, width - 26, 1);
    ctx.fillStyle = "rgba(89, 134, 144, .45)";
    ctx.font = "8px monospace";
    ctx.fillText("THERMAL ARRAY // 04", x + 14, y + 29);
    for (let i = 0; i < 6; i += 1) {
      const lightX = x + 15 + i * 18;
      ctx.beginPath();
      ctx.fillStyle = i === 2 && theme.layout === "overheat" ? theme.warning : theme.accent;
      ctx.globalAlpha = .22 + (Math.sin(time * 2.2 + i) + 1) * .25;
      ctx.arc(lightX, y + 51, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(91, 147, 155, .21)";
    ctx.strokeRect(x + 14, y + 70, width - 28, height - 90);
    ctx.beginPath();
    ctx.moveTo(x + 22, y + height * .62);
    ctx.lineTo(x + width * .36, y + height * .43);
    ctx.lineTo(x + width * .53, y + height * .52);
    ctx.lineTo(x + width * .8, y + height * .34);
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = .55;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawInstrumentRack(x, y, width, height, time, theme) {
    ctx.fillStyle = "rgba(6, 14, 20, .84)";
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = "rgba(126, 173, 180, .22)";
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = "#132932";
    ctx.fillRect(x + 9, y + 13, width - 18, 56);
    ctx.fillStyle = "#9fb6b8";
    ctx.font = "7px monospace";
    ctx.fillText("ANODE VOLTAGE", x + 16, y + 25);
    ctx.strokeStyle = theme.secondary;
    ctx.beginPath();
    ctx.arc(x + width * .54, y + 48, 13, Math.PI * 1.1, Math.PI * (1.72 + Math.sin(time) * .05));
    ctx.stroke();
    ctx.fillStyle = theme.warm;
    ctx.fillRect(x + width - 30, y + 42, 4, 12);
    ctx.fillStyle = theme.accent;
    ctx.fillRect(x + 17, y + 91, width - 34, 3);
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = i === Math.floor((time * 2) % 3) ? .95 : .2;
      ctx.fillRect(x + 17 + i * 13, y + 108, 6, 6);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(130, 170, 175, .18)";
    for (let i = 0; i < 3; i += 1) {
      ctx.strokeRect(x + 14, y + 130 + i * 48, width - 28, 37);
    }
  }

  function drawVacuumTube(x, y, radius, time, theme, phase) {
    ctx.save();
    const pulse = .82 + (Math.sin(time * 2.2 + phase) + 1) * .09;
    const glow = ctx.createRadialGradient(x, y, radius * .12, x, y, radius * 1.7);
    glow.addColorStop(0, "rgba(87, 238, 231, .2)");
    glow.addColorStop(1, "rgba(5, 13, 19, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius * 1.8, y - radius * 1.8, radius * 3.6, radius * 3.6);

    const glass = ctx.createLinearGradient(x - radius * .5, y, x + radius * .5, y);
    glass.addColorStop(0, "rgba(99, 164, 184, .04)");
    glass.addColorStop(.28, "rgba(180, 236, 237, .18)");
    glass.addColorStop(.55, "rgba(34, 95, 116, .1)");
    glass.addColorStop(1, "rgba(167, 224, 231, .04)");
    ctx.beginPath();
    ctx.roundRect(x - radius * .48, y - radius, radius * .96, radius * 2, radius * .43);
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.strokeStyle = "rgba(167, 224, 231, .45)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x - radius * .2, y - radius * .62);
    ctx.lineTo(x - radius * .2, y + radius * .5);
    ctx.lineTo(x + radius * .2, y + radius * .5);
    ctx.strokeStyle = theme.warm;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = theme.warm;
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.beginPath();
    const chargeY = y - radius * .55 + ((time * .18 + phase) % 1) * radius * 1.05;
    ctx.arc(x, chargeY, 2, 0, Math.PI * 2);
    ctx.fillStyle = theme.secondary;
    ctx.shadowColor = theme.secondary;
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(174, 206, 214, .42)";
    ctx.fillRect(x - radius * .55, y + radius * 1.04, radius * 1.1, 3);
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = .52;
    ctx.fillRect(x - radius * .4, y + radius * 1.13, radius * .8, 1);
    ctx.restore();
  }

  function drawGlassAnode(x, y, width, height, temperature, time, theme, warningThreshold = .75) {
    const heat = Math.max(0, Math.min(1, temperature));
    const warning = heat >= warningThreshold;
    const warm = heat >= warningThreshold * .55;
    const color = warning ? theme.warning : warm ? theme.warm : theme.secondary;
    const alpha = .16 + heat * .22 + (Math.sin(time * 3.2) + 1) * .035;
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 8 + heat * 18;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, width * 1.35);
    glow.addColorStop(0, warning ? "rgba(255, 76, 62, .2)" : warm ? "rgba(255, 155, 78, .18)" : "rgba(70, 180, 255, .16)");
    glow.addColorStop(1, "rgba(8, 14, 20, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - width * 1.4, y - height * .8, width * 2.8, height * 1.6);

    const glass = ctx.createLinearGradient(x - width / 2, y, x + width / 2, y);
    glass.addColorStop(0, "rgba(112, 190, 207, .06)");
    glass.addColorStop(.35, `rgba(207, 240, 236, ${.08 + heat * .08})`);
    glass.addColorStop(.55, `rgba(255, 133, 76, ${heat * .18})`);
    glass.addColorStop(1, "rgba(102, 175, 194, .05)");
    ctx.beginPath();
    ctx.roundRect(x - width / 2, y - height / 2, width, height, width * .42);
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.globalAlpha = .38 + heat * .45 + (Math.sin(time * 4) + 1) * .06;
    ctx.lineWidth = warning ? 1.8 : 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y - height * .28);
    ctx.lineTo(x - width * .12, y - height * .05);
    ctx.lineTo(x + width * .12, y + height * .1);
    ctx.lineTo(x, y + height * .3);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha + .25;
    ctx.lineWidth = 1.5 + heat;
    ctx.shadowBlur = 10 + heat * 12;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(204, 230, 229, .55)";
    ctx.fillRect(x - width * .31, y - height * .56, width * .62, 3);
    ctx.fillRect(x - width * .31, y + height * .53, width * .62, 3);
    ctx.restore();
  }

  function drawBench(width, height, time, theme) {
    const y = height * .82;
    const gradient = ctx.createLinearGradient(0, y, 0, height);
    gradient.addColorStop(0, "rgba(35, 54, 63, .9)");
    gradient.addColorStop(1, "rgba(5, 12, 18, .98)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, y, width, height - y);
    ctx.fillStyle = "rgba(159, 191, 197, .28)";
    ctx.fillRect(0, y, width, 3);
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = .52;
    ctx.fillRect(width * .06, y + 8, width * .88, 1);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(9, 19, 26, .9)";
    ctx.fillRect(width * .1, y + 20, width * .14, height * .11);
    ctx.fillRect(width * .76, y + 20, width * .14, height * .11);
    ctx.fillStyle = theme.warning;
    ctx.globalAlpha = .55 + Math.sin(time * 2) * .2;
    ctx.beginPath();
    ctx.arc(width * .92, y + 17, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawVignette(width, height) {
    const gradient = ctx.createRadialGradient(width * .5, height * .5, height * .18, width * .5, height * .5, width * .74);
    gradient.addColorStop(.5, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,.65)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  function drawGameplay(width, height, time) {
    const pulse = state.beatFlash > 0;
    const theme = ENVIRONMENT_THEMES[state.levelIndex] || ENVIRONMENT_THEMES[0];
    const roomInset = Math.min(width, height) * .06;
    ctx.strokeStyle = pulse ? theme.accent : "rgba(98, 244, 227, .1)";
    ctx.strokeRect(roomInset, height * .16, width - roomInset * 2, height * .64);

    state.anodes.forEach((anode) => anode.draw(width, height, time, theme));

    state.sources.forEach((source) => {
      const x = source.x * width;
      const y = source.y * height;
      if (source.revealed) drawHeatSignature(source, x, y, theme);
    });

    state.switches.forEach((labSwitch) => {
      const x = labSwitch.x * width;
      const y = labSwitch.y * height;
      ctx.fillStyle = "rgba(6, 18, 24, .8)";
      ctx.fillRect(x - 31, y - 9, 62, 18);
      ctx.strokeStyle = labSwitch.locked ? "rgba(102, 144, 255, .75)"
        : labSwitch.active ? "rgba(98, 244, 227, .8)" : "rgba(98, 244, 227, .28)";
      ctx.strokeRect(x - 31, y - 9, 62, 18);
      ctx.fillStyle = labSwitch.locked ? "#a9c5ff" : labSwitch.active ? "#62f4e3" : "rgba(148, 183, 184, .65)";
      ctx.font = "6px monospace";
      ctx.textAlign = "center";
      ctx.fillText(labSwitch.locked ? `${labSwitch.id} ${labSwitch.lockedRemaining.toFixed(1)}s`
        : `${labSwitch.id} [${labSwitch.id === "COOLING" ? "1" : "2"}]`, x, y + 2);
      ctx.textAlign = "left";
    });

    drawSensor(width, height, time);
    drawEmpEffects(width, height, time, theme);
    if (state.damageFlashRemaining > 0) {
      ctx.fillStyle = `rgba(255, 70, 64, ${state.damageFlashRemaining * .16})`;
      ctx.fillRect(0, 0, width, height);
    }
    drawAimCursor(width, height, time);
  }

  function drawEmpEffects(width, height, time, theme) {
    if (!state.emp.active && !state.emp.warningActive) return;
    ctx.save();
    ctx.textAlign = "center";
    if (state.emp.warningActive) {
      const progress = 1 - state.emp.getWarningRemaining() / state.emp.config.warningLead;
      ctx.globalAlpha = .25 + Math.sin(time * 10) * .12;
      ctx.strokeStyle = "#a9c5ff";
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(width * .06, height * .16, width * .88, height * .64);
      ctx.setLineDash([]);
      ctx.globalAlpha = .8;
      drawWarningBeacon(width * .94, height * .18, time, theme);
      ctx.fillStyle = "#a9c5ff";
      ctx.font = "10px monospace";
      ctx.fillText(`EMP APPROACHING · ${(state.emp.getWarningRemaining()).toFixed(1)}s`,
        width / 2, height * .75);
      ctx.globalAlpha = .45 + progress * .45;
      ctx.fillRect(width * .35, height * .77, width * .3 * progress, 2);
    } else {
      ctx.fillStyle = "rgba(74, 114, 255, .13)";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = `rgba(154, 189, 255, ${.06 + Math.sin(time * 13) * .025})`;
      for (let index = 0; index < 7; index += 1) {
        const offset = Math.sin(time * 11 + index * 2.4) * width * .018;
        const y = height * (.2 + index * .085);
        ctx.fillRect(offset, y, width * .62, 2);
        ctx.fillRect(width * .72 - offset, y + 3, width * .2, 1);
      }
      ctx.strokeStyle = "#9bbaff";
      ctx.shadowColor = "#6d96ff";
      ctx.shadowBlur = 8;
      ctx.lineWidth = 1.5;
      for (let arc = 0; arc < 4; arc += 1) {
        const startX = width * (.16 + arc * .22);
        const startY = height * (.2 + (arc % 2) * .45);
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        for (let segment = 1; segment <= 4; segment += 1) {
          const x = startX + segment * 7;
          const y = startY + Math.sin(time * 18 + arc + segment * 1.7) * 9;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = "#a9c5ff";
      ctx.textAlign = "center";
      ctx.font = "11px monospace";
      ctx.fillText("EMP DISTORTION // SWITCH LOCK", width / 2, height * .74);
    }
    ctx.restore();
  }

  function drawHeatSignature(source, x, y, theme) {
    const progress = source.progress / source.requiredProgress;
    const flash = source.flashRemaining / 0.65;
    const color = source.mapped ? theme.warm
      : source.lastQuality === "PERFECT" ? theme.accent : theme.secondary;
    const waveTime = source.animationTime;
    const glowRadius = 27 + flash * 12;

    ctx.save();
    const glow = ctx.createRadialGradient(x, y, 1, x, y, glowRadius);
    glow.addColorStop(0, source.mapped ? "rgba(255, 154, 87, .3)" : "rgba(98, 244, 227, .22)");
    glow.addColorStop(1, "rgba(8, 14, 20, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - glowRadius, y - glowRadius, glowRadius * 2, glowRadius * 2);

    for (let index = 0; index < 2; index += 1) {
      const phase = (waveTime * 0.8 + index * 0.5) % 1;
      ctx.beginPath();
      ctx.arc(x, y, 8 + phase * 25, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.globalAlpha = (1 - phase) * (0.25 + flash * 0.55);
      ctx.lineWidth = 1.2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 9;
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(x, y, 5 + flash * 2, 0, Math.PI * 2);
    ctx.fillStyle = source.mapped ? "rgba(255, 154, 87, .42)" : "rgba(98, 244, 227, .28)";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12 + flash * 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(x, y, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.strokeStyle = source.mapped ? theme.warm : color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.globalAlpha = 0.75;
    ctx.fillStyle = color;
    ctx.font = "7px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`HEAT ${Math.round(source.intensity * 100)}%`, x, y - 20);
    ctx.fillStyle = source.mapped ? theme.warm : "#d7eeee";
    ctx.fillText(source.mapped ? "MAPPED" : `TRACE ${source.progress}/${source.requiredProgress}`, x, y + 25);
    ctx.restore();
  }

  function drawAimCursor(width, height, time) {
    if (state.screen !== GAME_STATES.PLAYING || state.sensor.aimMode !== "mouse" || !state.pointer.inside) return;
    const x = Math.max(0, Math.min(width, state.pointer.x));
    const y = Math.max(0, Math.min(height, state.pointer.y));
    const radius = 7 + (Math.sin(time * 4) + 1) * 1.2;
    ctx.save();
    ctx.strokeStyle = "rgba(121, 255, 239, .9)";
    ctx.fillStyle = "rgba(121, 255, 239, .9)";
    ctx.lineWidth = 1;
    ctx.shadowColor = "#62f4e3";
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - radius - 5, y); ctx.lineTo(x - radius + 1, y);
    ctx.moveTo(x + radius - 1, y); ctx.lineTo(x + radius + 5, y);
    ctx.moveTo(x, y - radius - 5); ctx.lineTo(x, y - radius + 1);
    ctx.moveTo(x, y + radius - 1); ctx.lineTo(x, y + radius + 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDetectionBeam(x, y, angle, time) {
    const sensor = state.sensor;
    if (!sensor.active || state.emp.active) return;
    const beamLength = sensor.detectionBeamLength;
    const endX = x + Math.cos(angle) * beamLength;
    const endY = y + Math.sin(angle) * beamLength;
    const pulse = .65 + (Math.sin(time * 5) + 1) * .14;
    const beamWidth = 12 + Math.sin(time * 3.5) * 2;
    const normalX = -Math.sin(angle);
    const normalY = Math.cos(angle);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX + normalX * beamWidth, endY + normalY * beamWidth);
    ctx.lineTo(endX - normalX * beamWidth, endY - normalY * beamWidth);
    ctx.closePath();
    const cone = ctx.createLinearGradient(x, y, endX, endY);
    cone.addColorStop(0, "rgba(98, 244, 227, .13)");
    cone.addColorStop(.72, "rgba(72, 196, 220, .045)");
    cone.addColorStop(1, "rgba(255, 154, 87, .015)");
    ctx.fillStyle = cone;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = "rgba(255, 154, 87, .46)";
    ctx.lineWidth = 5;
    ctx.shadowColor = "#ff9a57";
    ctx.shadowBlur = 9;
    ctx.stroke();
    ctx.strokeStyle = `rgba(98, 244, 227, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.shadowColor = "#62f4e3";
    ctx.shadowBlur = 16;
    ctx.stroke();

    ctx.setLineDash([3, 10]);
    ctx.lineDashOffset = -time * 48;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = "rgba(198, 255, 247, .82)";
    ctx.lineWidth = 1;
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.setLineDash([]);

    const endpoint = 4 + (Math.sin(time * 6) + 1) * 2.5;
    ctx.beginPath();
    ctx.arc(endX, endY, endpoint, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 154, 87, .8)";
    ctx.lineWidth = 1;
    ctx.shadowColor = "#ff9a57";
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.restore();
  }

  function drawSensor(width, height, time) {
    const sensor = state.sensor;
    const centerX = sensor.x * width;
    const centerY = sensor.y * height;
    const directionX = Math.cos(sensor.angle);
    const directionY = Math.sin(sensor.angle);
    const lensX = centerX + directionX * sensor.width * .55;
    const lensY = centerY + directionY * sensor.width * .55;
    const glowPulse = .72 + (Math.sin(time * 3.4) + 1) * .14;

    drawDetectionBeam(lensX, lensY, sensor.angle, time);
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(sensor.angle);
    const bodyWidth = sensor.width;
    const bodyHeight = sensor.height;

    const metal = ctx.createLinearGradient(0, -bodyHeight / 2, 0, bodyHeight / 2);
    metal.addColorStop(0, "#70868e");
    metal.addColorStop(.22, "#243a45");
    metal.addColorStop(.55, "#111f29");
    metal.addColorStop(1, "#526a74");
    ctx.beginPath();
    ctx.roundRect(-bodyWidth * .55, -bodyHeight / 2, bodyWidth * .86, bodyHeight, bodyHeight * .25);
    ctx.fillStyle = metal;
    ctx.fill();
    ctx.strokeStyle = "rgba(180, 218, 222, .68)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "rgba(5, 14, 20, .84)";
    ctx.fillRect(-bodyWidth * .3, -bodyHeight * .3, bodyWidth * .35, bodyHeight * .6);
    ctx.strokeStyle = "rgba(122, 160, 169, .6)";
    ctx.strokeRect(-bodyWidth * .3, -bodyHeight * .3, bodyWidth * .35, bodyHeight * .6);
    ctx.beginPath();
    ctx.moveTo(-bodyWidth * .18, -bodyHeight * .22);
    ctx.lineTo(-bodyWidth * .04, 0);
    ctx.lineTo(-bodyWidth * .18, bodyHeight * .22);
    ctx.strokeStyle = sensor.active ? "#ff9a57" : "rgba(255, 154, 87, .72)";
    ctx.lineWidth = 1.6;
    ctx.shadowColor = "#ff9a57";
    ctx.shadowBlur = sensor.active ? 9 : 4;
    ctx.stroke();
    ctx.shadowBlur = 0;

    for (let index = 0; index < 3; index += 1) {
      ctx.beginPath();
      ctx.arc(-bodyWidth * .42 + index * 4, bodyHeight * .35, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = index === Math.floor(time * 3) % 3 ? "#62f4e3" : "rgba(98, 244, 227, .26)";
      ctx.shadowColor = "#62f4e3";
      ctx.shadowBlur = sensor.active ? 7 : 2;
      ctx.fill();
    }

    const lensRadius = bodyHeight * .39;
    const lensGlow = ctx.createRadialGradient(bodyWidth * .34, 0, 1, bodyWidth * .34, 0, lensRadius * 2.4);
    lensGlow.addColorStop(0, `rgba(98, 244, 227, ${sensor.active ? .9 : .5})`);
    lensGlow.addColorStop(.45, "rgba(49, 171, 196, .6)");
    lensGlow.addColorStop(1, "rgba(35, 117, 153, 0)");
    ctx.fillStyle = lensGlow;
    ctx.beginPath();
    ctx.arc(bodyWidth * .34, 0, lensRadius * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bodyWidth * .34, 0, lensRadius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(102, 248, 239, .72)";
    ctx.fill();
    ctx.strokeStyle = "#b4fff7";
    ctx.lineWidth = 1.3;
    ctx.shadowColor = "#62f4e3";
    ctx.shadowBlur = sensor.active ? 15 : 8 * glowPulse;
    ctx.stroke();

    ctx.fillStyle = "#d9fff8";
    ctx.globalAlpha = .7 + Math.sin(time * 7) * .2;
    ctx.beginPath();
    ctx.arc(bodyWidth * .37, -lensRadius * .25, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function render(timestamp) {
    const { width, height } = state.dimensions;
    const time = timestamp / 1000;
    ctx.clearRect(0, 0, width, height);
    drawBackground(width, height, time);
    if (state.screen === GAME_STATES.PLAYING || state.screen === GAME_STATES.PAUSED
      || state.screen === GAME_STATES.LEVEL_COMPLETED || state.screen === GAME_STATES.GAME_OVER
      || state.screen === GAME_STATES.VICTORY) {
      drawGameplay(width, height, time);
    }
    requestAnimationFrame(render);
  }

  function gameLoop(timestamp) {
    if (!state.lastFrame) state.lastFrame = timestamp;
    const dt = Math.min((timestamp - state.lastFrame) / 1000, 0.05);
    state.lastFrame = timestamp;
    update(dt);
    requestAnimationFrame(gameLoop);
  }

  const inputManager = new InputManager();
  elements.tutorialNext.addEventListener("click", () => {
    if (state.tutorialStep < TRAINING_TUTORIAL.length - 1) {
      state.tutorialStep += 1;
      updateTrainingTutorial();
      return;
    }
    state.tutorialDismissed = true;
    elements.trainingTutorial.hidden = true;
  });
  elements.tutorialDismiss.addEventListener("click", () => {
    state.tutorialDismissed = true;
    elements.trainingTutorial.hidden = true;
  });
  document.querySelector("#startButton").addEventListener("click", () => startLevel(0));
  document.querySelector("#levelSelectButton").addEventListener("click", () => {
    renderLevelList();
    setScreen(GAME_STATES.LEVEL_SELECT);
  });
  document.querySelector("#backFromLevels").addEventListener("click", () => setScreen(GAME_STATES.MAIN_MENU));
  document.querySelector("#howToPlayButton").addEventListener("click", () => setScreen(GAME_STATES.HOW_TO_PLAY));
  document.querySelector("#backFromHowToPlay").addEventListener("click", () => setScreen(GAME_STATES.MAIN_MENU));
  document.querySelector("#settingsButton").addEventListener("click", () => setScreen(GAME_STATES.SETTINGS));
  document.querySelector("#backFromSettings").addEventListener("click", () => setScreen(GAME_STATES.MAIN_MENU));
  elements.musicToggle.addEventListener("click", () => {
    settings.musicEnabled = !settings.musicEnabled;
    saveSettings();
    updateSettingsUI();
    soundManager.syncMusic(state.screen === GAME_STATES.PLAYING);
  });
  elements.effectsToggle.addEventListener("click", () => {
    settings.effectsEnabled = !settings.effectsEnabled;
    saveSettings();
    updateSettingsUI();
  });
  elements.volumeSlider.addEventListener("input", () => {
    settings.masterVolume = Number(elements.volumeSlider.value);
    saveSettings();
    updateSettingsUI();
    soundManager.syncMusic(state.screen === GAME_STATES.PLAYING);
  });
  elements.resetProgressButton.addEventListener("click", resetSavedProgress);
  document.querySelector("#pauseButton").addEventListener("click", () => {
    inputManager.clearHeld();
    setScreen(GAME_STATES.PAUSED);
  });
  document.querySelector("#resumeButton").addEventListener("click", () => {
    inputManager.clearHeld();
    setScreen(GAME_STATES.PLAYING);
  });
  document.querySelector("#pauseMenuButton").addEventListener("click", () => {
    inputManager.clearHeld();
    setScreen(GAME_STATES.MAIN_MENU);
  });
  elements.resultReplayButton.addEventListener("click", () => startLevel(state.levelIndex));
  elements.resultMenuButton.addEventListener("click", () => setScreen(GAME_STATES.MAIN_MENU));

  resizeCanvas();
  updateSettingsUI();
  setScreen(GAME_STATES.MAIN_MENU);
  requestAnimationFrame(gameLoop);
  requestAnimationFrame(render);
})();
