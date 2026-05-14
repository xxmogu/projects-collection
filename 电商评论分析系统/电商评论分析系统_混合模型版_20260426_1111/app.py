# -*- coding: utf-8 -*-
"""
app.py — 电商评论分析 Web 系统主入口

Flask + Flask-CORS，提供上传、预处理、情感分析、主题分析、可视化和导出 API。
"""

import os
import sys
import json
import uuid
import logging
import threading
import time
from datetime import datetime
from collections import Counter, defaultdict

import pandas as pd
import numpy as np

from flask import (
    Flask, request, jsonify, render_template, session,
    send_from_directory, url_for,
)
from flask_cors import CORS

import config as cfg
from models.lexicon import LexiconSentiment
from models.hybrid import HybridSentiment
from models.hybrid_v2 import HybridSentimentV2
from models.lstm import LSTMSentiment

# ==================== 日志配置 ====================
logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] %(levelname)s %(name)s: %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S',
)
logger = logging.getLogger(__name__)

# ==================== 应用初始化 ====================
app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'ecommerce-review-analysis-secret-key-2026')
app.config['MAX_CONTENT_LENGTH'] = cfg.MAX_CONTENT_LENGTH
app.config['UPLOAD_FOLDER'] = cfg.UPLOAD_FOLDER
CORS(app)

# ==================== 模型实例 ====================
sentiment_lexicon = LexiconSentiment(cfg)
sentiment_hybrid = HybridSentiment(cfg)
sentiment_hybrid_v2 = HybridSentimentV2(cfg)
sentiment_lstm = LSTMSentiment(cfg)
model_jobs = {}


# ==================== 辅助函数 ====================

def allowed_file(filename):
    """检查文件扩展名是否允许"""
    return '.' in filename and \
        filename.rsplit('.', 1)[1].lower() in cfg.ALLOWED_EXTENSIONS


def get_session_file(key):
    """获取会话中的文件路径"""
    return session.get(key)


def set_session_file(key, path):
    """设置会话中的文件路径"""
    session[key] = path


def load_json_data(filepath):
    """从 JSON 文件加载数据"""
    if not filepath or not os.path.exists(filepath):
        return None
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        logger.error("加载 JSON 失败 %s: %s", filepath, e)
        return None


def save_json_data(filepath, data):
    """保存数据到 JSON 文件"""
    os.makedirs(os.path.dirname(filepath) or '.', exist_ok=True)
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def generate_filename(prefix, ext='json'):
    """生成唯一文件名"""
    ts = datetime.now().strftime('%Y%m%d_%H%M%S')
    uid = uuid.uuid4().hex[:8]
    return f'{prefix}_{ts}_{uid}.{ext}'


LABEL_ORDER = ['负面', '中性', '正面']
HYBRID_POS_THRESHOLD = 0.18
HYBRID_NEG_THRESHOLD = -0.18
SENTIMENT_MODEL_NAMES = {
    'auto': '自动选择',
    'lexicon': '词典模型',
    'lstm': 'LSTM 模型',
    'hybrid': '混合模型',
}


def detect_data_columns(df):
    """识别评论文本、产品类别和真实标签列。"""
    text_candidates = ['评论内容', '内容', 'review', 'content', '评论', 'text', '原始内容']
    category_candidates = ['产品类别', '类别', 'cat', 'category', '品类', '商品类别', '商品分类']
    label_candidates = ['真实标签', '情感标签', 'label', '标签', 'sentiment', 'score', '评分']

    def pick(candidates, default=None):
        lower_map = {str(col).lower(): col for col in df.columns}
        for name in candidates:
            if name in df.columns:
                return name
            if name.lower() in lower_map:
                return lower_map[name.lower()]
        return default

    return {
        'text_column': pick(text_candidates, df.columns[0]),
        'category_column': pick(category_candidates),
        'label_column': pick(label_candidates),
    }


def normalize_label(value):
    """把常见二/三分类标签统一为 正面/中性/负面。"""
    if value is None:
        return ''
    try:
        if pd.isna(value):
            return ''
    except Exception:
        pass

    text = str(value).replace('\ufeff', '').strip()
    if not text:
        return ''
    lower = text.lower()

    positive = {'1', '1.0', 'pos', 'positive', '正', '正面', '好评', '满意'}
    negative = {'0', '0.0', '-1', '-1.0', 'neg', 'negative', '负', '负面', '差评', '不满意'}
    neutral = {'2', '2.0', 'neu', 'neutral', '中', '中性', '一般'}
    if lower in positive:
        return '正面'
    if lower in negative:
        return '负面'
    if lower in neutral:
        return '中性'

    try:
        numeric = float(lower)
        if numeric >= 4:
            return '正面'
        if numeric <= 2:
            return '负面'
        return '中性'
    except ValueError:
        return ''


def clean_text(value):
    """统一文本字段。"""
    if value is None:
        return ''
    try:
        if pd.isna(value):
            return ''
    except Exception:
        pass
    return str(value).replace('\ufeff', '').strip()


def clamp_score(score):
    return max(-1.0, min(1.0, float(score or 0)))


def simplify_explanation(explanation, limit=8):
    """合并并截断关键词解释，便于前端和导出展示。"""
    merged = {}
    for item in explanation or []:
        word = item.get('word')
        if not word:
            continue
        weight = float(item.get('weight', 0) or 0)
        if word not in merged:
            merged[word] = {
                'word': word,
                'type': item.get('type', ''),
                'weight': 0.0,
            }
        merged[word]['weight'] += weight
        if item.get('type') and item.get('type') not in merged[word]['type']:
            merged[word]['type'] = (merged[word]['type'] + '/' + item.get('type')).strip('/')
    values = list(merged.values())
    for item in values:
        item['weight'] = round(float(item.get('weight', 0)), 4)
    values.sort(key=lambda item: abs(item.get('weight', 0)), reverse=True)
    return values[:limit]


def get_data_bucket(review_count):
    """按评论量返回数据规模标签。"""
    if review_count < 200:
        return '小样本'
    if review_count < 5000:
        return '中等数据'
    return '大批量'


def build_sentiment_strategy(review_count, requested_model='auto'):
    """根据数据量和 LSTM 可用性选择情感分析模型。"""
    requested_model = (requested_model or 'auto').lower()
    if requested_model not in {'auto', 'lexicon', 'lstm', 'hybrid'}:
        requested_model = 'auto'

    if requested_model != 'auto':
        return {
            'mode': 'manual',
            'requested_model': requested_model,
            'model': requested_model,
            'model_name': SENTIMENT_MODEL_NAMES.get(requested_model, requested_model),
            'data_bucket': get_data_bucket(review_count),
            'record_count': review_count,
            'lstm_ready': sentiment_lstm.is_ready,
            'torch_available': sentiment_lstm.torch_available,
            'reason': '已按用户手动选择执行',
        }

    data_bucket = get_data_bucket(review_count)
    if review_count < 200:
        model = 'lexicon'
        reason = '数据量较小，优先使用解释性强、无需训练的词典模型'
    elif sentiment_lstm.is_ready:
        model = 'hybrid'
        reason = '数据量充足且 LSTM 已训练，自动使用混合模型提升稳定性'
    else:
        model = 'lexicon'
        reason = '数据量较大，但当前 LSTM/PyTorch 未就绪，自动使用词典模型保证流程不中断'

    return {
        'mode': 'auto',
        'requested_model': 'auto',
        'model': model,
        'model_name': SENTIMENT_MODEL_NAMES.get(model, model),
        'data_bucket': data_bucket,
        'record_count': review_count,
        'lstm_ready': sentiment_lstm.is_ready,
        'torch_available': sentiment_lstm.torch_available,
        'reason': reason,
    }


def build_topic_strategy(review_count, requested_count=0):
    """根据数据量选择主题数量；requested_count > 0 时视为手动指定。"""
    try:
        requested_count = int(requested_count or 0)
    except (TypeError, ValueError):
        requested_count = 0

    if requested_count > 0:
        topic_count = max(2, min(20, requested_count))
        mode = 'manual'
        reason = '已按用户手动指定主题数量执行'
    else:
        topic_count = cfg.get_topic_count(review_count)
        mode = 'auto'
        reason = f'{get_data_bucket(review_count)}自动匹配 {topic_count} 个主题'

    return {
        'mode': mode,
        'topic_count': topic_count,
        'record_count': review_count,
        'data_bucket': get_data_bucket(review_count),
        'reason': reason,
    }


def analyze_with_lexicon(item):
    tokens = item.get('分词结果') or []
    text = item.get('原始内容', '')
    result = sentiment_lexicon.analyze(text, tokens)
    return {
        'label': result['label'],
        'confidence': result['confidence'],
        'score': clamp_score(result.get('score', 0)),
        'explanation': simplify_explanation(result.get('explanation', []), 8),
        'probabilities': {},
    }


def analyze_with_lstm(item, explain=False):
    tokens = item.get('分词结果') or []
    result = sentiment_lstm.predict(tokens)
    explanation = sentiment_lstm.explain(tokens, top_n=8) if explain else []
    return {
        'label': result['label'],
        'confidence': result['confidence'],
        'score': clamp_score(result.get('score', 0)),
        'explanation': simplify_explanation(explanation, 8),
        'probabilities': result.get('probabilities', {}),
    }


def analyze_with_hybrid(item, explain=False):
    """词典 + LSTM 融合；LSTM 未训练时降级为词典，保证系统可操作。"""
    lex_result = analyze_with_lexicon(item)
    lstm_result = None
    if sentiment_lstm.is_ready:
        try:
            lstm_result = analyze_with_lstm(item, explain=explain)
        except Exception as e:
            logger.warning("LSTM 预测失败，混合模型降级为词典: %s", e)

    if not lstm_result:
        lex_result['model_note'] = 'LSTM 未训练，已降级为词典模型'
        return lex_result

    score = clamp_score(0.7 * lstm_result['score'] + 0.3 * lex_result['score'])
    if score > HYBRID_POS_THRESHOLD:
        label = '正面'
        confidence = min(1.0, 0.5 + abs(score) * 0.5)
    elif score < HYBRID_NEG_THRESHOLD:
        label = '负面'
        confidence = min(1.0, 0.5 + abs(score) * 0.5)
    else:
        label = '中性'
        confidence = max(0.35, 1 - abs(score) / HYBRID_POS_THRESHOLD * 0.5)

    return {
        'label': label,
        'confidence': round(float(confidence), 4),
        'score': round(float(score), 4),
        'explanation': simplify_explanation(
            (lex_result.get('explanation') or []) + (lstm_result.get('explanation') or []),
            8,
        ),
        'probabilities': lstm_result.get('probabilities', {}),
    }


def predict_for_model(item, model_type='hybrid', explain=False):
    if model_type == 'lexicon':
        result = analyze_with_lexicon(item)
    elif model_type == 'lstm':
        result = analyze_with_lstm(item, explain=explain)
    else:
        result = analyze_with_hybrid(item, explain=explain)
        model_type = 'hybrid'
    result['model_type'] = model_type
    return result


def apply_prediction_to_item(item, result):
    item['情感标签'] = result['label']
    item['置信度'] = result['confidence']
    item['情感得分'] = result['score']
    item['模型类型'] = result.get('model_type', '')
    item['模型概率'] = result.get('probabilities', {})
    item['解释关键词'] = result.get('explanation', [])
    if result.get('model_note'):
        item['模型说明'] = result['model_note']
    return item


def calculate_metrics(pairs):
    """计算 accuracy / precision / recall / f1 / confusion_matrix。"""
    pairs = [(t, p) for t, p in pairs if t in LABEL_ORDER and p in LABEL_ORDER]
    if not pairs:
        return {
            'total': 0,
            'accuracy': 0,
            'precision': 0,
            'recall': 0,
            'f1': 0,
            'labels': LABEL_ORDER,
            'per_label': {},
            'confusion_matrix': {label: {p: 0 for p in LABEL_ORDER} for label in LABEL_ORDER},
        }

    matrix = {label: {p: 0 for p in LABEL_ORDER} for label in LABEL_ORDER}
    for true_label, pred_label in pairs:
        matrix[true_label][pred_label] += 1

    per_label = {}
    precisions, recalls, f1s = [], [], []
    for label in LABEL_ORDER:
        tp = matrix[label][label]
        fp = sum(matrix[other][label] for other in LABEL_ORDER if other != label)
        fn = sum(matrix[label][other] for other in LABEL_ORDER if other != label)
        support = sum(matrix[label].values())
        precision = tp / max(tp + fp, 1)
        recall = tp / max(tp + fn, 1)
        f1 = 2 * precision * recall / max(precision + recall, 1e-12)
        if support > 0 or tp + fp > 0:
            precisions.append(precision)
            recalls.append(recall)
            f1s.append(f1)
        per_label[label] = {
            'precision': round(float(precision), 4),
            'recall': round(float(recall), 4),
            'f1': round(float(f1), 4),
            'support': int(support),
        }

    correct = sum(1 for true_label, pred_label in pairs if true_label == pred_label)
    total = len(pairs)
    return {
        'total': total,
        'accuracy': round(float(correct / max(total, 1)), 4),
        'precision': round(float(np.mean(precisions) if precisions else 0), 4),
        'recall': round(float(np.mean(recalls) if recalls else 0), 4),
        'f1': round(float(np.mean(f1s) if f1s else 0), 4),
        'labels': LABEL_ORDER,
        'per_label': per_label,
        'confusion_matrix': matrix,
    }


def evaluate_model_on_data(data, model_type):
    pairs = []
    for item in data:
        true_label = item.get('真实标签', '')
        if true_label not in LABEL_ORDER:
            continue
        try:
            result = predict_for_model(item, model_type=model_type, explain=False)
            pairs.append((true_label, result['label']))
        except Exception as e:
            logger.warning("评估模型 %s 时跳过一条数据: %s", model_type, e)
    return calculate_metrics(pairs)


def category_summary(data):
    summary = defaultdict(lambda: {
        'total': 0,
        '正面': 0,
        '负面': 0,
        '中性': 0,
        'avg_confidence': 0.0,
        'negative_rate': 0.0,
    })
    confidence_sum = defaultdict(float)
    for item in data:
        category = item.get('产品类别') or '未分类'
        sentiment = item.get('情感标签') or '未分析'
        summary[category]['total'] += 1
        if sentiment in LABEL_ORDER:
            summary[category][sentiment] += 1
        confidence_sum[category] += float(item.get('置信度', 0) or 0)
    rows = []
    for category, item in summary.items():
        total = item['total']
        item['avg_confidence'] = round(confidence_sum[category] / max(total, 1), 4)
        item['negative_rate'] = round(item['负面'] / max(total, 1), 4)
        rows.append({'category': category, **item})
    rows.sort(key=lambda row: row['total'], reverse=True)
    return rows


def build_suggestions(data):
    """根据负面类别和主题生成可导出的运营建议。"""
    categories = category_summary(data)
    negative_topics = Counter()
    for item in data:
        if item.get('情感标签') == '负面':
            negative_topics[item.get('主题标签') or '未分类'] += 1

    suggestions = []
    if categories:
        high_risk = sorted(categories, key=lambda row: row['negative_rate'], reverse=True)[:3]
        for row in high_risk:
            if row['total'] > 0 and row['negative_rate'] > 0:
                suggestions.append({
                    '类型': '品类优化',
                    '对象': row['category'],
                    '依据': f"负面率 {row['negative_rate']:.2%}，样本数 {row['total']}",
                    '建议': '优先复核该品类的质量、物流、售后和页面描述一致性。',
                })
    for topic, count in negative_topics.most_common(5):
        suggestions.append({
            '类型': '负面主题',
            '对象': topic,
            '依据': f"负面评论 {count} 条",
            '建议': '定位高频关键词对应的问题场景，形成产品改进或客服话术清单。',
        })
    if not suggestions:
        suggestions.append({
            '类型': '总体建议',
            '对象': '全量评论',
            '依据': '暂无明显负面聚集',
            '建议': '保持当前服务策略，持续跟踪低置信度评论并补充标注数据。',
        })
    return suggestions


def save_evaluation_result(evaluation):
    eval_name = generate_filename('model_evaluation')
    eval_path = os.path.join(cfg.UPLOAD_FOLDER, eval_name)
    save_json_data(eval_path, evaluation)
    set_session_file('evaluation_file', eval_path)
    return eval_path


def load_evaluation_result():
    return load_json_data(get_session_file('evaluation_file')) or {}


# ==================== 路由: 页面 ====================

@app.route('/')
@app.route('/step/<int:step>')
def index(step=1):
    """渲染主页面（SPA），step 参数决定前端步骤高亮"""
    return render_template('index.html', current_step=step)


# ==================== 路由: API ====================

@app.route('/api/upload', methods=['POST'])
def api_upload():
    """上传评论数据文件（CSV / XLSX）"""
    if 'file' not in request.files:
        return jsonify({'success': False, 'error': '没有上传文件'})

    file = request.files['file']
    if file.filename == '':
        return jsonify({'success': False, 'error': '请选择文件'})

    if not allowed_file(file.filename):
        return jsonify({'success': False, 'error': f'不支持的文件格式，仅支持: {", ".join(cfg.ALLOWED_EXTENSIONS)}'})

    try:
        # 保存文件
        ext = file.filename.rsplit('.', 1)[1].lower()
        saved_name = generate_filename('upload', ext)
        saved_path = os.path.join(cfg.UPLOAD_FOLDER, saved_name)
        file.save(saved_path)

        # 解析文件为 DataFrame
        if ext == 'csv':
            try:
                df = pd.read_csv(saved_path, encoding='utf-8-sig')
            except UnicodeDecodeError:
                df = pd.read_csv(saved_path, encoding='gbk')
        else:
            df = pd.read_excel(saved_path)

        # 保存解析后的 JSON 数据
        json_name = generate_filename('data_raw')
        json_path = os.path.join(cfg.UPLOAD_FOLDER, json_name)

        # 探测论文系统需要的核心字段
        field_mapping = detect_data_columns(df)
        text_col = field_mapping['text_column']
        category_col = field_mapping['category_column']
        label_col = field_mapping['label_column']

        records = []
        for _, row in df.iterrows():
            text = clean_text(row.get(text_col, ''))
            category = clean_text(row.get(category_col, '')) if category_col else ''
            true_label = normalize_label(row.get(label_col, '')) if label_col else ''
            records.append({
                '原始内容': text,
                '产品类别': category or '未分类',
                '真实标签': true_label,
                '分词结果': [],
                '最终结果': '',
                '情感标签': '',
                '置信度': 0.0,
                '情感得分': 0.0,
                '模型类型': '',
                '模型概率': {},
                '解释关键词': [],
            })

        save_json_data(json_path, records)

        # 记录到会话
        set_session_file('upload_file', saved_path)
        set_session_file('data_file', json_path)
        set_session_file('text_column', text_col)
        set_session_file('category_column', category_col or '')
        set_session_file('label_column', label_col or '')

        logger.info("文件上传成功: %s, 共 %d 条记录", file.filename, len(records))

        label_counts = Counter(item['真实标签'] for item in records if item.get('真实标签'))
        category_count = len(set(item['产品类别'] for item in records if item.get('产品类别')))
        if '中性' in label_counts:
            label_mode = '三分类'
        elif label_counts:
            label_mode = '二分类训练 + 规则判中性'
        else:
            label_mode = '无标签预测'

        return jsonify({
            'success': True,
            'file_name': file.filename,
            'record_count': len(records),
            'text_column': text_col,
            'category_column': category_col,
            'label_column': label_col,
            'field_mapping': field_mapping,
            'label_mode': label_mode,
            'label_distribution': dict(label_counts),
            'category_count': category_count,
            'sentiment_strategy': build_sentiment_strategy(len(records), 'auto'),
            'topic_strategy': build_topic_strategy(len(records), 0),
            'columns': list(df.columns),
            'preview': records[:5],
        })

    except Exception as e:
        logger.error("上传失败: %s", e, exc_info=True)
        return jsonify({'success': False, 'error': f'文件处理失败: {str(e)}'})


@app.route('/api/preprocess', methods=['POST'])
def api_preprocess():
    """预处理：jieba 分词 + 去停用词"""
    data_file = get_session_file('data_file')
    if not data_file:
        return jsonify({'success': False, 'error': '请先上传文件'})

    try:
        import jieba
    except ImportError:
        return jsonify({'success': False, 'error': '缺少 jieba 分词库，请安装: pip install jieba'})

    data = load_json_data(data_file)
    if not data:
        return jsonify({'success': False, 'error': '数据加载失败'})

    stop_words = cfg.STOP_WORDS
    total = len(data)
    logger.info("开始预处理 %d 条评论", total)

    for i, item in enumerate(data):
        text = item.get('原始内容', '')
        if not text:
            item['分词结果'] = []
            item['最终结果'] = ''
            continue

        # jieba 分词
        words = jieba.lcut(text)

        # 去停用词 + 去标点 + 去单字（保留有意义的中文单字）
        filtered = []
        for w in words:
            w = w.strip()
            if w and w not in stop_words and len(w) >= 1:
                # 过滤纯标点
                if any('一' <= c <= '鿿' or c.isalpha() for c in w):
                    filtered.append(w)
                elif len(w) > 1:
                    filtered.append(w)

        item['分词结果'] = filtered
        item['最终结果'] = ' '.join(filtered)

        if (i + 1) % 100 == 0:
            logger.info("预处理进度: %d/%d", i + 1, total)

    save_json_data(data_file, data)
    logger.info("预处理完成，共 %d 条", total)

    # 分词统计
    all_words = []
    for item in data:
        all_words.extend(item.get('分词结果', []))
    from collections import Counter
    word_freq = Counter(all_words).most_common(30)

    return jsonify({
        'success': True,
        'record_count': total,
        'total_words': len(all_words),
        'unique_words': len(set(all_words)),
        'top_words': [{'word': w, 'count': c} for w, c in word_freq],
        'sentiment_strategy': build_sentiment_strategy(total, 'auto'),
        'topic_strategy': build_topic_strategy(total, 0),
        'sample': data[:3],
    })


@app.route('/api/sentiment', methods=['POST'])
def api_sentiment():
    """情感分析"""
    data_file = get_session_file('data_file')
    if not data_file:
        return jsonify({'success': False, 'error': '请先上传文件'})

    data = load_json_data(data_file)
    if not data:
        return jsonify({'success': False, 'error': '数据加载失败'})

    # 选择模型：auto / lexicon / lstm / hybrid，默认按数据量和模型可用性自动选择
    requested_model = request.json.get('model', 'auto') if request.is_json else 'auto'
    strategy = build_sentiment_strategy(len(data), requested_model)
    model_type = strategy['model']
    if model_type == 'lstm' and not sentiment_lstm.is_ready:
        return jsonify({'success': False, 'error': 'LSTM 模型尚未训练，请先完成模型训练'})

    logger.info("开始情感分析，模型: %s, 共 %d 条，策略: %s", model_type, len(data), strategy['reason'])

    explain_limit = len(data) if len(data) <= 1000 else 500
    for idx, item in enumerate(data):
        try:
            result = predict_for_model(item, model_type=model_type, explain=idx < explain_limit)
            apply_prediction_to_item(item, result)
        except Exception as e:
            logger.warning("情感分析单条失败，使用词典兜底: %s", e)
            result = predict_for_model(item, model_type='lexicon', explain=False)
            apply_prediction_to_item(item, result)

    save_json_data(data_file, data)

    # 统计结果
    labels = [item.get('情感标签', '') for item in data]
    label_counts = Counter(labels)
    avg_confidence = np.mean([item.get('置信度', 0) for item in data]) if data else 0
    low_confidence = sum(1 for item in data if float(item.get('置信度', 0) or 0) < 0.6)

    return jsonify({
        'success': True,
        'model': model_type,
        'model_name': strategy['model_name'],
        'requested_model': strategy['requested_model'],
        'selection_mode': strategy['mode'],
        'selection_reason': strategy['reason'],
        'sentiment_strategy': strategy,
        'record_count': len(data),
        'statistics': {
            '正面': label_counts.get('正面', 0),
            '负面': label_counts.get('负面', 0),
            '中性': label_counts.get('中性', 0),
        },
        'avg_confidence': round(float(avg_confidence), 4),
        'low_confidence_count': low_confidence,
        'sample': data[:5],
    })


@app.route('/api/model/train', methods=['POST'])
def api_model_train():
    """启动 LSTM 训练任务。"""
    data_file = get_session_file('data_file')
    if not data_file:
        return jsonify({'success': False, 'error': '请先上传并预处理数据'})

    data = load_json_data(data_file)
    if not data:
        return jsonify({'success': False, 'error': '数据加载失败'})
    if not sentiment_lstm.torch_available:
        return jsonify({'success': False, 'error': '缺少 PyTorch，请先安装 torch 依赖'})

    labeled_count = sum(1 for item in data if item.get('真实标签') in LABEL_ORDER and item.get('分词结果'))
    if labeled_count < 20:
        return jsonify({'success': False, 'error': '可训练的带标签预处理数据少于 20 条，请先完成预处理或补充标签'})

    params = request.json or {}
    params = {
        'epochs': int(params.get('epochs', 5)),
        'batch_size': int(params.get('batch_size', 64)),
        'max_len': int(params.get('max_len', 128)),
        'embedding_dim': int(params.get('embedding_dim', 128)),
        'hidden_dim': int(params.get('hidden_dim', 128)),
        'dropout': float(params.get('dropout', 0.3)),
    }

    job_id = uuid.uuid4().hex[:12]
    job = {
        'job_id': job_id,
        'status': 'running',
        'progress': 0,
        'message': '训练任务已启动',
        'params': params,
        'history': [],
        'created_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'updated_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
    }
    model_jobs[job_id] = job

    def worker():
        trainer = LSTMSentiment(cfg)
        try:
            def on_epoch(epoch_info):
                job['history'].append(epoch_info)
                job['current_epoch'] = epoch_info.get('epoch')
                job['loss'] = epoch_info.get('loss')
                job['progress'] = int(epoch_info.get('epoch', 0) / max(params['epochs'], 1) * 100)
                job['message'] = f"第 {epoch_info.get('epoch')} 轮完成"
                job['updated_at'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

            metrics = trainer.train(data, params=params, progress_callback=on_epoch)
            sentiment_lstm.load_model()
            job['status'] = 'completed'
            job['progress'] = 100
            job['message'] = 'LSTM 训练完成'
            job['metrics'] = metrics
            job['updated_at'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        except Exception as e:
            logger.error("LSTM 训练失败: %s", e, exc_info=True)
            job['status'] = 'failed'
            job['error'] = str(e)
            job['message'] = 'LSTM 训练失败'
            job['updated_at'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

    thread = threading.Thread(target=worker, daemon=True)
    thread.start()

    return jsonify({'success': True, 'job_id': job_id, 'status': job})


@app.route('/api/model/status/<job_id>', methods=['GET'])
def api_model_status(job_id):
    """查询 LSTM 训练任务状态。"""
    job = model_jobs.get(job_id)
    if not job:
        return jsonify({'success': False, 'error': '训练任务不存在或已过期'})
    return jsonify({'success': True, 'status': job})


@app.route('/api/model/evaluate', methods=['GET', 'POST'])
def api_model_evaluate():
    """评估词典、LSTM、混合模型，并保存结果供导出使用。"""
    data_file = get_session_file('data_file')
    if not data_file:
        return jsonify({'success': False, 'error': '请先上传数据'})

    data = load_json_data(data_file)
    if not data:
        return jsonify({'success': False, 'error': '数据加载失败'})

    labeled_count = sum(1 for item in data if item.get('真实标签') in LABEL_ORDER)
    if labeled_count == 0:
        return jsonify({'success': False, 'error': '当前数据没有真实标签，无法计算准确率、召回率和 F1'})

    evaluation = {
        'success': True,
        'record_count': len(data),
        'labeled_count': labeled_count,
        'evaluated_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'models': {
            'lexicon': {
                'name': '词典模型',
                'available': True,
                'metrics': evaluate_model_on_data(data, 'lexicon'),
            },
            'lstm': {
                'name': 'LSTM 模型',
                'available': sentiment_lstm.is_ready,
                'metrics': evaluate_model_on_data(data, 'lstm') if sentiment_lstm.is_ready else None,
                'message': '' if sentiment_lstm.is_ready else 'LSTM 模型尚未训练',
            },
            'hybrid': {
                'name': '混合模型',
                'available': True,
                'metrics': evaluate_model_on_data(data, 'hybrid'),
                'message': '' if sentiment_lstm.is_ready else 'LSTM 未训练时混合模型降级为词典',
            },
        },
        'category_sentiment': category_summary(data),
        'category_metrics': {},
    }

    category_pairs = defaultdict(list)
    for item in data:
        true_label = item.get('真实标签', '')
        if true_label not in LABEL_ORDER:
            continue
        try:
            result = predict_for_model(item, model_type='hybrid', explain=False)
            category_pairs[item.get('产品类别') or '未分类'].append((true_label, result['label']))
        except Exception:
            continue
    for category, pairs in category_pairs.items():
        evaluation['category_metrics'][category] = calculate_metrics(pairs)

    save_evaluation_result(evaluation)
    return jsonify(evaluation)


@app.route('/api/topic', methods=['POST'])
def api_topic():
    """主题分析 — LDA / 关键词降级"""
    data_file = get_session_file('data_file')
    if not data_file:
        return jsonify({'success': False, 'error': '请先上传文件'})

    data = load_json_data(data_file)
    if not data:
        return jsonify({'success': False, 'error': '数据加载失败'})

    requested_topic_count = request.json.get('topic_count', 0) if request.is_json else 0
    topic_strategy = build_topic_strategy(len(data), requested_topic_count)
    topic_count = topic_strategy['topic_count']

    logger.info("开始主题分析，主题数: %d, 共 %d 条，策略: %s", topic_count, len(data), topic_strategy['reason'])

    # 收集分词语料
    texts = []
    for item in data:
        tokens = item.get('分词结果', [])
        texts.append(' '.join(tokens) if tokens else '')

    # 尝试用 gensim LDA
    try:
        from gensim import corpora, models
        from gensim.models import LdaModel

        # 构建词典和语料
        token_lists = [t.split() if isinstance(t, str) else t for t in texts]
        token_lists = [t for t in token_lists if t]

        if not token_lists:
            raise ValueError("没有有效的分词数据")

        dictionary = corpora.Dictionary(token_lists)
        corpus = [dictionary.doc2bow(tokens) for tokens in token_lists]

        # 训练 LDA
        lda = LdaModel(
            corpus=corpus,
            id2word=dictionary,
            num_topics=topic_count,
            random_state=42,
            passes=10,
            iterations=200,
        )

        # 提取主题
        topics = []
        for topic_id in range(topic_count):
            words = lda.show_topic(topic_id, topn=15)
            topic_info = {
                'topic_id': topic_id,
                'words': [{'word': w, 'weight': round(float(p), 4)} for w, p in words],
                'word_list': [w for w, p in words],
                'label': f'主题 {topic_id + 1}',
            }
            # 前 5 个词作为标签
            top_words = [w for w, p in words[:5]]
            topic_info['label'] = ' / '.join(top_words)
            topics.append(topic_info)

        # 分配每条评论的主要主题
        for i, item in enumerate(data):
            if i < len(token_lists) and token_lists[i]:
                bow = dictionary.doc2bow(token_lists[i])
                topic_probs = lda.get_document_topics(bow)
                if topic_probs:
                    best_topic = max(topic_probs, key=lambda x: x[1])
                    item['主题ID'] = int(best_topic[0])
                    item['主题标签'] = topics[best_topic[0]]['label']
                    item['主题置信度'] = round(float(best_topic[1]), 4)
                else:
                    item['主题ID'] = -1
                    item['主题标签'] = '未分类'
                    item['主题置信度'] = 0.0
            else:
                item['主题ID'] = -1
                item['主题标签'] = '未分类'
                item['主题置信度'] = 0.0

        save_json_data(data_file, data)

        logger.info("LDA 主题分析完成，共 %d 个主题", topic_count)

        return jsonify({
            'success': True,
            'method': 'lda',
            'topic_count': topic_count,
            'topic_strategy': topic_strategy,
            'selection_mode': topic_strategy['mode'],
            'selection_reason': topic_strategy['reason'],
            'topics': topics,
            'sample': data[:5],
        })

    except ImportError:
        logger.info("gensim 不可用，降级为关键词分析")
    except Exception as e:
        logger.warning("LDA 分析失败 (%s)，降级为关键词分析", e)

    # ========== 降级方案：基于 TF-IDF 的关键词聚类 ==========
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.cluster import KMeans
        USE_SKLEARN = True
    except ImportError:
        USE_SKLEARN = False

    token_lists = [t.split() if isinstance(t, str) else t for t in texts]
    token_lists = [t for t in token_lists if t]

    if USE_SKLEARN and len(token_lists) >= topic_count:
        # 用 TF-IDF + KMeans 做主题聚类
        text_for_tfidf = [' '.join(t) for t in token_lists]
        vectorizer = TfidfVectorizer(max_features=1000)
        X = vectorizer.fit_transform(text_for_tfidf)
        kmeans = KMeans(n_clusters=topic_count, random_state=42, n_init=10)
        labels = kmeans.fit_predict(X)

        # 提取每个聚类的关键词
        feature_names = vectorizer.get_feature_names_out()
        centroids = kmeans.cluster_centers_
        topics = []
        for cluster_id in range(topic_count):
            top_indices = centroids[cluster_id].argsort()[-15:][::-1]
            topic_words = [feature_names[i] for i in top_indices if centroids[cluster_id][i] > 0]
            topics.append({
                'topic_id': cluster_id,
                'words': [{'word': w, 'weight': 0.0} for w in topic_words[:15]],
                'word_list': topic_words[:15],
                'label': ' / '.join(topic_words[:5]) if topic_words else f'主题 {cluster_id + 1}',
            })

        # 分配主题
        data_idx = 0
        for i, item in enumerate(data):
            tokens = item.get('分词结果', [])
            if tokens:
                item['主题ID'] = int(labels[data_idx]) if data_idx < len(labels) else -1
                if item['主题ID'] >= 0 and item['主题ID'] < len(topics):
                    item['主题标签'] = topics[item['主题ID']]['label']
                else:
                    item['主题标签'] = '未分类'
                item['主题置信度'] = 0.5
                data_idx += 1
            else:
                item['主题ID'] = -1
                item['主题标签'] = '未分类'
                item['主题置信度'] = 0.0

    else:
        # 最简方案：高频词分组
        from collections import Counter
        all_words = []
        for item in data:
            all_words.extend(item.get('分词结果', []))
        word_freq = Counter(all_words).most_common(50)
        topic_size = max(3, len(word_freq) // topic_count)
        topics = []
        for i in range(topic_count):
            chunk = word_freq[i * topic_size: (i + 1) * topic_size]
            topic_words = [w for w, c in chunk]
            topics.append({
                'topic_id': i,
                'words': [{'word': w, 'weight': round(float(c) / max(word_freq[0][1], 1), 4)} for w, c in chunk],
                'word_list': topic_words,
                'label': ' / '.join(topic_words[:5]) if topic_words else f'主题 {i + 1}',
            })

        for item in data:
            tokens = item.get('分词结果', [])
            if tokens:
                # 找 tokens 中命中第一个主题最多的那个
                best_topic = 0
                best_count = -1
                for i, topic in enumerate(topics):
                    count = sum(1 for t in tokens if t in topic['word_list'])
                    if count > best_count:
                        best_count = count
                        best_topic = i
                item['主题ID'] = best_topic
                item['主题标签'] = topics[best_topic]['label']
                item['主题置信度'] = round(min(best_count / max(len(tokens), 1) * 2, 1.0), 4)
            else:
                item['主题ID'] = -1
                item['主题标签'] = '未分类'
                item['主题置信度'] = 0.0

    save_json_data(data_file, data)
    logger.info("关键词主题分析完成")

    return jsonify({
        'success': True,
        'method': 'keyword',
        'topic_count': len(topics),
        'topic_strategy': topic_strategy,
        'selection_mode': topic_strategy['mode'],
        'selection_reason': topic_strategy['reason'],
        'topics': topics,
        'sample': data[:5],
    })


@app.route('/api/visualize', methods=['GET'])
def api_visualize():
    """获取可视化数据"""
    data_file = get_session_file('data_file')
    if not data_file:
        return jsonify({'success': False, 'error': '请先上传并处理数据'})

    data = load_json_data(data_file)
    if not data:
        return jsonify({'success': False, 'error': '数据加载失败'})

    # 情感分布
    from collections import Counter
    sentiment_counts = Counter(item.get('情感标签', '未分析') for item in data)

    # 情感分布时序（如果有）
    sentiment_distribution = {
        'labels': list(sentiment_counts.keys()),
        'values': list(sentiment_counts.values()),
    }

    # 置信度分布
    confidences = [item.get('置信度', 0) for item in data if item.get('置信度', 0) > 0]
    confidence_hist = {}
    if confidences:
        bins = [0, 0.2, 0.4, 0.6, 0.8, 1.0]
        for i in range(len(bins) - 1):
            count = sum(1 for c in confidences if bins[i] <= c < bins[i + 1])
            confidence_hist[f'{bins[i]:.1f}-{bins[i + 1]:.1f}'] = count

    # 主题分布
    topic_counts = Counter(item.get('主题标签', '未分类') for item in data)

    # 各主题情感分布
    topic_sentiment = {}
    for item in data:
        topic = item.get('主题标签', '未分类')
        sentiment = item.get('情感标签', '未分析')
        if topic not in topic_sentiment:
            topic_sentiment[topic] = {'正面': 0, '负面': 0, '中性': 0, '未分析': 0}
        if sentiment in topic_sentiment[topic]:
            topic_sentiment[topic][sentiment] += 1

    # 词云数据
    all_words = []
    for item in data:
        all_words.extend(item.get('分词结果', []))
    word_freq = Counter(all_words).most_common(100)
    wordcloud_data = [{'word': w, 'count': c} for w, c in word_freq]

    # 情感得分分布
    scores = [item.get('情感得分', 0) for item in data if item.get('情感得分', 0) is not None]
    score_hist = {}
    if scores:
        bins = np.linspace(-1, 1, 11)
        for i in range(len(bins) - 1):
            count = sum(1 for s in scores if bins[i] <= s < bins[i + 1])
            score_hist[f'{bins[i]:.1f}-{bins[i + 1]:.1f}'] = count

    # 产品类别情感对比、低置信度样本和负面主题
    category_sentiment = category_summary(data)
    low_confidence = sorted(
        [item for item in data if float(item.get('置信度', 0) or 0) < 0.6],
        key=lambda item: float(item.get('置信度', 0) or 0),
    )[:20]
    negative_topic_counts = Counter(
        item.get('主题标签', '未分类') for item in data if item.get('情感标签') == '负面'
    )
    negative_topics = [{'topic': topic, 'count': count} for topic, count in negative_topic_counts.most_common(10)]
    evaluation = load_evaluation_result()

    return jsonify({
        'success': True,
        'record_count': len(data),
        'sentiment_distribution': sentiment_distribution,
        'confidence_histogram': confidence_hist,
        'topic_distribution': [{'topic': t, 'count': c} for t, c in topic_counts.most_common()],
        'topic_sentiment': topic_sentiment,
        'wordcloud': wordcloud_data[:50],
        'score_distribution': score_hist,
        'category_sentiment': category_sentiment,
        'low_confidence': low_confidence,
        'negative_topics': negative_topics,
        'suggestions': build_suggestions(data),
        'model_metrics': evaluation.get('models', {}),
        'sample_data': data[:20],
    })


@app.route('/api/export', methods=['POST'])
def api_export():
    """导出分析结果到 Excel"""
    data_file = get_session_file('data_file')
    if not data_file:
        return jsonify({'success': False, 'error': '请先上传并处理数据'})

    data = load_json_data(data_file)
    if not data:
        return jsonify({'success': False, 'error': '数据加载失败'})

    try:
        output_name = generate_filename('分析结果', 'xlsx')
        output_path = os.path.join(cfg.OUTPUT_FOLDER, output_name)

        def explanation_text(explanation):
            parts = []
            for exp in explanation or []:
                word = exp.get('word', '')
                weight = exp.get('weight', 0)
                typ = exp.get('type', '')
                parts.append(f"{word}({typ},{weight})" if typ else f"{word}({weight})")
            return '；'.join(parts)

        # 构建导出 DataFrame
        export_records = []
        for item in data:
            export_records.append({
                '原始内容': item.get('原始内容', ''),
                '产品类别': item.get('产品类别', ''),
                '真实标签': item.get('真实标签', ''),
                '分词结果': ' '.join(item.get('分词结果', [])),
                '情感标签': item.get('情感标签', ''),
                '置信度': item.get('置信度', 0),
                '情感得分': item.get('情感得分', 0),
                '模型类型': item.get('模型类型', ''),
                '主题标签': item.get('主题标签', ''),
                '主题置信度': item.get('主题置信度', 0),
                '解释关键词': explanation_text(item.get('解释关键词', [])),
            })

        detail_df = pd.DataFrame(export_records)

        evaluation = load_evaluation_result()
        metric_rows = []
        for model_id, info in (evaluation.get('models') or {}).items():
            metrics = info.get('metrics') or {}
            metric_rows.append({
                '模型': info.get('name', model_id),
                '可用': info.get('available', False),
                '样本数': metrics.get('total', 0),
                '准确率': metrics.get('accuracy', 0),
                '精确率': metrics.get('precision', 0),
                '召回率': metrics.get('recall', 0),
                'F1': metrics.get('f1', 0),
                '说明': info.get('message', ''),
            })
            for label, row in (metrics.get('per_label') or {}).items():
                metric_rows.append({
                    '模型': f"{info.get('name', model_id)}-{label}",
                    '可用': info.get('available', False),
                    '样本数': row.get('support', 0),
                    '准确率': '',
                    '精确率': row.get('precision', 0),
                    '召回率': row.get('recall', 0),
                    'F1': row.get('f1', 0),
                    '说明': '分类别指标',
                })
        metrics_df = pd.DataFrame(metric_rows or [{'说明': '尚未执行模型评估'}])

        category_df = pd.DataFrame(category_summary(data))
        topic_df = pd.DataFrame([
            {'主题标签': topic, '评论数': count}
            for topic, count in Counter(item.get('主题标签', '未分类') for item in data).most_common()
        ])
        explain_df = detail_df[['产品类别', '真实标签', '情感标签', '置信度', '解释关键词', '原始内容']].copy()
        suggestions_df = pd.DataFrame(build_suggestions(data))

        with pd.ExcelWriter(output_path, engine='openpyxl') as writer:
            detail_df.to_excel(writer, sheet_name='分析明细', index=False)
            metrics_df.to_excel(writer, sheet_name='模型评估', index=False)
            category_df.to_excel(writer, sheet_name='类别对比', index=False)
            topic_df.to_excel(writer, sheet_name='主题分析', index=False)
            explain_df.to_excel(writer, sheet_name='关键词解释', index=False)
            suggestions_df.to_excel(writer, sheet_name='运营建议', index=False)

        logger.info("导出成功: %s", output_path)

        return jsonify({
            'success': True,
            'file_name': output_name,
            'file_size': os.path.getsize(output_path),
            'download_url': url_for('api_download', filename=output_name),
        })

    except Exception as e:
        logger.error("导出失败: %s", e, exc_info=True)
        return jsonify({'success': False, 'error': f'导出失败: {str(e)}'})


@app.route('/api/download/<filename>')
def api_download(filename):
    """下载导出的 Excel 文件"""
    return send_from_directory(
        cfg.OUTPUT_FOLDER,
        filename,
        as_attachment=True,
        mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )


@app.route('/api/data/status', methods=['GET'])
def api_data_status():
    """获取当前数据处理状态"""
    data_file = get_session_file('data_file')
    if not data_file:
        return jsonify({'success': True, 'has_data': False})

    data = load_json_data(data_file)
    if not data:
        return jsonify({'success': True, 'has_data': False})

    has_sentiment = any(item.get('情感标签') for item in data if item.get('情感标签'))
    has_topic = any(item.get('主题标签') for item in data if item.get('主题标签'))
    has_preprocess = any(item.get('分词结果') for item in data if item.get('分词结果'))

    return jsonify({
        'success': True,
        'has_data': True,
        'record_count': len(data),
        'steps': {
            'upload': True,
            'preprocess': has_preprocess,
            'train': sentiment_lstm.is_ready,
            'sentiment': has_sentiment,
            'topic': has_topic,
        },
        'model_ready': sentiment_lstm.is_ready,
        'torch_available': sentiment_lstm.torch_available,
        'sentiment_strategy': build_sentiment_strategy(len(data), 'auto'),
        'topic_strategy': build_topic_strategy(len(data), 0),
    })


@app.route('/api/data/all', methods=['GET'])
def api_data_all():
    """获取全量数据（分页）"""
    data_file = get_session_file('data_file')
    if not data_file:
        return jsonify({'success': False, 'error': '没有数据'})

    data = load_json_data(data_file)
    if not data:
        return jsonify({'success': False, 'error': '数据加载失败'})

    page = request.args.get('page', 1, type=int)
    page_size = request.args.get('page_size', 50, type=int)
    page_size = min(page_size, 200)

    start = (page - 1) * page_size
    end = min(start + page_size, len(data))

    return jsonify({
        'success': True,
        'total': len(data),
        'page': page,
        'page_size': page_size,
        'total_pages': (len(data) + page_size - 1) // page_size,
        'data': data[start:end],
    })


@app.route('/api/reset', methods=['POST'])
def api_reset():
    """重置当前会话数据"""
    data_file = get_session_file('data_file')
    if data_file and os.path.exists(data_file):
        try:
            os.remove(data_file)
        except Exception:
            pass

    # 清除会话
    for key in ['upload_file', 'data_file', 'text_column', 'category_column', 'label_column', 'evaluation_file']:
        session.pop(key, None)

    return jsonify({'success': True, 'message': '数据已重置'})


# ==================== 启动 ====================

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', '1') == '1'
    logger.info("启动电商评论分析系统: http://localhost:%d", port)
    app.run(host='0.0.0.0', port=port, debug=debug)
