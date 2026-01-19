import { defineConfig } from '@rsbuild/core';
import { pluginVue2 } from '@rsbuild/plugin-vue2';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Docs: https://rsbuild.rs/config/
export default defineConfig(() => {
  const svgTestRegExp = /\.svg$/i;

  /** SVG Sprite 资源目录 */
  const svgSpriteDir = path.resolve(__dirname, './src/svg/');

  return {
    plugins: [pluginVue2()],
    tools: {
      rspack: (rspackConfig, { addRules }) => {
        // 从配置中获取 SVG 模块的规则
        const rule = rspackConfig?.module?.rules?.find((rule) => {
          if (!rule) {
            return;
          }
          if (typeof rule !== 'object') {
            return;
          }
          if (!(rule.test instanceof RegExp)) {
            return;
          }
          // 检查规则的测试是否与 SVG 正则表达式匹配
          return (
            rule.test.source === svgTestRegExp.source &&
            rule.test.flags === svgTestRegExp.flags
          );
        });

        // 如果找到了规则，则将其排除列表初始化
        if (rule) {
          rule.exclude = rule.exclude || [];
          // 将需要被 svg-sprite-loader 处理的目录添加到排除列表中
          rule.exclude.push(svgSpriteDir);
        }

        /** 添加 SVG Sprite 方案配置。
         *  注：SVG Sprite 方案在 Rsbuild 中不支持提取(extract)模式
         */
        addRules([
          {
            test: svgTestRegExp,
            include: svgSpriteDir,
            use: [
              {
                loader: 'svg-sprite-loader',
                // loader: path.resolve(
                //   __dirname,
                //   './svg-sprite-loader-rspack.ts',
                // ),
                options: {
                  symbolId: 'icon-[name]',
                  extract: false,
                },
              },
            ],
          },
        ]);
      },
    },
  };
});
