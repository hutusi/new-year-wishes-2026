const WISHES = [
  { zh: "龙马精神", en: "Spirit of the Dragon and Horse", desc: "祝您身体健康，精力充沛！" },
  { zh: "马到成功", en: "Success Upon Arrival", desc: "祝您旗开得胜，万事顺遂！" },
  { zh: "一马当先", en: "Always at the Forefront", desc: "祝您敢为人先，勇攀高峰！" },
  { zh: "骏马奔腾", en: "Galloping Steed", desc: "祝您事业生活快步向前！" },
  { zh: "万事如意", en: "Everything Goes Your Way", desc: "祝您心想事成，美梦成真！" },
  { zh: "福星高照", en: "Lucky Star Shines Bright", desc: "祝您好运常在，福气满盈！" },
  { zh: "马到功成", en: "Immediate Success", desc: "祝您马年事业有成，功勋卓越！" },
  { zh: "天马行空", en: "Unconstrained Talent", desc: "祝您灵感迸发，创意无限！" },
  { zh: "跃马扬鞭", en: "Spur the Horse", desc: "祝您在新的一年里奋发图强！" },
  { zh: "快马加鞭", en: "Go with Greater Speed", desc: "祝您进步神速，一日千里！" },
  { zh: "金马贺岁", en: "Golden Horse Greeting", desc: "祝您马年大吉，财源滚滚！" },
  { zh: "马运亨通", en: "Prosperous Horse Luck", desc: "祝您时来运转，马年亨通！" },
];

Page({
  data: {
    currentWish: null,
    isOpening: false
  },

  onLoad() {
    // Enable sharing
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  handleOpenEnvelope() {
    this.setData({ isOpening: true });
    
    // Simulate opening animation delay
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * WISHES.length);
      this.setData({
        currentWish: WISHES[randomIndex],
        isOpening: false
      });
    }, 1000);
  },

  handleClose() {
    this.setData({ currentWish: null });
  },

  async savePoster() {
    wx.showLoading({ title: '生成中...' });
    try {
      const query = wx.createSelectorQuery();
      query.select('#posterCanvas')
        .fields({ node: true, size: true })
        .exec(async (res) => {
          const canvas = res[0].node;
          const ctx = canvas.getContext('2d');
          const dpr = wx.getSystemInfoSync().pixelRatio;
          
          canvas.width = res[0].width * dpr;
          canvas.height = res[0].height * dpr;
          ctx.scale(dpr, dpr);

          // Draw Background
          ctx.fillStyle = '#D70000';
          ctx.fillRect(0, 0, 300, 450);

          // Draw Border
          ctx.strokeStyle = '#FFD700';
          ctx.lineWidth = 4;
          ctx.strokeRect(10, 10, 280, 430);

          // Draw Header
          ctx.fillStyle = '#FFD700';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('2026 丙午马年', 150, 40);
          ctx.fillText('恭贺新禧', 150, 60);

          // Draw Wish
          ctx.font = 'bold 40px sans-serif';
          ctx.fillText(this.data.currentWish.zh, 150, 200);

          ctx.font = 'bold 16px sans-serif';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(this.data.currentWish.en, 150, 240);

          // Draw Desc with Wrapping
          ctx.font = '14px sans-serif';
          ctx.fillStyle = '#FFD700';
          const desc = this.data.currentWish.desc;
          const maxWidth = 240;
          const lineHeight = 20;
          
          let line = '';
          let y = 300;
          
          for (let i = 0; i < desc.length; i++) {
            const testLine = line + desc[i];
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && i > 0) {
              ctx.fillText(line, 150, y);
              line = desc[i];
              y += lineHeight;
            } else {
              line = testLine;
            }
          }
          ctx.fillText(line, 150, y);

          ctx.font = '10px sans-serif';
          ctx.globalAlpha = 0.6;
          ctx.fillText('微信小程序：2026马年贺新春', 150, 420);

          // Save to Album
          wx.canvasToTempFilePath({
            canvas: canvas,
            success: (res) => {
              wx.saveImageToPhotosAlbum({
                filePath: res.tempFilePath,
                success: () => {
                  wx.hideLoading();
                  wx.showToast({ title: '已保存到相册', icon: 'success' });
                },
                fail: () => {
                  wx.hideLoading();
                  wx.showModal({ title: '提示', content: '保存失败，请检查相册权限' });
                }
              });
            },
            fail: () => {
              wx.hideLoading();
              wx.showToast({ title: '生成失败', icon: 'none' });
            }
          });
        });
    } catch (err) {
      wx.hideLoading();
      console.error(err);
    }
  },

  copyWish() {
    const wish = this.data.currentWish;
    const text = `${wish.zh} - ${wish.en}: ${wish.desc}`;
    wx.setClipboardData({
      data: text,
      success() {
        wx.showToast({
          title: '已复制祝福',
          icon: 'success'
        });
      }
    });
  },

  onShareAppMessage() {
    const wish = this.data.currentWish;
    const title = wish 
      ? `马年大吉！我抽到了：${wish.zh}` 
      : '2026马年贺新春 - 领取您的专属祝福';
    return {
      title: title,
      path: '/pages/index/index',
    };
  }
});
