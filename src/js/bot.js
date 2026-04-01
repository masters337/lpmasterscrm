/* ═══════════════════════════════════════════════════════════════
   BOT — Máquina de Estados para Captura de Leads
   100% front-end, embutido no código, funciona em produção.
   ═══════════════════════════════════════════════════════════════ */

const SHEETDB_URL = '/api/webhook';

// ——— FLUXO DE PERGUNTAS ———
const STEPS = [
  {
    id: 'nome',
    type: 'text',
    messages: [
      'Empresas que usam nosso CRM estão vendendo até 300% mais com IA e automações. Quer descobrir como isso pode funcionar no seu negócio?',
      'Que bom ter você aqui! 🚀 Para começar, qual é o seu nome completo?'
    ],
    placeholder: 'Digite seu nome completo...',
  },
  {
    id: 'whatsapp',
    type: 'text',
    message: 'Prazer, {nome}! Qual seu WhatsApp para contato?',
    placeholder: '(11) 99999-9999',
  },
  {
    id: 'email',
    type: 'text',
    message: 'Perfeito! E qual seu melhor e-mail?',
    placeholder: 'seu@email.com',
  },
  {
    id: 'instagram',
    type: 'text',
    message: 'Qual o @ do Instagram da sua empresa?',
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
    message: 'Qual o nome da sua empresa?',
    placeholder: 'Nome da empresa...',
  },
  {
    id: 'segmento',
    type: 'options',
    message: 'Em qual segmento a {empresa} atua?',
    options: ['E-commerce', 'Serviços', 'Varejo Físico', 'Infoprodutos', 'Saúde/Estética', 'Educação', 'Imobiliário', 'Outro'],
  },
  {
    id: 'faturamento',
    type: 'options',
    message: 'Qual a faixa de faturamento mensal do negócio?',
    options: ['Até R$ 10 mil', 'R$ 10 mil - R$ 50 mil', 'R$ 50 mil - R$ 200 mil', 'R$ 200 mil - R$ 500 mil', 'Acima de R$ 500 mil'],
  },
  {
    id: 'equipe',
    type: 'options',
    message: 'Quantas pessoas tem na equipe de vendas/atendimento?',
    options: ['Só eu', '2 a 5 pessoas', '6 a 15 pessoas', '16 a 50 pessoas', 'Mais de 50'],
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
    messages: [
      'Excelente, {nome}! 🎉 Obrigado pelas informações.',
      'Tem alguma dúvida ou gostaria de falar com nosso time comercial? Ou prefere ir direto para a contratação?'
    ],
    options: [
      { label: 'Tenho dúvidas, quero falar com o time comercial', action: 'talk', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>' },
      { label: 'Quero contratar agora — ir para pagamento', action: 'pay', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>' },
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
  let result = text.replace(/\{nome\}/g, leadData.nome || 'você');
  result = result.replace(/\{empresa\}/g, leadData.empresa || 'sua empresa');
  return result;
}

function scrollToBottom() {
  const { messages } = getEls();
  setTimeout(() => {
    messages.scrollTop = messages.scrollHeight;
  }, 50);
}

import anaAvatarURL from '../assets/images/ana-rodrigues.png';

function addBotMessage(text) {
  const { messages } = getEls();
  
  const wrapper = document.createElement('div');
  wrapper.className = 'bot-msg-wrapper';
  
  const avatar = document.createElement('div');
  avatar.className = 'bot-msg-avatar';
  avatar.innerHTML = `<img src="${anaAvatarURL}" alt="Ana">`;
  
  const div = document.createElement('div');
  div.className = 'bot-msg bot-msg--bot';
  div.innerHTML = replaceVars(text);
  
  wrapper.appendChild(avatar);
  wrapper.appendChild(div);
  
  messages.appendChild(wrapper);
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
  
  const wrapper = document.createElement('div');
  wrapper.className = 'bot-msg-wrapper';
  wrapper.id = 'bot-typing-indicator';
  
  const avatar = document.createElement('div');
  avatar.className = 'bot-msg-avatar';
  avatar.innerHTML = '<img src="./assets/images/ana-rodrigues.png" alt="Ana">';
  
  const div = document.createElement('div');
  div.className = 'bot-typing';
  div.innerHTML = '<span class="bot-typing__dot"></span><span class="bot-typing__dot"></span><span class="bot-typing__dot"></span>';
  
  wrapper.appendChild(avatar);
  wrapper.appendChild(div);
  
  messages.appendChild(wrapper);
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
    btn.className = opt.action === 'pay' ? 'bot-final-btn bot-final-btn--primary' : 'bot-final-btn bot-final-btn--outline';
    
    // Incluir o ícone, se existir, e o texto
    if (opt.icon) {
      btn.innerHTML = `<span class="bot-final-btn__icon">${opt.icon}</span> ${opt.label}`;
    } else {
      btn.textContent = opt.label;
    }
    
    btn.addEventListener('click', () => {
      leadData.decisaoFinal = opt.label;
      addUserMessage(opt.label);

      // Enviar dados
      submitLead();

      if (opt.action === 'pay') {
        // Redirecionar para pagamento
        setTimeout(() => {
          addBotMessage('Redirecionando você para o pagamento... 🚀');
        }, 600);
      } else {
        // Redirecionar comercial
        setTimeout(() => {
          addBotMessage('Perfeito! Vou te conectar com nosso time agora mesmo. Redirecionando para o WhatsApp... 💬');
          setTimeout(() => {
            window.open('https://api.whatsapp.com/send/?phone=5511985498049&text=Ol%C3%A1%21+Preciso+de+ajuda+com+o+CRM+Masters&type=phone_number&app_absent=0', '_blank');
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

  const messagesToRun = step.messages || [step.message];

  // Helper para mostrar as mensagens sequencialmente
  const showMessagesSequentially = (msgs, index) => {
    if (index >= msgs.length) {
      // Quando acabar de exibir as mensagens, mostra a UI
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
      return;
    }

    // Mostra a mensagem atual
    hideTyping();
    addBotMessage(msgs[index]);

    // Se houver mais mensagens, mostra o digitando e chama a próxima
    if (index + 1 < msgs.length) {
      showTyping();
      setTimeout(() => {
        showMessagesSequentially(msgs, index + 1);
      }, 1000 + Math.random() * 500);
    } else {
      showMessagesSequentially(msgs, index + 1);
    }
  };

  setTimeout(() => {
    showMessagesSequentially(messagesToRun, 0);
  }, 1000 + Math.random() * 500);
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
