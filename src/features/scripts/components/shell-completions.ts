import {
  completeAnyWord,
  snippetCompletion,
  type Completion,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete';

const shellKeywords: Completion[] = [
  { label: 'if', type: 'keyword', detail: '条件分支', info: 'if [ cond ]; then ... fi' },
  { label: 'then', type: 'keyword', detail: '条件成立分支' },
  { label: 'elif', type: 'keyword', detail: 'Else-If 分支' },
  { label: 'else', type: 'keyword', detail: '默认分支' },
  { label: 'fi', type: 'keyword', detail: '结束 if 块' },
  { label: 'for', type: 'keyword', detail: '循环语句', info: 'for item in list; do ... done' },
  { label: 'while', type: 'keyword', detail: '条件循环', info: 'while [ cond ]; do ... done' },
  { label: 'until', type: 'keyword', detail: '反向条件循环' },
  { label: 'do', type: 'keyword', detail: '循环体开始' },
  { label: 'done', type: 'keyword', detail: '循环体结束' },
  { label: 'case', type: 'keyword', detail: '多分支匹配', info: 'case "$var" in ... esac' },
  { label: 'esac', type: 'keyword', detail: '结束 case 块' },
  { label: 'in', type: 'keyword', detail: 'in 关键字' },
  { label: 'function', type: 'keyword', detail: '定义函数' },
  { label: 'export', type: 'keyword', detail: '导出环境变量', info: 'export VAR="value"' },
  { label: 'local', type: 'keyword', detail: '函数局部变量' },
  { label: 'readonly', type: 'keyword', detail: '只读变量' },
  { label: 'declare', type: 'keyword', detail: '声明变量属性' },
  {
    label: 'set',
    type: 'keyword',
    detail: 'Shell 选项',
    info: '常用: set -euo pipefail 开启严格模式',
  },
  { label: 'unset', type: 'keyword', detail: '删除变量或函数' },
  { label: 'echo', type: 'function', detail: '输出文本' },
  { label: 'printf', type: 'function', detail: '格式化输出' },
  { label: 'read', type: 'function', detail: '读取标准输入' },
  { label: 'exit', type: 'keyword', detail: '退出脚本并指定状态码', info: 'exit 0 表示成功' },
  { label: 'return', type: 'keyword', detail: '从函数返回状态码' },
  { label: 'source', type: 'keyword', detail: '在当前上下文加载脚本' },
  { label: 'trap', type: 'function', detail: '捕获信号执行清理', info: 'trap cleanup EXIT' },
  { label: 'command', type: 'function', detail: '定位或执行命令', info: 'command -v <cmd>' },
  { label: 'shift', type: 'function', detail: '位置参数左移' },
];

const opsCommands: Completion[] = [
  {
    label: 'systemctl',
    type: 'function',
    detail: 'systemd 服务管理',
    info: 'systemctl enable --now <service>',
  },
  {
    label: 'journalctl',
    type: 'function',
    detail: '查看 systemd 日志',
    info: 'journalctl -u <service> -n 100 --no-pager',
  },
  {
    label: 'curl',
    type: 'function',
    detail: 'HTTP 请求工具',
    info: 'curl -fsSL <url> 下载或请求接口',
  },
  { label: 'wget', type: 'function', detail: '文件下载工具', info: 'wget -qO- <url>' },
  {
    label: 'apt-get',
    type: 'function',
    detail: 'Debian/Ubuntu 包管理',
    info: 'apt-get update && apt-get install -y <pkg>',
  },
  { label: 'apt', type: 'function', detail: 'Debian/Ubuntu 包管理' },
  { label: 'yum', type: 'function', detail: 'RHEL/CentOS 包管理' },
  { label: 'dnf', type: 'function', detail: 'Fedora/RHEL8+ 包管理' },
  { label: 'docker', type: 'function', detail: '容器管理 CLI' },
  { label: 'chmod', type: 'function', detail: '修改文件权限', info: 'chmod +x script.sh' },
  { label: 'chown', type: 'function', detail: '修改文件所有者' },
  { label: 'mkdir', type: 'function', detail: '创建目录', info: 'mkdir -p /path/to/dir' },
  { label: 'rm', type: 'function', detail: '删除文件/目录' },
  { label: 'cp', type: 'function', detail: '复制文件/目录' },
  { label: 'mv', type: 'function', detail: '移动或重命名' },
  { label: 'ln', type: 'function', detail: '创建软链接', info: 'ln -sf target link' },
  { label: 'cat', type: 'function', detail: '读取/拼接文件内容' },
  { label: 'tee', type: 'function', detail: '同时输出到终端与文件' },
  { label: 'grep', type: 'function', detail: '文本正则匹配' },
  { label: 'sed', type: 'function', detail: '流式文本替换' },
  { label: 'awk', type: 'function', detail: '文本列处理工具' },
  { label: 'tar', type: 'function', detail: '打包解压工具', info: 'tar -xzf archive.tar.gz' },
  { label: 'unzip', type: 'function', detail: '解压 ZIP 文件' },
  { label: 'jq', type: 'function', detail: 'JSON 命令行解析器' },
  { label: 'ss', type: 'function', detail: 'Socket/端口监听排查', info: 'ss -tulnp' },
  { label: 'ufw', type: 'function', detail: 'Ubuntu 防火墙管理' },
  { label: 'iptables', type: 'function', detail: 'Linux 防火墙规则' },
  { label: 'openssl', type: 'function', detail: '证书与加密工具' },
  { label: 'uname', type: 'function', detail: '查看系统架构与内核', info: 'uname -m / uname -s' },
  { label: 'mktemp', type: 'function', detail: '创建安全临时文件/目录' },
  { label: 'sleep', type: 'function', detail: '暂停指定秒数' },
];

const shellVariables: Completion[] = [
  { label: '$DOMAIN', type: 'variable', detail: '节点部署注入变量', info: '由后端注入的节点域名' },
  { label: '$MAIL', type: 'variable', detail: '节点部署注入变量', info: '由后端注入的证书邮箱' },
  {
    label: '$PASSWORD',
    type: 'variable',
    detail: '节点部署注入变量',
    info: '由后端随机生成的节点密码',
  },
  { label: '$PATH', type: 'variable', detail: '可执行文件搜索路径' },
  { label: '$HOME', type: 'variable', detail: '当前用户主目录' },
  { label: '$USER', type: 'variable', detail: '当前用户名' },
  { label: '$PWD', type: 'variable', detail: '当前工作目录' },
  { label: '$EUID', type: 'variable', detail: '有效用户 ID (root 为 0)' },
  { label: '$?', type: 'variable', detail: '上一条命令退出状态码' },
  { label: '$#', type: 'variable', detail: '传入参数个数' },
  { label: '$@', type: 'variable', detail: '全部传入参数列表' },
];

const shellSnippets: Completion[] = [
  snippetCompletion('#!/usr/bin/env bash\nset -euo pipefail\n\n${}', {
    label: 'shebang',
    type: 'text',
    detail: '严格模式头部',
    info: '插入 #!/usr/bin/env bash 与 set -euo pipefail',
    boost: 2,
  }),
  snippetCompletion(
    'if [ "${EUID:-$(id -u)}" -ne 0 ]; then\n  echo "请使用 root 权限运行此脚本" >&2\n  exit 1\nfi\n${}',
    {
      label: 'if-root',
      type: 'text',
      detail: '检查 root 权限',
      info: '非 root 用户运行时报错退出',
    },
  ),
  snippetCompletion(
    'if ! command -v ${1:curl} >/dev/null 2>&1; then\n  echo "${1:curl} 未安装，正在安装..."\n  ${2:# install command}\nfi\n',
    {
      label: 'if-cmd',
      type: 'text',
      detail: '检查命令是否存在',
      info: '使用 command -v 判断依赖是否已安装',
    },
  ),
  snippetCompletion('if [ -f "${1:/path/to/file}" ]; then\n  ${2:# file exists}\nfi\n', {
    label: 'if-file',
    type: 'text',
    detail: '判断文件是否存在',
  }),
  snippetCompletion('for ${1:item} in ${2:list}; do\n  ${3:echo "$item"}\ndone\n', {
    label: 'for-loop',
    type: 'text',
    detail: 'for 循环模板',
  }),
  snippetCompletion('${1:my_func}() {\n  local ${2:arg}="$1"\n  ${3:# body}\n}\n', {
    label: 'func',
    type: 'text',
    detail: '函数定义模板',
  }),
  snippetCompletion('cleanup() {\n  ${1:# cleanup temp files}\n}\ntrap cleanup EXIT\n', {
    label: 'trap-cleanup',
    type: 'text',
    detail: '退出自动清理钩子',
  }),
  snippetCompletion(
    "cat <<'EOF' > /etc/systemd/system/${1:app}.service\n[Unit]\nDescription=${2:Service Description}\nAfter=network.target\n\n[Service]\nType=simple\nExecStart=${3:/usr/local/bin/app}\nRestart=on-failure\nRestartSec=5s\n\n[Install]\nWantedBy=multi-user.target\nEOF\nsystemctl daemon-reload\nsystemctl enable --now ${1:app}\n",
    {
      label: 'systemd-service',
      type: 'text',
      detail: '生成 Systemd 服务并启动',
    },
  ),
  snippetCompletion('bash <(curl -fsSL https://get.hy2.sh/)\n', {
    label: 'hy2-install',
    type: 'text',
    detail: '安装 Hysteria2 脚本',
    info: '官方一键安装 Hysteria2',
  }),
];

const staticCompletions: Completion[] = [
  ...shellSnippets,
  ...shellKeywords,
  ...opsCommands,
  ...shellVariables,
];

export const quickInsertTemplates = [
  {
    label: '严格模式头',
    code: '#!/usr/bin/env bash\nset -euo pipefail\n\n',
  },
  {
    label: 'Root 校验',
    code: 'if [ "${EUID:-$(id -u)}" -ne 0 ]; then\n  echo "请使用 root 权限执行" >&2\n  exit 1\nfi\n',
  },
  {
    label: '检查依赖',
    code: 'if ! command -v curl >/dev/null 2>&1; then\n  apt-get update && apt-get install -y curl\nfi\n',
  },
  {
    label: '安装 Hysteria2',
    code: 'bash <(curl -fsSL https://get.hy2.sh/)\n',
  },
];

export async function shellCompletionSource(
  context: CompletionContext,
): Promise<CompletionResult | null> {
  const varWord = context.matchBefore(/\$[\w?]*/);
  if (varWord) {
    return {
      from: varWord.from,
      options: shellVariables,
      validFor: /^\$[\w?]*$/,
    };
  }

  const word = context.matchBefore(/[\w-]+/);
  if (!word && !context.explicit) {
    return null;
  }

  const from = word ? word.from : context.pos;
  const anyWordResult = await completeAnyWord(context);
  const existingLabels = new Set(staticCompletions.map((c) => c.label));
  const docWords = (anyWordResult?.options ?? []).filter((opt) => !existingLabels.has(opt.label));

  return {
    from,
    options: [...staticCompletions, ...docWords],
    validFor: /^[\w-]*$/,
  };
}
