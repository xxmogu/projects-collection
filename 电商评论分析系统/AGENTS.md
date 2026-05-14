# AGENTS.md

## 适用范围

本文件适用于整个工作区。当前工作区不是 Git 仓库，实际项目代码位于：

`电商评论分析系统_混合模型版_20260426_1111/`

后续修改请先进入该项目目录执行命令，除非明确需要调整工作区根目录文件。

## 项目概览

这是一个中文电商评论分析 Web 系统，核心流程是上传评论数据、预处理、情感分析、主题分析、可视化和 Excel 导出。

- 后端：Flask + Flask-CORS，主入口是 `app.py`。
- 配置：`config.py` 管理路径、上传限制、停用词、情感词、并发数和自动主题数规则。
- 模型：`models/lexicon.py` 是词典情感分析，`models/hybrid.py` 和 `models/hybrid_v2.py` 是混合模型。
- 前端：`templates/index.html` 是单页应用，内联 CSS/JS 较多，使用 Bootstrap、jQuery、ECharts、Chart.js 和 Font Awesome CDN。
- 文档：`docs/` 是部署、模型说明和历史测试/修复报告。
- 测试：`tests/test_imports.py` 是可直接运行的导入冒烟测试。
- 运行产物：`uploads/` 保存上传文件和中间 JSON，`output/` 保存导出的 Excel。

## 常用命令

从项目目录执行：

```powershell
cd "C:\Users\蘑菇\Desktop\电商评论分析系统\电商评论分析系统_混合模型版_20260426_1111"
python -m pip install -r requirements.txt
python app.py
```

启动后访问：

```text
http://localhost:5000
```

Windows 也可以使用：

```powershell
.\一键部署.bat
.\start.bat
```

Linux/Mac 可使用：

```bash
chmod +x start.sh
./start.sh
```

当前 Codex shell 中 `python` 和 `py` 可能不在 PATH。需要运行或验证代码时，先安装 Python 3.7+、激活项目虚拟环境，或明确记录未验证原因。

## 依赖说明

`requirements.txt` 包含 Flask、pandas、numpy、openpyxl、jieba 和 torch。`app.py` 的 LDA 主题分析会尝试导入 `gensim`，失败时会降级为关键词分析；不要在没有需求的情况下强行加入重依赖。Logistic 模型路径指向 pickle 文件，缺失时会自动降级为规则引擎。

## 代码约定

- 保持 UTF-8 编码，中文界面文案、日志和注释应继续使用中文。
- 优先沿用当前单体结构：路由和数据流程主要在 `app.py`，前端交互主要在 `templates/index.html`。
- Flask API 通常返回 `{'success': True, ...}` 或 `{'success': False, 'error': ...}`，新增接口保持一致。
- 会话中只存文件路径，数据本体写入 `uploads/` 或 `output/`，避免把大 DataFrame 放进 Flask session。
- pandas JSON 写入通常使用 `orient='records'` 和 `force_ascii=False`，读取时保持对应格式。
- 情感分析流程依赖字段名如 `原始内容`、`分词结果`、`最终结果`、`情感标签`、`置信度`，修改时要同步前后端和导出逻辑。
- 上传格式以后端 `config.ALLOWED_EXTENSIONS` 和 `/api/upload` 为准。若修改上传限制，同步检查 `templates/index.html` 中的前端扩展名校验。
- 不要随意删除或重写大量调试日志，现有文档和问题排查流程依赖后端日志输出。

## 前端注意事项

- `templates/index.html` 是完整 SPA，不存在独立的 `step1.html` 等页面，`/step/<int:step>` 也渲染同一模板。
- JS 主要通过 jQuery 的 `$.get`、`$.post`、`$.ajax` 和少量 `fetch` 调用 `/api/...`。
- 图表对象需要销毁或复用，避免重复初始化造成内存和渲染问题。
- 页面是中文产品界面，新增按钮、Toast、表格列名和错误提示保持中文。

## 测试与验证

导入冒烟测试：

```powershell
python tests\test_imports.py
```

不要直接把当前测试当成标准 pytest 套件运行：`tests/test_imports.py` 中的 `test_import(name, source)` 会被 pytest 误收集为需要 fixture 的测试函数，除非先重构测试文件。

涉及 API 或前端流程时，优先启动 `python app.py`，按完整链路验证：

上传文件 -> 预处理 -> 情感分析 -> 主题分析 -> 可视化 -> 导出。

涉及下载功能时，检查 `output/` 是否生成 Excel，并确认浏览器下载接口没有返回 JSON 错误。

## 生成文件和数据

- `uploads/`、`output/`、`__pycache__/`、`.pyc` 文件是运行产物，不要作为源码修改对象。
- `uploads/` 内可能包含用户样例或历史测试数据，未经明确要求不要清空或覆盖。
- `docs/reports/` 是历史诊断和修复记录，修改前先确认用户是否需要更新文档。
