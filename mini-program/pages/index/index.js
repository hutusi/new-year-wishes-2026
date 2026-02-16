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
  { zh: "马年大吉", en: "Auspicious Horse Year", desc: "祝您马年吉祥，福气安康！" },
  { zh: "马上有福", en: "Immediate Blessings", desc: "祝您福星高照，马上有福！" },
  { zh: "马上发财", en: "Immediate Wealth", desc: "祝您财源广进，金玉满堂！" },
  { zh: "龙腾马跃", en: "Dragon Soars Horse Leaps", desc: "祝您生龙活虎，龙腾马跃！" },
  { zh: "马年鸿运", en: "Great Luck in Horse Year", desc: "祝您鸿运当头，喜事连连！" },
  { zh: "马到平安", en: "Safety and Success", desc: "祝您出入平安，马到成功！" },
  { zh: "马上成名", en: "Immediate Fame", desc: "祝您功成名就，大展宏图！" },
  { zh: "马中之龙", en: "Leading Horse", desc: "祝您脱颖而出，马中之龙！" },
  { zh: "老马识途", en: "Wise as an Old Horse", desc: "祝您睿智聪颖，识途通达！" },
  { zh: "马力十足", en: "Full of Horse Power", desc: "祝您元气满满，冲劲十足！" },
  { zh: "马祥如意", en: "Auspicious Horse Luck", desc: "祝您吉祥如意，马祥如意！" },
  { zh: "策马驰骋", en: "Ride with Speed", desc: "祝您人生如画，纵马驰骋！" },
];

Page({
  data: {
    currentWish: null,
    isOpening: false,
    fallingEnvelopes: [],
    landedEnvelopes: []
  },

  onLoad() {
    this.startFalling();
    // Enable sharing
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  startFalling() {
    let id = 0;
    const createEnv = () => {
      const newEnv = {
        id: id++,
        left: Math.random() * 90 + '%',
        duration: Math.random() * 3 + 5
      };
      
      this.setData({
        fallingEnvelopes: [...this.data.fallingEnvelopes.slice(-10), newEnv]
      });

      setTimeout(() => {
        const landed = {
          id: newEnv.id,
          left: newEnv.left,
          rotate: Math.random() * 90 - 45
        };
        this.setData({
          landedEnvelopes: [...this.data.landedEnvelopes.slice(-20), landed]
        });
      }, newEnv.duration * 1000);
    };

    setInterval(createEnv, 2000);
    for(let i=0; i<5; i++) setTimeout(createEnv, i * 1000);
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
          ctx.fillText('2026 丙午马年 · 恭贺新禧', 150, 40);
          
          ctx.font = '9px sans-serif';
          ctx.fillText('HAPPY CHINESE NEW YEAR', 150, 55);

          // Draw Wish (Dynamic Font Size to fit up to 4+ characters)
          let zhFontSize = 45;
          if (this.data.currentWish.zh.length > 4) zhFontSize = 30;
          else if (this.data.currentWish.zh.length > 3) zhFontSize = 35;
          
          ctx.font = `bold ${zhFontSize}px sans-serif`;
          ctx.fillText(this.data.currentWish.zh, 150, 180);

          ctx.font = 'bold 14px sans-serif';
          ctx.fillStyle = '#FFFFFF';
          const enWish = this.data.currentWish.en;
          ctx.fillText(enWish.toUpperCase(), 150, 220);

          // Draw Desc (Force single line)
          ctx.font = '13px sans-serif';
          ctx.fillStyle = '#FFD700';
          const desc = this.data.currentWish.desc;
          ctx.fillText(desc, 150, 280);

          ctx.font = '11px sans-serif';
          ctx.globalAlpha = 0.6;
          ctx.fillText('访问 hutusi.com/2026 获取好运', 150, 420);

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
