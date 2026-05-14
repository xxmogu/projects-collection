(function($) {
    'use strict';

    var PAGE_SIZE = 20;
    var currentStep = 1;
    var totalDataCount = 0;
    var totalPages = 1;
    var visPage = 1;
    var selectedModel = 'auto';
    var chartInstances = {};
    var appState = {
        upload: false,
        preprocess: false,
        train: false,
        sentiment: false,
        topic: false,
    };

    var stepMeta = {
        1: { title: '上传评论数据', subtitle: '导入 CSV 或 Excel 评论数据，系统会自动识别评论、类别和标签列。' },
        2: { title: '文本预处理', subtitle: '对评论文本进行分词、停用词过滤和高频词统计。' },
        3: { title: '模型训练与评估', subtitle: 'LSTM 训练是可选增强；没有 PyTorch 时，自动策略会使用无需训练的模型继续分析。' },
        4: { title: '情感分析', subtitle: '系统会根据数据量和模型可用性自动选择情感分析策略。' },
        5: { title: '主题分析', subtitle: '自动发现评论中的高频主题，并结合情感结果查看主题倾向。' },
        6: { title: '数据可视化', subtitle: '集中查看情感、主题、置信度、运营建议和评论明细。' },
        7: { title: '导出报告', subtitle: '导出包含分析结果、主题、情感和模型指标的 Excel 报告。' },
    };

    var chartPalette = {
        primary: '#2563eb',
        positive: '#079455',
        negative: '#d92d20',
        neutral: '#667085',
        warning: '#dc6803',
        teal: '#0891b2',
        indigo: '#4f46e5',
        rose: '#e11d48',
        olive: '#65a30d',
    };

    function escapeHtml(value) {
        return $('<span>').text(value === undefined || value === null ? '' : String(value)).html();
    }

    function formatNumber(value) {
        var number = Number(value || 0);
        if (!Number.isFinite(number)) return '0';
        return number.toLocaleString('zh-CN');
    }

    function metricText(value) {
        if (value === undefined || value === null || value === '') return '-';
        var number = Number(value);
        if (!Number.isFinite(number)) return '-';
        return (number * 100).toFixed(2) + '%';
    }

    function confidenceText(value) {
        var number = Number(value || 0);
        if (!Number.isFinite(number)) number = 0;
        return number.toFixed(4);
    }

    function showBlock(selector) {
        $(selector).removeClass('is-hidden').show();
    }

    function hideBlock(selector) {
        $(selector).addClass('is-hidden').hide();
    }

    function showToast(message, type) {
        type = type || 'info';
        var icon = {
            success: 'fa-check-circle',
            danger: 'fa-exclamation-circle',
            info: 'fa-info-circle',
            warning: 'fa-exclamation-triangle',
        }[type] || 'fa-info-circle';
        var $toast = $(
            '<div class="app-toast app-toast-' + type + '" role="alert">' +
                '<i class="fas ' + icon + '"></i>' +
                '<div class="toast-message">' + escapeHtml(message) + '</div>' +
                '<button class="toast-close" type="button" aria-label="关闭"><i class="fas fa-times"></i></button>' +
            '</div>'
        );
        $('#toastContainer').append($toast);
        $toast.find('.toast-close').on('click', function() {
            $toast.remove();
        });
        setTimeout(function() {
            $toast.fadeOut(160, function() {
                $toast.remove();
            });
        }, 4200);
    }

    function showLoading(text) {
        $('#loadingText').text(text || '处理中...');
        $('#loadingOverlay').addClass('show');
    }

    function hideLoading() {
        $('#loadingOverlay').removeClass('show');
    }

    function setButtonBusy(selector, busy, busyText) {
        var $button = $(selector);
        if (!$button.length) return;
        if (busy) {
            if (!$button.data('original-html')) {
                $button.data('original-html', $button.html());
            }
            $button
                .prop('disabled', true)
                .html('<span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>' + escapeHtml(busyText || '处理中'));
            return;
        }
        var originalHtml = $button.data('original-html');
        if (originalHtml) {
            $button.html(originalHtml).removeData('original-html');
        }
        $button.prop('disabled', false);
    }

    function getBlocker(step) {
        if (step === 1) return '';
        if (!appState.upload) return '请先上传数据';
        if (step > 2 && !appState.preprocess) return '请先完成预处理';
        if (step > 4 && !appState.sentiment) return '请先完成情感分析';
        if (step > 5 && !appState.topic) return '请先完成主题分析';
        return '';
    }

    function isStepComplete(step) {
        if (step === 1) return appState.upload;
        if (step === 2) return appState.preprocess;
        if (step === 3) return appState.train || appState.sentiment || appState.topic || currentStep > 3;
        if (step === 4) return appState.sentiment;
        if (step === 5) return appState.topic;
        if (step === 6) return currentStep > 6;
        return false;
    }

    function highestAvailableStep() {
        if (!appState.upload) return 1;
        if (!appState.preprocess) return 2;
        if (!appState.sentiment) return 4;
        if (!appState.topic) return 5;
        return 6;
    }

    function updateStepState() {
        $('.step-item').each(function() {
            var $item = $(this);
            var step = Number($item.data('step'));
            var blocker = getBlocker(step);
            $item.removeClass('active completed locked');
            $item.attr('aria-current', 'false');
            $item.attr('title', blocker || '');
            if (blocker) {
                $item.addClass('locked');
            }
            if (isStepComplete(step) && step !== currentStep) {
                $item.addClass('completed');
            }
            if (step === currentStep) {
                $item.addClass('active');
                $item.attr('aria-current', 'step');
            }
        });
        updateWorkflowSummary();
    }

    function updateWorkflowSummary() {
        var statusText = '等待上传';
        if (appState.topic) statusText = '可视化与导出';
        else if (appState.sentiment) statusText = '等待主题分析';
        else if (appState.preprocess) statusText = '等待情感分析';
        else if (appState.upload) statusText = '等待预处理';
        $('#workflowStatus').text(statusText);
        $('#topRecordCount').text(formatNumber(totalDataCount));
    }

    function updateStrategyCards(sentimentStrategy, topicStrategy) {
        if (sentimentStrategy) {
            $('#sentimentStrategyTitle').text('推荐：' + (sentimentStrategy.model_name || '-'));
            $('#sentimentStrategyReason').text(sentimentStrategy.reason || '系统将按当前数据自动选择模型。');
            $('#sentimentDataBucket').text('数据规模：' + (sentimentStrategy.data_bucket || '-'));
            $('#sentimentModelReady').text(
                'LSTM：' + (sentimentStrategy.lstm_ready ? '已训练' : (sentimentStrategy.torch_available ? '待训练' : '未安装 PyTorch'))
            );
        }
        if (topicStrategy) {
            $('#topicStrategyTitle').text('推荐：' + (topicStrategy.topic_count || '-') + ' 个主题');
            $('#topicStrategyReason').text(topicStrategy.reason || '系统将按当前数据自动选择主题数。');
            $('#topicDataBucket').text('数据规模：' + (topicStrategy.data_bucket || '-'));
            $('#topicCountPreview').text('主题数：' + (topicStrategy.topic_count || '-'));
        }
    }

    function updateStepHeader(step) {
        var meta = stepMeta[step] || stepMeta[1];
        $('#currentStepMeta').text('步骤 ' + step + ' / 7');
        $('#currentStepTitle').text(meta.title);
        $('#currentStepSubtitle').text(meta.subtitle);
    }

    function goToStep(step, force) {
        step = Math.max(1, Math.min(7, Number(step) || 1));
        var blocker = getBlocker(step);
        if (!force && blocker) {
            showToast(blocker, 'warning');
            updateStepState();
            return false;
        }

        currentStep = step;
        $('.step-panel').removeClass('active');
        $('#step' + step).addClass('active');
        updateStepHeader(step);
        updateStepState();

        if (step === 6 && appState.topic) {
            loadVisualization({ silent: true });
        }
        if (step === 7) {
            $('#totalProcessed').text(formatNumber(totalDataCount));
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(resizeCharts, 80);
        return true;
    }

    function selectModel($card) {
        $('#modelSelector .model-card').removeClass('selected').attr('aria-checked', 'false');
        $card.addClass('selected').attr('aria-checked', 'true');
        selectedModel = $card.data('model') || 'hybrid';
    }

    function uploadFile(file) {
        if (!file) return;
        var ext = file.name.split('.').pop().toLowerCase();
        if ($.inArray(ext, ['csv', 'xlsx', 'xls']) === -1) {
            showToast('不支持的文件格式，仅支持 .csv、.xlsx、.xls', 'danger');
            return;
        }

        var formData = new FormData();
        formData.append('file', file);
        showLoading('正在上传并解析文件...');

        $.ajax({
            url: '/api/upload',
            type: 'POST',
            data: formData,
            processData: false,
            contentType: false,
            success: function(res) {
                hideLoading();
                if (!res.success) {
                    showToast(res.error || '上传失败', 'danger');
                    return;
                }

                appState = { upload: true, preprocess: false, train: false, sentiment: false, topic: false };
                totalDataCount = Number(res.record_count || 0);
                $('#headerStatus').text(res.file_name || file.name);
                $('#fileNameDisplay').text(res.file_name || file.name);
                $('#recordCount').text(formatNumber(res.record_count));
                $('#columnCount').text(formatNumber(res.columns ? res.columns.length : 0));
                $('#textColumnDisplay').text(res.text_column || '-');
                $('#fieldMappingDisplay').html(
                    '字段映射：评论列 <strong>' + escapeHtml(res.text_column || '-') + '</strong>，类别列 <strong>' +
                    escapeHtml(res.category_column || '未识别') + '</strong>，标签列 <strong>' +
                    escapeHtml(res.label_column || '未识别') + '</strong>；标签模式：<strong>' +
                    escapeHtml(res.label_mode || '-') + '</strong>；产品类别数：<strong>' +
                    escapeHtml(res.category_count || 0) + '</strong>'
                );
                updateStrategyCards(res.sentiment_strategy, res.topic_strategy);

                renderPreviewTable(res.preview || []);
                showBlock('#uploadPreview');
                $('#uploadArea').addClass('has-file');
                resetDownstreamViews();
                updateStepState();
                showToast('上传成功，共 ' + formatNumber(res.record_count) + ' 条记录', 'success');
            },
            error: function(xhr) {
                hideLoading();
                showToast('上传失败：' + getAjaxError(xhr), 'danger');
            },
        });
    }

    function resetDownstreamViews() {
        hideBlock('#preprocessResult');
        hideBlock('#trainResult');
        hideBlock('#evaluationResult');
        hideBlock('#sentimentResult');
        hideBlock('#topicResult');
        hideBlock('#visualContent');
        $('#totalWords,#uniqueWords,#posCount,#negCount,#neuCount').text('0');
        $('#avgConf').text('0');
        $('#topicCards,#wordCloud,#modelMetricsTable,#confusionMatrixTable,#categoryMetricsTable,#visModelMetricsTable,#lowConfidenceTable,#suggestionList,#dataDetailTable').empty();
        Object.keys(chartInstances).forEach(function(key) {
            disposeChart(key);
        });
    }

    function renderPreviewTable(rows) {
        var columns = ['产品类别', '真实标签', '原始内容'];
        var head = '<tr>' + columns.map(function(column) {
            return '<th>' + escapeHtml(column) + '</th>';
        }).join('') + '</tr>';
        var body = rows.map(function(row) {
            return '<tr>' + columns.map(function(column) {
                var value = row[column] === undefined || row[column] === null ? '' : row[column];
                var className = column === '原始内容' ? ' class="truncate-cell"' : '';
                var title = column === '原始内容' ? ' title="' + escapeHtml(value) + '"' : '';
                return '<td' + className + title + '>' + escapeHtml(value) + '</td>';
            }).join('') + '</tr>';
        }).join('');
        if (!body) {
            body = '<tr><td colspan="' + columns.length + '"><div class="empty-state">没有可预览的数据</div></td></tr>';
        }
        $('#previewTable thead').html(head);
        $('#previewTable tbody').html(body);
    }

    function runPreprocess() {
        showLoading('正在分词处理...');
        setButtonBusy('#btnPreprocess', true, '预处理中');

        $.ajax({
            url: '/api/preprocess',
            type: 'POST',
            success: function(res) {
                hideLoading();
                setButtonBusy('#btnPreprocess', false);
                if (!res.success) {
                    showToast(res.error || '预处理失败', 'danger');
                    return;
                }

                appState.preprocess = true;
                appState.train = false;
                appState.sentiment = false;
                appState.topic = false;
                totalDataCount = Number(res.record_count || totalDataCount);
                $('#totalWords').text(formatNumber(res.total_words));
                $('#uniqueWords').text(formatNumber(res.unique_words));
                updateStrategyCards(res.sentiment_strategy, res.topic_strategy);
                showBlock('#preprocessResult');

                var topWords = res.top_words || [];
                renderBarChart(
                    'wordFreqChart',
                    topWords.map(function(item) { return item.word; }),
                    topWords.map(function(item) { return item.count; }),
                    '词频',
                    chartPalette.primary
                );
                hideBlock('#sentimentResult');
                hideBlock('#topicResult');
                hideBlock('#visualContent');
                updateStepState();
                showToast('预处理完成，共 ' + formatNumber(res.record_count) + ' 条', 'success');
            },
            error: function(xhr) {
                hideLoading();
                setButtonBusy('#btnPreprocess', false);
                showToast('预处理失败：' + getAjaxError(xhr), 'danger');
            },
        });
    }

    function startTraining() {
        showBlock('#trainResult');
        setButtonBusy('#btnTrainModel', true, '提交中');
        $('#trainProgressBar').css('width', '0%').text('0%');
        $('#trainStatusText').text('训练任务提交中...');

        $.ajax({
            url: '/api/model/train',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                epochs: parseInt($('#trainEpochs').val(), 10) || 5,
                batch_size: parseInt($('#trainBatchSize').val(), 10) || 64,
                max_len: parseInt($('#trainMaxLen').val(), 10) || 128,
                embedding_dim: parseInt($('#trainEmbeddingDim').val(), 10) || 128,
                hidden_dim: parseInt($('#trainHiddenDim').val(), 10) || 128,
                dropout: parseFloat($('#trainDropout').val()) || 0.3,
            }),
            success: function(res) {
                if (!res.success) {
                    setButtonBusy('#btnTrainModel', false);
                    var message = res.error || '训练任务启动失败';
                    if (message.indexOf('PyTorch') !== -1 || message.indexOf('torch') !== -1) {
                        message += '；LSTM 训练是可选增强，情感分析会自动改用无需训练的词典策略。';
                    }
                    $('#trainStatusText').text(message);
                    showToast(message, 'warning');
                    return;
                }
                setButtonBusy('#btnTrainModel', true, '训练中');
                pollTrainingStatus(res.job_id);
            },
            error: function(xhr) {
                setButtonBusy('#btnTrainModel', false);
                $('#trainStatusText').text(getAjaxError(xhr));
                showToast('训练任务启动失败：' + getAjaxError(xhr), 'danger');
            },
        });
    }

    function pollTrainingStatus(jobId) {
        $.ajax({
            url: '/api/model/status/' + encodeURIComponent(jobId),
            type: 'GET',
            success: function(res) {
                if (!res.success) {
                    setButtonBusy('#btnTrainModel', false);
                    showToast(res.error || '查询训练状态失败', 'danger');
                    return;
                }

                var status = res.status || {};
                var progress = Number(status.progress || 0);
                $('#trainProgressBar').css('width', progress + '%').text(progress + '%');
                $('#trainStatusText').text((status.message || '训练中') + (status.loss ? '，loss=' + status.loss : ''));

                if (status.status === 'completed') {
                    appState.train = true;
                    setButtonBusy('#btnTrainModel', false);
                    updateStepState();
                    showToast('LSTM 训练完成', 'success');
                    evaluateModels();
                    return;
                }
                if (status.status === 'failed') {
                    setButtonBusy('#btnTrainModel', false);
                    showToast(status.error || 'LSTM 训练失败', 'danger');
                    return;
                }
                setTimeout(function() {
                    pollTrainingStatus(jobId);
                }, 1500);
            },
            error: function(xhr) {
                setButtonBusy('#btnTrainModel', false);
                showToast('查询训练状态失败：' + getAjaxError(xhr), 'danger');
            },
        });
    }

    function evaluateModels() {
        showLoading('正在评估模型...');
        setButtonBusy('#btnEvaluateModel', true, '评估中');

        $.ajax({
            url: '/api/model/evaluate',
            type: 'POST',
            success: function(res) {
                hideLoading();
                setButtonBusy('#btnEvaluateModel', false);
                if (!res.success) {
                    showToast(res.error || '模型评估失败', 'warning');
                    return;
                }
                renderEvaluation(res);
                showBlock('#evaluationResult');
                showToast('模型评估完成', 'success');
            },
            error: function(xhr) {
                hideLoading();
                setButtonBusy('#btnEvaluateModel', false);
                showToast('模型评估失败：' + getAjaxError(xhr), 'danger');
            },
        });
    }

    function renderEvaluation(res) {
        var modelRows = Object.keys(res.models || {}).map(function(key) {
            var model = res.models[key] || {};
            var metrics = model.metrics || {};
            return [
                escapeHtml(model.name || key),
                model.available ? '<span class="badge bg-success">可用</span>' : '<span class="badge bg-secondary">不可用</span>',
                escapeHtml(metrics.total || 0),
                metricText(metrics.accuracy),
                metricText(metrics.precision),
                metricText(metrics.recall),
                metricText(metrics.f1),
                escapeHtml(model.message || ''),
            ];
        });
        $('#modelMetricsTable').html(renderSimpleTable(['模型', '状态', '样本数', '准确率', '精确率', '召回率', 'F1', '说明'], modelRows));

        var hybrid = res.models && res.models.hybrid && res.models.hybrid.metrics ? res.models.hybrid.metrics : null;
        if (hybrid && hybrid.confusion_matrix) {
            var labels = hybrid.labels || ['负面', '中性', '正面'];
            var confusionRows = labels.map(function(trueLabel) {
                return ['<strong>' + escapeHtml(trueLabel) + '</strong>'].concat(labels.map(function(predLabel) {
                    return escapeHtml((hybrid.confusion_matrix[trueLabel] || {})[predLabel] || 0);
                }));
            });
            $('#confusionMatrixTable').html(renderSimpleTable(['真实\\预测'].concat(labels), confusionRows));
        } else {
            $('#confusionMatrixTable').html(renderEmptyState('暂无混淆矩阵数据'));
        }

        var categoryRows = Object.keys(res.category_metrics || {}).map(function(category) {
            var metrics = res.category_metrics[category] || {};
            return [
                escapeHtml(category),
                escapeHtml(metrics.total || 0),
                metricText(metrics.accuracy),
                metricText(metrics.f1),
            ];
        });
        $('#categoryMetricsTable').html(renderSimpleTable(['产品类别', '样本数', '准确率', 'F1'], categoryRows));
    }

    function runSentiment() {
        showLoading('正在自动选择模型并进行情感分析...');
        setButtonBusy('#btnSentiment', true, '分析中');

        $.ajax({
            url: '/api/sentiment',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ model: selectedModel || 'auto' }),
            success: function(res) {
                hideLoading();
                setButtonBusy('#btnSentiment', false);
                if (!res.success) {
                    showToast(res.error || '情感分析失败', 'danger');
                    return;
                }

                appState.sentiment = true;
                appState.topic = false;
                totalDataCount = Number(res.record_count || totalDataCount);
                var stats = res.statistics || {};
                updateStrategyCards(res.sentiment_strategy, null);
                var labels = ['正面', '负面', '中性'];
                var values = [stats['正面'] || 0, stats['负面'] || 0, stats['中性'] || 0];

                $('#posCount').text(formatNumber(values[0]));
                $('#negCount').text(formatNumber(values[1]));
                $('#neuCount').text(formatNumber(values[2]));
                $('#avgConf').text(confidenceText(res.avg_confidence));
                showBlock('#sentimentResult');
                hideBlock('#topicResult');
                hideBlock('#visualContent');

                renderPieChart('sentimentPieChart', labels, values, [chartPalette.positive, chartPalette.negative, chartPalette.neutral]);
                renderBarChart('sentimentBarChart', labels, values, '评论数', chartPalette.primary);
                updateStepState();
                showToast('情感分析完成，模型：' + (res.model_name || res.model || selectedModel), 'success');
            },
            error: function(xhr) {
                hideLoading();
                setButtonBusy('#btnSentiment', false);
                showToast('情感分析失败：' + getAjaxError(xhr), 'danger');
            },
        });
    }

    function runTopic() {
        var topicCount = parseInt($('#topicCount').val(), 10) || 0;
        showLoading('正在自动选择主题数并分析...');
        setButtonBusy('#btnTopic', true, '分析中');

        $.ajax({
            url: '/api/topic',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ topic_count: topicCount }),
            success: function(res) {
                hideLoading();
                setButtonBusy('#btnTopic', false);
                if (!res.success) {
                    showToast(res.error || '主题分析失败', 'danger');
                    return;
                }

                appState.topic = true;
                updateStrategyCards(null, res.topic_strategy);
                renderTopicCards(res.topics || []);
                showBlock('#topicResult');
                updateStepState();
                refreshTopicSentimentSummary();
                showToast('主题分析完成（' + (res.method || '-') + '），共 ' + (res.topic_count || 0) + ' 个主题', 'success');
            },
            error: function(xhr) {
                hideLoading();
                setButtonBusy('#btnTopic', false);
                showToast('主题分析失败：' + getAjaxError(xhr), 'danger');
            },
        });
    }

    function renderTopicCards(topics) {
        if (!topics.length) {
            $('#topicCards').html(renderEmptyState('暂无主题结果'));
            return;
        }
        var html = topics.map(function(topic) {
            var words = (topic.words || []).slice(0, 8).map(function(word) {
                return '<span class="keyword-badge">' + escapeHtml(word.word) + '</span>';
            }).join('');
            return '<article class="topic-card">' +
                '<h4>主题 ' + escapeHtml(Number(topic.topic_id || 0) + 1) + '</h4>' +
                '<p>' + escapeHtml(topic.label || '-') + '</p>' +
                '<div class="topic-keywords">' + words + '</div>' +
            '</article>';
        }).join('');
        $('#topicCards').html(html);
    }

    function refreshTopicSentimentSummary() {
        $.ajax({
            url: '/api/visualize',
            type: 'GET',
            success: function(res) {
                if (res.success && res.topic_sentiment) {
                    renderTopicSentimentChart('topicSentimentChart', res.topic_sentiment);
                } else {
                    renderEmptyChart('topicSentimentChart', '暂无主题情感数据');
                }
            },
            error: function() {
                renderEmptyChart('topicSentimentChart', '主题情感数据加载失败');
            },
        });
    }

    function loadVisualization(options) {
        options = options || {};
        if (!options.silent) {
            showLoading('加载可视化数据...');
            setButtonBusy('#btnVisualize', true, '加载中');
        }

        $.ajax({
            url: '/api/visualize',
            type: 'GET',
            success: function(res) {
                if (!options.silent) {
                    hideLoading();
                    setButtonBusy('#btnVisualize', false);
                }
                if (!res.success) {
                    showToast(res.error || '加载可视化数据失败', 'danger');
                    return;
                }

                showBlock('#visualContent');
                totalDataCount = Number(res.record_count || totalDataCount);
                $('#totalProcessed').text(formatNumber(totalDataCount));
                updateWorkflowSummary();

                if (res.sentiment_distribution) {
                    renderPieChart(
                        'visPieChart',
                        res.sentiment_distribution.labels || [],
                        res.sentiment_distribution.values || [],
                        [chartPalette.positive, chartPalette.negative, chartPalette.neutral, chartPalette.warning]
                    );
                }
                if (res.topic_distribution) {
                    renderBarChart(
                        'visTopicBarChart',
                        res.topic_distribution.map(function(item) { return item.topic; }),
                        res.topic_distribution.map(function(item) { return item.count; }),
                        '评论数',
                        chartPalette.teal
                    );
                }
                if (res.confidence_histogram) {
                    renderBarChart(
                        'visConfidenceChart',
                        Object.keys(res.confidence_histogram),
                        Object.values(res.confidence_histogram),
                        '数量',
                        chartPalette.warning
                    );
                }
                if (res.topic_sentiment) {
                    renderTopicSentimentChart('visTopicSentimentChart', res.topic_sentiment);
                }
                if (res.category_sentiment) {
                    var categories = res.category_sentiment.slice(0, 12);
                    renderStackedBarChart('visCategorySentimentChart', categories.map(function(item) { return item.category; }), [
                        { name: '正面', data: categories.map(function(item) { return item['正面'] || 0; }), color: chartPalette.positive },
                        { name: '负面', data: categories.map(function(item) { return item['负面'] || 0; }), color: chartPalette.negative },
                        { name: '中性', data: categories.map(function(item) { return item['中性'] || 0; }), color: chartPalette.neutral },
                    ]);
                }
                renderWordCloud(res.wordcloud || []);
                renderVisualizationTables(res);
                visPage = 1;
                loadDataPage();

                if (!options.silent) {
                    showToast('可视化数据加载完成', 'success');
                }
            },
            error: function(xhr) {
                if (!options.silent) {
                    hideLoading();
                    setButtonBusy('#btnVisualize', false);
                }
                showToast('加载可视化数据失败：' + getAjaxError(xhr), 'danger');
            },
        });
    }

    function renderTopicSentimentChart(containerId, topicSentiment) {
        var topics = Object.keys(topicSentiment || {});
        var positive = [];
        var negative = [];
        var neutral = [];
        topics.forEach(function(topic) {
            var row = topicSentiment[topic] || {};
            positive.push(row['正面'] || 0);
            negative.push(row['负面'] || 0);
            neutral.push(row['中性'] || 0);
        });
        renderStackedBarChart(containerId, topics, [
            { name: '正面', data: positive, color: chartPalette.positive },
            { name: '负面', data: negative, color: chartPalette.negative },
            { name: '中性', data: neutral, color: chartPalette.neutral },
        ]);
    }

    function renderWordCloud(words) {
        if (!words.length) {
            $('#wordCloud').html(renderEmptyState('暂无高频词数据'));
            return;
        }
        var colors = [
            { color: chartPalette.primary, background: '#eaf1ff' },
            { color: chartPalette.positive, background: '#e8f7ef' },
            { color: chartPalette.warning, background: '#fff3e6' },
            { color: chartPalette.teal, background: '#e7f7fb' },
            { color: chartPalette.indigo, background: '#eef2ff' },
            { color: chartPalette.rose, background: '#fff1f2' },
            { color: chartPalette.olive, background: '#f0f9e8' },
        ];
        var maxCount = Number(words[0] ? words[0].count : 1) || 1;
        var $cloud = $('#wordCloud').empty();
        words.forEach(function(word, index) {
            var ratio = Math.max(0.2, Number(word.count || 0) / maxCount);
            var size = Math.round(12 + ratio * 22);
            var palette = colors[index % colors.length];
            $('<span class="word-item"></span>')
                .text(word.word || '')
                .css({
                    fontSize: size + 'px',
                    color: palette.color,
                    backgroundColor: palette.background,
                })
                .appendTo($cloud);
        });
    }

    function renderVisualizationTables(res) {
        var metricRows = Object.keys(res.model_metrics || {}).map(function(key) {
            var model = res.model_metrics[key] || {};
            var metrics = model.metrics || {};
            return [
                escapeHtml(model.name || key),
                metricText(metrics.accuracy),
                metricText(metrics.precision),
                metricText(metrics.recall),
                metricText(metrics.f1),
                escapeHtml(model.message || ''),
            ];
        });
        $('#visModelMetricsTable').html(renderSimpleTable(['模型', '准确率', '精确率', '召回率', 'F1', '说明'], metricRows));

        var lowRows = (res.low_confidence || []).map(function(row) {
            var text = row['原始内容'] || '';
            return [
                escapeHtml(row['产品类别'] || ''),
                sentimentBadge(row['情感标签'] || ''),
                confidenceText(row['置信度']),
                '<span class="truncate-cell" title="' + escapeHtml(text) + '">' + escapeHtml(String(text).substring(0, 70)) + '</span>',
            ];
        });
        $('#lowConfidenceTable').html(renderSimpleTable(['类别', '情感', '置信度', '评论'], lowRows));

        var suggestions = res.suggestions || [];
        if (!suggestions.length) {
            $('#suggestionList').html(renderEmptyState('暂无运营建议'));
        } else {
            var suggestionHtml = '<div class="list-group">';
            suggestions.forEach(function(item) {
                suggestionHtml += '<div class="list-group-item">' +
                    '<div class="suggestion-title">' + escapeHtml(item['类型']) + '：' + escapeHtml(item['对象']) + '</div>' +
                    '<div class="suggestion-evidence">' + escapeHtml(item['依据']) + '</div>' +
                    '<div>' + escapeHtml(item['建议']) + '</div>' +
                '</div>';
            });
            suggestionHtml += '</div>';
            $('#suggestionList').html(suggestionHtml);
        }
    }

    function loadDataPage() {
        $.ajax({
            url: '/api/data/all?page=' + visPage + '&page_size=' + PAGE_SIZE,
            type: 'GET',
            success: function(res) {
                if (!res.success) return;
                totalPages = Math.max(1, Number(res.total_pages || 1));
                visPage = Math.max(1, Math.min(Number(res.page || 1), totalPages));
                var rows = (res.data || []).map(function(row, index) {
                    var idx = (visPage - 1) * Number(res.page_size || PAGE_SIZE) + index + 1;
                    var text = row['原始内容'] || '';
                    var explanations = Array.isArray(row['解释关键词']) ? row['解释关键词'] : [];
                    var exp = explanations.map(function(item) {
                        return (item.word || '') + '(' + (item.weight || '') + ')';
                    }).join('；');
                    return [
                        escapeHtml(idx),
                        escapeHtml(row['产品类别'] || ''),
                        escapeHtml(row['真实标签'] || ''),
                        '<span class="truncate-cell" title="' + escapeHtml(text) + '">' + escapeHtml(String(text).substring(0, 88)) + '</span>',
                        sentimentBadge(row['情感标签'] || ''),
                        confidenceText(row['置信度']),
                        '<span class="truncate-cell" title="' + escapeHtml(exp) + '">' + escapeHtml(exp) + '</span>',
                        escapeHtml(row['主题标签'] || ''),
                    ];
                });
                $('#dataDetailTable').html(renderSimpleTable(['#', '产品类别', '真实标签', '原始内容', '情感标签', '置信度', '关键词解释', '主题标签'], rows));
                $('#pageInfo').text('第 ' + visPage + ' / ' + totalPages + ' 页');
                $('#prevPageBtn').prop('disabled', visPage <= 1);
                $('#nextPageBtn').prop('disabled', visPage >= totalPages);
            },
        });
    }

    function changePage(delta) {
        visPage = Math.max(1, Math.min(totalPages, visPage + Number(delta || 0)));
        loadDataPage();
    }

    function exportData() {
        showLoading('正在生成 Excel 报告...');
        $.ajax({
            url: '/api/export',
            type: 'POST',
            success: function(res) {
                hideLoading();
                if (!res.success) {
                    showToast(res.error || '导出失败', 'danger');
                    return;
                }
                if (res.download_url) {
                    window.location.href = res.download_url;
                }
                showToast('导出成功', 'success');
            },
            error: function(xhr) {
                hideLoading();
                showToast('导出失败：' + getAjaxError(xhr), 'danger');
            },
        });
    }

    function resetAll() {
        if (!window.confirm('确定要重置所有数据吗？')) return;

        $.ajax({
            url: '/api/reset',
            type: 'POST',
            success: function() {
                appState = { upload: false, preprocess: false, train: false, sentiment: false, topic: false };
                totalDataCount = 0;
                totalPages = 1;
                visPage = 1;
                $('#headerStatus').text('未上传数据');
                $('#topRecordCount').text('0');
                $('#fileInput').val('');
                $('#uploadArea').removeClass('has-file is-dragging');
                hideBlock('#uploadPreview');
                hideBlock('#preprocessResult');
                hideBlock('#trainResult');
                hideBlock('#evaluationResult');
                hideBlock('#sentimentResult');
                hideBlock('#topicResult');
                hideBlock('#visualContent');
                $('#previewTable thead,#previewTable tbody,#topicCards,#wordCloud,#dataDetailTable').empty();
                Object.keys(chartInstances).forEach(function(key) {
                    disposeChart(key);
                });
                chartInstances = {};
                goToStep(1, true);
                showToast('数据已重置', 'info');
            },
            error: function(xhr) {
                showToast('重置失败：' + getAjaxError(xhr), 'danger');
            },
        });
    }

    function sentimentBadge(label) {
        var className = 'bg-secondary';
        if (label === '正面') className = 'bg-success';
        if (label === '负面') className = 'bg-danger';
        if (label === '中性') className = 'bg-warning text-dark';
        return '<span class="badge ' + className + '">' + escapeHtml(label || '-') + '</span>';
    }

    function renderSimpleTable(headers, rows) {
        if (!rows || !rows.length) {
            return renderEmptyState('暂无数据');
        }
        var html = '<table class="table table-hover table-sm align-middle"><thead><tr>';
        headers.forEach(function(header) {
            html += '<th>' + escapeHtml(header) + '</th>';
        });
        html += '</tr></thead><tbody>';
        rows.forEach(function(row) {
            html += '<tr>';
            row.forEach(function(cell) {
                html += '<td>' + cell + '</td>';
            });
            html += '</tr>';
        });
        html += '</tbody></table>';
        return html;
    }

    function renderEmptyState(message) {
        return '<div class="empty-state">' + escapeHtml(message || '暂无数据') + '</div>';
    }

    function disposeChart(containerId) {
        if (chartInstances[containerId]) {
            chartInstances[containerId].dispose();
            delete chartInstances[containerId];
        }
    }

    function renderEmptyChart(containerId, message) {
        disposeChart(containerId);
        $('#' + containerId).html(renderEmptyState(message || '暂无图表数据'));
    }

    function createChart(containerId) {
        disposeChart(containerId);
        var dom = document.getElementById(containerId);
        if (!dom) return null;
        $(dom).empty();
        var chart = echarts.init(dom);
        chartInstances[containerId] = chart;
        return chart;
    }

    function hasChartData(values) {
        return Array.isArray(values) && values.some(function(value) {
            return Number(value || 0) > 0;
        });
    }

    function truncateAxisLabel(value, maxLength) {
        value = String(value || '');
        maxLength = maxLength || 10;
        return value.length > maxLength ? value.slice(0, maxLength) + '...' : value;
    }

    function renderPieChart(containerId, labels, values, colors) {
        if (!labels || !labels.length || !hasChartData(values)) {
            renderEmptyChart(containerId, '暂无图表数据');
            return;
        }
        var chart = createChart(containerId);
        if (!chart) return;
        chart.setOption({
            color: colors || [chartPalette.positive, chartPalette.negative, chartPalette.neutral, chartPalette.warning],
            tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
            legend: { bottom: 0, type: 'scroll' },
            series: [{
                type: 'pie',
                radius: ['42%', '68%'],
                center: ['50%', '44%'],
                avoidLabelOverlap: true,
                label: { formatter: '{b}\n{d}%' },
                labelLine: { length: 12, length2: 8 },
                data: labels.map(function(label, index) {
                    return { name: label, value: Number(values[index] || 0) };
                }),
            }],
        });
    }

    function renderBarChart(containerId, labels, values, name, color) {
        if (!labels || !labels.length || !hasChartData(values)) {
            renderEmptyChart(containerId, '暂无图表数据');
            return;
        }
        var chart = createChart(containerId);
        if (!chart) return;
        chart.setOption({
            color: [color || chartPalette.primary],
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 24, right: 20, top: 26, bottom: 60, containLabel: true },
            xAxis: {
                type: 'category',
                data: labels,
                axisTick: { alignWithLabel: true },
                axisLabel: {
                    interval: 0,
                    rotate: labels.length > 12 ? 35 : 0,
                    formatter: function(value) { return truncateAxisLabel(value, 9); },
                },
            },
            yAxis: { type: 'value', splitLine: { lineStyle: { color: '#edf1f7' } } },
            series: [{
                name: name || '数量',
                type: 'bar',
                data: values.map(function(value) { return Number(value || 0); }),
                barMaxWidth: 38,
                itemStyle: { borderRadius: [4, 4, 0, 0] },
            }],
        });
    }

    function renderStackedBarChart(containerId, labels, series) {
        var hasData = (series || []).some(function(item) {
            return hasChartData(item.data || []);
        });
        if (!labels || !labels.length || !hasData) {
            renderEmptyChart(containerId, '暂无图表数据');
            return;
        }
        var chart = createChart(containerId);
        if (!chart) return;
        chart.setOption({
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { bottom: 0 },
            grid: { left: 24, right: 20, top: 26, bottom: 68, containLabel: true },
            xAxis: {
                type: 'category',
                data: labels,
                axisLabel: {
                    interval: 0,
                    rotate: labels.length > 8 ? 30 : 0,
                    formatter: function(value) { return truncateAxisLabel(value, 9); },
                },
            },
            yAxis: { type: 'value', splitLine: { lineStyle: { color: '#edf1f7' } } },
            series: series.map(function(item) {
                return {
                    name: item.name,
                    type: 'bar',
                    stack: 'total',
                    data: (item.data || []).map(function(value) { return Number(value || 0); }),
                    itemStyle: { color: item.color },
                };
            }),
        });
    }

    function resizeCharts() {
        Object.keys(chartInstances).forEach(function(key) {
            if (chartInstances[key]) chartInstances[key].resize();
        });
    }

    function getAjaxError(xhr) {
        if (xhr && xhr.responseJSON && xhr.responseJSON.error) return xhr.responseJSON.error;
        if (xhr && xhr.statusText) return xhr.statusText;
        return '请求失败';
    }

    function initExistingState() {
        $.ajax({
            url: '/api/data/status',
            type: 'GET',
            success: function(res) {
                if (res.success && res.has_data) {
                    appState.upload = true;
                    if (res.steps) {
                        appState.preprocess = !!res.steps.preprocess;
                        appState.train = !!res.steps.train;
                        appState.sentiment = !!res.steps.sentiment;
                    appState.topic = !!res.steps.topic;
                    }
                    totalDataCount = Number(res.record_count || 0);
                    $('#headerStatus').text('已有数据（' + formatNumber(totalDataCount) + ' 条）');
                    updateStrategyCards(res.sentiment_strategy, res.topic_strategy);
                    showToast('检测到已有数据，请从对应步骤继续', 'info');
                    if (getBlocker(currentStep)) {
                        goToStep(highestAvailableStep(), true);
                    } else {
                        updateStepState();
                    }
                    return;
                }
                if (getBlocker(currentStep)) {
                    goToStep(1, true);
                } else {
                    updateStepState();
                }
            },
            error: function() {
                updateStepState();
            },
        });
    }

    function bindEvents() {
        $('#stepWizard').on('click', '.step-item', function() {
            goToStep(Number($(this).data('step')));
        });

        $(document).on('click', '[data-action]', function(event) {
            var action = $(this).data('action');
            if (action === 'selectFile') {
                if (event.target && event.target.id === 'fileInput') return;
                document.getElementById('fileInput').click();
            } else if (action === 'goToStep') {
                goToStep(Number($(this).data('step-target')));
            } else if (action === 'runPreprocess') {
                runPreprocess();
            } else if (action === 'startTraining') {
                startTraining();
            } else if (action === 'evaluateModels') {
                evaluateModels();
            } else if (action === 'runSentiment') {
                runSentiment();
            } else if (action === 'runTopic') {
                runTopic();
            } else if (action === 'loadVisualization') {
                loadVisualization();
            } else if (action === 'changePage') {
                changePage(Number($(this).data('page-delta')));
            } else if (action === 'exportData') {
                exportData();
            } else if (action === 'resetAll') {
                resetAll();
            }
            event.preventDefault();
        });

        $('#uploadArea').on('keydown', function(event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                $('#fileInput').trigger('click');
            }
        });

        $('#fileInput').on('change', function(event) {
            uploadFile(event.target.files[0]);
        });

        $('#uploadArea')
            .on('dragover', function(event) {
                event.preventDefault();
                $(this).addClass('is-dragging');
            })
            .on('dragleave dragend', function(event) {
                event.preventDefault();
                $(this).removeClass('is-dragging');
            })
            .on('drop', function(event) {
                event.preventDefault();
                $(this).removeClass('is-dragging');
                var files = event.originalEvent.dataTransfer.files;
                if (files && files.length) uploadFile(files[0]);
            });

        $('#modelSelector').on('click', '.model-card', function() {
            selectModel($(this));
        });

        var resizeTimer = null;
        $(window).on('resize', function() {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(resizeCharts, 120);
        });
    }

    $(function() {
        bindEvents();
        var initialStep = Number($('body').data('initial-step') || 1);
        goToStep(initialStep, true);
        initExistingState();
    });

    window.goToStep = goToStep;
    window.runPreprocess = runPreprocess;
    window.startTraining = startTraining;
    window.evaluateModels = evaluateModels;
    window.runSentiment = runSentiment;
    window.runTopic = runTopic;
    window.loadVisualization = loadVisualization;
    window.exportData = exportData;
    window.resetAll = resetAll;
})(jQuery);
