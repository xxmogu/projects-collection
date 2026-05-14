# -*- coding: utf-8 -*-
"""
hybrid_v2.py — 混合情感分析模型（v2）

在 v1 基础上增加了：
- 基于 jieba 的 TF-IDF 特征
- 词典特征融合
- 更丰富的特征工程
同样支持模型缺失时自动降级。
"""

import os
import pickle
import logging
import numpy as np
from collections import Counter

logger = logging.getLogger(__name__)


class HybridSentimentV2:
    """混合情感分析模型 v2"""

    def __init__(self, config):
        self.config = config
        self.model = None
        self.vectorizer = None
        self.model_path = os.path.join(config.MODELS_FOLDER, 'logistic_model_v2.pkl')
        self.feature_words = set()
        self._load_model()

    def _load_model(self):
        """加载预训练模型"""
        if os.path.exists(self.model_path):
            try:
                with open(self.model_path, 'rb') as f:
                    data = pickle.load(f)
                if isinstance(data, dict):
                    self.model = data.get('model')
                    self.vectorizer = data.get('vectorizer')
                    self.feature_words = data.get('feature_words', set())
                else:
                    self.model = data
                logger.info("已加载 v2 模型: %s", self.model_path)
            except Exception as e:
                logger.warning("加载 v2 模型失败 (%s)，降级为词典规则", e)
                self.model = None
        else:
            logger.info("v2 模型文件不存在 (%s)，使用词典规则引擎", self.model_path)

    def _extract_features_v2(self, tokens, lexicon_result, tfidf_scores=None):
        """
        提取 v2 特征向量（更丰富）。

        Args:
            tokens: 分词列表
            lexicon_result: 词典情感分析结果
            tfidf_scores: dict {词: TF-IDF 权重}，可选

        Returns:
            np.ndarray: 特征向量
        """
        features = []
        total = max(len(tokens), 1)

        # 1. 词典特征（同 v1）
        pos_count = sum(1 for t in tokens if t in self.config.POSITIVE_WORDS)
        neg_count = sum(1 for t in tokens if t in self.config.NEGATIVE_WORDS)
        features.append(pos_count / total)
        features.append(neg_count / total)
        features.append((pos_count - neg_count) / total)
        features.append(lexicon_result.get('score', 0))
        features.append(lexicon_result.get('confidence', 0))
        sentiment_word_count = pos_count + neg_count
        features.append(sentiment_word_count / total)

        # 2. 否定词比例
        neg_tokens = sum(1 for t in tokens if t in self.config.NEGATION_WORDS)
        features.append(neg_tokens / total)

        # 3. 程度副词比例
        deg_tokens = sum(1 for t in tokens if t in self.config.DEGREE_WORDS)
        features.append(deg_tokens / total)

        # 4. 文本长度特征
        features.append(min(total / 100, 1.0))  # 归一化长度

        # 5. 情感词位置分布（第一个情感词的位置比例）
        first_sent_pos = -1
        for i, t in enumerate(tokens):
            if t in self.config.POSITIVE_WORDS or t in self.config.NEGATIVE_WORDS:
                first_sent_pos = i
                break
        if first_sent_pos >= 0:
            features.append(first_sent_pos / total)
        else:
            features.append(0.5)

        # 6. TF-IDF 加权情感得分
        if tfidf_scores:
            weighted_score = 0.0
            for t in tokens:
                weight = tfidf_scores.get(t, 1.0)
                if t in self.config.POSITIVE_WORDS:
                    weighted_score += weight
                elif t in self.config.NEGATIVE_WORDS:
                    weighted_score -= weight
            features.append(weighted_score / total)
        else:
            features.append(lexicon_result.get('score', 0))

        return np.array([features])

    def analyze(self, text, tokens=None, lexicon_result=None, tfidf_scores=None):
        """混合分析 v2"""
        if not tokens:
            tokens = []

        # 先跑词典
        if lexicon_result is None:
            from .lexicon import LexiconSentiment
            lex = LexiconSentiment(self.config)
            lexicon_result = lex.analyze(text, tokens)

        # 模型可用则用模型
        if self.model is not None and len(tokens) > 0:
            try:
                features = self._extract_features_v2(tokens, lexicon_result, tfidf_scores)
                pred = self.model.predict(features)[0]
                proba = self.model.predict_proba(features)[0]
                classes = getattr(self.model, 'classes_', ['负面', '中性', '正面'])

                class_to_idx = {c: i for i, c in enumerate(classes)}
                pred_label = pred if isinstance(pred, str) else classes[int(pred)]
                confidence = float(max(proba))

                # 计算得分：正面概率 - 负面概率
                pos_idx = class_to_idx.get('正面', -1)
                neg_idx = class_to_idx.get('负面', -1)
                if pos_idx >= 0 and neg_idx >= 0:
                    score = float(proba[pos_idx] - proba[neg_idx])
                else:
                    score = float(proba[-1] - proba[0])

                return {
                    'label': pred_label,
                    'confidence': round(confidence, 4),
                    'score': round(score, 4),
                }
            except Exception as e:
                logger.warning("v2 模型预测失败 (%s)，降级为词典结果", e)

        return lexicon_result

    def analyze_batch(self, data_list, text_key='原始内容', token_key='分词结果'):
        """批量分析"""
        from .lexicon import LexiconSentiment
        lex = LexiconSentiment(self.config)

        for item in data_list:
            tokens = item.get(token_key, [])
            text = item.get(text_key, '')
            lex_result = lex.analyze(text, tokens)
            result = self.analyze(text, tokens, lex_result)
            item['情感标签'] = result['label']
            item['置信度'] = result['confidence']
            item['情感得分'] = result['score']

        logger.info("混合模型(v2)分析完成，共 %d 条", len(data_list))
        return data_list
