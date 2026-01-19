/**
 * svg-sprite-loader 的 Rspack 兼容包装器
 *
 * 此 loader 包装了 svg-sprite-loader，并通过 Proxy 实现隔离，
 * 修补 ModuleGraph API 以兼容 Rspack 的实现。
 */

import svgSpriteLoader from 'svg-sprite-loader/lib/loader.js';

export default function (content) {
  const loaderContext = this;

  // 如果 moduleGraph 不可用，直接调用原始 loader
  if (!loaderContext._compilation?.moduleGraph) {
    return svgSpriteLoader.call(loaderContext, content);
  }

  const compilation = loaderContext._compilation;
  const originalModuleGraph = compilation.moduleGraph;

  // 创建代理以拦截 getIssuer 调用，而不修改原始对象
  const proxiedModuleGraph = new Proxy(originalModuleGraph, {
    get(target, prop) {
      if (prop === 'getIssuer') {
        return function (module) {
          try {
            return target.getIssuer(module);
          } catch (err) {
            // 在模块图构建阶段，返回 null 表示没有引用者
            if (
              err.message?.includes(
                'ModuleGraph is not available during module graph building phase',
              )
            ) {
              return null;
            }
            throw err;
          }
        };
      }
      // 对于所有其他属性，返回原始值
      const value = target[prop];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });

  // 临时用代理版本替换 moduleGraph
  compilation.moduleGraph = proxiedModuleGraph;

  try {
    // 调用原始的 svg-sprite-loader
    return svgSpriteLoader.call(loaderContext, content);
  } finally {
    // 始终恢复原始的 moduleGraph
    compilation.moduleGraph = originalModuleGraph;
  }
}

export const raw = svgSpriteLoader.raw;
