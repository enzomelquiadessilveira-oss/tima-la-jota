(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // Áudio Realista Sintetizado (Motor + Batimento Cardíaco)
  let audioCtx = null;
  let engineOsc = null;
  let engineGain = null;
  let heartTimer = 0;

  function initAudio() {
    if (audioCtx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();

    engineOsc = audioCtx.createOscillator();
    engineGain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 65;
    filter.type = 'lowpass';
    filter.frequency.value = 190;
    engineGain.gain.value = 0.035;

    engineOsc.connect(filter);
    filter.connect(engineGain);
    engineGain.connect(audioCtx.destination);
    engineOsc.start();
  }

  function playHeartbeatSound() {
    if (!audioCtx || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(58, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.14);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  function notifyParent(eventType, payload) {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({
        source: 'circuito-ciencia-londrina',
        type: eventType,
        data: payload
      }, '*');
    }
  }

  // Banco de Questões (Física & Biologia)
  const QUESTIONS = [
    {
      topic: "Biologia • Força G Lateral",
      q: "Ao entrar em uma curva de alta velocidade a 2.5 G laterais, o que acontece com o sangue no corpo do piloto?",
      options: [
        "É empurrado para o lado oposto da curva, exigindo maior esforço do coração para manter a oxigenação cerebral.",
        "Para de circular nos braços imediatamente para resfriar os músculos.",
        "Fica mais leve, reduzindo os batimentos cardíacos para menos de 60 BPM."
      ],
      answer: 0,
      exp: "Pela inércia, a Força G lateral desloca fluidos corporais para o lado externo da curva, elevando a frequência cardíaca."
    },
    {
      topic: "Física & Biologia • Carro vs. Avião",
      q: "Um avião comercial decola a ~280 km/h e um carro urbano anda a 50 km/h. Por que na decolagem sentimos o corpo 'colar' no banco?",
      options: [
        "Devido à aceleração positiva intensa (Força G longitudinal), que empurra o corpo por inércia contra o encosto.",
        "Porque o ar dentro da cabine fica mais pesado que o ar de fora.",
        "Porque a gravidade da Terra aumenta em altitude baixa."
      ],
      answer: 0,
      exp: "Não é apenas a velocidade alta, mas a rápida variação de velocidade (aceleração) que gera a pressão contra o assento."
    },
    {
      topic: "Biologia • Sistema Cardiovascular",
      q: "Durante uma corrida rápida, o monitor marca 165 BPM mesmo com o piloto sentado. Qual hormônio provoca essa reação?",
      options: [
        "Adrenalina, liberada pelo sistema nervoso simpático para aumentar o fluxo de oxigênio aos músculos e cérebro.",
        "Melatonina, liberada para relaxar a visão periférica.",
        "Insulina, para diminuir a temperatura corporal durante a frenagem."
      ],
      answer: 0,
      exp: "O estresse físico e a exigência de reflexos rápidos disparam adrenalina, acelerando o coração e dilatando as pupilas."
    },
    {
      topic: "Física • Atrito e Chuva Intensa",
      q: "Quando cai chuva intensa no autódromo de Londrina, o que ocorre com o coeficiente de atrito entre os pneus e o asfalto?",
      options: [
        "Diminui drasticamente, pois a camada de água reduz o contato direto da borracha com o solo.",
        "Aumenta, porque a água esfria o pneu e cria sucção no asfalto.",
        "Permanece idêntico ao asfalto seco em qualquer velocidade."
      ],
      answer: 0,
      exp: "A água atua como lubrificante entre o pneu e o piso, diminuindo a força de atrito necessária para segurar o carro."
    },
    {
      topic: "Biologia • Visão em Túnel",
      q: "Quando o veículo ultrapassa 250 km/h e a Força G sobe, por que as bordas da visão parecem escurecer ou borrar?",
      options: [
        "Ocorre a 'visão em túnel': o cérebro estreita o foco central e o fluxo sanguíneo na retina periférica diminui.",
        "A visão periférica amplia para 270 graus automaticamente.",
        "Os olhos piscam duas vezes mais rápido para lubrificar a retina."
      ],
      answer: 0,
      exp: "Em altas velocidades e cargas G, o fluxo óptico lateral é rápido demais e o cérebro prioriza o centro do campo visual."
    },
    {
      topic: "Física • Inércia na Frenagem",
      q: "Ao frear bruscamente de 260 km/h para 90 km/h antes de uma curva fechada, o corpo do piloto é projetado para frente devido à:",
      options: [
        "Primeira Lei de Newton (Inércia): o corpo tende a manter a velocidade anterior até ser segurado pelo cinto.",
        "Força centrípeta puxando o capacete em direção ao volante.",
        "Pressão atmosférica empurrando a traseira do carro."
      ],
      answer: 0,
      exp: "A inércia faz com que a massa do piloto continue em movimento retilíneo enquanto o carro desacelera."
    },
    {
      topic: "Biologia • Sistema Vestibular",
      q: "Qual órgão do corpo humano detecta as mudanças bruscas de aceleração e inclinação nas curvas da pista?",
      options: [
        "O sistema vestibular localizado no ouvido interno, que envia sinais de equilíbrio ao cérebro.",
        "O cerebelo através da pressão sanguínea nos dedos.",
        "Os receptores térmicos da pele."
      ],
      answer: 0,
      exp: "Os canais semicirculares e otólitos do ouvido interno percebem acelerações lineares e angulares."
    },
    {
      topic: "Física • Aerodinâmica e Ventos Fortes",
      q: "Em dias de ventos fortes laterais na reta de Londrina, como a aerodinâmica do carro é afetada?",
      options: [
        "O vento lateral cria força de arrasto assimétrica, empurrando o veículo transversalmente.",
        "O vento anula completamente o peso do carro sobre as rodas.",
        "A resistência do ar desaparece quando o vento sopra de lado."
      ],
      answer: 0,
      exp: "Rajadas laterais alteram o fluxo de ar sobre as asas e carroceria, gerando forças transversais."
    },
    {
      topic: "Biologia • Velocidade Baixa vs. Alta",
      q: "Em um carro andando devagar (30 km/h) em linha reta, a Força G sentida pelo corpo é próxima de:",
      options: [
        "1.0 G (apenas a gravidade normal da Terra), mantendo a pressão arterial e os batimentos estáveis.",
        "3.5 G, exigindo trajes especiais de compressão.",
        "0.0 G, fazendo o piloto flutuar no banco."
      ],
      answer: 0,
      exp: "Sem aceleração brusca ou curvas rápidas, o corpo experimenta apenas a aceleração gravitacional padrão (1 G)."
    },
    {
      topic: "Biologia • Gasto Energético e Suor",
      q: "Durante 15 voltas sob sol forte de verão, o piloto perde muito suor. Para que serve essa transpiração intensa?",
      options: [
        "Termorregulação: a evaporação do suor retira calor da pele para evitar a hipertermia.",
        "Aumentar o peso do assento para melhorar a aderência.",
        "Lubrificar as articulações dos braços."
      ],
      answer: 0,
      exp: "A contração muscular contínua e o calor elevam a temperatura interna; o suor resfria o corpo ao evaporar."
    },
    {
      topic: "Física • Força G em Aviões vs. Carros",
      q: "Pilotos de caça suportam até 7 G verticais, enquanto carros atingem ~3.5 G laterais. Qual o risco de G vertical positivo alto?",
      options: [
        "O sangue desce para as pernas, podendo causar visão cinzenta ou perda temporária de consciência.",
        "O sangue sobe todo para a cabeça, causando congelamento nasal.",
        "Os ossos perdem cálcio instantaneamente."
      ],
      answer: 0,
      exp: "Na Força G vertical positiva, a gravidade aparente puxa o sangue para os membros inferiores, reduzindo a irrigação cerebral."
    },
    {
      topic: "Física • Energia Cinética",
      q: "Se um carro dobra sua velocidade na reta (de 100 km/h para 200 km/h), o que acontece com sua energia cinética?",
      options: [
        "Quadruplica (aumenta 4 vezes), pois a energia cinética depende do quadrado da velocidade.",
        "Dobra exatamente na mesma proporção.",
        "Permanece igual se a massa do carro não mudar."
      ],
      answer: 0,
      exp: "Como Ec = (m · v²) / 2, dobrar a velocidade multiplica a energia de movimento por 2² = 4."
    },
    {
      topic: "Biologia • Tempo de Reação",
      q: "A 252 km/h (70 m/s), se um piloto leva 0,2 segundo para reagir a um obstáculo, quantos metros o carro percorre antes da ação?",
      options: [
        "14 metros (70 m/s × 0,2 s), mostrando como os reflexos neurais são decisivos.",
        "Apenas 2 metros.",
        "70 metros completos."
      ],
      answer: 0,
      exp: "Durante o tempo de condução do impulso nervoso do olho ao cérebro e aos músculos, o carro avança 14 metros."
    },
    {
      topic: "Física & Clima • Primavera no Circuito",
      q: "Na primavera, pétalas e folhas caem sobre o asfalto seco. Como isso interfere na física do pneu?",
      options: [
        "Cria uma camada deslizante entre a borracha e o asfalto, reduzindo pontualmente a aderência.",
        "Aumenta a temperatura do asfalto em 30 °C.",
        "Aumenta a força gravitacional sobre o veículo."
      ],
      answer: 0,
      exp: "Detritos orgânicos sobre a pista impedem o contato direto pneu-asfalto, reduzindo o atrito."
    },
    {
      topic: "Biologia • Respiração sob Estresse",
      q: "Por que a frequência respiratória aumenta durante curvas rápidas e ultrapassagens?",
      options: [
        "Para captar mais oxigênio e eliminar o excesso de gás carbônico produzido pelo metabolismo acelerado.",
        "Para diminuir o tamanho dos pulmões dentro do macacão.",
        "Para resfriar o ar dentro do capacete."
      ],
      answer: 0,
      exp: "Músculos tensos contra a Força G consomem mais ATP e oxigênio, exigindo trocas gasosas mais rápidas."
    }
  ];

  // Climas de Londrina (Troca aleatória entre 60s e 180s)
  const WEATHERS = [
    { id: 'summer', name: '☀️ Verão (Sol Intenso)', skyTop: '#0369a1', skyBot: '#7dd3fc', road: '#22252a', grip: 1.0, wind: 0 },
    { id: 'spring', name: '🌸 Primavera (Londrina)', skyTop: '#0284c7', skyBot: '#bae6fd', road: '#292d36', grip: 0.96, wind: 0.2 },
    { id: 'rain',   name: '⛈️ Chuva Intensa', skyTop: '#0f172a', skyBot: '#334155', road: '#13161c', grip: 0.78, wind: 0.3 },
    { id: 'wind',   name: '💨 Ventos Fortes', skyTop: '#1e293b', skyBot: '#64748b', road: '#22252a', grip: 0.9, wind: 1.0 }
  ];

  let state = {
    running: false,
    paused: false,
    lap: 1,
    maxLaps: 15,
    lapDuration: 20.0,
    lapTimer: 20.0,
    lives: 2,
    position: 5,
    score: 0,
    playerLane: 1,
    playerX: 0,
    steerAngle: 0,
    speed: 225,
    baseSpeed: 240,
    bpm: 118,
    gForce: 1.0,
    gLat: 0,
    trackCurve: 0,
    curveTarget: 0,
    curveTimer: 0,
    roadOffset: 0,
    weatherIndex: 0,
    weatherTimer: 90,
    obstacles: [],
    particles: [],
    windshieldDrops: [],
    wiperAngle: 0,
    usedQuestions: [],
    invulnerable: 0,
    shake: 0,
    lastTime: 0
  };

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function initParticles() {
    state.particles = [];
    for (let i = 0; i < 110; i++) {
      state.particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        len: 12 + Math.random() * 20,
        speed: 5 + Math.random() * 9,
        size: 3 + Math.random() * 4,
        angle: Math.random() * Math.PI * 2
      });
    }
    state.windshieldDrops = [];
    for (let i = 0; i < 28; i++) {
      state.windshieldDrops.push({
        x: Math.random() * canvas.width,
        y: Math.random() * (canvas.height * 0.72),
        r: 2 + Math.random() * 3.5,
        vy: 18 + Math.random() * 35
      });
    }
  }

  function scheduleNextWeather() {
    state.weatherTimer = 60 + Math.random() * 120; // 1 a 3 minutos
  }

  function switchWeather() {
    let next;
    do {
      next = Math.floor(Math.random() * WEATHERS.length);
    } while (next === state.weatherIndex);
    state.weatherIndex = next;
    scheduleNextWeather();

    const w = WEATHERS[state.weatherIndex];
    document.getElementById('hud-weather').textContent = w.name;
    showToast(`Clima mudou em Londrina: ${w.name}`);
  }

  function showToast(msg) {
    const el = document.getElementById('toast-alert');
    el.textContent = msg;
    el.style.opacity = '1';
    setTimeout(() => { el.style.opacity = '0'; }, 3500);
  }

  function moveLeft() {
    if (!state.running || state.paused) return;
    if (state.playerLane > 0) state.playerLane--;
  }

  function moveRight() {
    if (!state.running || state.paused) return;
    if (state.playerLane < 2) state.playerLane++;
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveLeft();
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveRight();
  });

  document.getElementById('btn-left').addEventListener('click', moveLeft);
  document.getElementById('btn-right').addEventListener('click', moveRight);

  function applyPenalty(reason) {
    state.lives--;
    state.position = Math.min(9, state.position + 1);
    state.invulnerable = 2.2;
    state.speed = Math.max(145, state.speed - 50);
    state.shake = 0.45;
    updateHUD();

    if (state.lives <= 0) {
      endGame(false, `Você atingiu o limite de 2 erros (${reason}). Fim de corrida!`);
    } else if (state.position >= 9) {
      endGame(false, `Você caiu para a última posição (9º lugar). Fim de corrida!`);
    } else {
      showToast(`⚠️ ${reason}! -1 Vida e caiu para ${state.position}º lugar.`);
    }
  }

  function triggerLapQuiz() {
    state.paused = true;
    if (engineGain && audioCtx) engineGain.gain.setTargetAtTime(0.01, audioCtx.currentTime, 0.1);

    let available = QUESTIONS.map((_, idx) => idx).filter(i => !state.usedQuestions.includes(i));
    if (available.length === 0) {
      state.usedQuestions = [];
      available = QUESTIONS.map((_, idx) => idx);
    }
    const qIndex = available[Math.floor(Math.random() * available.length)];
    state.usedQuestions.push(qIndex);
    const qObj = QUESTIONS[qIndex];

    const overlay = document.getElementById('quiz-overlay');
    const topicEl = document.getElementById('quiz-topic');
    const telEl = document.getElementById('quiz-telemetry-bar');
    const qEl = document.getElementById('quiz-question');
    const optsEl = document.getElementById('quiz-options');
    const fbEl = document.getElementById('quiz-feedback');

    topicEl.textContent = `Volta ${state.lap}/15 • ${qObj.topic}`;
    telEl.innerHTML = `
      <span>Velocidade: <strong>${Math.round(state.speed)} km/h</strong></span>
      <span>Força G: <strong>${state.gForce.toFixed(1)} G</strong></span>
      <span>Pulso: <strong>${Math.round(state.bpm)} BPM</strong></span>
    `;
    qEl.textContent = qObj.q;
    fbEl.style.display = 'none';
    optsEl.innerHTML = '';

    const indexedOpts = qObj.options.map((text, idx) => ({ text, isCorrect: idx === qObj.answer }));
    indexedOpts.sort(() => Math.random() - 0.5);

    let answered = false;
    indexedOpts.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt.text;
      btn.onclick = () => {
        if (answered) return;
        answered = true;

        if (opt.isCorrect) {
          btn.classList.add('correct');
          state.score++;
          state.position = Math.max(1, state.position - 1);
          fbEl.style.background = 'rgba(0, 230, 118, 0.16)';
          fbEl.style.color = '#a7f3d0';
          fbEl.innerHTML = `<strong>✅ Resposta Correta!</strong> Você ganhou ritmo e subiu para <strong>${state.position}º lugar</strong>.<br>${qObj.exp}`;
        } else {
          btn.classList.add('wrong');
          indexedOpts.forEach((o, i) => {
            if (o.isCorrect) optsEl.children[i].classList.add('correct');
          });
          fbEl.style.background = 'rgba(255, 42, 85, 0.16)';
          fbEl.style.color = '#fecdd3';
          fbEl.innerHTML = `<strong>❌ Resposta Incorreta!</strong> ${qObj.exp}`;
        }
        fbEl.style.display = 'block';

        setTimeout(() => {
          overlay.style.display = 'none';
          if (!opt.isCorrect) {
            applyPenalty('Erro na análise científica');
            if (!state.running) return;
          }

          if (state.lap >= state.maxLaps) {
            endGame(true, `Parabéns! Você completou as 15 voltas do Circuito Londrina GP em ${state.position}º lugar!`);
          } else {
            state.lap++;
            state.lapTimer = state.lapDuration;
            state.paused = false;
            state.lastTime = performance.now();
            if (engineGain && audioCtx) engineGain.gain.setTargetAtTime(0.035, audioCtx.currentTime, 0.1);
            updateHUD();
          }
        }, 2800);
      };
      optsEl.appendChild(btn);
    });

    overlay.style.display = 'flex';
  }

  function spawnRival() {
    const lane = Math.floor(Math.random() * 3);
    const nearSameZ = state.obstacles.filter(o => o.z > 0.78);
    if (nearSameZ.length >= 2) return;
    if (nearSameZ.some(o => o.lane === lane)) return;

    const colors = ['#dc2626', '#d97706', '#059669', '#7c3aed', '#db2777', '#cbd5e1'];
    state.obstacles.push({
      lane,
      z: 1.0,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }

  let spawnCooldown = 0;

  function update(dt) {
    if (!state.running || state.paused) return;

    const w = WEATHERS[state.weatherIndex];

    // Clima aleatório (1 a 3 min)
    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) switchWeather();

    // Volta (20s)
    state.lapTimer -= dt;
    if (state.lapTimer <= 0) {
      state.lapTimer = 0;
      updateHUD();
      triggerLapQuiz();
      return;
    }

    if (state.invulnerable > 0) state.invulnerable -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);

    // Curvas da pista
    state.curveTimer -= dt;
    if (state.curveTimer <= 0) {
      state.curveTimer = 3.2 + Math.random() * 3.5;
      const choices = [-0.72, -0.38, 0, 0.38, 0.72];
      state.curveTarget = choices[Math.floor(Math.random() * choices.length)];
    }
    state.trackCurve += (state.curveTarget - state.trackCurve) * dt * 1.45;

    // Velocidade e física
    const targetSpeed = state.baseSpeed * w.grip - Math.abs(state.trackCurve) * 26;
    state.speed += (targetSpeed - state.speed) * dt * 2.2;
    state.roadOffset += (state.speed * 0.02) * dt;

    // Direção e ângulo do volante do cockpit
    const laneTarget = (state.playerLane - 1);
    const windDrift = w.id === 'wind' ? Math.sin(performance.now() * 0.003) * 0.08 : 0;
    const prevX = state.playerX;
    state.playerX += (laneTarget + windDrift - state.playerX) * dt * 8.5;

    const targetSteer = (state.playerX - prevX) * 42 + state.trackCurve * 0.55;
    state.steerAngle += (targetSteer - state.steerAngle) * dt * 10;

    // Limpador de para-brisa na chuva
    if (w.id === 'rain') {
      state.wiperAngle = Math.sin(performance.now() * 0.006) * 0.85;
    } else {
      state.wiperAngle += (-0.85 - state.wiperAngle) * dt * 4;
    }

    // Telemetria Biomédica (Força G, BPM e Visão em Túnel)
    const latG = (state.trackCurve * (state.speed / 155)) * 2.2 + (laneTarget - state.playerX) * 1.6;
    state.gLat = latG;
    state.gForce = Math.sqrt(1 + latG * latG);

    const targetBpm = 108 + (state.speed - 160) * 0.48 + (state.gForce - 1) * 28 + (w.id === 'rain' ? 12 : 0);
    state.bpm += (targetBpm - state.bpm) * dt * 2.5;

    // Efeito visual de Visão em Túnel quando Força G > 1.7G
    const vignetteOpacity = Math.max(0, Math.min(0.85, (state.gForce - 1.6) * 0.55));
    document.getElementById('g-vignette').style.opacity = vignetteOpacity.toFixed(2);

    // Áudio dinâmico (motor + som do coração quando BPM > 140)
    if (engineOsc && audioCtx) {
      engineOsc.frequency.setTargetAtTime(48 + (state.speed / 245) * 65, audioCtx.currentTime, 0.08);
    }
    if (state.bpm > 140) {
      heartTimer -= dt;
      if (heartTimer <= 0) {
        playHeartbeatSound();
        heartTimer = 60 / state.bpm;
      }
    }

    // Rivais
    spawnCooldown -= dt;
    if (spawnCooldown <= 0) {
      spawnRival();
      spawnCooldown = 1.15 + Math.random() * 0.85;
    }

    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const obs = state.obstacles[i];
      obs.z -= dt * (0.44 * (state.speed / 220));

      if (obs.z < 0.14 && obs.z > 0.04 && state.invulnerable <= 0) {
        if (obs.lane === state.playerLane) {
          state.obstacles.splice(i, 1);
          applyPenalty('Colisão na pista');
          if (!state.running) return;
          continue;
        }
      }
      if (obs.z <= -0.05) state.obstacles.splice(i, 1);
    }

    updateHUD();
  }

  function updateHUD() {
    document.getElementById('hud-pos').textContent = `${state.position}º / 9`;
    document.getElementById('hud-lap').textContent = `${state.lap} / ${state.maxLaps}`;
    document.getElementById('hud-lap-timer').textContent = `${state.lapTimer.toFixed(1)}s`;
    document.getElementById('hud-bpm').textContent = Math.round(state.bpm);
    document.getElementById('hud-gforce').textContent = `${state.gForce.toFixed(1)} G`;

    document.getElementById('life-1').className = state.lives >= 1 ? 'life-dot' : 'life-dot lost';
    document.getElementById('life-2').className = state.lives >= 2 ? 'life-dot' : 'life-dot lost';

    const gDot = document.getElementById('g-dot');
    const offsetX = Math.max(-15, Math.min(15, state.gLat * 8));
    const offsetY = Math.max(-13, Math.min(13, (state.speed - 220) * 0.15));
    gDot.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`;
  }

  function draw() {
    const W = canvas.width;
    const H = canvas.height;
    const horizonY = H * 0.45;
    const w = WEATHERS[state.weatherIndex];

    ctx.save();
    if (state.shake > 0) {
      const mag = state.shake * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. Céu com gradiente atmosférico
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, w.skyTop);
    skyGrad.addColorStop(1, w.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, horizonY);

    if (w.id === 'summer') {
      const sunGrad = ctx.createRadialGradient(W * 0.78, horizonY * 0.34, 6, W * 0.78, horizonY * 0.34, 65);
      sunGrad.addColorStop(0, 'rgba(255, 255, 220, 0.95)');
      sunGrad.addColorStop(0.4, 'rgba(254, 240, 138, 0.45)');
      sunGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(W * 0.78, horizonY * 0.34, 65, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Cenário Londrina + Circuito Estilo Japão
    drawScenery(W, horizonY, w);

    // 3. Gramado realista
    const grass1 = w.id === 'spring' ? '#15803d' : (w.id === 'rain' ? '#052e16' : '#14532d');
    const grass2 = w.id === 'spring' ? '#166534' : (w.id === 'rain' ? '#022c22' : '#0f3f22');
    ctx.fillStyle = grass1;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // 4. Pista em Primeira Pessoa
    const slices = 95;
    const roadBottomW = Math.min(W * 1.15, 920);
    const roadTopW = roadBottomW * 0.12;
    const camShift = -state.playerX * (roadBottomW * 0.28);

    for (let i = 0; i < slices; i++) {
      const t1 = i / slices;
      const t2 = (i + 1) / slices;

      const y1 = horizonY + (H - horizonY) * Math.pow(t1, 1.48);
      const y2 = horizonY + (H - horizonY) * Math.pow(t2, 1.48);

      const curve1 = state.trackCurve * Math.pow(1 - t1, 2.1) * (W * 0.36);
      const curve2 = state.trackCurve * Math.pow(1 - t2, 2.1) * (W * 0.36);

      const cx1 = W / 2 + curve1 + camShift * t1;
      const cx2 = W / 2 + curve2 + camShift * t2;

      const w1 = roadTopW + (roadBottomW - roadTopW) * t1;
      const w2 = roadTopW + (roadBottomW - roadTopW) * t2;

      const stripePhase = Math.floor((1 - t1) * 15 + state.roadOffset * 20) % 2 === 0;

      if (stripePhase) {
        ctx.fillStyle = grass2;
        ctx.fillRect(0, y1, W, y2 - y1 + 1);
      }

      // Guard-rail metálico
      ctx.fillStyle = '#64748b';
      drawTrapezoid(cx1, y1, w1 * 1.24, cx2, y2, w2 * 1.24);
      ctx.fillStyle = grass1;
      drawTrapezoid(cx1, y1, w1 * 1.19, cx2, y2, w2 * 1.19);

      // Zebras (vermelho e branco)
      const curbW1 = w1 * 0.065;
      const curbW2 = w2 * 0.065;
      ctx.fillStyle = stripePhase ? '#dc2626' : '#f8fafc';
      drawTrapezoid(cx1, y1, w1 + curbW1 * 2, cx2, y2, w2 + curbW2 * 2);

      // Asfalto
      ctx.fillStyle = w.road;
      drawTrapezoid(cx1, y1, w1, cx2, y2, w2);

      // Reflexo de chuva
      if (w.id === 'rain') {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.09)';
        drawTrapezoid(cx1, y1, w1 * 0.55, cx2, y2, w2 * 0.55);
      }

      // Faixas da pista
      if (stripePhase) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        [-1/6, 1/6].forEach(offset => {
          const lx1 = cx1 + w1 * offset;
          const lx2 = cx2 + w2 * offset;
          drawTrapezoid(lx1, y1, Math.max(1.5, w1 * 0.011), lx2, y2, Math.max(2, w2 * 0.011));
        });
      }
    }

    // 5. Carros Rivais Realistas
    const sortedObs = [...state.obstacles].sort((a, b) => b.z - a.z);
    sortedObs.forEach(obs => {
      const t = 1 - obs.z;
      if (t < 0 || t > 1.05) return;
      const y = horizonY + (H - horizonY) * Math.pow(t, 1.48);
      const curve = state.trackCurve * Math.pow(1 - t, 2.1) * (W * 0.36);
      const roadW = roadTopW + (roadBottomW - roadTopW) * t;
      const laneOffset = (obs.lane - 1) * (roadW * 0.31);
      const x = W / 2 + curve + camShift * t + laneOffset;
      const scale = 0.24 + t * 1.15;

      drawRealisticRivalCar(x, y, scale, obs.color);
    });

    // 6. Partículas climáticas externas
    drawWeatherParticles(W, H, w);

    // 7. Para-brisa e Limpador
    drawWindshieldEffects(W, H, w);

    // 8. Cockpit Realista
    drawCockpit(W, H);

    ctx.restore();
  }

  function drawTrapezoid(x1, y1, w1, x2, y2, w2) {
    ctx.beginPath();
    ctx.moveTo(x1 - w1 / 2, y1);
    ctx.lineTo(x1 + w1 / 2, y1);
    ctx.lineTo(x2 + w2 / 2, y2 + 0.8);
    ctx.lineTo(x2 - w2 / 2, y2 + 0.8);
    ctx.closePath();
    ctx.fill();
  }

  function drawScenery(W, horizonY, w) {
    const shift = state.trackCurve * 75 - state.playerX * 35;

    ctx.fillStyle = w.id === 'rain' ? '#1e293b' : '#2c4c3b';
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(W * 0.25 + shift * 0.3, horizonY - 38);
    ctx.lineTo(W * 0.52 + shift * 0.3, horizonY - 16);
    ctx.lineTo(W * 0.8 + shift * 0.3, horizonY - 44);
    ctx.lineTo(W, horizonY - 12);
    ctx.lineTo(W, horizonY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = w.id === 'rain' ? '#0f172a' : '#334155';
    [0.1, 0.14, 0.19, 0.78, 0.84, 0.89].forEach((bx, idx) => {
      const bh = 24 + (idx % 3) * 14;
      ctx.fillRect(W * bx + shift * 0.5, horizonY - bh, 24, bh);
    });

    const gx = W * 0.5 + shift;
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(gx - 58, horizonY - 48, 7, 48);
    ctx.fillRect(gx + 51, horizonY - 48, 7, 48);
    ctx.fillRect(gx - 68, horizonY - 50, 136, 7);
    ctx.fillRect(gx - 58, horizonY - 38, 116, 5);
  }

  function drawRealisticRivalCar(x, y, scale, primaryColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 50, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090d16';
    ctx.fillRect(-45, -20, 15, 24);
    ctx.fillRect(30, -20, 15, 24);

    ctx.fillStyle = '#18181b';
    ctx.fillRect(-30, -11, 60, 11);

    const bodyGrad = ctx.createLinearGradient(0, -32, 0, -10);
    bodyGrad.addColorStop(0, primaryColor);
    bodyGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-36, -10);
    ctx.lineTo(-27, -30);
    ctx.lineTo(27, -30);
    ctx.lineTo(36, -10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.moveTo(-22, -30);
    ctx.lineTo(-15, -40);
    ctx.lineTo(15, -40);
    ctx.lineTo(22, -30);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#090d16';
    ctx.fillRect(-22, -46, 3, 16);
    ctx.fillRect(19, -46, 3, 16);
    ctx.fillRect(-40, -49, 80, 5);

    ctx.shadowColor = '#ff1e42';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ff2a55';
    ctx.fillRect(-31, -19, 16, 4);
    ctx.fillRect(15, -19, 16, 4);
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  function drawWindshieldEffects(W, H, w) {
    if (w.id === 'rain') {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
      state.windshieldDrops.forEach(d => {
        d.y += d.vy * 0.016;
        if (d.y > H * 0.72) {
          d.y = 0;
          d.x = Math.random() * W;
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.save();
      ctx.translate(W * 0.5, H * 0.76);
      ctx.rotate(state.wiperAngle);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-4, -H * 0.42, 8, H * 0.42);
      ctx.restore();
    }
  }

  function drawCockpit(W, H) {
    const dashTopY = H * 0.74;

    ctx.fillStyle = '#090c12';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W * 0.07, 0);
    ctx.lineTo(W * 0.02, dashTopY);
    ctx.lineTo(0, dashTopY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W * 0.93, 0);
    ctx.lineTo(W * 0.98, dashTopY);
    ctx.lineTo(W, dashTopY);
    ctx.closePath();
    ctx.fill();

    const mirW = Math.min(180, W * 0.24);
    const mirH = 38;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(W / 2 - mirW / 2, 12, mirW, mirH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(W / 2 - mirW / 2 + 6, 17, mirW - 12, mirH - 10);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(W / 2 - 14, 17 + mirH - 10);
    ctx.lineTo(W / 2 - 4, 17);
    ctx.lineTo(W / 2 + 4, 17);
    ctx.lineTo(W / 2 + 14, 17 + mirH - 10);
    ctx.fill();

    const dashGrad = ctx.createLinearGradient(0, dashTopY, 0, H);
    dashGrad.addColorStop(0, '#141923');
    dashGrad.addColorStop(0.25, '#0b0e14');
    dashGrad.addColorStop(1, '#05070a');
    ctx.fillStyle = dashGrad;
    ctx.beginPath();
    ctx.moveTo(0, dashTopY + 18);
    ctx.quadraticCurveTo(W * 0.5, dashTopY - 22, W, dashTopY + 18);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, dashTopY + 20);
    ctx.quadraticCurveTo(W * 0.5, dashTopY - 20, W, dashTopY + 20);
    ctx.stroke();

    const wheelX = W * 0.5;
    const wheelY = H * 0.92;
    const wheelR = Math.min(135, W * 0.19);

    ctx.save();
    ctx.translate(wheelX, wheelY);
    ctx.rotate(state.steerAngle);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR, Math.PI * 1.48, Math.PI * 1.52);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-wheelR, -12, wheelR * 2, 26);

    const dispW = wheelR * 1.05;
    const dispH = 54;
    ctx.fillStyle = '#020617';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-dispW / 2, -38, dispW, dispH, 8);
    ctx.fill();
    ctx.stroke();

    const rpmRatio = Math.min(1, (state.speed - 130) / 120);
    const totalLeds = 8;
    for (let i = 0; i < totalLeds; i++) {
      const active = (i / totalLeds) <= rpmRatio;
      ctx.fillStyle = !active ? '#1e293b' : (i < 4 ? '#00e676' : (i < 6 ? '#ffab00' : '#ff2a55'));
      const lx = -dispW * 0.4 + i * (dispW * 0.8 / (totalLeds - 1));
      ctx.beginPath();
      ctx.arc(lx, -30, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#00e5ff';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(state.speed)} KM/H`, 0, -5);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText(`6ª MARCHA • ${state.gForce.toFixed(1)}G`, 0, 10);

    ctx.restore();
  }

  function drawWeatherParticles(W, H, w) {
    if (w.id === 'summer') return;

    state.particles.forEach(p => {
      if (w.id === 'rain') {
        p.y += p.speed * 2.6;
        p.x -= 2.8;
        if (p.y > H * 0.76) { p.y = -10; p.x = Math.random() * W; }
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 4, p.y + p.len);
        ctx.stroke();
      } else if (w.id === 'spring') {
        p.y += p.speed * 0.45;
        p.x += Math.sin(p.angle) * 1.5 + 1.2;
        p.angle += 0.04;
        if (p.y > H * 0.76) { p.y = -10; p.x = Math.random() * W; }
        ctx.fillStyle = 'rgba(244, 114, 182, 0.78)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size, p.size * 0.55, p.angle, 0, Math.PI * 2);
        ctx.fill();
      } else if (w.id === 'wind') {
        p.x += p.speed * 3.4;
        if (p.x > W) { p.x = -30; p.y = Math.random() * (H * 0.75); }
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.len * 2.2, p.y + 2);
        ctx.stroke();
      }
    });
  }

  function gameLoop(now) {
    const dt = Math.min(0.05, (now - state.lastTime) / 1000);
    state.lastTime = now;

    update(dt);
    draw();

    if (state.running) requestAnimationFrame(gameLoop);
  }

  function startGame() {
    initAudio();
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    if (engineGain && audioCtx) engineGain.gain.setTargetAtTime(0.035, audioCtx.currentTime, 0.1);

    state = {
      running: true,
      paused: false,
      lap: 1,
      maxLaps: 15,
      lapDuration: 20.0,
      lapTimer: 20.0,
      lives: 2,
      position: 5,
      score: 0,
      playerLane: 1,
      playerX: 0,
      steerAngle: 0,
      speed: 225,
      baseSpeed: 240,
      bpm: 118,
      gForce: 1.0,
      gLat: 0,
      trackCurve: 0,
      curveTarget: 0,
      curveTimer: 3,
      roadOffset: 0,
      weatherIndex: Math.floor(Math.random() * WEATHERS.length),
      weatherTimer: 60 + Math.random() * 120,
      obstacles: [],
      particles: [],
      windshieldDrops: [],
      wiperAngle: -0.85,
      usedQuestions: [],
      invulnerable: 0,
      shake: 0,
      lastTime: performance.now()
    };

    initParticles();
    document.getElementById('hud-weather').textContent = WEATHERS[state.weatherIndex].name;
    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('end-screen').style.display = 'none';
    document.getElementById('quiz-overlay').style.display = 'none';
    document.getElementById('g-vignette').style.opacity = '0';
    updateHUD();

    notifyParent('GAME_START', { maxLaps: state.maxLaps });
    requestAnimationFrame(gameLoop);
  }

  function endGame(victory, message) {
    state.running = false;
    if (engineGain && audioCtx) engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1);
    document.getElementById('quiz-overlay').style.display = 'none';
    document.getElementById('g-vignette').style.opacity = '0';

    const endScreen = document.getElementById('end-screen');
    document.getElementById('end-title').textContent = victory ? '🏆 Vitória em Londrina!' : '🏁 Fim de Corrida';
    document.getElementById('end-desc').textContent = message;
    document.getElementById('stat-pos').textContent = `${state.position}º Lugar`;
    document.getElementById('stat-score').textContent = `${state.score} / ${state.maxLaps}`;
    endScreen.style.display = 'flex';

    notifyParent('GAME_OVER', {
      victory,
      position: state.position,
      score: state.score,
      lapsCompleted: state.lap
    });
  }

  document.getElementById('start-btn').addEventListener('click', startGame);
  document.getElementById('restart-btn').addEventListener('click', startGame);

  initParticles();
  draw();
})();