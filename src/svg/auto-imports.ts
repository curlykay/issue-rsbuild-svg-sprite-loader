const requireAll = (requireContext) =>
  requireContext.keys().map(requireContext);
// 到同级svg目录下（不包含子目录）找所有文件名以.svg结尾且能被require的文件
// require.context有三个参数：
// - directory：说明需要检索的目录
// - useSubdirectories：是否检索子目录
// - regExp: 匹配文件的正则表达式
const req = require.context('./', true, /\.svg$/);
requireAll(req);
