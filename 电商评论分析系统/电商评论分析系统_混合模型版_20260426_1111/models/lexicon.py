# -*- coding: utf-8 -*-
"""
lexicon.py — 词典情感分析

基于情感词典的规则引擎，支持：
- 正面/负面词匹配
- 否定词翻转
- 程度副词加权
- 置信度归一化
"""

import re
import logging

logger = logging.getLogger(__name__)


class LexiconSentiment:
    """基于情感词典的情感分析器"""

    def __init__(self, config):
        self.config = config
        self.positive_words = config.POSITIVE_WORDS
        self.negative_words = config.NEGATIVE_WORDS
        self.negation_words = config.NEGATION_WORDS
        self.degree_words = config.DEGREE_WORDS

    def analyze(self, text, tokens=None):
        """
        对单条文本进行情感分析。

        Args:
            text: 原始文本（仅作日志用）
            tokens: 分词后的词列表

        Returns:
            dict: {'label': '正面'|'负面'|'中性', 'confidence': float, 'score': float}
        """
        if not tokens:
            tokens = []

        score = 0.0
        total_weight = 0
        negation = False
        degree = 1.0
        explanation = []

        for i, token in enumerate(tokens):
            weight = 1.0

            # 检查是否是否定词
            if token in self.negation_words:
                negation = True
                explanation.append({
                    'word': token,
                    'type': '否定词',
                    'weight': 0.0,
                })
                continue

            # 检查是否是程度副词
            if token in self.degree_words:
                degree = self.degree_words[token]
                explanation.append({
                    'word': token,
                    'type': '程度副词',
                    'weight': round(float(degree), 4),
                })
                continue

            # 正面词
            if token in self.positive_words:
                w = weight * degree
                contribution = w
                if negation:
                    w = -w * 0.5  # 否定+正面 ≈ 轻度负面
                    contribution = w
                    negation = False
                score += w
                total_weight += abs(w)
                explanation.append({
                    'word': token,
                    'type': '正面词',
                    'weight': round(float(contribution), 4),
                })
                degree = 1.0

            # 负面词
            elif token in self.negative_words:
                w = weight * degree
                contribution = -w
                if negation:
                    w = -w * 0.3  # 否定+负面 ≈ 轻度正面
                    contribution = -w
                    negation = False
                score -= w
                total_weight += abs(w)
                explanation.append({
                    'word': token,
                    'type': '负面词',
                    'weight': round(float(contribution), 4),
                })
                degree = 1.0

        # 预防除零
        if total_weight == 0:
            return {'label': '中性', 'confidence': 0.0, 'score': 0.0, 'explanation': explanation}

        # 归一化置信度到 [0, 1]
        raw_confidence = min(abs(score) / max(total_weight, 1), 1.0)

        if score > 0.3:
            label = '正面'
            confidence = min(raw_confidence * 1.0, 1.0)
        elif score < -0.3:
            label = '负面'
            confidence = min(raw_confidence * 1.0, 1.0)
        else:
            label = '中性'
            confidence = max(0.0, 1.0 - abs(score) * 2)

        return {
            'label': label,
            'confidence': round(confidence, 4),
            'score': round(score, 4),
            'explanation': explanation,
        }

    def analyze_batch(self, data_list, text_key='原始内容', token_key='分词结果'):
        """
        批量分析。

        Args:
            data_list: list[dict]，每项至少包含 text_key 或 token_key
            text_key: 原始文本字段名
            token_key: 分词结果字段名

        Returns:
            list[dict]: 添加了情感分析结果的 data_list
        """
        results = []
        for item in data_list:
            tokens = item.get(token_key)
            text = item.get(text_key, '')
            if tokens is None and text:
                # 如果没有分词结果，暂时跳过
                tokens = []

            sentiment = self.analyze(text, tokens)
            item['情感标签'] = sentiment['label']
            item['置信度'] = sentiment['confidence']
            item['情感得分'] = sentiment['score']
            item['模型类型'] = 'lexicon'
            item['解释关键词'] = sentiment.get('explanation', [])
            results.append(item)

        logger.info("词典情感分析完成，共 %d 条", len(results))
        return results
