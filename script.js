document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     1. 導覽列手機選單切換 & 錨點平滑滾動 (Smooth Scroll)
     ======================================================================== */
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link, .js-smooth-scroll, .nav-brand');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      navMenu.classList.toggle('is-open');
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (!targetId || !targetId.startsWith('#')) {
        return;
      }

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        event.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      if (navMenu && navMenu.classList.contains('is-open') && navToggle) {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  /* ========================================================================
     2. 互動式「15 秒晨間慢活距離快篩」微測驗
     ======================================================================== */
  const quizForm = document.getElementById('quiz-form');
  const quizProgress = document.getElementById('quiz-progress');
  const quizResult = document.getElementById('quiz-result');
  const quizResultTitle = document.getElementById('quiz-result-title');
  const quizResultDesc = document.getElementById('quiz-result-desc');
  const quizResetBtn = document.getElementById('quiz-reset-btn');

  const evaluateQuiz = () => {
    if (!quizForm || !quizProgress || !quizResult || !quizResultTitle || !quizResultDesc) {
      return;
    }

    const questions = ['q1', 'q2', 'q3'];
    let answeredCount = 0;
    let totalScore = 0;

    questions.forEach((name) => {
      const selected = quizForm.querySelector(`input[name="${name}"]:checked`);
      if (selected) {
        answeredCount += 1;
        totalScore += Number(selected.value);
      }
    });

    quizProgress.textContent = `目前作答進度：${answeredCount} / 3 題`;

    if (answeredCount < 3) {
      quizResult.classList.add('is-hidden');
      return;
    }

    if (totalScore <= 4) {
      quizResultTitle.textContent = '診斷結果：重度「報復性熬夜」求生預備軍';
      quizResultDesc.textContent =
        '你的生活真的塞太滿了！今天先不用逼自己早睡或吃大餐，允許自己發呆 5 分鐘，明天路過超商順手買一顆茶葉蛋就已經很棒了。';
    } else if (totalScore <= 7) {
      quizResultTitle.textContent = '診斷結果：正在尋找平衡的「微卡關外宿生」';
      quizResultDesc.textContent =
        '你其實很想好好照顧自己，只是常被報告和早八追著跑！你距離理想慢活，只差「多喝 300cc 溫水」與「睡前少滑 10 分鐘手機」的一步。';
    } else {
      quizResultTitle.textContent = '診斷結果：自帶療癒結界的「+1% 慢活實踐家」';
      quizResultDesc.textContent =
        '太棒了！你已經掌握不勉強自己的生存節奏。繼續保持這份零罪惡感的微小照顧，也把這份餘裕帶給身邊還在爆肝的室友吧！';
    }

    quizResult.classList.remove('is-hidden');
  };

  if (quizForm) {
    quizForm.addEventListener('change', evaluateQuiz);
  }

  if (quizResetBtn && quizForm && quizProgress && quizResult) {
    quizResetBtn.addEventListener('click', () => {
      quizForm.reset();
      quizProgress.textContent = '目前作答進度：0 / 3 題';
      quizResult.classList.add('is-hidden');
    });
  }

  /* ========================================================================
     3. 一鍵複製「超商 50 元原型食物採買清單」
     ======================================================================== */
  const copyGroceryBtn = document.getElementById('copy-grocery-btn');
  const groceryListText = [
    '【Unihack 101 超商 50 元原型食物採買清單】',
    '1. 茶葉蛋 1 顆（優質蛋白質）',
    '2. 無糖豆漿 1 瓶（植物性蛋白＋補水）',
    '3. 香蕉 1 根或地瓜小份（穩定精神的原型碳水）',
    '免開火、約 50 元就能把營養帶回外宿套房！'
  ].join('\n');

  const fallbackCopyText = (text) => {
    const tempTextarea = document.createElement('textarea');
    tempTextarea.value = text;
    tempTextarea.setAttribute('readonly', '');
    tempTextarea.classList.add('is-hidden');
    document.body.appendChild(tempTextarea);
    tempTextarea.classList.remove('is-hidden');
    tempTextarea.select();
    document.execCommand('copy');
    document.body.removeChild(tempTextarea);
  };

  if (copyGroceryBtn) {
    const defaultLabel = copyGroceryBtn.textContent;
    let resetTimerId = null;

    copyGroceryBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(groceryListText);
        } else {
          fallbackCopyText(groceryListText);
        }
      } catch (_err) {
        fallbackCopyText(groceryListText);
      }

      copyGroceryBtn.textContent = '✓ 已複製到剪貼簿！';

      if (resetTimerId !== null) {
        window.clearTimeout(resetTimerId);
      }

      resetTimerId = window.setTimeout(() => {
        copyGroceryBtn.textContent = defaultLabel;
        resetTimerId = null;
      }, 2500);
    });
  }

  /* ========================================================================
     4. 核心承諾表單 #pledge-form 提交攔截與應援牆即時更新
     ======================================================================== */
  const pledgeForm = document.getElementById('pledge-form');
  const nicknameInput = document.getElementById('pledge-nickname');
  const noteInput = document.getElementById('pledge-note');
  const pledgeError = document.getElementById('pledge-error');
  const pledgeSuccess = document.getElementById('pledge-success');
  const successSummary = document.getElementById('success-summary');
  const successTasks = document.getElementById('success-tasks');
  const successNote = document.getElementById('success-note');
  const pledgeCounter = document.getElementById('pledge-counter');
  const pledgeWall = document.getElementById('pledge-wall');

  if (pledgeForm && nicknameInput && pledgeError && pledgeSuccess && successSummary && successTasks && successNote && pledgeCounter && pledgeWall) {
    pledgeForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const nickname = nicknameInput.value.trim();
      const checkedBoxes = Array.from(pledgeForm.querySelectorAll('input[name="micro-task"]:checked'));
      const encouragement = noteInput ? noteInput.value.trim() : '';

      if (!nickname) {
        pledgeError.textContent = '請先輸入你的校園暱稱（不用填真實姓名沒關係喔！）。';
        pledgeError.classList.remove('is-hidden');
        nicknameInput.focus();
        return;
      }

      if (checkedBoxes.length === 0) {
        pledgeError.textContent = '請至少勾選一項明天絕對做得到的小事吧！';
        pledgeError.classList.remove('is-hidden');
        return;
      }

      pledgeError.textContent = '';
      pledgeError.classList.add('is-hidden');

      const selectedTasks = checkedBoxes.map((box) => box.value);

      // 更新專屬「+1% 生存任務卡」完成回饋區塊
      successSummary.textContent = `${nickname}，你已成功啟動以下 ${selectedTasks.length} 項無痛微任務：`;
      successTasks.textContent = '';
      selectedTasks.forEach((taskText) => {
        const li = document.createElement('li');
        li.textContent = `✓ ${taskText}`;
        successTasks.appendChild(li);
      });

      if (encouragement) {
        successNote.textContent = `給自己的話：「${encouragement}」`;
        successNote.classList.remove('is-hidden');
      } else {
        successNote.textContent = '';
        successNote.classList.add('is-hidden');
      }

      pledgeSuccess.classList.remove('is-hidden');

      // 計數器即時 +1
      const currentCount = parseInt(pledgeCounter.textContent, 10) || 1248;
      pledgeCounter.textContent = String(currentCount + 1);
      pledgeCounter.classList.add('is-bumped');
      window.setTimeout(() => {
        pledgeCounter.classList.remove('is-bumped');
      }, 450);

      // 動態建立新留言卡片並插入認同牆最前方
      const newCard = document.createElement('article');
      newCard.className = 'proof-card proof-card--new';

      const cardAuthor = document.createElement('h3');
      cardAuthor.className = 'proof-author';
      cardAuthor.textContent = nickname;

      const cardQuote = document.createElement('p');
      cardQuote.className = 'proof-quote';
      const displayQuote = encouragement
        ? encouragement
        : `決定從「${selectedTasks[0]}」開始我的 +1% 無痛生存模式！`;
      cardQuote.textContent = `「${displayQuote}」`;

      newCard.appendChild(cardAuthor);
      newCard.appendChild(cardQuote);
      pledgeWall.prepend(newCard);

      pledgeForm.reset();
      pledgeSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
});