/* ═══════════════════════════════════════════════════════════════
   BOT — Máquina de Estados para Captura de Leads
   100% front-end, embutido no código, funciona em produção.
   ═══════════════════════════════════════════════════════════════ */

// ——— CONFIGURAÇÃO: SheetDB API ———
const SHEETDB_URL = 'https://sheetdb.io/api/v1/abds52vufyflh';

// ——— FLUXO DE PERGUNTAS ———
const STEPS = [
  {
    id: 'nome',
    type: 'text',
    message: 'Empresas que usam nosso CRM estão vendendo até 300% mais com IA e automações. Quer descobrir como isso pode funcionar no seu negócio?\n\nQue bom ter você aqui! 🚀\n\nPara começar, qual é o seu nome completo?',
    placeholder: 'Digite seu nome completo...',
  },
  {
    id: 'whatsapp',
    type: 'text',
    message: 'Pronto {nome}, agora informe seu número de WhatsApp com DDD para podermos entrar em contato?',
    placeholder: '(11) 99999-9999',
  },
  {
    id: 'email',
    type: 'text',
    message: 'Excelente! Agora, qual o seu melhor e-mail?',
    placeholder: 'seu@email.com',
  },
  {
    id: 'instagram',
    type: 'text',
    message: 'E o @ do Instagram da sua empresa?',
    placeholder: '@suaempresa',
  },
  {
    id: 'funcao',
    type: 'options',
    message: 'Qual a sua função na empresa?',
    options: ['Dono/Sócio', 'Diretor/C-Level', 'Gerente', 'Coordenador', 'Vendedor', 'Marketing', 'Outro'],
  },
  {
    id: 'empresa',
    type: 'text',
    message: 'Legal! E qual o nome da sua empresa?',
    placeholder: 'Nome da empresa...',
  },
  {
    id: 'segmento',
    type: 'options',
    message: 'Em qual segmento sua empresa atua?',
    options: ['Infoprodutos', 'Agência', 'E-commerce', 'Saúde/Estética', 'Imobiliária', 'Educação', 'Outro'],
  },
  {
    id: 'faturamento',
    type: 'options',
    message: 'Qual a faixa de faturamento mensal da sua empresa?',
    options: ['Até R$ 10 mil', 'R$ 10 mil a R$ 50 mil', 'R$ 50 mil a R$ 100 mil', 'R$ 100 mil a R$ 500 mil', 'Mais de R$ 500 mil'],
  },
  {
    id: 'equipe',
    type: 'options',
    message: 'Com relação ao seu time, quantas pessoas atuam no setor comercial (vendas e atendimento)?',
    options: ['1 a 5 pessoas', '6 a 15 pessoas', '16 a 40 pessoas', 'Mais de 40 pessoas'],
  },
  {
    id: 'sistema',
    type: 'options',
    message: 'Você já utiliza algum CRM ou sistema de gestão atualmente?',
    options: ['Não uso nenhum', 'Planilhas (Excel/Sheets)', 'Outro CRM', 'Sistema próprio'],
  },
  {
    id: 'final',
    type: 'final',
    message: 'Excelente, {nome}! 🎉\n\nObrigado pelas informações. Tem alguma dúvida ou gostaria de falar com nosso time comercial? Ou prefere ir direto para a contratação?',
    options: [
      { label: 'Quero contratar agora — ir para pagamento', action: 'pay' },
      { label: 'Tenho dúvidas, quero falar com o time comercial', action: 'talk' },
    ],
  },
];

// ——— STATE ———
let currentStep = 0;
let leadData = {};

// ——— DOM ELEMENTS ———
function getEls() {
  return {
    overlay: document.getElementById('bot-overlay'),
    modal: document.getElementById('bot-modal'),
    messages: document.getElementById('bot-messages'),
    inputArea: document.getElementById('bot-input-area'),
    input: document.getElementById('bot-input'),
    sendBtn: document.getElementById('bot-send-btn'),
    closeBtn: document.getElementById('bot-close'),
  };
}

// ——— HELPERS ———
function replaceVars(text) {
  return text.replace(/\{nome\}/g, leadData.nome || 'você');
}

function scrollToBottom() {
  const { messages } = getEls();
  setTimeout(() => {
    messages.scrollTop = messages.scrollHeight;
  }, 50);
}

function addBotMessage(text) {
  const { messages } = getEls();
  const div = document.createElement('div');
  div.className = 'bot-msg bot-msg--bot';
  div.textContent = replaceVars(text);
  messages.appendChild(div);
  scrollToBottom();
}

function addUserMessage(text) {
  const { messages } = getEls();
  const div = document.createElement('div');
  div.className = 'bot-msg bot-msg--user';
  div.textContent = text;
  messages.appendChild(div);
  scrollToBottom();
}

function showTyping() {
  const { messages } = getEls();
  const div = document.createElement('div');
  div.className = 'bot-typing';
  div.id = 'bot-typing-indicator';
  div.innerHTML = '<span class="bot-typing__dot"></span><span class="bot-typing__dot"></span><span class="bot-typing__dot"></span>';
  messages.appendChild(div);
  scrollToBottom();
}

function hideTyping() {
  const el = document.getElementById('bot-typing-indicator');
  if (el) el.remove();
}

function showOptions(options) {
  const { messages, inputArea } = getEls();
  inputArea.classList.add('hidden');

  const wrapper = document.createElement('div');
  wrapper.className = 'bot-options';

  options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = 'bot-option-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => {
      // remove all option buttons
      wrapper.remove();
      handleAnswer(opt);
    });
    wrapper.appendChild(btn);
  });

  messages.appendChild(wrapper);
  scrollToBottom();
}

function showFinalOptions(options) {
  const { messages, inputArea } = getEls();
  inputArea.classList.add('hidden');

  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'display:flex;flex-direction:column;gap:8px;width:100%;animation:msg-in 0.3s ease-out;';

  options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = opt.action === 'pay' ? 'bot-final-btn bot-final-btn--primary' : 'bot-final-btn bot-final-btn--secondary';
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      leadData.decisaoFinal = opt.label;
      addUserMessage(opt.label);

      // Enviar dados
      submitLead();

      if (opt.action === 'pay') {
        // Redirecionar para pagamento (pode ser atualizado depois)
        setTimeout(() => {
          addBotMessage('Redirecionando você para o pagamento... 🚀');
        }, 600);
      } else {
        // Redirecionar para WhatsApp do comercial
        setTimeout(() => {
          addBotMessage('Perfeito! Vou te conectar com nosso time agora mesmo. Redirecionando para o WhatsApp... 💬');
          setTimeout(() => {
            window.open('https://wa.me/551100000000?text=Olá! Vim pelo site e gostaria de saber mais sobre o CRM Masters.', '_blank');
          }, 1500);
        }, 600);
      }
    });
    wrapper.appendChild(btn);
  });

  messages.appendChild(wrapper);
  scrollToBottom();
}

// ——— CORE LOGIC ———
function showCurrentStep() {
  const step = STEPS[currentStep];
  const { inputArea, input } = getEls();

  showTyping();

  setTimeout(() => {
    hideTyping();
    addBotMessage(step.message);

    if (step.type === 'text') {
      inputArea.classList.remove('hidden');
      input.placeholder = step.placeholder || 'Digite aqui...';
      input.value = '';
      input.focus();
    } else if (step.type === 'options') {
      showOptions(step.options);
    } else if (step.type === 'final') {
      setTimeout(() => {
        showFinalOptions(step.options);
      }, 300);
    }
  }, 1000 + Math.random() * 500); // delay realista de "digitação"
}

function handleAnswer(value) {
  const step = STEPS[currentStep];

  addUserMessage(value);
  leadData[step.id] = value;

  const { inputArea } = getEls();
  inputArea.classList.add('hidden');

  currentStep++;

  if (currentStep < STEPS.length) {
    setTimeout(() => {
      showCurrentStep();
    }, 400);
  }
}

// ——— SUBMIT TO GOOGLE SHEETS VIA SHEETDB ———
async function submitLead() {
  console.log('📋 Lead capturado:', leadData);

  try {
    const response = await fetch(SHEETDB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: [{
          Timestamp: new Date().toISOString(),
          Nome: leadData.nome || '',
          WhatsApp: leadData.whatsapp || '',
          Email: leadData.email || '',
          Instagram: leadData.instagram || '',
          Funcao: leadData.funcao || '',
          Empresa: leadData.empresa || '',
          Segmento: leadData.segmento || '',
          Faturamento: leadData.faturamento || '',
          Equipe: leadData.equipe || '',
          Sistema: leadData.sistema || '',
          Decisao: leadData.decisaoFinal || '',
          Origem: window.location.href,
        }]
      }),
    });
    const result = await response.json();
    console.log('✅ Lead enviado com sucesso!', result);
  } catch (err) {
    console.error('❌ Erro ao enviar lead:', err);
  }
}

// ——— OPEN / CLOSE ———
function openBot() {
  const { overlay, modal } = getEls();
  overlay.classList.add('active');
  modal.classList.add('active');

  // Se é a primeira vez, inicia o fluxo
  if (currentStep === 0 && !leadData.nome) {
    showCurrentStep();
  }
}

function closeBot() {
  const { overlay, modal } = getEls();
  overlay.classList.remove('active');
  modal.classList.remove('active');
}

function resetBot() {
  currentStep = 0;
  leadData = {};
  const { messages } = getEls();
  messages.innerHTML = '';
}

// ——— INIT ———
export function initBot() {
  const { overlay, closeBtn, input, sendBtn } = getEls();

  // Fechar
  closeBtn.addEventListener('click', closeBot);
  overlay.addEventListener('click', closeBot);

  // Enviar com Enter
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      handleAnswer(input.value.trim());
    }
  });

  // Enviar com botão
  sendBtn.addEventListener('click', () => {
    if (input.value.trim()) {
      handleAnswer(input.value.trim());
    }
  });

  // Conectar TODOS os botões CTA da página
  document.querySelectorAll('[data-bot-trigger]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      // Reset se já completou
      if (currentStep >= STEPS.length) {
        resetBot();
      }
      openBot();
    });
  });
}
