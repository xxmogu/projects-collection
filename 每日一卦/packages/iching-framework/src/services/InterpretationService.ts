/**
 * 卦象解读服务原子
 *
 * 实现七层解读体系：
 * 1. 卦辞解读 | 2. 大象解读 | 3. 爻辞解读
 * 4. 变爻分析 | 5. 互卦解读 | 6. 体用生克
 * 7. 综合解读与建议
 *
 * 每层解读为独立的原子方法，组合成完整解读。
 */

import type {
  DivinationResult,
  HexagramReading,
  LineReading,
  BodyUseAnalysis,
  Hexagram,
} from '../core/types';
import { YinYang, WuxingRelation } from '../core/enums';
import { analyzeWuxingRelation } from '../core/trigramData';
import { YONG_JIU_TEXT, YONG_JIU_CN, YONG_LIU_TEXT, YONG_LIU_CN } from '../core/hexagramData';

export class InterpretationService {
  /**
   * 对起卦结果进行全面解读
   */
  interpret(result: DivinationResult): HexagramReading {
    const hexagram = result.originalHexagram;

    return Object.freeze({
      result,
      judgmentReading: this._interpretJudgment(hexagram),
      imageReading: this._interpretImage(hexagram),
      lineReadings: Object.freeze(this._interpretLines(result)),
      changingAnalysis: this._analyzeChangingLines(result),
      mutualReading: this._interpretMutual(result),
      bodyUseAnalysis: this._analyzeBodyUse(result),
      comprehensive: this._synthesize(result),
      advice: this._generateAdvice(result),
    } as HexagramReading);
  }

  // ---- 第1层：卦辞解读 ----

  private _interpretJudgment(hexagram: Hexagram): string {
    return [
      `【卦辞】${hexagram.judgment}`,
      `卦辞释义：${hexagram.judgmentCN}`,
      `此卦名曰${hexagram.name}（${hexagram.nameCN}），`,
      `上卦${hexagram.upperTrigram.name}（${hexagram.upperTrigram.symbol}）`,
      `象征${hexagram.upperTrigram.nature}，`,
      `下卦${hexagram.lowerTrigram.name}（${hexagram.lowerTrigram.symbol}）`,
      `象征${hexagram.lowerTrigram.nature}。`,
      `卦德为${hexagram.attribute}。`,
    ].join('');
  }

  // ---- 第2层：大象解读 ----

  private _interpretImage(hexagram: Hexagram): string {
    return [
      `【大象】${hexagram.image}`,
      `释义：${hexagram.imageCN}`,
      `此象启示：观此卦象，当体悟天地之道，以指导人生行为。`,
    ].join('\n');
  }

  // ---- 第3层：爻辞解读 ----

  private _interpretLines(result: DivinationResult): LineReading[] {
    const hexagram = result.originalHexagram;
    const changingSet = new Set(result.changingLines.map((cl) => cl.position));
    const readings: LineReading[] = [];

    for (const line of hexagram.lines) {
      const isChanging = changingSet.has(line.position);
      const reading: LineReading = {
        position: line.position,
        positionName: this._positionName(line.position),
        natureLabel: line.nature === YinYang.YANG ? '⚊ 阳爻' : '⚋ 阴爻',
        isCentral: line.isCentral ? '中位' : '',
        isChanging: isChanging ? '★变爻' : '',
        originalText: line.text,
        explanation: line.textCN,
      };

      if (isChanging) {
        for (const cl of result.changingLines) {
          if (cl.position === line.position) {
            const newLabel = cl.changed === YinYang.YANG ? '阳' : '阴';
            reading.changeInfo = `此爻由${cl.original === YinYang.YANG ? '阳' : '阴'}变${newLabel}`;
            break;
          }
        }
      }

      readings.push(reading);
    }

    // 乾卦用九 / 坤卦用六 特殊处理
    if (hexagram.index === 1 && result.changingLines.length === 6) {
      readings.push({
        position: 0,
        positionName: '用九',
        natureLabel: '全阳变阴',
        isCentral: '',
        isChanging: '★',
        originalText: YONG_JIU_TEXT,
        explanation: YONG_JIU_CN,
      });
    } else if (hexagram.index === 2 && result.changingLines.length === 6) {
      readings.push({
        position: 0,
        positionName: '用六',
        natureLabel: '全阴变阳',
        isCentral: '',
        isChanging: '★',
        originalText: YONG_LIU_TEXT,
        explanation: YONG_LIU_CN,
      });
    }

    return readings;
  }

  // ---- 第4层：变爻分析 ----

  private _analyzeChangingLines(result: DivinationResult): string {
    if (result.changingLines.length === 0) {
      return (
        '本卦为静卦，无变动爻。\n' +
        '这表示当前情势稳定，应当以本卦卦辞为主进行判断。' +
        '宜静不宜动，顺势而为，不必强行改变现状。'
      );
    }

    const linesInfo = result.changingLines.map((cl) => {
      const posName = this._positionName(cl.position);
      const changeDesc =
        cl.original === YinYang.YANG ? '阳爻变阴爻' : '阴爻变阳爻';
      return [
        `${posName}：${cl.originalText}`,
        `  → 变化：${changeDesc}`,
        `  → 含义：${cl.originalTextCN}`,
      ].join('\n');
    });

    let analysis = '本卦有以下爻动变：\n\n' + linesInfo.join('\n\n');

    if (result.changedHexagram) {
      analysis += [
        `\n\n变卦（之卦）为：${result.changedHexagram.symbol}`,
        ` ${result.changedHexagram.nameCN}（第${result.changedHexagram.index}卦）`,
        `\n变卦卦辞：${result.changedHexagram.judgment}`,
        `\n释义：${result.changedHexagram.judgmentCN}`,
        `\n\n这表示事物发展的方向，从本卦所示之现状，`,
        `经由变爻所示之机转，趋向变卦所示之结果。`,
      ].join('');
    }

    if (result.changingLines.length === 1) {
      analysis += '\n\n朱子断法：一爻变，以本卦变爻之辞为主进行判断。';
    }

    return analysis;
  }

  // ---- 第5层：互卦解读 ----

  private _interpretMutual(result: DivinationResult): string {
    if (!result.mutualHexagram) {
      return '未能生成互卦。';
    }

    const mh = result.mutualHexagram;
    return [
      `互卦：${mh.symbol} ${mh.nameCN}（第${mh.index}卦）`,
      `\n互卦由本卦的二三四爻为下卦、三四五爻为上卦而来，`,
      `代表事物发展过程中的内在变化因素。`,
      `\n互卦卦辞：${mh.judgment}`,
      `\n释义：${mh.judgmentCN}`,
      `\n互卦五行：${mh.element}，方位：${mh.direction}`,
    ].join('');
  }

  // ---- 第6层：体用生克分析 ----

  private _analyzeBodyUse(result: DivinationResult): BodyUseAnalysis {
    const hexagram = result.originalHexagram;
    const lower = hexagram.lowerTrigram;
    const upper = hexagram.upperTrigram;
    const changingSet = new Set(result.changingLines.map((cl) => cl.position));

    let bodyTrigram = lower;
    let useTrigram = upper;
    let bodyName = '下卦';
    let useName = '上卦';

    if (changingSet.size > 0) {
      const lowerChanging = Array.from(changingSet).some((p) => p <= 3);
      const upperChanging = Array.from(changingSet).some((p) => p >= 4);

      if (lowerChanging && !upperChanging) {
        bodyTrigram = upper;
        useTrigram = lower;
        bodyName = '上卦（静）';
        useName = '下卦（动）';
      } else if (upperChanging && !lowerChanging) {
        bodyTrigram = lower;
        useTrigram = upper;
        bodyName = '下卦（静）';
        useName = '上卦（动）';
      } else {
        const lowerCount = Array.from(changingSet).filter((p) => p <= 3).length;
        const upperCount = Array.from(changingSet).filter((p) => p >= 4).length;
        if (upperCount >= lowerCount) {
          bodyTrigram = lower;
          useTrigram = upper;
        } else {
          bodyTrigram = upper;
          useTrigram = lower;
        }
      }
    }

    const { relation, description } = analyzeWuxingRelation(bodyTrigram, useTrigram);

    return Object.freeze({
      bodyTrigram,
      useTrigram,
      bodyName,
      useName,
      relation: relation as WuxingRelation,
      description,
    } as BodyUseAnalysis);
  }

  // ---- 第7层：综合解读 ----

  private _synthesize(result: DivinationResult): string {
    const hexagram = result.originalHexagram;
    const judgment = hexagram.judgment;
    const hasJi = judgment.includes('吉');
    const hasHeng = judgment.includes('亨');

    let tendency: string;
    if (hasJi && hasHeng) {tendency = '大吉亨通';}
    else if (hasHeng) {tendency = '亨通可行';}
    else if (hasJi) {tendency = '吉祥有利';}
    else {tendency = '需审慎对待';}

    const parts = [
      `【${hexagram.symbol} ${hexagram.nameCN} 综合解读】`,
      `整体趋势：${tendency}`,
      `本卦${hexagram.name}之义，${hexagram.judgmentCN}`,
      `上卦${hexagram.upperTrigram.name}（${hexagram.upperTrigram.symbol}）` +
        `象征${hexagram.upperTrigram.nature}，` +
        `方位${hexagram.upperTrigram.direction}，` +
        `五行属${hexagram.upperTrigram.element}。`,
      `下卦${hexagram.lowerTrigram.name}（${hexagram.lowerTrigram.symbol}）` +
        `象征${hexagram.lowerTrigram.nature}，` +
        `方位${hexagram.lowerTrigram.direction}，` +
        `五行属${hexagram.lowerTrigram.element}。`,
    ];

    if (result.changedHexagram) {
      parts.push(
        `变卦为${result.changedHexagram.symbol} ${result.changedHexagram.nameCN}，` +
          `事态将向${result.changedHexagram.attribute}方向发展。`
      );
    }

    if (result.mutualHexagram) {
      parts.push(
        `互卦${result.mutualHexagram.symbol} ${result.mutualHexagram.nameCN}揭示过程之中的内在因素。`
      );
    }

    return parts.join('\n');
  }

  // ---- 行事建议 ----

  private _generateAdvice(result: DivinationResult): string {
    const hexagram = result.originalHexagram;
    const attr = hexagram.attribute.split('、')[0];

    const adviceMap: Record<string, string> = {
      '创造': '宜主动进取，发挥领导才能，但需防刚愎自用，以中正之道行事。',
      '柔顺': '宜以柔克刚，厚德载物。包容万象，以柔顺之态面对万事。',
      '初生': '创始阶段宜稳扎稳打，不宜急于求成。打好根基，方有长远发展。',
      '蒙昧': '此乃学习成长之时，宜虚心求教，接纳新知。教育他人需有耐心。',
      '等待': '目前时机尚未成熟，宜耐心等待，养精蓄锐。时机一到自然水到渠成。',
      '争讼': '避免过度争讼，适时妥协。大事化小，小事化了为上策。',
      '谦虚': '保持谦逊之心，天道亏盈而益谦。谦受益，满招损。',
      '喜悦': '享乐有度，不可过度放纵。保持喜悦之心，同时居安思危。',
      '随从': '顺势而为，灵活应变。但心中需有原则，不可盲目跟从。',
      '闭塞': '时运不济，宜退守自保。俭德避难，等待否极泰来之时。',
    };

    let advice = adviceMap[attr] ??
      `纵观${hexagram.name}卦之德，当以${hexagram.attribute}为行事准则。顺应天道，守持中正，则无咎。`;

    advice = `【行事建议】基于${hexagram.nameCN}之卦德，建议如下：\n\n${advice}`;

    if (result.changingLines.length > 0) {
      advice += '\n\n有动爻变化，表示事有转机。请特别关注变爻所揭示的变化方向，顺势而为，因时制宜。';
    } else {
      advice += '\n\n本卦为静卦，宜保持现状，稳步前行，不宜轻举妄动。';
    }

    return advice;
  }

  // ---- 工具 ----

  private _positionName(position: number): string {
    const names: Record<number, string> = {
      1: '初爻', 2: '二爻', 3: '三爻',
      4: '四爻', 5: '五爻', 6: '上爻',
    };
    return names[position] ?? `第${position}爻`;
  }
}
