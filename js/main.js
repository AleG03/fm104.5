function initTheme() {
  const toggle = document.querySelector('.sound-toggle');
  const themeKey = 'fm1045-theme';
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  const applyTheme = theme => {
    document.body.classList.toggle('theme-dark', theme === 'dark');

    if (toggle) {
      toggle.textContent = theme === 'dark' ? '◑' : '◒';
    }
  };

  const savedTheme = localStorage.getItem(themeKey);
  applyTheme(savedTheme || (systemPrefersDark ? 'dark' : 'light'));

  toggle?.addEventListener('click', () => {
    const nextTheme = document.body.classList.contains('theme-dark') ? 'light' : 'dark';
    applyTheme(nextTheme);
    localStorage.setItem(themeKey, nextTheme);
  });
}

function initNav() {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.site-nav-toggle');
  const nav = document.querySelector('#site-nav');
  const navLinks = nav ? nav.querySelectorAll('a') : [];
  const media = window.matchMedia('(max-width: 760px)');

  if (!header || !toggle || !nav) return;

  const closeNav = () => {
    header.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
  };


  const openNav = () => {
    header.classList.add('nav-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation menu');
  };


  toggle.addEventListener('click', () => {
    const isOpen = header.classList.contains('nav-open');

    if (isOpen) {
      closeNav();
      return;
    }

    openNav();
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (media.matches) closeNav();
    });
  });

  media.addEventListener('change', event => {
    if (!event.matches) closeNav();
  });

  closeNav();
}

function initClock() {
  const clock = document.querySelector('#on-air-time');

  if (!clock) return;

  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(new Date());
  };

  tick();
  setInterval(tick, 1000);
}

function initTerminal() {
  const terminal = document.querySelector('[data-terminal]');

  if (!terminal) return;

  const output = terminal.querySelector('.term-output');
  const input = terminal.querySelector('.term-input');

  const files = {
    'now.txt': [
      'keeping things simple.',
      'shipping things quietly.',
      'documenting the useful bits.'
    ],
    'why_104.5.txt': [
      'Why 104.5? Because where I live, 104.5 is the frequency of Virgin Radio, a rock station.',
      'It kept me company during my days in the kitchen, and on evening drives.',
      'This little file is a quiet nod to that sound, that time, and that part of my life.'
    ]
  };

  const commands = ['help', 'ls', 'cat', 'clear'];

  const scrollToBottom = () => {
    output.scrollTop = output.scrollHeight;
  };

  const printLine = line => {
    const p = document.createElement('p');
    p.innerHTML = line;
    output.appendChild(p);
  };

  const printLines = lines => {
    lines.forEach(printLine);
  };

  const completeCommand = value => {
    const command = value.trimStart();

    if (!command) return value;

    const commandMatch = commands.filter(item => item.startsWith(command));
    if (commandMatch.length === 1) return commandMatch[0];

    if (command === 'cat') {
      const fileNames = Object.keys(files);
      return fileNames.length === 1 ? `cat ${fileNames[0]}` : value;
    }

    if (command.startsWith('cat ')) {
      const query = command.slice(4);
      const fileMatch = Object.keys(files).filter(name => name.startsWith(query));

      if (fileMatch.length === 1) {
        return `cat ${fileMatch[0]}`;
      }
    }

    return value;
  };

  const runCommand = value => {
    const command = value.trim();
    printLine(`<em>~</em> ${command || '&nbsp;'}`);

    if (!command) {
      scrollToBottom();
      return;
    }

    if (command === 'help') {
      printLines(['Available commands: help, ls, cat, clear']);
      scrollToBottom();
      return;
    }

    if (command === 'ls') {
      printLines(['now.txt&nbsp;&nbsp;why_104.5.txt']);
      scrollToBottom();
      return;
    }

    if (command === 'clear') {
      output.innerHTML = '';
      return;
    }

    if (command === 'cat') {
      printLines(['cat: missing file name']);
      scrollToBottom();
      return;
    }

    if (command.startsWith('cat ')) {
      const name = command.slice(4).trim();

      if (files[name]) {
        printLines(files[name]);
        scrollToBottom();
        return;
      }

      printLines([`cat: ${name}: No such file`]);
      scrollToBottom();
      return;
    }

    printLines([`Command not found: ${command}`]);
    scrollToBottom();
  };

  input.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      event.preventDefault();
      input.value = completeCommand(input.value);
      return;
    }

    if (event.key !== 'Enter') return;

    event.preventDefault();
    runCommand(input.value);
    input.value = '';
  });

  terminal.addEventListener('click', () => {
    input.focus();
  });

  scrollToBottom();
}

initTheme();
initNav();
initClock();
initTerminal();
