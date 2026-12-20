/* ============================================================
   FERNODE — homepage interactive previews
   ------------------------------------------------------------
   Drives the two working product previews on index.html:
     1. Hero app preview — server switcher, stats, console tail
        and start / stop control.
     2. Server Tool showcase — per-server state, power controls,
        Overview stats and chart, Console commands, Backups and
        Modrinth add-on search.

   Everything runs on local sample data in the browser. Nothing
   here touches the network. All copy is rendered as English
   source text so i18n-th.js can translate it like the rest of
   the page.
   ============================================================ */

(function () {
  'use strict';

  /* ------------------------------------------------------------ shared helpers */

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function svgIcon(id, className) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', className || 'icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }

  /* Raw English cache: the Thai translator rewrites DOM text/attributes in
     place, so comparing against the DOM would re-write English on every
     render. Track the value we last wrote instead. */
  function setText(node, text) {
    if (!node) return;
    const value = String(text);
    if (node.__ferRawText === value) return;
    node.__ferRawText = value;
    node.textContent = value;
  }

  function setAttr(node, name, value) {
    if (!node) return;
    const next = String(value);
    const cache = node.__ferRawAttrs || (node.__ferRawAttrs = {});
    if (cache[name] === next) return;
    cache[name] = next;
    node.setAttribute(name, next);
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function clockTime(date) {
    return pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function clockSeconds(date) {
    return pad2(date.getHours()) + ':' + pad2(date.getMinutes()) + ':' + pad2(date.getSeconds());
  }

  function dateStamp(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function notify(message) {
    if (typeof window.toast === 'function') window.toast(message);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function phaseLabel(phase) {
    if (phase === 'online') return 'Online';
    if (phase === 'offline') return 'Offline';
    if (phase === 'starting') return 'Starting…';
    if (phase === 'stopping') return 'Stopping…';
    if (phase === 'restarting') return 'Restarting…';
    return phase;
  }

  function phaseDotClass(phase) {
    if (phase === 'online') return 'status-dot is-online';
    if (phase === 'offline') return 'status-dot';
    return 'status-dot is-' + phase;
  }

  function applyStatusBadge(badge, phase) {
    if (!badge) return;
    badge.className = 'status-badge is-' + phase;
    const label = badge.lastElementChild;
    if (label && label !== badge) setText(label, phaseLabel(phase));
  }

  /* ------------------------------------------------------------ hero preview */

  const HERO_ORDER = ['survival', 'creative', 'fabric'];

  const HERO_SERVERS = {
    survival: {
      name: 'Survival SMP',
      meta: 'Paper 1.21.4 · Java 21 · Port 25565',
      phase: 'online',
      cpu: '18%',
      mem: '3.2 / 8 GB',
      tps: '20.0',
      players: '14 / 40 players',
      backup: 'Backup · 12:42',
      loader: 'Loaded 3 FerNode plugins',
      sparkCpu: [24, 22, 25, 18, 20, 13, 16, 11, 15, 10, 12],
      sparkMem: [20, 19, 21, 18, 19, 17, 16, 18, 16, 15, 16],
      logs: [
        { time: '[12:42:08]', text: 'Starting minecraft server version 1.21.4' },
        { time: '[12:42:11]', text: 'Loaded 3 FerNode plugins' },
        { time: '[12:42:14]', text: 'Done (2.841s)! For help, type "help"' }
      ]
    },
    creative: {
      name: 'Creative Studio',
      meta: 'Paper 1.21.4 · Java 21 · Port 25566',
      phase: 'online',
      cpu: '9%',
      mem: '2.1 / 6 GB',
      tps: '20.0',
      players: '3 / 30 players',
      backup: 'Backup · 11:08',
      loader: 'Loaded 3 FerNode plugins',
      sparkCpu: [20, 22, 24, 21, 19, 20, 18, 17, 19, 16, 18],
      sparkMem: [22, 21, 23, 22, 21, 20, 21, 20, 19, 20, 20],
      logs: [
        { time: '[11:08:03]', text: 'Starting minecraft server version 1.21.4' },
        { time: '[11:08:06]', text: 'Loaded 3 FerNode plugins' },
        { time: '[11:08:09]', text: 'Done (1.912s)! For help, type "help"' }
      ]
    },
    fabric: {
      name: 'Fabric Lab',
      meta: 'Fabric 1.21.4 · Java 21 · Port 25567',
      phase: 'offline',
      cpu: '6%',
      mem: '1.4 / 4 GB',
      tps: '20.0',
      players: '0 / 20 players',
      backup: 'Backup · 22:04',
      loader: 'Loaded 4 Fabric mods',
      sparkCpu: [22, 24, 23, 25, 24, 22, 21, 23, 22, 24, 23],
      sparkMem: [18, 19, 20, 19, 21, 20, 19, 20, 18, 19, 20],
      logs: [
        { time: '[22:04:05]', text: 'Stopping the server' },
        { time: '[22:04:07]', text: 'Saving worlds' },
        { time: '[22:04:08]', text: 'Server stopped.' }
      ]
    }
  };

  function initHero() {
    const app = $('[data-hero-app]');
    if (!app) return;

    const servers = {};
    HERO_ORDER.forEach((id) => {
      servers[id] = Object.assign({}, HERO_SERVERS[id], { id });
    });

    const refs = {
      buttons: $$('[data-hero-server]', app),
      running: $('[data-hero-running]', app),
      name: $('[data-hero-name]', app),
      meta: $('[data-hero-meta]', app),
      status: $('[data-hero-status]', app),
      cpu: $('[data-hero-stat="cpu"]', app),
      mem: $('[data-hero-stat="mem"]', app),
      tps: $('[data-hero-stat="tps"]', app),
      players: $('[data-hero-players]', app),
      sparkCpu: $('[data-hero-spark="cpu"]', app),
      sparkMem: $('[data-hero-spark="mem"]', app),
      log: $('[data-hero-log]', app),
      backup: $('[data-hero-backup]', app),
      power: $('[data-hero-power]', app),
      powerIcon: $('[data-hero-power-icon]', app),
      powerLabel: $('[data-hero-power-label]', app)
    };

    let active = 'survival';

    const FLAT_POINTS = '0,29 12,29 24,29 36,29 48,29 60,29 72,29 84,29 96,29 108,29 120,29';
    const toPoints = (values) => values.map((value, index) => (index * 12) + ',' + value).join(' ');

    const renderLog = (server) => {
      if (!refs.log) return;
      const fragment = document.createDocumentFragment();
      server.logs.slice(-3).forEach((entry) => {
        const line = el('p', entry.cls || '');
        line.appendChild(el('span', '', entry.time));
        line.appendChild(document.createTextNode(' ' + entry.text));
        fragment.appendChild(line);
      });
      refs.log.replaceChildren(fragment);
    };

    const render = () => {
      const server = servers[active];
      const phase = server.phase;
      const online = phase === 'online';

      refs.buttons.forEach((button) => {
        const id = button.dataset.heroServer;
        const entry = servers[id];
        if (!entry) return;
        const selected = id === active;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', String(selected));
        const dot = $('[data-server-dot]', button);
        if (dot) dot.className = phaseDotClass(entry.phase);
      });

      const running = HERO_ORDER.filter((id) => servers[id].phase === 'online').length;
      setText(refs.running, running + ' running');

      setText(refs.name, server.name);
      setText(refs.meta, server.meta);
      applyStatusBadge(refs.status, phase);

      setText(refs.cpu, online ? server.cpu : '—');
      setText(refs.mem, online ? server.mem : '—');
      setText(refs.tps, online ? server.tps : '—');
      setText(refs.players, online ? server.players : phaseLabel(phase));

      setAttr(refs.sparkCpu, 'points', online ? toPoints(server.sparkCpu) : FLAT_POINTS);
      setAttr(refs.sparkMem, 'points', online ? toPoints(server.sparkMem) : FLAT_POINTS);
      app.classList.toggle('is-offline', !online);

      renderLog(server);
      setText(refs.backup, server.backup);

      const busy = phase === 'starting' || phase === 'stopping';
      if (refs.power) refs.power.disabled = busy;
      if (refs.power) refs.power.classList.toggle('is-start', phase === 'offline');
      setAttr(refs.powerIcon, 'href', (phase === 'offline' || phase === 'starting') ? '#i-play' : '#i-stop');
      setText(refs.powerLabel, online ? 'Stop' : phase === 'offline' ? 'Start' : phaseLabel(phase));
    };

    const timedLogs = (texts) => {
      const now = Date.now();
      const count = texts.length;
      return texts.map((text, index) => ({
        time: '[' + clockSeconds(new Date(now - (count - 1 - index) * 2000)) + ']',
        text
      }));
    };

    const finishPower = (server) => {
      if (server.phase === 'stopping') {
        server.phase = 'offline';
        server.logs = timedLogs(['Stopping the server', 'Saving worlds', 'Server stopped.']);
        notify('Server stopped · ' + server.name);
      } else if (server.phase === 'starting') {
        server.phase = 'online';
        server.logs = timedLogs(['Starting minecraft server version 1.21.4', server.loader, 'Done (2.841s)! For help, type "help"']);
        notify('Server started · ' + server.name);
      }
      render();
    };

    const togglePower = () => {
      const server = servers[active];
      if (server.phase === 'online') {
        server.phase = 'stopping';
        render();
        window.setTimeout(() => finishPower(server), REDUCED_MOTION ? 140 : 700);
      } else if (server.phase === 'offline') {
        server.phase = 'starting';
        render();
        window.setTimeout(() => finishPower(server), REDUCED_MOTION ? 140 : 900);
      }
    };

    refs.buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.heroServer;
        if (id && servers[id] && id !== active) {
          active = id;
          render();
        }
      });
    });

    if (refs.power) refs.power.addEventListener('click', togglePower);

    render();
  }

  /* ------------------------------------------------------------ showcase data */

  const SHOWCASE_ORDER = ['survival', 'creative', 'fabric'];

  const SHOWCASE_SERVERS = {
    survival: {
      id: 'survival',
      name: 'Survival SMP',
      slug: 'Survival-SMP',
      meta: 'Paper 1.21.4 · Java 21 · Port 25565',
      startedWith: 'Java 21 · Port 25565',
      loaderLine: 'Loaded 3 FerNode plugins',
      phase: 'online',
      uptimeBase: 14 * 3600 + 32 * 60,
      cpu: 18,
      memUsed: 3.2,
      memTotal: 8,
      tps: '20.0',
      players: 14,
      maxPlayers: 40,
      backups: [
        { name: 'Survival-SMP-2026-12-18-1242', size: '412 MB', date: '2026-12-18 12:42', tag: 'latest' },
        { name: 'Survival-SMP-2026-12-17-0300', size: '408 MB', date: '2026-12-17 03:00', tag: 'auto' },
        { name: 'Survival-SMP-2026-12-16-1940', size: '401 MB', date: '2026-12-16 19:40', tag: 'manual' }
      ],
      activity: [
        { text: 'Backup created', detail: 'Survival-SMP-2026-12-18-1242 · 412 MB', time: '12:42' },
        { text: 'Player joined', detail: 'Nova', time: '12:31' },
        { text: 'Command run', detail: '/save-all', time: '11:58' }
      ],
      logs: [
        { time: '12:42:08', text: 'Starting minecraft server version 1.21.4' },
        { time: '12:42:11', text: 'Loaded 3 FerNode plugins' },
        { time: '12:42:14', text: 'Done (2.841s)! For help, type "help"' },
        { time: '12:42:20', text: 'Alex joined the game' },
        { time: '12:42:26', text: 'Nova joined the game' },
        { time: '12:42:58', text: 'Saved the world to Survival-SMP-2026-12-18-1242' }
      ]
    },
    creative: {
      id: 'creative',
      name: 'Creative Studio',
      slug: 'Creative-Studio',
      meta: 'Paper 1.21.4 · Java 21 · Port 25566',
      startedWith: 'Java 21 · Port 25566',
      loaderLine: 'Loaded 3 FerNode plugins',
      phase: 'online',
      uptimeBase: 5 * 3600 + 8 * 60,
      cpu: 9,
      memUsed: 2.1,
      memTotal: 6,
      tps: '20.0',
      players: 3,
      maxPlayers: 30,
      backups: [
        { name: 'Creative-Studio-2026-12-18-1108', size: '286 MB', date: '2026-12-18 11:08', tag: 'latest' },
        { name: 'Creative-Studio-2026-12-17-0900', size: '281 MB', date: '2026-12-17 09:00', tag: 'auto' }
      ],
      activity: [
        { text: 'Backup created', detail: 'Creative-Studio-2026-12-18-1108 · 286 MB', time: '11:08' },
        { text: 'Player joined', detail: 'Fern', time: '10:14' },
        { text: 'Server started', detail: 'Java 21 · Port 25566', time: '08:02' }
      ],
      logs: [
        { time: '11:08:03', text: 'Starting minecraft server version 1.21.4' },
        { time: '11:08:06', text: 'Loaded 3 FerNode plugins' },
        { time: '11:08:09', text: 'Done (1.912s)! For help, type "help"' },
        { time: '11:08:15', text: 'Fern joined the game' },
        { time: '11:08:40', text: 'Saved the world to Creative-Studio-2026-12-18-1108' }
      ]
    },
    fabric: {
      id: 'fabric',
      name: 'Fabric Lab',
      slug: 'Fabric-Lab',
      meta: 'Fabric 1.21.4 · Java 21 · Port 25567',
      startedWith: 'Java 21 · Port 25567',
      loaderLine: 'Loaded 4 Fabric mods',
      phase: 'offline',
      uptimeBase: 0,
      cpu: 6,
      memUsed: 1.4,
      memTotal: 4,
      tps: '20.0',
      players: 0,
      maxPlayers: 20,
      backups: [
        { name: 'Fabric-Lab-2026-12-17-2204', size: '194 MB', date: '2026-12-17 22:04', tag: 'latest' }
      ],
      activity: [
        { text: 'Server stopped', detail: 'World saved', time: '22:04' },
        { text: 'Backup created', detail: 'Fabric-Lab-2026-12-17-2204 · 194 MB', time: '22:04' },
        { text: 'Server started', detail: 'Java 21 · Port 25567', time: '20:40' }
      ],
      logs: [
        { time: '22:04:02', text: 'Saved the world to Fabric-Lab-2026-12-17-2204' },
        { time: '22:04:05', text: 'Stopping the server' },
        { time: '22:04:07', text: 'Saving worlds' },
        { time: '22:04:08', text: 'Server stopped.' }
      ]
    }
  };

  const ADDONS = [
    { id: 'essentialsx', name: 'EssentialsX', type: 'Plugin', version: '2.21.0', meta: 'Plugin · 2.21.0 · 2.4M downloads', icon: 'i-box', tags: 'utility economy spawn home commands' },
    { id: 'luckperms', name: 'LuckPerms', type: 'Plugin', version: '5.4.140', meta: 'Plugin · 5.4.140 · 38M downloads', icon: 'i-shield', tags: 'utility permissions ranks groups' },
    { id: 'worldedit', name: 'WorldEdit', type: 'Plugin', version: '7.3.0', meta: 'Plugin · 7.3.0 · 42M downloads', icon: 'i-tree', tags: 'building edit schematics' },
    { id: 'chunky', name: 'Chunky', type: 'Plugin', version: '1.4.36', meta: 'Plugin · 1.4.36 · 8.2M downloads', icon: 'i-layers', tags: 'utility pregen chunks performance' },
    { id: 'spark', name: 'spark', type: 'Plugin', version: '1.10.119', meta: 'Plugin · 1.10.119 · 12M downloads', icon: 'i-pulse', tags: 'utility profiler performance tps lag' },
    { id: 'fabric-api', name: 'Fabric API', type: 'Mod', version: '0.110.0', meta: 'Mod · 0.110.0 · 96M downloads', icon: 'i-code', tags: 'library mod fabric core' }
  ];

  const ROSTER = ['Alex', 'Nova', 'Kai', 'Mika', 'Fern', 'Pixel', 'Luna', 'Orion', 'Sage', 'Rin', 'Theo', 'Ivy', 'Zed', 'Echo'];

  const RANGE_CONFIG = {
    '1h': { seed: 11, wave: 1.4, cpuVol: 6, memVol: 2.2, cpuSpikes: [], memSpikes: [], labels: ['−60m', '−30m'] },
    '6h': { seed: 53, wave: 2.1, cpuVol: 9, memVol: 3.6, cpuSpikes: [{ at: 15, amp: 16 }], memSpikes: [{ at: 15, amp: 3 }], labels: ['−6h', '−3h'] },
    '24h': { seed: 97, wave: 2.8, cpuVol: 12, memVol: 5.5, cpuSpikes: [{ at: 7, amp: 14 }, { at: 16, amp: 30 }], memSpikes: [{ at: 16, amp: 6 }], labels: ['−24h', '−12h'] }
  };

  const OFFLINE_COPY = {
    offline: ['Server offline', 'Start it to collect metrics.'],
    starting: ['Server starting', 'Metrics resume when it is online.'],
    stopping: ['Server stopping', 'Metrics pause while it shuts down.'],
    restarting: ['Server restarting', 'Metrics resume when it is back.']
  };

  const BACKUP_TAGS = {
    latest: 'Latest',
    auto: 'Auto',
    manual: 'Manual',
    new: 'New',
    pending: 'Pending'
  };

  function seeded(seed) {
    let state = (seed >>> 0) || 1;
    return function () {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function buildSeries(server, serverIndex, range) {
    const config = RANGE_CONFIG[range];
    const random = seeded(311 + serverIndex * 53 + config.seed);
    const cpuBase = server.cpu;
    const memBase = (server.memUsed / server.memTotal) * 100;
    const amplitude = serverIndex === 0 ? 1 : serverIndex === 1 ? 0.62 : 0.45;
    const points = [];

    for (let i = 0; i < 24; i += 1) {
      const t = i / 23;
      const wave = Math.sin(t * Math.PI * 2 * config.wave + serverIndex * 1.3) * (config.cpuVol * 0.28);
      const noise = (random() - 0.5) * config.cpuVol * 0.62;
      const memWave = Math.sin(t * Math.PI * 2 * (config.wave * 0.6) + serverIndex * 0.9 + 0.8) * (config.memVol * 0.42);
      const memNoise = (random() - 0.5) * config.memVol * 0.5;
      let cpuSpike = 0;
      let memSpike = 0;

      config.cpuSpikes.forEach((spike) => {
        const distance = i - spike.at - serverIndex * 0.6;
        cpuSpike += spike.amp * amplitude * Math.exp(-(distance * distance) / 2.6);
      });
      config.memSpikes.forEach((spike) => {
        const distance = i - spike.at - serverIndex * 0.6;
        memSpike += spike.amp * amplitude * Math.exp(-(distance * distance) / 3.2);
      });

      let cpu = cpuBase + wave + noise + cpuSpike - (range === '24h' ? 2.5 : 0);
      let mem = memBase + memWave + memNoise + memSpike;

      if (i === 23) {
        cpu = cpuBase;
        mem = memBase;
      }

      points.push({
        cpu: Math.round(clamp(cpu, 2, 96) * 10) / 10,
        mem: Math.round(clamp(mem, 6, 94) * 10) / 10
      });
    }

    return points;
  }

  function chartPolyline(points, key) {
    return points.map((point, index) => {
      const x = (index / (points.length - 1)) * 640;
      const y = 166 - (point[key] / 100) * 152;
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
  }

  /* ------------------------------------------------------------ showcase controller */

  function initShowcase() {
    const root = $('[data-showcase]');
    if (!root) return;

    const refs = {
      serverButtons: $$('[data-showcase-server]', root),
      name: $('[data-showcase-name]', root),
      meta: $('[data-showcase-meta]', root),
      status: $('[data-showcase-status]', root),
      power: {
        start: $('[data-power="start"]', root),
        restart: $('[data-power="restart"]', root),
        stop: $('[data-power="stop"]', root)
      },
      tabs: $$('[data-tab]', root),
      panels: $$('[data-panel]', root),
      statCpu: $('[data-showcase-stat="cpu"]', root),
      statMem: $('[data-showcase-stat="mem"]', root),
      statTps: $('[data-showcase-stat="tps"]', root),
      statPlayers: $('[data-showcase-stat="players"]', root),
      statUptime: $('[data-showcase-stat="uptime"]', root),
      meterCpu: $('[data-showcase-meter="cpu"]', root),
      meterMem: $('[data-showcase-meter="mem"]', root),
      chartCard: $('.chart-card', root),
      chartCpu: $('[data-chart-cpu]', root),
      chartMem: $('[data-chart-mem]', root),
      chartFill: $('[data-chart-fill]', root),
      chartOffline: $('[data-chart-offline]', root),
      chartX: $$('.chart-x span', root),
      ranges: $$('[data-range]', root),
      latestBackup: $('[data-latest-backup]', root),
      latestBackupMeta: $('[data-latest-backup-meta]', root),
      activityList: $('[data-activity-list]', root),
      consoleTarget: $('[data-console-target]', root),
      consoleOutput: $('[data-console-output]', root),
      consoleForm: $('[data-console-form]', root),
      consoleInput: $('[data-console-input]', root),
      consoleSend: $('[data-console-send]', root),
      suggestionButtons: $$('[data-command]', root),
      backupCreate: $('[data-backup-create]', root),
      backupCreateLabel: $('[data-backup-create-label]', root),
      backupList: $('[data-backup-list]', root),
      modrinthForm: $('[data-modrinth-form]', root),
      modrinthSearch: $('[data-modrinth-search]', root),
      modrinthList: $('[data-modrinth-list]', root),
      modrinthEmpty: $('[data-modrinth-empty]', root),
      modrinthClear: $('[data-modrinth-clear]', root)
    };

    const servers = {};
    SHOWCASE_ORDER.forEach((id, index) => {
      const source = SHOWCASE_SERVERS[id];
      const server = Object.assign({}, source);
      server.index = index;
      server.backups = source.backups.map((backup) => Object.assign({}, backup));
      server.activity = source.activity.map((item) => Object.assign({}, item));
      server.logs = source.logs.map((line) => Object.assign({}, line));
      server.installed = new Set();
      server.installing = new Set();
      server.query = '';
      server.backupBusy = false;
      server.powerTimer = null;
      server.startedAt = source.phase === 'online' ? Date.now() - source.uptimeBase * 1000 : 0;
      server.series = {};
      Object.keys(RANGE_CONFIG).forEach((range) => {
        server.series[range] = buildSeries(server, index, range);
      });
      servers[id] = server;
    });

    let activeServer = 'survival';
    let activeTab = 'overview';
    let activeRange = '1h';

    const current = () => servers[activeServer];
    const isOnline = (server) => server.phase === 'online';

    const uptimeSeconds = (server) => {
      if (!isOnline(server) || !server.startedAt) return 0;
      return Math.max(0, Math.floor((Date.now() - server.startedAt) / 1000));
    };

    const formatUptime = (totalSeconds) => {
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      if (hours > 0) return hours + 'h ' + pad2(minutes) + 'm';
      return minutes + 'm';
    };

    const appendLog = (server, entries) => {
      const list = Array.isArray(entries) ? entries : [entries];
      list.forEach((entry) => {
        if (entry && typeof entry === 'object') {
          server.logs.push({ time: entry.time || clockSeconds(new Date()), text: entry.text, cls: entry.cls || '' });
        } else {
          server.logs.push({ time: clockSeconds(new Date()), text: String(entry), cls: '' });
        }
      });
      if (server.logs.length > 120) server.logs.splice(0, server.logs.length - 120);
    };

    const pushActivity = (server, text, detail) => {
      server.activity.unshift({ text, detail, time: clockTime(new Date()) });
      if (server.activity.length > 4) server.activity.pop();
    };

    /* ---------- render: sidebar + header + power */

    const renderSidebar = () => {
      refs.serverButtons.forEach((button) => {
        const id = button.dataset.showcaseServer;
        const server = servers[id];
        if (!server) return;
        const selected = id === activeServer;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', String(selected));
        const dot = $('[data-server-dot]', button);
        if (dot) dot.className = phaseDotClass(server.phase);
      });
    };

    const renderHead = () => {
      const server = current();
      setText(refs.name, server.name);
      setText(refs.meta, server.meta);
      applyStatusBadge(refs.status, server.phase);
    };

    const renderPower = () => {
      const phase = current().phase;
      const online = phase === 'online';
      const offline = phase === 'offline';
      if (refs.power.start) refs.power.start.disabled = !offline;
      if (refs.power.restart) refs.power.restart.disabled = !online;
      if (refs.power.stop) refs.power.stop.disabled = !online;
      if (refs.power.start) refs.power.start.classList.toggle('is-busy', phase === 'starting');
      if (refs.power.restart) refs.power.restart.classList.toggle('is-busy', phase === 'restarting');
      if (refs.power.stop) refs.power.stop.classList.toggle('is-busy', phase === 'stopping');
    };

    /* ---------- render: overview stats + chart */

    const renderStats = () => {
      const server = current();
      const online = isOnline(server);
      const memPct = Math.round((server.memUsed / server.memTotal) * 100);

      setText(refs.statCpu, online ? server.cpu + '%' : '—');
      setText(refs.statMem, online ? server.memUsed + ' / ' + server.memTotal + ' GB' : '—');
      setText(refs.statTps, online ? server.tps : '—');
      setText(refs.statPlayers, online ? server.players + ' / ' + server.maxPlayers : '—');
      setText(refs.statUptime, online ? formatUptime(uptimeSeconds(server)) : '—');

      if (refs.meterCpu) refs.meterCpu.style.width = (online ? server.cpu : 0) + '%';
      if (refs.meterMem) refs.meterMem.style.width = (online ? memPct : 0) + '%';
    };

    const renderRange = () => {
      refs.ranges.forEach((button) => {
        const active = button.dataset.range === activeRange;
        button.setAttribute('aria-pressed', String(active));
        button.classList.toggle('is-active', active);
      });
    };

    const renderChart = () => {
      const server = current();
      const series = server.series[activeRange];
      const cpuPoints = chartPolyline(series, 'cpu');
      const memPoints = chartPolyline(series, 'mem');

      setAttr(refs.chartCpu, 'points', cpuPoints);
      setAttr(refs.chartMem, 'points', memPoints);
      setAttr(refs.chartFill, 'points', '0,166 ' + cpuPoints + ' 640,166');

      const online = isOnline(server);
      if (refs.chartCard) refs.chartCard.classList.toggle('is-offline', !online);
      if (refs.chartOffline) {
        refs.chartOffline.hidden = online;
        const copy = OFFLINE_COPY[server.phase];
        if (copy) {
          setText($('strong', refs.chartOffline), copy[0]);
          setText($('span', refs.chartOffline), copy[1]);
        }
      }

      const labels = RANGE_CONFIG[activeRange].labels;
      if (refs.chartX.length >= 3) {
        setText(refs.chartX[0], labels[0]);
        setText(refs.chartX[1], labels[1]);
        setText(refs.chartX[2], 'Now');
      }
    };

    const renderSideCards = () => {
      const server = current();
      const latest = server.backups.find((backup) => !backup.creating) || null;

      if (latest) {
        setText(refs.latestBackup, latest.name);
        setText(refs.latestBackupMeta, latest.size + ' · ' + latest.date);
      } else {
        setText(refs.latestBackup, 'No backups yet');
        setText(refs.latestBackupMeta, 'Create your first snapshot above');
      }

      if (!refs.activityList) return;
      const fragment = document.createDocumentFragment();
      server.activity.forEach((item) => {
        const row = el('li');
        const dot = el('i', 'activity-dot');
        dot.setAttribute('aria-hidden', 'true');
        row.appendChild(dot);
        const body = el('span', 'activity-text', item.text);
        body.appendChild(el('small', '', item.detail));
        row.appendChild(body);
        row.appendChild(el('time', '', item.time));
        fragment.appendChild(row);
      });
      refs.activityList.replaceChildren(fragment);
    };

    /* ---------- render: console */

    const renderConsole = () => {
      if (!refs.consoleOutput) return;
      const server = current();
      const fragment = document.createDocumentFragment();
      server.logs.forEach((entry) => {
        const line = el('p', 'console-line' + (entry.cls ? ' ' + entry.cls : ''));
        line.appendChild(el('span', 'console-time', '[' + entry.time + ']'));
        line.appendChild(document.createTextNode(entry.text));
        fragment.appendChild(line);
      });
      refs.consoleOutput.replaceChildren(fragment);
      refs.consoleOutput.scrollTop = refs.consoleOutput.scrollHeight;
    };

    const renderConsoleState = () => {
      const server = current();
      const online = isOnline(server);

      setText(refs.consoleTarget, server.name);

      if (refs.consoleInput) {
        refs.consoleInput.disabled = !online;
        setAttr(refs.consoleInput, 'placeholder', online ? 'Type a command — try help or tps' : 'Start the server to run commands');
      }
      if (refs.consoleSend) refs.consoleSend.disabled = !online;
      refs.suggestionButtons.forEach((button) => { button.disabled = !online; });
    };

    /* ---------- render: backups */

    const renderBackups = () => {
      const server = current();
      if (refs.backupCreate) {
        refs.backupCreate.disabled = server.backupBusy;
        refs.backupCreate.classList.toggle('is-busy', server.backupBusy);
      }
      setText(refs.backupCreateLabel, server.backupBusy ? 'Creating backup…' : 'Create backup');

      if (!refs.backupList) return;
      const fragment = document.createDocumentFragment();
      server.backups.forEach((backup) => {
        const item = el('div', 'backup-item' + (backup.creating ? ' is-creating' : '') + (backup.tag === 'new' ? ' is-new' : ''));
        const icon = el('span', 'backup-icon');
        icon.appendChild(svgIcon(backup.creating ? 'i-refresh' : 'i-database'));
        item.appendChild(icon);
        const copy = el('span', 'backup-copy');
        copy.appendChild(el('strong', '', backup.creating ? 'Creating backup…' : backup.name));
        copy.appendChild(el('small', '', backup.creating ? 'Snapshot in progress' : backup.size + ' · ' + backup.date));
        item.appendChild(copy);
        item.appendChild(el('span', 'backup-tag', BACKUP_TAGS[backup.tag] || 'Manual'));
        fragment.appendChild(item);
      });
      refs.backupList.replaceChildren(fragment);
    };

    /* ---------- render: modrinth */

    const filteredAddons = (server) => {
      const query = (server.query || '').trim().toLowerCase();
      if (!query) return ADDONS;
      return ADDONS.filter((addon) => {
        const haystack = [addon.name, addon.type, addon.version, addon.tags, addon.meta].join(' ').toLowerCase();
        return haystack.indexOf(query) !== -1;
      });
    };

    const renderModrinth = () => {
      const server = current();
      if (refs.modrinthSearch && refs.modrinthSearch.value !== server.query) {
        refs.modrinthSearch.value = server.query;
      }

      const addons = filteredAddons(server);
      const empty = addons.length === 0;
      if (refs.modrinthList) refs.modrinthList.hidden = empty;
      if (refs.modrinthEmpty) refs.modrinthEmpty.hidden = !empty;
      if (!refs.modrinthList) return;

      const fragment = document.createDocumentFragment();
      addons.forEach((addon) => {
        const installed = server.installed.has(addon.id);
        const installing = server.installing.has(addon.id);
        const item = el('div', 'modrinth-item');
        const icon = el('span', 'modrinth-icon');
        icon.appendChild(svgIcon(addon.icon));
        item.appendChild(icon);

        const copy = el('span', 'modrinth-copy');
        copy.appendChild(el('strong', '', addon.name));
        copy.appendChild(el('small', '', addon.meta));
        item.appendChild(copy);

        const stateClass = installed ? ' is-installed' : installing ? ' is-installing' : '';
        const label = installed ? 'Installed' : installing ? 'Installing…' : 'Install';
        const button = el('button', 'modrinth-install' + stateClass, label);
        button.type = 'button';
        button.dataset.install = addon.id;
        button.disabled = installed || installing;
        item.appendChild(button);

        fragment.appendChild(item);
      });
      refs.modrinthList.replaceChildren(fragment);
    };

    const renderAll = () => {
      renderSidebar();
      renderHead();
      renderPower();
      renderStats();
      renderRange();
      renderChart();
      renderSideCards();
      renderConsoleState();
      renderConsole();
      renderBackups();
      renderModrinth();
    };

    /* ---------- tabs */

    const setTab = (tab) => {
      if (tab !== 'overview' && tab !== 'console' && tab !== 'backups' && tab !== 'modrinth') return;
      activeTab = tab;
      refs.tabs.forEach((button) => {
        const selected = button.dataset.tab === tab;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-selected', String(selected));
        button.setAttribute('tabindex', selected ? '0' : '-1');
      });
      refs.panels.forEach((panel) => { panel.hidden = panel.dataset.panel !== tab; });

      if (tab === 'overview') renderChart();
      if (tab === 'console') {
        renderConsoleState();
        renderConsole();
      }
      if (tab === 'backups') renderBackups();
      if (tab === 'modrinth') renderModrinth();
    };

    /* ---------- power controls */

    const finishPower = (server) => {
      if (server.phase === 'restarting') {
        server.phase = 'online';
        server.startedAt = Date.now();
        appendLog(server, ['Stopping the server', 'Starting minecraft server version 1.21.4', 'Done (2.612s)! For help, type "help"']);
        pushActivity(server, 'Server restarted', 'Fresh process');
        notify('Server restarted · ' + server.name);
      } else if (server.phase === 'stopping') {
        server.phase = 'offline';
        server.startedAt = 0;
        appendLog(server, ['Stopping the server', 'Saving worlds', 'Server stopped.']);
        pushActivity(server, 'Server stopped', 'World saved');
        notify('Server stopped · ' + server.name);
      } else if (server.phase === 'starting') {
        server.phase = 'online';
        server.startedAt = Date.now();
        appendLog(server, ['Starting minecraft server version 1.21.4', server.loaderLine, 'Done (2.841s)! For help, type "help"']);
        pushActivity(server, 'Server started', server.startedWith);
        notify('Server started · ' + server.name);
      } else {
        return;
      }
      if (activeServer === server.id) renderAll();
      else renderSidebar();
    };

    const performPower = (action) => {
      const server = current();
      if (server.phase === 'starting' || server.phase === 'stopping' || server.phase === 'restarting') return;

      let nextPhase = '';
      let delay = 900;
      let message = '';

      if (action === 'start' && server.phase === 'offline') {
        nextPhase = 'starting';
        delay = 1000;
        message = 'Starting ' + server.name + '…';
      } else if (action === 'restart' && server.phase === 'online') {
        nextPhase = 'restarting';
        delay = 900;
        message = 'Restarting ' + server.name + '…';
      } else if (action === 'stop' && server.phase === 'online') {
        nextPhase = 'stopping';
        delay = 800;
        message = 'Stopping ' + server.name + '…';
      } else {
        return;
      }

      server.phase = nextPhase;
      notify(message);
      renderAll();

      server.powerTimer = window.setTimeout(() => {
        server.powerTimer = null;
        finishPower(server);
      }, REDUCED_MOTION ? 160 : delay);
    };

    /* ---------- backups */

    const createBackup = (server) => {
      if (server.backupBusy) return;
      server.backupBusy = true;

      server.backups.forEach((backup) => {
        if (backup.tag === 'new') backup.tag = 'latest';
        else if (backup.tag === 'latest') backup.tag = 'manual';
      });

      const placeholder = { creating: true, name: '', size: '', date: '', tag: 'pending' };
      server.backups.unshift(placeholder);

      if (activeServer === server.id) {
        renderBackups();
        renderSideCards();
      }

      window.setTimeout(() => {
        const now = new Date();
        const stamp = dateStamp(now);
        const time = clockTime(now);
        const created = {
          name: server.slug + '-' + stamp + '-' + time.replace(':', ''),
          size: (418 + ((now.getMinutes() + now.getSeconds()) % 15)) + ' MB',
          date: stamp + ' ' + time,
          tag: 'new'
        };
        const index = server.backups.indexOf(placeholder);
        if (index !== -1) server.backups[index] = created;
        else server.backups.unshift(created);
        if (server.backups.length > 8) server.backups.length = 8;
        server.backupBusy = false;

        pushActivity(server, 'Backup created', created.name + ' · ' + created.size);
        if (isOnline(server)) appendLog(server, 'Saved the world to ' + created.name);

        if (activeServer === server.id) {
          renderBackups();
          renderSideCards();
          renderConsole();
        }
        notify('Backup created · ' + created.name);
      }, REDUCED_MOTION ? 160 : 950);
    };

    /* ---------- modrinth install */

    const installAddon = (server, id) => {
      const addon = ADDONS.find((entry) => entry.id === id);
      if (!addon || server.installed.has(id) || server.installing.has(id)) return;

      server.installing.add(id);
      if (activeServer === server.id) renderModrinth();

      window.setTimeout(() => {
        server.installing.delete(id);
        server.installed.add(id);
        pushActivity(server, 'Add-on installed', addon.name + ' · ' + addon.version);
        if (isOnline(server)) appendLog(server, 'Installed ' + addon.name + ' to plugins/');

        if (activeServer === server.id) {
          renderModrinth();
          renderSideCards();
          renderConsole();
        }
        notify('Installed ' + addon.name);
      }, REDUCED_MOTION ? 160 : 900);
    };

    /* ---------- console commands */

    const handleCommand = (raw) => {
      const server = current();
      if (!isOnline(server)) return;
      const command = raw.trim();
      if (!command) return;

      appendLog(server, { text: '> ' + command, cls: 'is-echo' });

      const lower = command.toLowerCase();
      const spaceIndex = lower.indexOf(' ');
      const verb = spaceIndex === -1 ? lower : lower.slice(0, spaceIndex);
      const argument = spaceIndex === -1 ? '' : command.slice(spaceIndex + 1).trim();

      if (verb === 'help') {
        appendLog(server, [
          { text: 'FerNode console — available commands:', cls: 'is-muted' },
          { text: 'help · list · tps · save-all · backup · modrinth · say <message> · stop', cls: 'is-muted' }
        ]);
      } else if (verb === 'list') {
        const names = ROSTER.slice(0, Math.min(server.players, ROSTER.length));
        appendLog(server, 'There are ' + server.players + ' of a max of ' + server.maxPlayers + ' players online: ' + names.join(', '));
      } else if (verb === 'tps') {
        appendLog(server, 'TPS from last 1m, 5m, 15m: ' + server.tps + ', ' + server.tps + ', ' + server.tps);
      } else if (verb === 'save-all') {
        appendLog(server, [
          { text: 'Saving the game (this may take a moment!)', cls: 'is-muted' },
          { text: 'Saved the game', cls: '' }
        ]);
        pushActivity(server, 'World saved', 'save-all');
        renderSideCards();
      } else if (verb === 'backup') {
        appendLog(server, { text: 'Creating a world backup…', cls: 'is-muted' });
        renderConsole();
        createBackup(server);
        return;
      } else if (verb === 'modrinth') {
        appendLog(server, { text: 'Opening Modrinth add-on search…', cls: 'is-muted' });
        renderConsole();
        setTab('modrinth');
        return;
      } else if (verb === 'say') {
        if (!argument) {
          appendLog(server, { text: 'Usage: say <message>', cls: 'is-warn' });
        } else {
          appendLog(server, { text: '[Server] ' + argument, cls: 'is-echo' });
          pushActivity(server, 'Message broadcast', argument.length > 36 ? argument.slice(0, 36) + '…' : argument);
          renderSideCards();
        }
      } else if (verb === 'stop') {
        appendLog(server, { text: 'Stopping the server…', cls: 'is-warn' });
        renderConsole();
        performPower('stop');
        return;
      } else {
        appendLog(server, { text: 'Unknown command "' + command + '". Type "help" for a list of commands.', cls: 'is-error' });
      }

      renderConsole();
    };

    /* ---------- events */

    refs.serverButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.showcaseServer;
        if (!id || !servers[id] || id === activeServer) return;
        activeServer = id;
        renderAll();
      });
    });

    Object.keys(refs.power).forEach((action) => {
      const button = refs.power[action];
      if (button) button.addEventListener('click', () => performPower(action));
    });

    refs.tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => setTab(tab.dataset.tab));
      tab.addEventListener('keydown', (event) => {
        let nextIndex = -1;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % refs.tabs.length;
        else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + refs.tabs.length) % refs.tabs.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = refs.tabs.length - 1;
        if (nextIndex === -1) return;
        event.preventDefault();
        const nextTab = refs.tabs[nextIndex];
        nextTab.focus();
        setTab(nextTab.dataset.tab);
      });
    });

    $$('[data-goto-tab]', root).forEach((button) => {
      button.addEventListener('click', () => setTab(button.dataset.gotoTab));
    });

    refs.ranges.forEach((button) => {
      button.addEventListener('click', () => {
        const range = button.dataset.range;
        if (!range || range === activeRange || !RANGE_CONFIG[range]) return;
        activeRange = range;
        renderRange();
        renderChart();
      });
    });

    if (refs.consoleForm) {
      refs.consoleForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!isOnline(current())) return;
        const value = refs.consoleInput ? refs.consoleInput.value : '';
        if (refs.consoleInput) refs.consoleInput.value = '';
        handleCommand(value);
        if (refs.consoleInput && !refs.consoleInput.disabled) refs.consoleInput.focus();
      });
    }

    refs.suggestionButtons.forEach((button) => {
      button.addEventListener('click', () => {
        if (!isOnline(current())) return;
        if (refs.consoleInput) refs.consoleInput.value = '';
        handleCommand(button.dataset.command || '');
      });
    });

    if (refs.backupCreate) {
      refs.backupCreate.addEventListener('click', () => {
        const server = current();
        if (!server.backupBusy) createBackup(server);
      });
    }

    if (refs.modrinthForm) {
      refs.modrinthForm.addEventListener('submit', (event) => event.preventDefault());
    }

    if (refs.modrinthSearch) {
      refs.modrinthSearch.addEventListener('input', () => {
        current().query = refs.modrinthSearch.value;
        renderModrinth();
      });
    }

    if (refs.modrinthList) {
      refs.modrinthList.addEventListener('click', (event) => {
        const button = event.target && event.target.closest ? event.target.closest('.modrinth-install') : null;
        if (!button || button.disabled) return;
        installAddon(current(), button.dataset.install);
      });
    }

    if (refs.modrinthClear) {
      refs.modrinthClear.addEventListener('click', () => {
        current().query = '';
        if (refs.modrinthSearch) {
          refs.modrinthSearch.value = '';
          refs.modrinthSearch.focus();
        }
        renderModrinth();
      });
    }

    /* ---------- uptime ticker */

    window.setInterval(() => {
      const server = current();
      if (isOnline(server)) setText(refs.statUptime, formatUptime(uptimeSeconds(server)));
    }, 1000);

    /* ---------- initial paint */

    renderAll();
  }

  /* ------------------------------------------------------------ boot */

  function initHome() {
    initHero();
    initShowcase();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHome);
  } else {
    initHome();
  }
})();
