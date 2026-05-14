declare module 'lunar-javascript' {
  export interface LunarDate {
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getYearZhi(): string;
    getYearInGanZhi(): string;
    toString(): string;
  }

  export interface SolarDate {
    getLunar(): LunarDate;
  }

  export const Solar: {
    fromYmdHms(
      year: number,
      month: number,
      day: number,
      hour: number,
      minute: number,
      second: number
    ): SolarDate;
  };
}
