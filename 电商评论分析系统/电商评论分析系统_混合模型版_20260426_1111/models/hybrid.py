# -*- coding: utf-8 -*-
"""
hybrid.py — 混合情感分析模型（v1）

结合词典规则 + Logistic 回归的分类器。
如果预训练模型文件不存在，自动降级为词典规则引擎。
"""

import os
import pickle
import logging
import numpy as np

logger = logging.getLogger(__name__)


class HybridSentiment:
    """混合情感分析模型"""

    def __init__(self, config):
        self.config = config
        self.model = None
        self.vectorizer = None
        self.model_path = os.path.join(config.MODELS_FOLDER, 'logistic_model.pkl')
        self._load_model()

    def _load_model(self):
        """加载预训练模型，失败则标记为不可用"""
        if os.path.exists(self.model_path):
            try:
                with open(self.model_path, 'rb') as f:
                    data = pickle.load(f)
                if isinstance(data, dict):
                    self.model = data.get('model')
                    self.vectorizer = data.get('vectorizer')
                else:
                    self.model = data
                logger.info("已加载 Logistic 模型: %s", self.model_path)
            except Exception as e:
                logger.warning("加载模型失败 (%s)，降级为词典规则", e)
                self.model = None
        else:
            logger.info("模型文件不存在 (%s)，使用词典规则引擎", self.model_path)

    def _extract_features(self, tokens, sentiment_dict_result):
        """
        从分词和词典结果中提取特征向量。
        """
        features = []
        # 特征：正面词比例
        pos_count = sum(1 for t in tokens if t in self.config.POSITIVE_WORDS)
        neg_count = sum(1 for t in tokens if t in self.config.NEGATIVE_WORDS)
        total = len(tokens) if tokens else 1
        features.append(pos_count / total)
        features.append(neg_count / total)
        features.append((pos_count - neg_count) / max(total, 1))

        # 特征：词典得分
        features.append(sentiment_dict_result.get('score', 0))
        features.append(sentiment_dict_result.get('confidence', 0))

        # 特征：情感词密度
        sentiment_word_count = pos_count + neg_count
        features.append(sentiment_word_count / total)

        return np.array([features])

    def analyze(self, text, tokens=None, lexicon_result=None):
        """
        混合分析。模型可用则用模型，否则返回词典结果。
        """
        if not tokens:
            tokens = []

        # 先跑词典得到基础结果
        if lexicon_result is None:
            from .lexicon import LexiconSentiment
            lex = LexiconSentiment(self.config)
            lexicon_result = lex.analyze(text, tokens)

        # 如果模型可用，用模型预测
        if self.model is not None and len(tokens) > 0:
            try:
                features = self._extract_features(tokens, lexicon_result)
                pred = self.model.predict(features)[0]
                proba = self.model.predict_proba(features)[0]

                label_map = {0: '负面', 1: '中性', 2: '正面'}
                # 适配二分类或三分类
                if hasattr(self.model, 'classes_'):
                    label_map = {i: c for i, c in enumerate(self.model.classes_)}

                pred_label = pred if isinstance(pred, str) else label_map.get(pred, '中性')
                confidence = float(max(proba))

                return {
                    'label': pred_label,
                    'confidence': round(confidence, 4),
                    'score': round(float(proba[list(label_map.keys())[list(label_map.values()).index('正面')]]
                        if '正面' in label_map.values() else proba[-1]) * 2 - 1, 4),
                }
            except Exception as e:
                logger.warning("模型预测失败 (%s)，降级为词典结果", e)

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

        logger.info("混合模型(v1)分析完成，共 %d 条", len(data_list))
        return data_list
