/**
 * phone.js
 * Aplikasi HP In-Game (design.md §3.5 & PRDGAME.md §4.3):
 *  1. Chat (WhatsApp Style) dengan Chat Preset Azzam & Ruhana + balasan otomatis
 *  2. Mini-Game Kuis Memori Chat (5 soal asli log chat 8-14 Agt 2026)
 *  3. Daftar Misi (Quest Log) dengan Claim / Batalkan Misi
 */

const CHAT_PRESETS = {
  azzam: [
    {
      text: 'Haan lagi ngapain? Mau dibeliin Dubay Kuki?',
      reply: 'Lagi santai kakk! MAUU BANGET Dubay Chuwi Kuki sama Cimory Tiramisu!',
      love: 3,
    },
    {
      text: 'Maaf sayang hehe tadi telat bales dikit',
      reply: 'Yeuu udah ke-14 kali bilang maaf minggu ini! Yaudah dimaafin deh.',
      love: 2,
    },
    {
      text: 'Semangat sekolahnya haann, nanti aku jemput!',
      reply: 'Okee kakk! Jangan lupa bawa Gacoan buat sekelas juga ya hehe.',
      love: 3,
    },
  ],
  ruhana: [
    {
      text: 'Kakakkk lagi di mana? Jangan lupa bales chat!',
      reply: 'Iyaa haan ini lagi otw nyamperin kamu kok, maaf yaa hehe!',
      love: 2,
    },
    {
      text: 'Yeuu potong rambutnya kena nerf lagi ya kak?',
      reply: 'Duhh jangan dibahas lagi dong, bilangnya atasnya dikit eh jadi cepak!',
      love: 2,
    },
    {
      text: 'Makasihh kakak sayang dehh~',
      reply: 'Sama-sama sayang! Love Meter langsung naik nih hehe.',
      love: 4,
    },
  ],
};

const QUIZ_QUESTIONS = [
  {
    q: 'Berapa kali Azzam mengucapkan kata "maaf" / "maap" di log chat 8–14 Agustus 2026?',
    options: ['6 kali', '14 kali', '25 kali', '3 kali'],
    answer: 1,
    fact: 'Benar! Azzam benar-benar "Maaf Specialist" dengan total 14 kali maaf dalam seminggu!',
  },
  {
    q: 'Apa kata andalan Ruhana saat me-roasting Azzam (masing-masing tercatat 18 kali)?',
    options: ['"Wkwk" & "Haha"', '"Yeuu" & "Dihh"', '"Oke" & "Sip"', '"Hmm" & "Loh"'],
    answer: 1,
    fact: 'Tepat! "Yeuu" dan "Dihh" masing-masing keluar 18 kali di log chat asli kalian!',
  },
  {
    q: 'Apa jajanan wajib Ruhana setiap hari Jumat?',
    options: ['Seblak Ceker', 'Dubay Chuwi Kuki', 'Bakso Mercon', 'Es Campur'],
    answer: 1,
    fact: 'Betul! Dubay Chuwi Kuki wajib banget tiap Jumat, selain Sempol 20 tusuk & Cimory Tiramisu!',
  },
  {
    q: 'Apa yang terjadi pada insiden potong rambut Azzam saat bilang "atasnya dikit aja deh"?',
    options: [
      'Jadi gondrong estetik',
      'Kena nerf malah jadi cepak/botak',
      'Salah warna jadi pirang',
      'Batal potong karena tukangnya tutup',
    ],
    answer: 1,
    fact: 'Haha bener banget! Niatnya "atasnya dikit aja deh" malah kena nerf jadi cepak!',
  },
  {
    q: 'Kenapa Ruhana sempat kepanasan/cemburu saat membaca novel "Jika Sore Itu Tidak Hujan" bab 2?',
    options: [
      'Karakter Azam lupa ulang tahun',
      'Karakter Azam mencari cewek ber-cardigan abu-abu bernama "Ara"',
      'Ending novelnya sedih',
      'Halaman bab 2-nya hilang',
    ],
    answer: 1,
    fact: '100% akurat! Gara-gara karakter Azam nyari cewek ber-cardigan abu-abu bernama "Ara"!',
  },
];

const QUEST_DATA = [
  {
    id: 'q_rumah',
    title: 'Misi Rumah & Balkon',
    desc: 'Masuk ke Rumah Azzam Lt. 2 (Balkon Jemuran) atau Rumah Ruhana (Halaman Pengajian) dan sapa Umi/Abi.',
  },
  {
    id: 'q_sekolah',
    title: 'Kejutan Sekolah Bentuk L',
    desc: 'Masuk ke Sekolah Ruhana, sapa Bina/Dini/Hanun, dan roasting Ust. Fashelwash!',
  },
  {
    id: 'q_tas',
    title: 'Titip Tas Ruhana (+Speed)',
    desc: 'Buka Inventory (TAS) dan titipkan Tas Ruhana ke Azzam agar kecepatan lari Ruhana meningkat drastis.',
  },
  {
    id: 'q_kuis',
    title: 'Lulus Kuis Memori Chat',
    desc: 'Selesaikan 5 pertanyaan Kuis Memori Chat di tab Kuis HP ini!',
  },
];

export class PhoneSystem {
  constructor(callbacks) {
    this.cb = callbacks; // { getActiveCharId, onLoveDelta, onToast, onPartnerReply }
    this.isOpen = false;
    this.activeTab = 'chat';

    this.messages = [
      { sender: 'ruhana', text: 'Kakk hari ini jadi jalan-jalan ke Danau Bekasi?' },
      { sender: 'azzam', text: 'Jadi dong haann! Sekalian beli Dubay Kuki ya hehe.' },
    ];

    this.quizIndex = 0;
    this.quizScore = 0;
    this.quizAnswered = false;

    this.claimedQuestId = 'q_rumah';

    // DOM
    this.modal = document.getElementById('phone-modal');
    this.btnClose = document.getElementById('btn-close-phone');
    this.tabBtns = document.querySelectorAll('.phone-tab-btn');
    this.panels = {
      chat: document.getElementById('phone-tab-chat'),
      quiz: document.getElementById('phone-tab-quiz'),
      quests: document.getElementById('phone-tab-quests'),
    };

    this.chatLogEl = document.getElementById('phone-chat-log');
    this.chatPresetsEl = document.getElementById('phone-chat-presets');
    this.quizBoxEl = document.getElementById('phone-quiz-box');
    this.questListEl = document.getElementById('phone-quest-list');

    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => this.close());
    }
    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
    }

    this.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });
  }

  open(defaultTab = 'chat') {
    this.isOpen = true;
    this.modal.classList.remove('hidden');
    this.switchTab(defaultTab);
  }

  close() {
    this.isOpen = false;
    this.modal.classList.add('hidden');
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open(this.activeTab);
  }

  switchTab(tabName) {
    this.activeTab = tabName;
    this.tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    Object.entries(this.panels).forEach(([k, el]) => {
      if (el) el.classList.toggle('hidden', k !== tabName);
    });

    if (tabName === 'chat') this.renderChat();
    if (tabName === 'quiz') this.renderQuiz();
    if (tabName === 'quests') this.renderQuests();
  }

  renderChat() {
    const activeId = this.cb.getActiveCharId();
    this.chatLogEl.innerHTML = '';

    for (const msg of this.messages) {
      const bubble = document.createElement('div');
      const isMe = msg.sender === activeId;
      bubble.className = `chat-bubble ${isMe ? 'chat-me' : 'chat-other'}`;
      bubble.innerHTML = `<span class="chat-sender">${msg.sender === 'azzam' ? 'Zaam' : 'haann'}</span><p>${msg.text}</p>`;
      this.chatLogEl.appendChild(bubble);
    }
    this.chatLogEl.scrollTop = this.chatLogEl.scrollHeight;

    // Preset balasan sesuai POV aktif
    this.chatPresetsEl.innerHTML = '';
    const presets = CHAT_PRESETS[activeId] || CHAT_PRESETS.azzam;
    for (const p of presets) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-preset-btn';
      btn.textContent = p.text;
      btn.addEventListener('click', () => {
        const partnerId = activeId === 'azzam' ? 'ruhana' : 'azzam';
        this.messages.push({ sender: activeId, text: p.text });
        this.messages.push({ sender: partnerId, text: p.reply });
        if (p.love) this.cb.onLoveDelta(p.love);
        if (this.cb.onPartnerReply) this.cb.onPartnerReply(p.reply);
        this.renderChat();
      });
      this.chatPresetsEl.appendChild(btn);
    }
  }

  renderQuiz() {
    if (this.quizIndex >= QUIZ_QUESTIONS.length) {
      this.quizBoxEl.innerHTML = `
        <div class="quiz-result">
          <div class="quiz-score-big">${this.quizScore} / ${QUIZ_QUESTIONS.length}</div>
          <p class="quiz-fact">${
            this.quizScore === QUIZ_QUESTIONS.length
              ? 'Sempurna! Kamu hafal banget semua kenangan log chat kita!'
              : 'Mantap! Memori chat kalian makin nempel nih!'
          }</p>
          <button type="button" id="btn-quiz-restart" class="pixel-btn btn-ruhana">Main Lagi</button>
        </div>
      `;
      const restartBtn = document.getElementById('btn-quiz-restart');
      if (restartBtn) {
        restartBtn.addEventListener('click', () => {
          this.quizIndex = 0;
          this.quizScore = 0;
          this.quizAnswered = false;
          this.renderQuiz();
        });
      }
      return;
    }

    const item = QUIZ_QUESTIONS[this.quizIndex];
    this.quizBoxEl.innerHTML = `
      <div class="quiz-progress">SOAL ${this.quizIndex + 1} / ${QUIZ_QUESTIONS.length} &bull; SKOR: ${this.quizScore}</div>
      <div class="quiz-question">${item.q}</div>
      <div id="quiz-options" class="quiz-options"></div>
      <div id="quiz-feedback" class="quiz-feedback hidden"></div>
    `;

    const optsEl = document.getElementById('quiz-options');
    const fbEl = document.getElementById('quiz-feedback');

    item.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.textContent = optText;
      btn.addEventListener('click', () => {
        if (this.quizAnswered) return;
        this.quizAnswered = true;
        const isCorrect = idx === item.answer;
        if (isCorrect) {
          this.quizScore += 1;
          btn.classList.add('correct');
          this.cb.onLoveDelta(2);
        } else {
          btn.classList.add('wrong');
          optsEl.children[item.answer]?.classList.add('correct');
        }

        fbEl.classList.remove('hidden');
        fbEl.innerHTML = `
          <p>${isCorrect ? 'BENAR! ' : 'Kurang tepat! '}${item.fact}</p>
          <button type="button" id="btn-quiz-next" class="quiz-next-btn">
            ${this.quizIndex + 1 < QUIZ_QUESTIONS.length ? 'Soal Berikutnya &rarr;' : 'Lihat Skor Akhir'}
          </button>
        `;
        document.getElementById('btn-quiz-next')?.addEventListener('click', () => {
          this.quizIndex += 1;
          this.quizAnswered = false;
          this.renderQuiz();
        });
      });
      optsEl.appendChild(btn);
    });
  }

  renderQuests() {
    this.questListEl.innerHTML = '';
    for (const q of QUEST_DATA) {
      const isClaimed = this.claimedQuestId === q.id;
      const card = document.createElement('div');
      card.className = `quest-card ${isClaimed ? 'claimed' : ''}`;
      card.innerHTML = `
        <div class="quest-head">
          <span class="quest-title">${q.title}</span>
          <span class="quest-badge">${isClaimed ? 'AKTIF' : 'TERSEDIA'}</span>
        </div>
        <p class="quest-desc">${q.desc}</p>
        <button type="button" class="quest-action-btn">
          ${isClaimed ? 'Batalkan Misi' : 'Claim Misi'}
        </button>
      `;
      card.querySelector('.quest-action-btn').addEventListener('click', () => {
        this.claimedQuestId = isClaimed ? null : q.id;
        this.cb.onToast(
          this.claimedQuestId ? `Misi diklaim: ${q.title}` : 'Misi dibatalkan (Mode Free-Roam).'
        );
        this.renderQuests();
      });
      this.questListEl.appendChild(card);
    }
  }
}
