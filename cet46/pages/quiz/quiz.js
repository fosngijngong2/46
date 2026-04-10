Page({
  data: {
    progress: 40,
    correctAnswer: ['He', 'successfully', 'completed', 'that', 'complex', 'project'],
    wordList: [],
    draggingIndex: null,
    draggingId: '',
    dragOffsetY: 0,
    startY: 0,
    itemHeight: 0,
    showTip: false,
    tipText: '',
    checkLabel: '检查',
    checkState: '',
    listShake: false
  },

  onLoad() {
    const shuffled = this.shuffle([
      'He',
      'successfully',
      'completed',
      'that',
      'complex',
      'project'
    ]).map((text, idx) => ({
      id: `${Date.now()}-${idx}`,
      text,
      isDragging: false
    }));

    this.successAudio = wx.createInnerAudioContext();
    this.successAudio.src = '/assets/audio/success.wav';
    this.errorAudio = wx.createInnerAudioContext();
    this.errorAudio.src = '/assets/audio/error.wav';

    this.setData({
      wordList: shuffled
    });
  },

  onUnload() {
    if (this.typingTimer) {
      clearInterval(this.typingTimer);
    }
    if (this.successAudio) {
      this.successAudio.destroy();
    }
    if (this.errorAudio) {
      this.errorAudio.destroy();
    }
  },

  shuffle(arr) {
    const list = [...arr];
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  },

  onDragStart(e) {
    const index = e.currentTarget.dataset.index;
    const item = this.data.wordList[index];
    this.setData({
      draggingIndex: index,
      draggingId: item ? item.id : '',
      startY: e.touches[0].clientY,
      dragOffsetY: 0
    });

    this.markDragging(index, true);

    if (!this.data.itemHeight) {
      this.measureItemHeight(index);
    }
  },

  onDragMove(e) {
    const { draggingIndex, startY, itemHeight } = this.data;
    if (draggingIndex === null || !itemHeight) return;

    const currentY = e.touches[0].clientY;
    const deltaY = currentY - startY;

    if (deltaY > itemHeight / 2 && draggingIndex < this.data.wordList.length - 1) {
      const newList = this.swapItems(draggingIndex, draggingIndex + 1);
      const newIndex = draggingIndex + 1;
      this.setData({
        wordList: newList,
        startY: currentY,
        draggingIndex: newIndex,
        draggingId: newList[newIndex].id,
        dragOffsetY: 0
      });
      return;
    }

    if (deltaY < -itemHeight / 2 && draggingIndex > 0) {
      const newList = this.swapItems(draggingIndex, draggingIndex - 1);
      const newIndex = draggingIndex - 1;
      this.setData({
        wordList: newList,
        startY: currentY,
        draggingIndex: newIndex,
        draggingId: newList[newIndex].id,
        dragOffsetY: 0
      });
      return;
    }

    this.setData({ dragOffsetY: deltaY });
  },

  onDragEnd() {
    if (this.data.draggingIndex === null) return;
    this.markDragging(this.data.draggingIndex, false);
    this.setData({ draggingIndex: null, draggingId: '', startY: 0, dragOffsetY: 0 });
  },

  measureItemHeight(index) {
    const query = wx.createSelectorQuery().in(this);
    query.selectAll('.sort-item').boundingClientRect((rects) => {
      if (rects && rects[index]) {
        this.setData({ itemHeight: rects[index].height });
      }
    }).exec();
  },

  markDragging(index, isDragging) {
    const list = this.data.wordList.map((item, idx) => ({
      ...item,
      isDragging: idx === index ? isDragging : false
    }));
    this.setData({ wordList: list });
  },

  swapItems(from, to) {
    const list = [...this.data.wordList];
    const temp = list[from];
    list[from] = list[to];
    list[to] = temp;
    list.forEach((item, idx) => {
      item.isDragging = idx === to;
    });
    return list;
  },

  playSound(type) {
    if (type === 'success' && this.successAudio) {
      this.successAudio.stop();
      this.successAudio.play();
    }
    if (type === 'error' && this.errorAudio) {
      this.errorAudio.stop();
      this.errorAudio.play();
    }
  },

  triggerCheckAnimation(state) {
    this.setData({ checkState: state });
    clearTimeout(this.checkTimer);
    this.checkTimer = setTimeout(() => {
      this.setData({ checkState: '' });
    }, 400);
  },

  onCheck() {
    const current = this.data.wordList.map((item) => item.text);
    const correct = this.data.correctAnswer.join('|');
    const currentKey = current.join('|');

    if (currentKey === correct) {
      this.playSound('success');
      this.triggerCheckAnimation('success');
      this.setData({
        checkLabel: '继续',
        showTip: false,
        tipText: ''
      });
      return;
    }

    this.playSound('error');
    this.triggerCheckAnimation('error');
    this.setData({ showTip: true, tipText: '', listShake: true });
    clearTimeout(this.shakeTimer);
    this.shakeTimer = setTimeout(() => {
      this.setData({ listShake: false });
    }, 350);

    const tip = '💡 AI 提示：副词 successfully 通常放在动词 completed 之前哦，再试一次！';
    let idx = 0;
    clearInterval(this.typingTimer);
    this.typingTimer = setInterval(() => {
      idx += 1;
      this.setData({ tipText: tip.slice(0, idx) });
      if (idx >= tip.length) {
        clearInterval(this.typingTimer);
      }
    }, 40);
  }
});
