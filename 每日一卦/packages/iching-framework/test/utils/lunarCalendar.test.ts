/**
 * lunarCalendar 工具函数单元测试
 *
 * 测试生肖、干支、地支、时辰和农历信息查询。
 */

import {
  getShengxiao,
  getGanzhiYear,
  getDizhi,
  getShichen,
  getLunarInfo,
} from '../../src/utils/lunarCalendar';

describe('getShengxiao', () => {
  describe('known values', () => {
    it('returns 鼠 for year 2020', () => {
      expect(getShengxiao(2020)).toBe('鼠');
    });

    it('returns 牛 for year 2021', () => {
      expect(getShengxiao(2021)).toBe('牛');
    });

    it('returns 虎 for year 2022', () => {
      expect(getShengxiao(2022)).toBe('虎');
    });

    it('returns 兔 for year 2023', () => {
      expect(getShengxiao(2023)).toBe('兔');
    });

    it('returns 龙 for year 2024', () => {
      expect(getShengxiao(2024)).toBe('龙');
    });

    it('returns 蛇 for year 2025', () => {
      expect(getShengxiao(2025)).toBe('蛇');
    });

    it('returns 马 for year 2026', () => {
      expect(getShengxiao(2026)).toBe('马');
    });

    it('returns 羊 for year 2027', () => {
      expect(getShengxiao(2027)).toBe('羊');
    });

    it('returns 猴 for year 2028', () => {
      expect(getShengxiao(2028)).toBe('猴');
    });

    it('returns 鸡 for year 2029', () => {
      expect(getShengxiao(2029)).toBe('鸡');
    });

    it('returns 狗 for year 2030', () => {
      expect(getShengxiao(2030)).toBe('狗');
    });

    it('returns 猪 for year 2031', () => {
      expect(getShengxiao(2031)).toBe('猪');
    });
  });

  describe('12-year cycle', () => {
    it('returns the same shengxiao every 12 years', () => {
      // 2024 is 龙, so 2012 and 2036 should also be 龙
      expect(getShengxiao(2012)).toBe('龙');
      expect(getShengxiao(2024)).toBe('龙');
      expect(getShengxiao(2036)).toBe('龙');
    });

    it('returns next shengxiao in sequence year over year', () => {
      const sequence = [
        getShengxiao(2020), // 鼠
        getShengxiao(2021), // 牛
        getShengxiao(2022), // 虎
        getShengxiao(2023), // 兔
        getShengxiao(2024), // 龙
        getShengxiao(2025), // 蛇
      ];
      expect(sequence).toEqual(['鼠', '牛', '虎', '兔', '龙', '蛇']);
    });
  });

  describe('edge cases', () => {
    it('year 0 produces undefined (JS % with negative yields negative index)', () => {
      // (0-4) % 12 = -4 in JavaScript. SHENGXIAO[-4] = undefined.
      const result = getShengxiao(0);
      expect(result).toBeUndefined();
    });

    it('handles very large year', () => {
      const result = getShengxiao(9999);
      expect(typeof result).toBe('string');
    });
  });
});

describe('getGanzhiYear', () => {
  describe('known values', () => {
    it('returns 甲子年 for year 1984', () => {
      expect(getGanzhiYear(1984)).toBe('甲子年');
    });

    it('returns 丙午年 for year 2026', () => {
      expect(getGanzhiYear(2026)).toBe('丙午年');
    });

    it('returns 庚子年 for year 2020', () => {
      expect(getGanzhiYear(2020)).toBe('庚子年');
    });

    it('returns 辛丑年 for year 2021', () => {
      expect(getGanzhiYear(2021)).toBe('辛丑年');
    });

    it('returns 壬寅年 for year 2022', () => {
      expect(getGanzhiYear(2022)).toBe('壬寅年');
    });

    it('returns 癸卯年 for year 2023', () => {
      expect(getGanzhiYear(2023)).toBe('癸卯年');
    });

    it('returns 甲辰年 for year 2024', () => {
      expect(getGanzhiYear(2024)).toBe('甲辰年');
    });

    it('returns 乙巳年 for year 2025', () => {
      expect(getGanzhiYear(2025)).toBe('乙巳年');
    });
  });

  describe('format', () => {
    it('ends with 年 character', () => {
      expect(getGanzhiYear(2026)).toMatch(/年$/);
    });

    it('contains exactly 3 characters including 年 suffix', () => {
      // e.g. 丙午年 = 3 chars
      expect(getGanzhiYear(2026)).toHaveLength(3);
    });
  });

  describe('60-year cycle', () => {
    it('returns same ganzhi every 60 years', () => {
      const gz2026 = getGanzhiYear(2026);
      const gz1966 = getGanzhiYear(1966);
      expect(gz2026).toBe('丙午年');
      expect(gz1966).toBe('丙午年');
      expect(gz2026).toBe(gz1966);
    });

    it('year 2044 is 甲子年 (1984 + 60)', () => {
      expect(getGanzhiYear(2044)).toBe('甲子年');
    });
  });
});

describe('getDizhi', () => {
  describe('known values', () => {
    it('returns 子 for year 2020', () => {
      expect(getDizhi(2020)).toBe('子');
    });

    it('returns 丑 for year 2021', () => {
      expect(getDizhi(2021)).toBe('丑');
    });

    it('returns 寅 for year 2022', () => {
      expect(getDizhi(2022)).toBe('寅');
    });

    it('returns 卯 for year 2023', () => {
      expect(getDizhi(2023)).toBe('卯');
    });

    it('returns 辰 for year 2024', () => {
      expect(getDizhi(2024)).toBe('辰');
    });

    it('returns 巳 for year 2025', () => {
      expect(getDizhi(2025)).toBe('巳');
    });

    it('returns 午 for year 2026', () => {
      expect(getDizhi(2026)).toBe('午');
    });
  });

  describe('12-year cycle', () => {
    it('returns the same dizhi every 12 years', () => {
      expect(getDizhi(2014)).toBe('午');
      expect(getDizhi(2026)).toBe('午');
      expect(getDizhi(2038)).toBe('午');
    });

    it('all 12 dizhi appear in a 12-year span', () => {
      const found = new Set<string>();
      for (let y = 2020; y < 2032; y++) {
        found.add(getDizhi(y));
      }
      expect(found.size).toBe(12);
    });
  });
});

describe('getShichen', () => {
  // Algorithm: zeroBased = Math.floor((hour + 1) / 2) % 12
  // DIZHI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']
  // Mapping:
  //   23,0->子  1,2->丑  3,4->寅  5,6->卯
  //   7,8->辰  9,10->巳  11,12->午  13,14->未
  //   15,16->申  17,18->酉  19,20->戌  21,22->亥

  describe('known values', () => {
    it('returns 子时 for hour 0', () => {
      const result = getShichen(0);
      expect(result.name).toBe('子时');
    });

    it('returns 丑时 for hour 1', () => {
      const result = getShichen(1);
      expect(result.name).toBe('丑时');
    });

    it('returns 丑时 for hour 2', () => {
      const result = getShichen(2);
      expect(result.name).toBe('丑时');
    });

    it('returns 寅时 for hour 3', () => {
      const result = getShichen(3);
      expect(result.name).toBe('寅时');
    });

    it('returns 寅时 for hour 4', () => {
      const result = getShichen(4);
      expect(result.name).toBe('寅时');
    });

    it('returns 午时 for hour 12', () => {
      const result = getShichen(12);
      expect(result.name).toBe('午时');
    });

    it('returns 未时 for hour 13', () => {
      const result = getShichen(13);
      expect(result.name).toBe('未时');
    });

    it('returns 亥时 for hour 22', () => {
      const result = getShichen(22);
      expect(result.name).toBe('亥时');
    });

    it('returns 子时 for hour 23', () => {
      const result = getShichen(23);
      expect(result.name).toBe('子时');
    });
  });

  describe('index values', () => {
    it('子时 has index 1', () => {
      expect(getShichen(0).index).toBe(1);
      expect(getShichen(23).index).toBe(1);
    });

    it('丑时 has index 2', () => {
      expect(getShichen(1).index).toBe(2);
      expect(getShichen(2).index).toBe(2);
    });

    it('未时 has index 8', () => {
      expect(getShichen(13).index).toBe(8);
      expect(getShichen(14).index).toBe(8);
    });

    it('亥时 has index 12', () => {
      expect(getShichen(22).index).toBe(12);
    });
  });

  describe('boundary hours', () => {
    it('hour 23 and hour 0 both map to 子时 (same shichen)', () => {
      const h23 = getShichen(23);
      const h0 = getShichen(0);
      expect(h23.name).toBe('子时');
      expect(h0.name).toBe('子时');
      expect(h23.index).toBe(h0.index);
    });

    it('each pair of consecutive hours in a block map to same shichen', () => {
      // Block pairs: (1,2)=丑, (3,4)=寅, (5,6)=卯, (7,8)=辰,
      //   (9,10)=巳, (11,12)=午, (13,14)=未, (15,16)=申,
      //   (17,18)=酉, (19,20)=戌, (21,22)=亥
      // Hour 23 and 0 are special as they form the 子 block
      for (let h = 1; h < 23; h += 2) {
        expect(getShichen(h).name).toBe(getShichen(h + 1).name);
      }
    });

    it('each 2-hour block maps to a unique shichen name', () => {
      const names = new Set<string>();
      // Collect unique shichen across the 12 blocks
      for (let h = 1; h <= 23; h += 2) {
        names.add(getShichen(h).name);
      }
      names.add(getShichen(0).name); // 子 block
      // Should have 12 unique shichen
      expect(names.size).toBe(12);
    });
  });

  describe('output structure', () => {
    it('returns object with index and name', () => {
      const result = getShichen(8);
      expect(result).toHaveProperty('index');
      expect(result).toHaveProperty('name');
      expect(typeof result.index).toBe('number');
      expect(typeof result.name).toBe('string');
    });

    it('name ends with 时 character', () => {
      for (let h = 0; h < 24; h++) {
        expect(getShichen(h).name).toMatch(/时$/);
      }
    });
  });
});

describe('getLunarInfo', () => {
  describe('known values', () => {
    it('returns correct info for 2024-06-15', () => {
      const info = getLunarInfo('2024-06-15');
      expect(info.shengxiao).toBe('龙');
      expect(info.ganzhi).toBe('甲辰年');
      expect(info.dizhi).toBe('辰');
    });

    it('returns correct info for 2026-01-01', () => {
      const info = getLunarInfo('2026-01-01');
      expect(info.shengxiao).toBe('蛇');
      expect(info.ganzhi).toBe('乙巳年');
      expect(info.dizhi).toBe('巳');
    });

    it('returns correct info for 2020-12-31', () => {
      const info = getLunarInfo('2020-12-31');
      expect(info.shengxiao).toBe('鼠');
      expect(info.ganzhi).toBe('庚子年');
      expect(info.dizhi).toBe('子');
    });
  });

  describe('output structure', () => {
    it('returns object with shengxiao, ganzhi, and dizhi', () => {
      const info = getLunarInfo('2026-05-10');
      expect(info).toHaveProperty('shengxiao');
      expect(info).toHaveProperty('ganzhi');
      expect(info).toHaveProperty('dizhi');
    });

    it('all fields are strings', () => {
      const info = getLunarInfo('2024-01-01');
      expect(typeof info.shengxiao).toBe('string');
      expect(typeof info.ganzhi).toBe('string');
      expect(typeof info.dizhi).toBe('string');
    });

    it('ganzhi matches getGanzhiYear', () => {
      const info = getLunarInfo('2018-07-20');
      expect(info.ganzhi).toBe(getGanzhiYear(2018));
    });

    it('shengxiao matches getShengxiao', () => {
      const info = getLunarInfo('2019-03-15');
      expect(info.shengxiao).toBe(getShengxiao(2019));
    });

    it('dizhi matches getDizhi', () => {
      const info = getLunarInfo('2022-09-01');
      expect(info.dizhi).toBe(getDizhi(2022));
    });
  });

  describe('date parsing', () => {
    it('throws on invalid dates', () => {
      expect(() => getLunarInfo('1996-99-99')).toThrow('Invalid date');
    });

    it('uses the real lunar year for valid dates', () => {
      const info = getLunarInfo('2050-01-01');
      expect(info.shengxiao).toBe('蛇');
      expect(info.ganzhi).toBe('己巳年');
    });
  });
});
