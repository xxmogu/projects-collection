# -*- coding: utf-8 -*-
"""
lstm.py - 基于 PyTorch 的 BiLSTM 情感分析模型。

面向毕业设计系统的可操作版本：
- 使用 jieba 分词后的 token 构建词表
- 支持二分类或三分类标签训练
- 保存/加载模型、词表、标签映射和训练指标
- 提供批量预测和遮挡法关键词解释
"""

import os
import random
import logging
from collections import Counter

logger = logging.getLogger(__name__)

try:
    import torch
    import torch.nn as nn
    from torch.utils.data import Dataset, DataLoader
except ImportError:  # pragma: no cover - 运行环境可能未安装 torch
    torch = None
    nn = None
    Dataset = object
    DataLoader = None

_ModuleBase = nn.Module if nn is not None else object


LABEL_ORDER = ['负面', '中性', '正面']


class ReviewDataset(Dataset):
    """评论序列数据集。"""

    def __init__(self, sequences, labels):
        self.sequences = sequences
        self.labels = labels

    def __len__(self):
        return len(self.sequences)

    def __getitem__(self, idx):
        return self.sequences[idx], self.labels[idx]


class BiLSTMClassifier(_ModuleBase):
    """Embedding + BiLSTM + Dropout + Linear 分类器。"""

    def __init__(self, vocab_size, label_count, embedding_dim=128, hidden_dim=128, dropout=0.3):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, embedding_dim, padding_idx=0)
        self.lstm = nn.LSTM(
            input_size=embedding_dim,
            hidden_size=hidden_dim,
            num_layers=1,
            batch_first=True,
            bidirectional=True,
        )
        self.dropout = nn.Dropout(dropout)
        self.fc = nn.Linear(hidden_dim * 2, label_count)

    def forward(self, x):
        embedded = self.embedding(x)
        _, (hidden, _) = self.lstm(embedded)
        # hidden: [2, batch, hidden_dim]，拼接正向与反向最后状态
        features = torch.cat((hidden[-2], hidden[-1]), dim=1)
        features = self.dropout(features)
        return self.fc(features)


class LSTMSentiment:
    """LSTM 情感分析器，负责训练、加载、预测和解释。"""

    def __init__(self, config):
        self.config = config
        self.model_path = os.path.join(config.MODELS_FOLDER, 'lstm_model.pt')
        self.model = None
        self.vocab = {'<PAD>': 0, '<UNK>': 1}
        self.label_to_id = {}
        self.id_to_label = {}
        self.params = {}
        self.metrics = {}
        self.device = None
        if torch is not None:
            self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
            self.load_model()

    @property
    def torch_available(self):
        return torch is not None

    @property
    def is_ready(self):
        return self.model is not None and bool(self.vocab) and bool(self.id_to_label)

    def _ordered_labels(self, labels):
        labels = set(labels)
        ordered = [label for label in LABEL_ORDER if label in labels]
        ordered.extend(sorted(labels - set(ordered)))
        return ordered

    def _build_vocab(self, token_lists, max_vocab=30000, min_freq=1):
        counter = Counter()
        for tokens in token_lists:
            counter.update(tokens)
        vocab = {'<PAD>': 0, '<UNK>': 1}
        for word, count in counter.most_common(max(0, max_vocab - 2)):
            if count >= min_freq and word not in vocab:
                vocab[word] = len(vocab)
        return vocab

    def _encode(self, tokens, max_len):
        ids = [self.vocab.get(token, self.vocab.get('<UNK>', 1)) for token in tokens[:max_len]]
        if len(ids) < max_len:
            ids.extend([0] * (max_len - len(ids)))
        return ids

    def _prepare_records(self, data_list):
        records = []
        for item in data_list:
            label = item.get('真实标签') or item.get('情感标签')
            tokens = item.get('分词结果') or []
            if isinstance(tokens, str):
                tokens = tokens.split()
            if label in LABEL_ORDER and tokens:
                records.append((tokens, label))
        return records

    def train(self, data_list, params=None, progress_callback=None):
        """训练模型并保存产物。"""
        if torch is None:
            raise RuntimeError('缺少 PyTorch，请先安装 torch 依赖')

        params = params or {}
        epochs = int(params.get('epochs', 5))
        batch_size = int(params.get('batch_size', 64))
        max_len = int(params.get('max_len', 128))
        embedding_dim = int(params.get('embedding_dim', 128))
        hidden_dim = int(params.get('hidden_dim', 128))
        dropout = float(params.get('dropout', 0.3))
        max_vocab = int(params.get('max_vocab', 30000))

        records = self._prepare_records(data_list)
        if len(records) < 20:
            raise ValueError('可用于训练的带标签评论少于 20 条')

        random.seed(42)
        random.shuffle(records)
        labels = self._ordered_labels([label for _, label in records])
        self.label_to_id = {label: idx for idx, label in enumerate(labels)}
        self.id_to_label = {idx: label for label, idx in self.label_to_id.items()}

        token_lists = [tokens for tokens, _ in records]
        self.vocab = self._build_vocab(token_lists, max_vocab=max_vocab)
        sequences = [self._encode(tokens, max_len) for tokens, _ in records]
        y = [self.label_to_id[label] for _, label in records]

        split_idx = max(1, int(len(sequences) * 0.8))
        if split_idx >= len(sequences):
            split_idx = len(sequences) - 1
        train_x, test_x = sequences[:split_idx], sequences[split_idx:]
        train_y, test_y = y[:split_idx], y[split_idx:]

        train_dataset = ReviewDataset(
            torch.tensor(train_x, dtype=torch.long),
            torch.tensor(train_y, dtype=torch.long),
        )
        train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)

        self.params = {
            'epochs': epochs,
            'batch_size': batch_size,
            'max_len': max_len,
            'embedding_dim': embedding_dim,
            'hidden_dim': hidden_dim,
            'dropout': dropout,
            'max_vocab': max_vocab,
            'label_count': len(labels),
        }
        self.model = BiLSTMClassifier(
            vocab_size=len(self.vocab),
            label_count=len(labels),
            embedding_dim=embedding_dim,
            hidden_dim=hidden_dim,
            dropout=dropout,
        ).to(self.device)

        criterion = nn.CrossEntropyLoss()
        optimizer = torch.optim.Adam(self.model.parameters(), lr=float(params.get('lr', 0.001)))

        history = []
        for epoch in range(1, epochs + 1):
            self.model.train()
            total_loss = 0.0
            batch_count = 0
            for batch_x, batch_y in train_loader:
                batch_x = batch_x.to(self.device)
                batch_y = batch_y.to(self.device)
                optimizer.zero_grad()
                logits = self.model(batch_x)
                loss = criterion(logits, batch_y)
                loss.backward()
                optimizer.step()
                total_loss += float(loss.item())
                batch_count += 1

            avg_loss = total_loss / max(batch_count, 1)
            val_metrics = self._evaluate_sequences(test_x, test_y, max_len)
            epoch_info = {
                'epoch': epoch,
                'loss': round(avg_loss, 6),
                'val_accuracy': val_metrics.get('accuracy', 0),
                'val_f1': val_metrics.get('f1', 0),
            }
            history.append(epoch_info)
            if progress_callback:
                progress_callback(epoch_info)

        self.metrics = {
            'history': history,
            'train_size': len(train_x),
            'test_size': len(test_x),
            'vocab_size': len(self.vocab),
            'labels': labels,
            'final': history[-1] if history else {},
        }
        self.save_model()
        logger.info("LSTM 训练完成: %d 条训练, %d 条验证, 词表 %d", len(train_x), len(test_x), len(self.vocab))
        return self.metrics

    def _evaluate_sequences(self, sequences, labels, max_len):
        if not sequences:
            return {'accuracy': 0, 'f1': 0}
        predictions = []
        self.model.eval()
        with torch.no_grad():
            for start in range(0, len(sequences), 256):
                batch = torch.tensor(sequences[start:start + 256], dtype=torch.long).to(self.device)
                logits = self.model(batch)
                preds = torch.argmax(logits, dim=1).cpu().tolist()
                predictions.extend(preds)
        correct = sum(1 for pred, label in zip(predictions, labels) if pred == label)
        accuracy = correct / max(len(labels), 1)
        macro_f1 = self._macro_f1(labels, predictions)
        return {'accuracy': round(accuracy, 4), 'f1': round(macro_f1, 4)}

    def _macro_f1(self, true_ids, pred_ids):
        labels = sorted(set(true_ids) | set(pred_ids))
        if not labels:
            return 0.0
        scores = []
        for label in labels:
            tp = sum(1 for t, p in zip(true_ids, pred_ids) if t == label and p == label)
            fp = sum(1 for t, p in zip(true_ids, pred_ids) if t != label and p == label)
            fn = sum(1 for t, p in zip(true_ids, pred_ids) if t == label and p != label)
            precision = tp / max(tp + fp, 1)
            recall = tp / max(tp + fn, 1)
            f1 = 2 * precision * recall / max(precision + recall, 1e-12)
            scores.append(f1)
        return sum(scores) / len(scores)

    def save_model(self):
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        torch.save({
            'state_dict': self.model.state_dict(),
            'vocab': self.vocab,
            'label_to_id': self.label_to_id,
            'params': self.params,
            'metrics': self.metrics,
        }, self.model_path)

    def load_model(self):
        if torch is None or not os.path.exists(self.model_path):
            return False
        try:
            try:
                data = torch.load(self.model_path, map_location=self.device, weights_only=False)
            except TypeError:
                data = torch.load(self.model_path, map_location=self.device)
            self.vocab = data.get('vocab', {'<PAD>': 0, '<UNK>': 1})
            self.label_to_id = data.get('label_to_id', {})
            self.id_to_label = {idx: label for label, idx in self.label_to_id.items()}
            self.params = data.get('params', {})
            self.metrics = data.get('metrics', {})
            self.model = BiLSTMClassifier(
                vocab_size=len(self.vocab),
                label_count=max(len(self.label_to_id), 1),
                embedding_dim=int(self.params.get('embedding_dim', 128)),
                hidden_dim=int(self.params.get('hidden_dim', 128)),
                dropout=float(self.params.get('dropout', 0.3)),
            ).to(self.device)
            self.model.load_state_dict(data['state_dict'])
            self.model.eval()
            logger.info("已加载 LSTM 模型: %s", self.model_path)
            return True
        except Exception as e:
            logger.warning("加载 LSTM 模型失败: %s", e)
            self.model = None
            return False

    def predict(self, tokens):
        """返回 label/confidence/score/probabilities。score 为正面概率 - 负面概率。"""
        if torch is None:
            raise RuntimeError('缺少 PyTorch，请先安装 torch 依赖')
        if not self.is_ready and not self.load_model():
            raise RuntimeError('LSTM 模型尚未训练')

        if isinstance(tokens, str):
            tokens = tokens.split()
        max_len = int(self.params.get('max_len', 128))
        x = torch.tensor([self._encode(tokens or [], max_len)], dtype=torch.long).to(self.device)
        self.model.eval()
        with torch.no_grad():
            logits = self.model(x)
            probs = torch.softmax(logits, dim=1).cpu().numpy()[0].tolist()

        pred_idx = int(max(range(len(probs)), key=lambda i: probs[i]))
        pred_label = self.id_to_label.get(pred_idx, '中性')
        prob_map = {self.id_to_label.get(i, str(i)): round(float(p), 6) for i, p in enumerate(probs)}
        pos_prob = float(prob_map.get('正面', 0.0))
        neg_prob = float(prob_map.get('负面', 0.0))
        score = pos_prob - neg_prob
        return {
            'label': pred_label,
            'confidence': round(float(max(probs)), 4),
            'score': round(score, 4),
            'probabilities': prob_map,
        }

    def explain(self, tokens, top_n=8):
        """遮挡法解释：移除候选词后观察情感分数变化。"""
        if not tokens:
            return []
        base = self.predict(tokens)
        base_score = float(base.get('score', 0))
        candidates = []
        seen = set()
        for token in tokens:
            if token and token not in seen:
                seen.add(token)
                candidates.append(token)
            if len(candidates) >= max(top_n * 2, top_n):
                break

        weights = []
        for token in candidates:
            masked = [t for t in tokens if t != token]
            if not masked:
                continue
            masked_score = float(self.predict(masked).get('score', 0))
            weights.append({
                'word': token,
                'type': 'lstm',
                'weight': round(base_score - masked_score, 4),
            })
        weights.sort(key=lambda item: abs(item.get('weight', 0)), reverse=True)
        return weights[:top_n]

    def analyze_batch(self, data_list, explain_limit=500):
        results = []
        for idx, item in enumerate(data_list):
            tokens = item.get('分词结果') or []
            result = self.predict(tokens)
            item['情感标签'] = result['label']
            item['置信度'] = result['confidence']
            item['情感得分'] = result['score']
            item['模型类型'] = 'lstm'
            item['模型概率'] = result.get('probabilities', {})
            if idx < explain_limit:
                item['解释关键词'] = self.explain(tokens, top_n=8)
            results.append(item)
        return results
