/**
 * 数据层 - 初始化 @yilan/iching 并提供前端兼容查询模型。
 */

import hexagramDataset from '../../../../../data/zhouyi_64_hexagrams.json';
import {
  initializeFromObject,
  isInitialized as isIChingInitialized,
  listAllHexagrams as listEngineHexagrams,
  MethodRegistry,
  PluginRegistry,
} from '@yilan/iching';
import { primaryElement } from './utils.js';

/** 起卦方法注册中心（按 IDivinationMethod 接口注册） */
export const methodRegistry = new MethodRegistry();

/** 解读插件注册中心（按 IInterpretationPlugin 接口注册） */
export const pluginRegistry = new PluginRegistry();

let _initialized = false;
let _hexagrams = [];
const _byIndex = new Map();
const _byName = new Map();

function adaptEngineHexagram(hexagram) {
  return Object.freeze({
    i: hexagram.index,
    n: hexagram.name,
    p: hexagram.pinyin,
    nc: hexagram.nameCN,
    ut: hexagram.upperTrigram.name,
    lt: hexagram.lowerTrigram.name,
    b: hexagram.binary,
    j: hexagram.judgment,
    jc: hexagram.judgmentCN,
    im: hexagram.image,
    ic: hexagram.imageCN,
    a: hexagram.attribute,
    e: primaryElement(hexagram.element),
    d: hexagram.direction,
    lines: hexagram.lines,
  });
}

function ensureEngineInitialized() {
  if (!isIChingInitialized()) {
    initializeFromObject(hexagramDataset);
    // 注册中心已就绪：methodRegistry 和 pluginRegistry 可用于注册
    // 自定义起卦方法和解读插件（IDivinationMethod / IInterpretationPlugin）
  }
}

export async function loadHexagramData() {
  if (_initialized) {return;}

  ensureEngineInitialized();
  _hexagrams = listEngineHexagrams().map(adaptEngineHexagram);

  if (_hexagrams.length !== 64) {
    throw new Error(`Expected 64 hexagrams, got ${_hexagrams.length}`);
  }

  for (const hexagram of _hexagrams) {
    _byIndex.set(hexagram.i, hexagram);
    _byName.set(hexagram.n, hexagram);
    _byName.set(hexagram.nc, hexagram);
  }

  _initialized = true;
}

export function isDataInitialized() {
  return _initialized;
}

export function listAllHexagrams() {
  return _hexagrams;
}

export function getHexagramByIndex(idx) {
  return _byIndex.get(idx) || _hexagrams[0] || null;
}

export function getHexagramByName(name) {
  return _byName.get(name) || null;
}
