document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const canAnimate = Boolean(window.gsap) && !reducedMotion;

  /* ------------------------------ */
  /* 7. Experience Item Animations  */
  /* ------------------------------ */
if (canAnimate && window.ScrollTrigger && document.querySelector('.experience-list')) gsap.timeline({
  scrollTrigger: {
    trigger: ".experience-list",  // or .experience-section if that's a wrapper
    start: "top 100%",              // Trigger when the top of the container touches the top of the viewport
    toggleActions: "play none none reverse",
    //markers: true,                // For debugging; remove when done
    onEnter: function() {
      const loaderEl = document.getElementById('loader');
      if (loaderEl) {
        gsap.to(loaderEl, { autoAlpha: 0, duration: 0.5, ease: "power2.out" });
      }
    }
  }
})
.fromTo(".tool-badge",
  { opacity: 0, scale: 0.5 },
  { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.7)", stagger: 0.2 }
);

 const navLinks = document.querySelectorAll('.nav-right a');

 const chatButton = document.querySelector(".chat-button");

  // The launcher remains a stable click target; motion is handled by its own micro-interactions.


const filterButtons = document.querySelectorAll('#project-filters .filter-btn');
const projectCards = document.querySelectorAll('.projects-grid .project-card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    // Remove active class from all buttons and add to the clicked one
  filterButtons.forEach(btn => btn.classList.remove('active'));
    filterButtons.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
    button.classList.add('active');
    button.setAttribute('aria-pressed', 'true');

    const filterValue = button.getAttribute('data-filter').toLowerCase();

    let visibleCount = 0;
    projectCards.forEach(card => {
      // If a previous animation timeout exists, clear it
      if (card.animationTimeout) {
        clearTimeout(card.animationTimeout);
        card.animationTimeout = null;
      }

      // Remove any existing animation classes so we start fresh
      card.classList.remove('fade-in', 'fade-out');

      const cardCategory = card.getAttribute('data-category').toLowerCase();

      if (filterValue === 'all' || cardCategory === filterValue) {
        visibleCount += 1;
        // Show the card (reset inline display) and add fade-in
        card.style.display = '';
        card.classList.add('fade-in');
        // Remove fade-in after animation completes (500ms)
        card.animationTimeout = setTimeout(() => {
          card.classList.remove('fade-in');
          card.animationTimeout = null;
        }, reducedMotion ? 0 : 360);
      } else {
        // Add fade-out animation to hide the card
        card.classList.add('fade-out');
        card.animationTimeout = setTimeout(() => {
          card.style.display = 'none';
          card.classList.remove('fade-out');
          card.animationTimeout = null;
        }, reducedMotion ? 0 : 220);
      }
    });
    const resultLabel = document.getElementById('project-results');
    if (resultLabel) resultLabel.textContent = `${visibleCount} project${visibleCount === 1 ? '' : 's'}`;
  });
});

  const contactForm = document.getElementById('contact-form');
  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const formData = new FormData(contactForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const message = String(formData.get('message') || '').trim();
    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:josrp172@gmail.com?subject=${subject}&body=${body}`;
  });

  /* ------------------------------ */
  /* 2. Navigation Smooth Scroll    */
  /* ------------------------------ */
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href');
    if (targetId.startsWith('#')) {
      e.preventDefault();
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    }
    // If it's not a hash link (i.e., it's a normal URL like /news), let the browser do a full navigation.
  });
});

  /* ------------------------------ */
  /* 3. Navigation Typing Effect    */
  /* ------------------------------ */
  const navText = document.querySelector('.nav-text');
  const fullName = "Joseph Rodriguez";
  const shortName = "JR";
  let typingTimeout;
  navText?.parentElement?.addEventListener('mouseenter', () => {
    if (!finePointer || reducedMotion) return;
    clearTimeout(typingTimeout);
    navText.textContent = "";
    let i = 0;
    function type() {
      if (i < fullName.length) {
        navText.textContent += fullName[i];
        i++;
        typingTimeout = setTimeout(type, 100); // adjust speed
      }
    }
    type();
  });
  navText?.parentElement?.addEventListener('mouseleave', () => {
    clearTimeout(typingTimeout);
    navText.textContent = shortName;
  });



  /* ------------------------------ */
  /* 4. Donut Skill Arcs Init       */
  /* ------------------------------ */
  const donuts = document.querySelectorAll('.donut');
  donuts.forEach(donut => {
    const percent = donut.getAttribute('data-percent') || 0;
    const angle = parseFloat(percent) * 3.6;
    donut.style.setProperty('--percentage', angle + 'deg');
    const lbl = donut.querySelector('span'); if (lbl) lbl.textContent = percent + '%';
  });

  // AOS is initialized once, with full config, in the inline script at the bottom of index.html.

// Animate the 1-5 rating indicators for Technical Skills sequentially
document.querySelectorAll('.progress-rating').forEach(rating => {
  const level = parseInt(rating.getAttribute('data-level'));
  const segments = rating.querySelectorAll('.segment');
  segments.forEach((segment, index) => {
    if (index < level) {
      setTimeout(() => {
        segment.classList.add('filled');
      }, reducedMotion ? 0 : index * 180);
    }
  });
});

  document.querySelectorAll('.progress-rating').forEach(rating => {
  const level = parseInt(rating.getAttribute('data-level'));
  let labelText = '';
  switch(level) {
    case 1: labelText = 'Beginner'; break;
    case 2: labelText = 'Novice'; break;
    case 3: labelText = 'Intermediate'; break;
    case 4: labelText = 'Advanced'; break;
    case 5: labelText = 'Expert'; break;
    default: labelText = '';
  }
  const labelEl = rating.parentElement.querySelector('.rating-label');
  if (labelEl) {
    labelEl.textContent = labelText;
  }
});

  /* ------------------------------ */
  /* 10. Attach Project Modal Events */
  /* ------------------------------ */
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => {
      openProjectModal(card);
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openProjectModal(card);
      }
    });
  });
  window.addEventListener('click', (event) => {
    const modal = document.getElementById('project-modal');
    if (event.target === modal) {
      closeProjectModal();
    }
  });
  document.addEventListener('keydown', (event) => {
    const modal = document.getElementById('project-modal');
    if (event.key === 'Escape' && modal?.style.display === 'block') {
      closeProjectModal();
      return;
    }
    if (event.key === 'Tab' && modal?.style.display === 'block') {
      const focusable = [...modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter((el) => !el.hasAttribute('hidden'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ------------------------------ */
  /* 11. Restore This Visitor's Chat */
  /* ------------------------------ */
  renderStoredConversation();

  /* ------------------------------ */
  /* 12. Bind Chat Input Keypress   */
  /* ------------------------------ */
  const chatInput = document.getElementById('chat-input');
  chatInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      sendMessageAndResponse();
    }
  });
  chatInput.addEventListener('input', updateChatComposer);
  document.querySelectorAll('.chat-prompt').forEach((prompt) => {
    prompt.addEventListener('click', () => selectChatPrompt(prompt));
  });
  updateChatComposer();

});

/* ======================================== */
/*         Chatbox & Messaging Functions    */
/* ======================================== */
const CHAT_HISTORY_KEY = 'personaChatHistory';
const MAX_STORED_CHAT_MESSAGES = 50;
let personaChatHistory = loadStructuredChatHistory();
let isChatBusy = false;

function updateChatComposer() {
  const input = document.getElementById('chat-input');
  const composer = document.getElementById('chat-composer');
  const sendButton = document.getElementById('chat-send');
  const counter = document.getElementById('chat-char-count');
  if (!input || !composer || !sendButton || !counter) return;

  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 118)}px`;
  const length = input.value.length;
  const hasContent = Boolean(input.value.trim());
  composer.classList.toggle('has-content', length > 0);
  counter.textContent = `${length} / 1500`;
  counter.classList.toggle('is-near-limit', length >= 1350);
  sendButton.disabled = isChatBusy || !hasContent;
}

function setChatComposerState(state, message) {
  const input = document.getElementById('chat-input');
  const composer = document.getElementById('chat-composer');
  const sendButton = document.getElementById('chat-send');
  const statusText = document.getElementById('composer-status-text');
  if (!input || !composer || !sendButton || !statusText) return;

  const labels = { ready: 'Ready', thinking: 'Thinking…', responding: 'Responding…', error: 'Try again' };
  isChatBusy = state === 'thinking' || state === 'responding';
  input.disabled = isChatBusy;
  composer.classList.toggle('is-busy', isChatBusy);
  composer.classList.toggle('has-error', state === 'error');
  sendButton.classList.toggle('is-loading', isChatBusy);
  sendButton.setAttribute('aria-busy', String(isChatBusy));
  statusText.textContent = message || labels[state] || labels.ready;
  document.querySelectorAll('.chat-prompt').forEach((prompt) => {
    prompt.disabled = isChatBusy;
  });
  updateChatComposer();
}

function selectChatPrompt(prompt) {
  if (isChatBusy) return;
  const input = document.getElementById('chat-input');
  input.value = prompt.dataset.prompt || '';
  updateChatComposer();
  input.focus();
}

function loadStructuredChatHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(CHAT_HISTORY_KEY) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((message) => message && ['user', 'assistant'].includes(message.role))
      .map((message) => ({
        role: message.role,
        content: String(message.content || '').slice(0, 4000),
        createdAt: message.createdAt || null
      }))
      .filter((message) => message.content)
      .slice(-MAX_STORED_CHAT_MESSAGES);
  } catch (_) {
    return [];
  }
}

function rememberChatMessage(role, content) {
  personaChatHistory.push({
    role,
    content: String(content).slice(0, 4000),
    createdAt: new Date().toISOString()
  });
  personaChatHistory = personaChatHistory.slice(-MAX_STORED_CHAT_MESSAGES);
  localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(personaChatHistory));
}

function createStoredChatMessage(message) {
  const messageElement = document.createElement('div');
  messageElement.classList.add('chat-message');

  if (message.role === 'user') {
    messageElement.classList.add('user-message');
    messageElement.textContent = message.content;
    return messageElement;
  }

  messageElement.classList.add('bot-message');
  const avatar = document.createElement('img');
  avatar.src = '/static/images/profile.jpg';
  avatar.alt = 'Bot Avatar';
  avatar.classList.add('bot-avatar');
  const content = document.createElement('span');
  renderChatMarkdown(content, message.content);
  messageElement.append(avatar, content);
  return messageElement;
}

function renderStoredConversation() {
  const chatBody = document.querySelector('.chatbox-body');
  if (!chatBody) return;

  chatBody.replaceChildren();
  chatBody.appendChild(createStoredChatMessage({
    role: 'assistant',
    content: 'Hello! Ask me anything about Joseph\'s work, experience, or background.'
  }));
  personaChatHistory.forEach((message) => {
    chatBody.appendChild(createStoredChatMessage(message));
  });
  chatBody.scrollTop = chatBody.scrollHeight;
}

function renderChatMarkdown(container, markdown) {
  const source = String(markdown || '');
  if (!window.marked || typeof window.marked.parse !== 'function') {
    container.textContent = source;
    return;
  }

  const template = document.createElement('template');
  template.innerHTML = window.marked.parse(source, {
    breaks: true,
    gfm: true,
    headerIds: false,
    mangle: false
  });

  const allowedTags = new Set([
    'A', 'BLOCKQUOTE', 'BR', 'CODE', 'DEL', 'EM', 'H1', 'H2', 'H3',
    'H4', 'H5', 'H6', 'HR', 'LI', 'OL', 'P', 'PRE', 'STRONG', 'UL'
  ]);
  const dangerousTags = new Set(['IFRAME', 'OBJECT', 'SCRIPT', 'STYLE', 'SVG', 'MATH']);

  [...template.content.querySelectorAll('*')].forEach((element) => {
    if (!allowedTags.has(element.tagName)) {
      if (dangerousTags.has(element.tagName)) {
        element.remove();
      } else {
        element.replaceWith(...element.childNodes);
      }
      return;
    }

    [...element.attributes].forEach((attribute) => {
      const isLinkAttribute = element.tagName === 'A' && ['href', 'title'].includes(attribute.name);
      if (!isLinkAttribute) element.removeAttribute(attribute.name);
    });

    if (element.tagName === 'A') {
      const href = element.getAttribute('href') || '';
      if (!/^(https?:|mailto:)/i.test(href)) {
        element.removeAttribute('href');
      } else {
        element.target = '_blank';
        element.rel = 'noopener noreferrer';
      }
    }
  });

  container.classList.add('chat-markdown');
  container.replaceChildren(template.content.cloneNode(true));
}

function typeChatMarkdown(container, markdown, { onProgress, onComplete } = {}) {
  renderChatMarkdown(container, markdown);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (onComplete) onComplete();
    return;
  }

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const parts = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeValue) parts.push({ node, text: node.nodeValue, revealed: false });
  }

  const totalCharacters = parts.reduce((total, part) => total + part.text.length, 0);
  if (!totalCharacters) {
    if (onComplete) onComplete();
    return;
  }

  const revealableSelector = 'p, li, ul, ol, h1, h2, h3, h4, h5, h6, blockquote, pre, hr';
  container.querySelectorAll(revealableSelector).forEach((element) => {
    element.classList.add('chat-pending');
  });
  parts.forEach((part) => { part.node.nodeValue = ''; });
  container.classList.add('is-typing');
  container.setAttribute('aria-busy', 'true');

  const charactersPerSecond = 70;
  let startedAt;
  let revealed = 0;
  let partIndex = 0;
  let partOffset = 0;

  function revealFrame(timestamp) {
    if (!startedAt) startedAt = timestamp;
    const target = Math.min(
      totalCharacters,
      Math.max(1, Math.floor(((timestamp - startedAt) / 1000) * charactersPerSecond))
    );
    let remaining = target - revealed;

    while (remaining > 0 && partIndex < parts.length) {
      const part = parts[partIndex];
      const count = Math.min(remaining, part.text.length - partOffset);
      if (count > 0 && !part.revealed && part.text.trim()) {
        let parent = part.node.parentElement;
        while (parent && parent !== container) {
          parent.classList.remove('chat-pending');
          parent = parent.parentElement;
        }
        part.revealed = true;
      }
      part.node.nodeValue += part.text.slice(partOffset, partOffset + count);
      partOffset += count;
      revealed += count;
      remaining -= count;
      if (partOffset === part.text.length) {
        partIndex += 1;
        partOffset = 0;
      }
    }

    if (onProgress) onProgress();
    if (revealed < totalCharacters) {
      requestAnimationFrame(revealFrame);
    } else {
      container.querySelectorAll('.chat-pending').forEach((element) => {
        element.classList.remove('chat-pending');
      });
      container.classList.remove('is-typing');
      container.removeAttribute('aria-busy');
      if (onComplete) onComplete();
    }
  }

  requestAnimationFrame(revealFrame);
}

function toggleChat() {
  const chatbox = document.getElementById('chatbox');
  const launcher = document.querySelector('.chat-button');
  if (chatbox.style.display === 'flex') {
    closeChat();
  } else {
    chatbox.style.display = 'flex';
    chatbox.setAttribute('aria-hidden', 'false');
    if (launcher) launcher.setAttribute('aria-expanded', 'true');
    renderStoredConversation();
    setTimeout(() => document.getElementById('chat-input')?.focus(), 180);
  }
}

function closeChat() {
  const chatbox = document.getElementById('chatbox');
  const launcher = document.querySelector('.chat-button');
  chatbox.style.display = 'none';
  chatbox.setAttribute('aria-hidden', 'true');
  if (launcher) launcher.setAttribute('aria-expanded', 'false');
}

function sendMessage() {
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  if (message) {
    const chatBody = document.querySelector('.chatbox-body');
    const userMsgDiv = document.createElement('div');
    userMsgDiv.classList.add('chat-message', 'user-message');
    userMsgDiv.textContent = message;
    chatBody.appendChild(userMsgDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
    input.value = '';
    rememberChatMessage('user', message);
    updateChatComposer();
  }
}

async function sendMessageAndResponse() {
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  if (!message || isChatBusy) return;
  const chatBody = document.querySelector('.chatbox-body');
  setChatComposerState('thinking');

  // Append user's message
  const userMsgDiv = document.createElement('div');
  userMsgDiv.classList.add('chat-message', 'user-message');
  userMsgDiv.textContent = message;
  chatBody.appendChild(userMsgDiv);
  chatBody.scrollTop = chatBody.scrollHeight;
  input.value = '';
  updateChatComposer();
  const priorHistory = personaChatHistory.slice(-6).map(({ role, content }) => ({ role, content }));
  rememberChatMessage('user', message);

  // Append temporary bot message with typing indicator
  const botMsgDiv = document.createElement('div');
  botMsgDiv.classList.add('chat-message', 'bot-message');
  const botAvatar = document.createElement('img');
  botAvatar.src = '/static/images/profile.jpg';
  botAvatar.alt = 'Bot Avatar';
  botAvatar.classList.add('bot-avatar');
  const botTextSpan = document.createElement('span');
  botMsgDiv.appendChild(botAvatar);
  botMsgDiv.appendChild(botTextSpan);
  chatBody.appendChild(botMsgDiv);
  chatBody.scrollTop = chatBody.scrollHeight;

  // Animated three-dot typing indicator
  botTextSpan.className = 'chat-typing';
  botTextSpan.innerHTML = '<i></i><i></i><i></i>';

  try {
    const response = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history: priorHistory })
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.response) {
      throw new Error(data.error || 'The AI persona could not answer right now.');
    }

    const finalResponse = data.response;
    rememberChatMessage('assistant', finalResponse);
    setChatComposerState('responding');
    botTextSpan.className = '';
    botTextSpan.innerHTML = '';
    let lastAutoScroll = 0;
    typeChatMarkdown(botTextSpan, finalResponse, {
      onProgress: () => {
        const now = Date.now();
        if (now - lastAutoScroll >= 80) {
          chatBody.scrollTop = chatBody.scrollHeight;
          lastAutoScroll = now;
        }
      },
      onComplete: () => {
        chatBody.scrollTop = chatBody.scrollHeight;
        setChatComposerState('ready');
      }
    });
  } catch (error) {
    console.error("Error sending message:", error);
    botTextSpan.className = '';
    botTextSpan.textContent = error.message || "An error occurred. Please try again later.";
    setChatComposerState('error');
    setTimeout(() => setChatComposerState('ready'), 2800);
  }
}

function clearPersonaChat() {
  if (!confirm('Clear this conversation and start fresh?')) return;
  personaChatHistory = [];
  localStorage.removeItem(CHAT_HISTORY_KEY);
  renderStoredConversation();
}

/* ======================================== */
/*    Experience "See More" Toggle Function */
/* ======================================== */
function toggleExtra(button) {
  const experienceDetails = button.closest('.experience-details');
  const extraContent = experienceDetails.querySelector('.experience-extra');
  if (!extraContent) return;
  const isOpen = button.getAttribute('aria-expanded') === 'true';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  button.setAttribute('aria-expanded', String(!isOpen));
  button.textContent = isOpen ? 'see more...' : 'see less...';

  if (reduced) {
    extraContent.style.display = isOpen ? 'none' : 'block';
    return;
  }

  extraContent.classList.add('is-animating');
  if (!isOpen) {
    extraContent.style.display = 'block';
    extraContent.style.height = '0px';
    extraContent.style.opacity = '0';
    requestAnimationFrame(() => {
      extraContent.style.height = `${extraContent.scrollHeight}px`;
      extraContent.style.opacity = '1';
    });
  } else {
    extraContent.style.height = `${extraContent.scrollHeight}px`;
    extraContent.style.opacity = '1';
    requestAnimationFrame(() => {
      extraContent.style.height = '0px';
      extraContent.style.opacity = '0';
    });
  }

  let settled = false;
  const finish = (event) => {
    if (event && event.propertyName !== 'height') return;
    if (settled) return;
    settled = true;
    extraContent.removeEventListener('transitionend', finish);
    extraContent.classList.remove('is-animating');
    if (isOpen) extraContent.style.display = 'none';
    extraContent.style.removeProperty('height');
    extraContent.style.removeProperty('opacity');
  };
  extraContent.addEventListener('transitionend', finish);
  setTimeout(() => finish(), 480);
}

/* ======================================== */
/*         Project Modal Functions          */
/* ======================================== */
let projectModalTrigger = null;

function openProjectModal(card) {
  projectModalTrigger = card;
  const title = card.getAttribute('data-title') || "Project Title";
  // Get the full HTML content from data-description without additional replacements
  const description = card.getAttribute('data-description') || "Full project details here.";
  const imageSrc = card.getAttribute('data-image') || card.querySelector('img').src;

  // Populate the modal elements
  document.getElementById('modal-title').innerHTML = title;
  document.getElementById('modal-description').innerHTML = description;
  document.getElementById('modal-image').src = imageSrc;
  const modal = document.getElementById('project-modal');
  const content = modal.querySelector('.modal-content');
  modal.style.display = "block";
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.gsap && !reducedMotion) {
    gsap.killTweensOf([modal, content]);
    gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: .24, ease: 'power1.out' });
    gsap.fromTo(content,
      { opacity: 0, y: 34, scale: .965, rotateX: -4 },
      { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: .52, ease: 'power3.out', delay: .04 }
    );
  }
  modal.querySelector('.modal-close')?.focus();


}

function closeProjectModal() {
  const modal = document.getElementById('project-modal');
  const content = modal.querySelector('.modal-content');
  const finish = () => {
    modal.style.display = "none";
    modal.setAttribute('aria-hidden', 'true');
    modal.style.removeProperty('opacity');
    content.style.removeProperty('opacity');
    content.style.removeProperty('transform');
    document.body.classList.remove('modal-open');
    projectModalTrigger?.focus();
  };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.gsap && !reducedMotion) {
    gsap.killTweensOf([modal, content]);
    gsap.to(content, { opacity: 0, y: 20, scale: .975, duration: .22, ease: 'power2.in' });
    gsap.to(modal, { opacity: 0, duration: .26, ease: 'power1.in', onComplete: finish });
  } else {
    finish();
  }
}

///
 const sections = ['#banner', '#experience', '#projects', '#contact'];
  const navLinks = document.querySelectorAll('.nav-right a');

  function setActiveLink(hash) {
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === hash) {
        link.classList.add('active');
      }
    });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      // For Home (#banner), only mark it active if nearly fully visible
      if (entry.target.id === 'banner') {
        if (entry.intersectionRatio >= 0.8) {
          setActiveLink('#banner');
        } else if (window.scrollY > 100) {
          // If we've scrolled away from the banner, remove its active state
          setActiveLink('');
        }
      } else {
        if (entry.isIntersecting) {
          setActiveLink('#' + entry.target.id);
        }
      }
    });
  }, { threshold: [0.8, 0.6] }); // Use a higher threshold for Home

  sections.forEach(selector => {
    const sec = document.querySelector(selector);
    if (sec) observer.observe(sec);
  });







