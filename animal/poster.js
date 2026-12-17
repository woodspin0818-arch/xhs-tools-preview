/* eslint-disable no-var */
/**
 * Dual 3:4 (900x1200) Watercolor Editorial Poster Renderer — v2 Poster-Distilled Edition:
 * - Card 1: Poster-grade hierarchy (large watercolor animal + bold 76px XX系 + balanced tagline + crisp 2-focus care sheet, readable at 180px feed width!)
 * - Card 2: Twin Pure-White Watercolor Companion Finder
 */
(function (global) {
  'use strict';

  var FONT_ROUND = '"FeltRound", "PingFang SC", -apple-system, sans-serif';
  var FONT_SANS = '"PingFang SC", "FeltRound", -apple-system, BlinkMacSystemFont, sans-serif';
  var NO_LINE_START = '，。！？；：、）》」】,.!?;:';
  var imgCache = {};

  async function ensurePosterFonts() {
    if (document.fonts && typeof document.fonts.load === 'function') {
      try {
        await Promise.all([
          document.fonts.load('800 76px "FeltRound"'),
          document.fonts.load('700 32px "FeltRound"')
        ]);
      } catch (_err) {}
    }
  }

  function loadImage(src) {
    if (imgCache[src]) return imgCache[src];
    imgCache[src] = new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('Image load failed: ' + src)); };
      img.src = src;
    });
    return imgCache[src];
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    var chars = Array.from(text || '');
    var line = '';
    var lineIndex = 0;
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        if (NO_LINE_START.indexOf(ch) !== -1) {
          line = test;
          continue;
        }
        if (maxLines && lineIndex + 1 >= maxLines) {
          ctx.fillText(line.slice(0, Math.max(1, line.length - 1)) + '…', x, y + lineIndex * lineHeight);
          return y + (lineIndex + 1) * lineHeight;
        }
        ctx.fillText(line, x, y + lineIndex * lineHeight);
        line = ch;
        lineIndex += 1;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, y + lineIndex * lineHeight);
      lineIndex += 1;
    }
    return y + lineIndex * lineHeight;
  }

  // Prevents 1-3 character orphan tails on 2-line taglines by breaking cleanly at the comma!
  function drawBalancedTagline(ctx, text, x, y, maxWidth, lineHeight) {
    var full = text || '';
    if (ctx.measureText(full).width <= maxWidth) {
      ctx.fillText(full, x, y);
      return y + lineHeight;
    }
    var commaIdx = full.indexOf('，');
    if (commaIdx > 2 && commaIdx < full.length - 2) {
      var part1 = full.slice(0, commaIdx + 1);
      var part2 = full.slice(commaIdx + 1);
      if (ctx.measureText(part1).width <= maxWidth && ctx.measureText(part2).width <= maxWidth) {
        ctx.fillText(part1, x, y);
        ctx.fillText(part2, x, y + lineHeight);
        return y + lineHeight * 2;
      }
    }
    return drawWrappedText(ctx, full, x, y, maxWidth, lineHeight, 2);
  }

  function drawEditorialSheet(ctx, W, H) {
    ctx.fillStyle = '#F5F0E6';
    ctx.fillRect(0, 0, W, H);

    roundRect(ctx, 28, 28, W - 56, H - 56, 40);
    ctx.fillStyle = '#FAF7F1';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#E6DDD0';
    ctx.stroke();
  }

  function drawInkSeal(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x + size / 2, y + size / 2);
    ctx.rotate(-0.1);
    roundRect(ctx, -size / 2, -size / 2, size, size, 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(196, 84, 56, 0.65)';
    ctx.stroke();

    ctx.fillStyle = '#9E3D25';
    ctx.font = '800 20px ' + FONT_ROUND;
    ctx.textAlign = 'center';
    ctx.fillText('性格', 0, -4);
    ctx.fillText('档案', 0, 20);
    ctx.restore();
  }

  function drawArtContained(ctx, img, boxX, boxY, boxW, boxH) {
    var iw = img.naturalWidth || img.width || 1;
    var ih = img.naturalHeight || img.height || 1;
    var scale = Math.min(boxW / iw, boxH / ih);
    var dw = iw * scale;
    var dh = ih * scale;
    var dx = boxX + (boxW - dw) / 2;
    var dy = boxY + (boxH - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  async function renderCardOne(result) {
    var W = 900;
    var H = 1200;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    var animal = result.animal;

    drawEditorialSheet(ctx, W, H);

    // Clean Eyebrow Row
    ctx.fillStyle = '#6E5B4E';
    ctx.font = '700 24px ' + FONT_SANS;
    ctx.fillText('动物系性格观察室 · 专属顺毛说明书', 66, 80);

    // Hero Watercolor Specimen Card with Soft Warm-Cream Halo Backing (#FAF5EC)
    roundRect(ctx, 58, 102, W - 116, 406, 34);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#E8E0D3';
    ctx.stroke();

    roundRect(ctx, 82, 126, 336, 358, 28);
    ctx.fillStyle = '#FAF5EC';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#EFE6D6';
    ctx.stroke();

    var portrait = await loadImage(animal.image);
    drawArtContained(ctx, portrait, 96, 138, 308, 334);
    drawInkSeal(ctx, 358, 424, 62);

    // Right Poster Hero Column
    var rx = 448;
    var badgeText = (animal.code || '专属档案') + ' · ' + (animal.familyLabel || '动物系');
    ctx.font = '700 22px ' + FONT_SANS;
    var badgeW = ctx.measureText(badgeText).width + 30;
    roundRect(ctx, rx, 144, badgeW, 38, 19);
    ctx.fillStyle = '#FFF4EE';
    ctx.fill();
    ctx.fillStyle = '#9E3D25';
    ctx.fillText(badgeText, rx + 15, 170);

    var nameText = animal.name || '';
    var nameSize = nameText.length >= 5 ? 64 : 76;
    ctx.fillStyle = '#2E241E';
    ctx.font = '800 ' + nameSize + 'px ' + FONT_ROUND;
    while (nameSize > 44 && ctx.measureText(nameText).width > 356) {
      nameSize -= 2;
      ctx.font = '800 ' + nameSize + 'px ' + FONT_ROUND;
    }
    ctx.fillText(nameText, rx - 2, 266);

    ctx.fillStyle = '#4F4036';
    ctx.font = '600 28px ' + FONT_SANS;
    var afterTag = drawBalancedTagline(ctx, animal.tag, rx, 318, 364, 40);

    var pills = animal.pills || [];
    var px = rx;
    var pillY = Math.max(408, afterTag + 12);
    ctx.font = '700 23px ' + FONT_SANS;
    for (var k = 0; k < pills.length; k++) {
      var pw = ctx.measureText(pills[k]).width + 28;
      if (px + pw > W - 72) break;
      roundRect(ctx, px, pillY, pw, 42, 21);
      ctx.fillStyle = k === 0 ? '#C45438' : '#F5F0E6';
      ctx.fill();
      ctx.fillStyle = k === 0 ? '#FFFDF9' : '#4F4036';
      ctx.fillText(pills[k], px + 14, pillY + 29);
      px += pw + 10;
    }

    // Three-Part Coexistence Care Sheet (01 + tightened 02 + 03, strict shared left anchor x=94!)
    roundRect(ctx, 58, 526, W - 116, 490, 34);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#E8E0D3';
    ctx.stroke();

    var anchorX = 94;

    // 01
    roundRect(ctx, anchorX, 552, 46, 32, 8);
    ctx.fillStyle = '#F2ECE0';
    ctx.fill();
    ctx.fillStyle = '#4F4036';
    ctx.font = '800 21px ' + FONT_ROUND;
    ctx.fillText('01', anchorX + 10, 575);

    ctx.fillStyle = '#2E241E';
    ctx.font = '800 30px ' + FONT_ROUND;
    ctx.fillText('平时我是这样的', anchorX + 58, 578);

    ctx.fillStyle = '#4F4036';
    ctx.font = '500 27px ' + FONT_SANS;
    drawWrappedText(ctx, animal.summary, anchorX, 622, W - anchorX * 2, 39, 2);

    // 02 Tightened warm highlight band (zero bottom void!)
    roundRect(ctx, 72, 682, W - 144, 166, 22);
    ctx.fillStyle = '#FFF4EE';
    ctx.fill();

    roundRect(ctx, anchorX, 702, 46, 32, 8);
    ctx.fillStyle = '#FADBD0';
    ctx.fill();
    ctx.fillStyle = '#9E3D25';
    ctx.font = '800 21px ' + FONT_ROUND;
    ctx.fillText('02', anchorX + 10, 725);

    ctx.fillStyle = '#9E3D25';
    ctx.font = '800 30px ' + FONT_ROUND;
    ctx.fillText('怎么哄我最管用', anchorX + 58, 728);

    ctx.fillStyle = '#2E241E';
    ctx.font = '600 27px ' + FONT_SANS;
    drawWrappedText(ctx, animal.careGuide, anchorX, 773, W - anchorX * 2, 39, 2);

    // 03 Boundaries & Pet Peeves (mirrors result page 3-part structure!)
    roundRect(ctx, anchorX, 868, 46, 32, 8);
    ctx.fillStyle = '#F2ECE0';
    ctx.fill();
    ctx.fillStyle = '#4F4036';
    ctx.font = '800 21px ' + FONT_ROUND;
    ctx.fillText('03', anchorX + 10, 891);

    ctx.fillStyle = '#2E241E';
    ctx.font = '800 30px ' + FONT_ROUND;
    ctx.fillText('别踩雷点', anchorX + 58, 894);

    ctx.fillStyle = '#4F4036';
    ctx.font = '500 26px ' + FONT_SANS;
    drawWrappedText(ctx, animal.donts || '', anchorX, 938, W - anchorX * 2, 37, 2);

    // Bottom Relationship & Brand Strip
    roundRect(ctx, 58, 1032, W - 116, 112, 28);
    ctx.fillStyle = '#F2ECE0';
    ctx.fill();

    var buddyImg = result.matchAnimal ? await loadImage(result.matchAnimal.image) : portrait;
    roundRect(ctx, 80, 1047, 82, 82, 20);
    ctx.fillStyle = '#FAF5EC';
    ctx.fill();
    drawArtContained(ctx, buddyImg, 86, 1053, 70, 70);

    ctx.fillStyle = '#2E241E';
    ctx.font = '800 28px ' + FONT_ROUND;
    ctx.fillText('天生合拍：' + animal.bestMatch, 182, 1081);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#9E3D25';
    ctx.font = '700 25px ' + FONT_SANS;
    ctx.fillText('冤家：' + animal.rivalMatch, W - 84, 1081);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#6E5B4E';
    ctx.font = '600 23px ' + FONT_SANS;
    ctx.fillText('左下角「动物系性格观察室」45 秒测出你的顺毛说明书', 182, 1119);

    return canvas.toDataURL('image/png');
  }

  async function renderCardTwo(result) {
    var W = 900;
    var H = 1200;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    var animal = result.animal;
    var matchAnimal = result.matchAnimal;

    drawEditorialSheet(ctx, W, H);

    // Top Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9E3D25';
    ctx.font = '700 23px ' + FONT_SANS;
    ctx.fillText('动物系关系图谱 · 全网寻人启事', W / 2, 88);

    ctx.fillStyle = '#2E241E';
    ctx.font = '800 54px ' + FONT_ROUND;
    ctx.fillText('蹲一只合拍的「' + animal.bestMatch + '」', W / 2, 152);

    ctx.fillStyle = '#6E5B4E';
    ctx.font = '600 27px ' + FONT_SANS;
    ctx.fillText(animal.name + '  ×  ' + animal.bestMatch + '  ·  ' + animal.bestMatchNote, W / 2, 198);

    // Twin Crisp White Watercolor Cards
    roundRect(ctx, 64, 232, 366, 466, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#E8E0D3';
    ctx.stroke();

    roundRect(ctx, 470, 232, 366, 466, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#E8E0D3';
    ctx.stroke();

    var myImg = await loadImage(animal.image);
    var buddyImg = await loadImage(matchAnimal.image);

    roundRect(ctx, 90, 256, 314, 304, 24);
    ctx.fillStyle = '#FAF5EC';
    ctx.fill();

    roundRect(ctx, 496, 256, 314, 304, 24);
    ctx.fillStyle = '#FAF5EC';
    ctx.fill();

    drawArtContained(ctx, myImg, 106, 268, 282, 282);
    drawArtContained(ctx, buddyImg, 512, 268, 282, 282);

    // Left identity pill
    roundRect(ctx, 118, 578, 258, 56, 28);
    ctx.fillStyle = '#F2ECE0';
    ctx.fill();
    ctx.fillStyle = '#2E241E';
    ctx.font = '800 27px ' + FONT_ROUND;
    ctx.fillText('我是 · ' + animal.name, 247, 616);

    ctx.fillStyle = '#6E5B4E';
    ctx.font = '600 22px ' + FONT_SANS;
    ctx.fillText((animal.pills || []).slice(0, 2).join(' · '), 247, 668);

    // Right identity pill
    roundRect(ctx, 524, 578, 258, 56, 28);
    ctx.fillStyle = '#C45438';
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.font = '800 27px ' + FONT_ROUND;
    ctx.fillText('想找 · ' + matchAnimal.name, 653, 616);

    ctx.fillStyle = '#6E5B4E';
    ctx.font = '600 22px ' + FONT_SANS;
    ctx.fillText((matchAnimal.pills || []).slice(0, 2).join(' · '), 653, 668);

    // Center Chemistry Knot Pill
    roundRect(ctx, W / 2 - 48, 434, 96, 52, 26);
    ctx.fillStyle = '#FFF4EE';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#E59882';
    ctx.stroke();
    ctx.fillStyle = '#9E3D25';
    ctx.font = '800 24px ' + FONT_ROUND;
    ctx.fillText('绝配', W / 2, 469);

    // Chemistry Explanation Card
    ctx.textAlign = 'left';
    roundRect(ctx, 64, 724, W - 128, 336, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#E8E0D3';
    ctx.stroke();

    ctx.fillStyle = '#2E241E';
    ctx.font = '800 31px ' + FONT_ROUND;
    ctx.fillText(matchAnimal.name + '是什么样的人', 94, 776);

    ctx.fillStyle = '#4F4036';
    ctx.font = '500 27px ' + FONT_SANS;
    var afterIntro = drawWrappedText(ctx, matchAnimal.matchIntro || matchAnimal.summary, 94, 824, W - 188, 42, 2);

    ctx.strokeStyle = '#EFE8DC';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(94, afterIntro + 12);
    ctx.lineTo(W - 94, afterIntro + 12);
    ctx.stroke();

    ctx.fillStyle = '#9E3D25';
    ctx.font = '700 26px ' + FONT_SANS;
    drawWrappedText(ctx, '欢喜冤家是【' + animal.rivalMatch + '】：' + animal.rivalNote + '。', 94, afterIntro + 54, W - 188, 40, 2);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6E5B4E';
    ctx.font = '700 24px ' + FONT_SANS;
    ctx.fillText('评论区蹲同款 · 左下角测动物系', 94, 1114);

    return canvas.toDataURL('image/png');
  }

  async function renderDualPosters(result) {
    await ensurePosterFonts();
    var card1 = await renderCardOne(result);
    var card2 = await renderCardTwo(result);
    return [card1, card2];
  }

  global.ANIMAL_POSTER = {
    renderDualPosters: renderDualPosters
  };
})(window);
