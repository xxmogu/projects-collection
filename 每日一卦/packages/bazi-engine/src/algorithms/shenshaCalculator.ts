/**
 * 神煞计算算法
 * 天乙贵人、文昌、桃花、驿马、羊刃、禄神、华盖、
 * 天德贵人、月德贵人、空亡、劫煞、亡神、将星、金舆、学堂、词馆
 */
export function calculateShensha(
  yearZhi: string, monthZhi: string, dayGan: string, dayZhi: string, hourZhi: string,
): Record<string, string> {
  const shensha: Record<string, string> = {};
  const allZhi = [yearZhi, monthZhi, dayZhi, hourZhi];

  // ========== 天乙贵人 ==========
  const guirenMap: Record<string, string> = {
    '甲': '丑未', '乙': '子申', '丙': '亥酉', '丁': '亥酉',
    '戊': '丑未', '己': '子申', '庚': '丑未', '辛': '寅午',
    '壬': '卯巳', '癸': '卯巳',
  };
  const guiren = guirenMap[dayGan] ?? '';
  for (const z of allZhi) {
    if (guiren.includes(z)) {
      shensha['天乙贵人'] = '天乙贵人入命，得贵人相助，遇难呈祥';
      break;
    }
  }

  // ========== 文昌星 ==========
  const wenchangMap: Record<string, string> = {
    '甲': '巳', '乙': '午', '丙': '申', '丁': '酉',
    '戊': '申', '己': '酉', '庚': '亥', '辛': '子',
    '壬': '寅', '癸': '卯',
  };
  const wenchang = wenchangMap[dayGan] ?? '';
  if (allZhi.includes(wenchang)) {
    shensha['文昌星'] = '文昌入命，学业有成，文采出众';
  }

  // ========== 桃花（咸池）— 三合局沐浴位 ==========
  const taohuaMap: Record<string, string[]> = {
    '寅': ['卯'], '午': ['卯'], '戌': ['卯'],
    '申': ['酉'], '子': ['酉'], '辰': ['酉'],
    '亥': ['子'], '卯': ['子'], '未': ['子'],
    '巳': ['午'], '酉': ['午'], '丑': ['午'],
  };

  // ========== 驿马 — 三合局对冲位 ==========
  const yimaMap: Record<string, string[]> = {
    '寅': ['申'], '午': ['申'], '戌': ['申'],
    '申': ['寅'], '子': ['寅'], '辰': ['寅'],
    '亥': ['巳'], '卯': ['巳'], '未': ['巳'],
    '巳': ['亥'], '酉': ['亥'], '丑': ['亥'],
  };

  const pillarNames = ['年支', '月支', '日支', '时支'];
  for (let i = 0; i < allZhi.length; i++) {
    const z = allZhi[i];
    const pname = pillarNames[i];

    if (taohuaMap[z]?.some(t => allZhi.includes(t))) {
      shensha[`桃花(${pname})`] = '桃花入命，人缘佳，异性缘旺';
    }
    if (yimaMap[z]?.some(y => allZhi.includes(y))) {
      shensha[`驿马(${pname})`] = '驿马入命，奔波走动多，宜外出发展';
    }
  }

  // ========== 羊刃 ==========
  const yangrenMap: Record<string, string> = {
    '甲': '卯', '丙': '午', '戊': '午', '庚': '酉', '壬': '子',
  };
  const yangrenZhi = yangrenMap[dayGan];
  if (yangrenZhi && allZhi.includes(yangrenZhi)) {
    shensha['羊刃'] = '羊刃入命，性格刚强果断，需防冲动行事';
  }

  // ========== 禄神 ==========
  const lushenMap: Record<string, string> = {
    '甲': '寅', '乙': '卯', '丙': '巳', '丁': '午',
    '戊': '巳', '己': '午', '庚': '申', '辛': '酉',
    '壬': '亥', '癸': '子',
  };
  const lushenZhi = lushenMap[dayGan];
  if (lushenZhi && allZhi.includes(lushenZhi)) {
    shensha['禄神'] = '禄神入命，衣食丰足，福禄自来';
  }

  // ========== 华盖 ==========
  const huagaiMap: Record<string, string[]> = {
    '寅': ['戌'], '午': ['戌'], '戌': ['戌'],
    '申': ['辰'], '子': ['辰'], '辰': ['辰'],
    '亥': ['未'], '卯': ['未'], '未': ['未'],
    '巳': ['丑'], '酉': ['丑'], '丑': ['丑'],
  };
  for (const z of allZhi) {
    if (huagaiMap[z]?.some(h => allZhi.includes(h))) {
      shensha['华盖'] = '华盖入命，聪慧好学，有艺术宗教气质，但易孤独';
      break;
    }
  }

  // ========== 天德贵人 ==========
  const tiandeMap: Record<string, string> = {
    '寅': '丁', '卯': '申', '辰': '壬', '巳': '辛',
    '午': '亥', '未': '甲', '申': '癸', '酉': '寅',
    '戌': '丙', '亥': '乙', '子': '巳', '丑': '庚',
  };
  const tiandeGan = tiandeMap[monthZhi];
  if (tiandeGan && dayGan === tiandeGan) {
    shensha['天德贵人'] = '天德贵人入命，得天佑之福，逢凶化吉';
  }

  // ========== 月德贵人 ==========
  const yuedeMap: Record<string, string> = {
    '寅': '丙', '卯': '甲', '辰': '壬', '巳': '庚',
    '午': '丙', '未': '甲', '申': '壬', '酉': '庚',
    '戌': '丙', '亥': '甲', '子': '壬', '丑': '庚',
  };
  const yuedeGan = yuedeMap[monthZhi];
  if (yuedeGan && dayGan === yuedeGan) {
    shensha['月德贵人'] = '月德贵人入命，心地善良，福泽深厚';
  }

  // ========== 空亡 ==========
  const xunKong = getXunKong(dayZhi);
  for (const z of allZhi) {
    if (xunKong.includes(z)) {
      shensha['空亡'] = '空亡入命，凡事虚空，宜修行学道或从事精神事业';
      break;
    }
  }

  // ========== 劫煞 ==========
  if (dayZhi) {
    const jieshaResult = getJiesha(dayZhi);
    for (const z of allZhi) {
      if (jieshaResult.includes(z)) {
        shensha['劫煞'] = '劫煞入命，须防意外破财，宜以德化煞';
        break;
      }
    }
  }

  // ========== 亡神 ==========
  if (dayZhi) {
    const wangshenResult = getWangshen(dayZhi);
    for (const z of allZhi) {
      if (wangshenResult.includes(z)) {
        shensha['亡神'] = '亡神入命，心思敏锐，但须防精神消耗';
        break;
      }
    }
  }

  // ========== 将星 ==========
  const jiangxingMap: Record<string, string> = {
    '寅': '午', '午': '戌', '戌': '寅',
    '申': '子', '子': '辰', '辰': '申',
    '亥': '卯', '卯': '未', '未': '亥',
    '巳': '酉', '酉': '丑', '丑': '巳',
  };
  for (const z of allZhi) {
    const jx = jiangxingMap[z];
    if (jx && allZhi.includes(jx)) {
      shensha['将星'] = '将星入命，有领导才能，善于组织管理';
      break;
    }
  }

  // ========== 金舆 ==========
  const jinyuMap: Record<string, string[]> = {
    '甲': ['辰'], '乙': ['巳'], '丙': ['未'], '丁': ['申'],
    '戊': ['未'], '己': ['申'], '庚': ['戌'], '辛': ['亥'],
    '壬': ['丑'], '癸': ['寅'],
  };
  const jinyuZhi = jinyuMap[dayGan] ?? [];
  for (const z of allZhi) {
    if (jinyuZhi.includes(z)) {
      shensha['金舆'] = '金舆入命，多得车马之便，出行运佳';
      break;
    }
  }

  // ========== 学堂 ==========
  const xuetangMap: Record<string, string> = {
    '甲': '亥', '乙': '午', '丙': '寅', '丁': '酉',
    '戊': '寅', '己': '酉', '庚': '巳', '辛': '子',
    '壬': '申', '癸': '卯',
  };
  const xuetangZhi = xuetangMap[dayGan];
  if (xuetangZhi && allZhi.includes(xuetangZhi)) {
    shensha['学堂'] = '学堂入命，天资聪颖，利于学业考试';
  }

  // ========== 词馆 ==========
  const ciguanMap: Record<string, string> = {
    '甲': '寅', '乙': '卯', '丙': '巳', '丁': '午',
    '戊': '辰戌', '己': '丑未', '庚': '申', '辛': '酉',
    '壬': '亥', '癸': '子',
  };
  const ciguanZhi = ciguanMap[dayGan] ?? '';
  for (const z of allZhi) {
    if (ciguanZhi.includes(z)) {
      shensha['词馆'] = '词馆入命，擅长言辞表达，文笔出众';
      break;
    }
  }

  return shensha;
}

/** 计算旬空（十大空亡） */
function getXunKong(zhi: string): string[] {
  const dizhiAll = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const idx = dizhiAll.indexOf(zhi);
  if (idx < 0) {return [];}
  const xunStart = Math.floor(idx / 10) * 10;
  const emptyIdx1 = (xunStart + 10) % 12;
  const emptyIdx2 = (xunStart + 11) % 12;
  return [dizhiAll[emptyIdx1], dizhiAll[emptyIdx2]];
}

/** 劫煞：三合局绝地 */
function getJiesha(zhi: string): string[] {
  const map: Record<string, string[]> = {
    '寅': ['亥'], '午': ['亥'], '戌': ['亥'],
    '申': ['巳'], '子': ['巳'], '辰': ['巳'],
    '亥': ['申'], '卯': ['申'], '未': ['申'],
    '巳': ['寅'], '酉': ['寅'], '丑': ['寅'],
  };
  return map[zhi] ?? [];
}

/** 亡神：三合局临官地前一位 */
function getWangshen(zhi: string): string[] {
  const map: Record<string, string[]> = {
    '寅': ['巳'], '午': ['巳'], '戌': ['巳'],
    '申': ['亥'], '子': ['亥'], '辰': ['亥'],
    '亥': ['寅'], '卯': ['寅'], '未': ['寅'],
    '巳': ['申'], '酉': ['申'], '丑': ['申'],
  };
  return map[zhi] ?? [];
}
