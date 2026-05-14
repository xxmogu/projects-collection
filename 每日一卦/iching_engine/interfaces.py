"""
扩展接口
--------
定义抽象基类（ABC），为后续集成更多占卜方法提供标准化接口。
后续可扩展的占卜方法包括但不限于：
- 纳甲筮法（火珠林/六爻预测）
- 奇门遁甲
- 太乙神数
- 六壬神课
- 文王卦
- 金钱卦
"""

from abc import ABC, abstractmethod
from typing import Any, Optional
from datetime import datetime, date

from .models import DivinationResult, HexagramReading


class IDivinationMethod(ABC):
    """起卦方法接口

    所有起卦方法必须实现此接口。
    扩展新的占卜方法时，继承此类并实现 divine 方法。
    """

    @property
    @abstractmethod
    def name(self) -> str:
        """方法名称"""
        ...

    @property
    @abstractmethod
    def description(self) -> str:
        """方法描述"""
        ...

    @abstractmethod
    def divine(self, **kwargs) -> DivinationResult:
        """执行起卦

        Returns:
            DivinationResult: 包含本卦、变卦、互卦等完整信息的结果对象
        """
        ...

    def validate_params(self, **kwargs) -> bool:
        """参数校验（可选重写）"""
        return True

    @property
    def metadata(self) -> dict:
        """方法元数据"""
        return {
            "name": self.name,
            "description": self.description,
        }


class IInterpretationPlugin(ABC):
    """解读插件接口

    用于扩展不同流派或风格的解读方式。
    可以实现儒理派、象数派、图书派等不同解读风格。
    """

    @property
    @abstractmethod
    def name(self) -> str:
        """插件名称"""
        ...

    @abstractmethod
    def interpret(self, result: DivinationResult) -> HexagramReading:
        """执行解读

        Args:
            result: 起卦结果

        Returns:
            HexagramReading: 完整的卦象解读
        """
        ...

    def post_process(self, reading: HexagramReading) -> HexagramReading:
        """解读后处理（可选重写）"""
        return reading


class IStorageBackend(ABC):
    """存储后端接口

    用于持久化每日卦象、历史记录等数据。
    可实现 JSON文件、SQLite、Redis 等不同存储后端。
    """

    @abstractmethod
    def save(self, key: str, data: dict) -> None:
        """保存数据"""
        ...

    @abstractmethod
    def load(self, key: str) -> Optional[dict]:
        """加载数据"""
        ...

    @abstractmethod
    def delete(self, key: str) -> None:
        """删除数据"""
        ...

    @abstractmethod
    def list_keys(self, prefix: str = "") -> list:
        """列出所有key"""
        ...


# 注册表：用于管理已注册的占卜方法和解读插件
_METHOD_REGISTRY: dict[str, IDivinationMethod] = {}
_PLUGIN_REGISTRY: dict[str, IInterpretationPlugin] = {}


def register_method(method: IDivinationMethod):
    """注册一个新的起卦方法"""
    _METHOD_REGISTRY[method.name] = method


def register_plugin(plugin: IInterpretationPlugin):
    """注册一个新的解读插件"""
    _PLUGIN_REGISTRY[plugin.name] = plugin


def get_method(name: str) -> Optional[IDivinationMethod]:
    """获取已注册的起卦方法"""
    return _METHOD_REGISTRY.get(name)


def get_plugin(name: str) -> Optional[IInterpretationPlugin]:
    """获取已注册的解读插件"""
    return _PLUGIN_REGISTRY.get(name)


def list_methods() -> dict:
    """列出所有已注册的方法"""
    return {name: m.description for name, m in _METHOD_REGISTRY.items()}


def list_plugins() -> dict:
    """列出所有已注册的插件"""
    return {name: p.name for name, p in _PLUGIN_REGISTRY.items()}


class PluginManager:
    """插件管理器

    管理解读插件的注册、注销和调用。
    """

    def __init__(self):
        self._plugins: dict[str, IInterpretationPlugin] = {}

    def register(self, plugin: IInterpretationPlugin):
        self._plugins[plugin.name] = plugin

    def unregister(self, name: str):
        self._plugins.pop(name, None)

    def get(self, name: str) -> Optional[IInterpretationPlugin]:
        return self._plugins.get(name)

    def list_all(self) -> list:
        return list(self._plugins.keys())

    def interpret_with(self, name: str,
                       result: DivinationResult) -> HexagramReading:
        """使用指定插件解读"""
        plugin = self._plugins.get(name)
        if plugin is None:
            raise ValueError(f"未找到解读插件: {name}")
        return plugin.interpret(result)
