import type { NodeItem } from '@/features/nodes/schemas/node.schema';
import type { Plan, PlanPageElm } from '@/features/plans/schemas/plan.schema';
import type { ScriptItem, ScriptType } from '@/features/scripts/schemas/script.schema';
import type { Server, ServerCreatePayload } from '@/features/servers/schemas/server.schema';
import type { SSHKeyItem } from '@/features/ssh-keys/schemas/ssh-key.schema';
import type { UserItem } from '@/features/users/schemas/user.schema';

const delay = (ms: number) => new Promise((resolve) => globalThis.setTimeout(resolve, ms));

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

let mockServers: Server[] = [
  {
    id: 1,
    name: 'Tokyo-Edge-01',
    ip: '203.0.113.10',
    domain: 'jp1.example.com',
    ssh_port: 22,
    ssh_user: 'root',
    ssh_password: 'demo-password-1',
  },
  {
    id: 2,
    name: 'Singapore-Core-02',
    ip: '198.51.100.24',
    domain: null,
    ssh_port: 22,
    ssh_user: 'ubuntu',
    ssh_password: 'demo-password-2',
  },
];

let mockScripts: ScriptItem[] = [
  {
    id: 1,
    typ: 0,
    name: 'install-hysteria2',
    script: '#!/usr/bin/env bash\nset -euo pipefail\nbash <(curl -fsSL https://get.hy2.sh/)\n',
  },
];

let mockNodes: NodeItem[] = [
  { id: 1, name: 'JP-Hy2-01', server_id: 1, node_type: 'hysteria2', script_id: 1, status: 1 },
  { id: 2, name: 'SG-Hy2-01', server_id: 2, node_type: 'hysteria2', script_id: 1, status: 0 },
];

let mockPlans: Plan[] = [
  { id: 1, name: 'Standard 100G', total: 100 },
  { id: 2, name: 'Pro 500G', total: 500 },
];

const mockPlanNodes: Record<number, Array<{ node_id: number; usage: number | null }>> = {
  1: [{ node_id: 1, usage: 100 }],
  2: [
    { node_id: 1, usage: 250 },
    { node_id: 2, usage: 250 },
  ],
};

const mockUserPlans: Record<number, number[]> = {
  1: [1, 2],
  2: [1],
};

let mockUsers: UserItem[] = [
  { id: 1, name: 'admin' },
  { id: 2, name: 'operator' },
];

let mockKeys: SSHKeyItem[] = [
  {
    id: 1,
    pub_key: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMockDefaultAdminKeyForLocalDemo trader-admin',
  },
];

function paginate<T>(items: T[], page: number, size: number) {
  const start = (page - 1) * size;
  return {
    data: items.slice(start, start + size),
    total: items.length,
    page,
    page_size: size,
  };
}

function makeMockJwt(userId: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const payload = btoa(
    JSON.stringify({
      user_id: userId,
      signed_at: now,
      session_id: `mock-session-${userId}`,
      expeired_at: now + 7 * 86400,
    }),
  );
  return `${header}.${payload}.mock-sig`;
}

export async function mockTransport(rawUrl: string, init: RequestInit): Promise<Response | null> {
  const url = new URL(rawUrl, 'http://localhost');
  const pathname = url.pathname;
  const method = (init.method ?? 'GET').toUpperCase();

  await delay(150);

  if (pathname === '/health' && method === 'GET') {
    return new Response('Health OK!', { status: 200, headers: { 'Content-Type': 'text/plain' } });
  }

  if (pathname === '/api/login' && method === 'POST') {
    const body = init.body ? (JSON.parse(String(init.body)) as { user?: string }) : {};
    const matched = mockUsers.find((u) => u.name === body.user);
    return jsonResponse({ token: makeMockJwt(matched?.id ?? 1) });
  }

  const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
  const size = Math.max(1, Number(url.searchParams.get('size') ?? 10));

  if (pathname === '/api/server/page' && method === 'GET') {
    return jsonResponse(paginate(mockServers, page, size));
  }

  if (pathname === '/api/server/create' && method === 'POST') {
    const payload = JSON.parse(String(init.body)) as ServerCreatePayload;
    const id = (mockServers[0]?.id ?? 0) + 1;
    mockServers = [{ id, ...payload }, ...mockServers];
    return jsonResponse({ id }, 201);
  }

  const serverHealthMatch = pathname.match(/^\/api\/server\/health\/(\d+)$/);
  if (serverHealthMatch && method === 'GET') {
    const serverId = Number(serverHealthMatch[1]);
    return jsonResponse({ server_id: serverId, cost: 18, is_reachable: true });
  }

  if (pathname === '/api/node/page' && method === 'GET') {
    return jsonResponse(paginate(mockNodes, page, size));
  }

  if (pathname === '/api/node/create' && method === 'POST') {
    const body = JSON.parse(String(init.body)) as {
      server_id: number;
      node_name: string;
      node_type: string;
      script_id: number;
    };
    const id = (mockNodes[0]?.id ?? 0) + 1;
    mockNodes = [
      {
        id,
        name: body.node_name,
        server_id: body.server_id,
        node_type: body.node_type,
        script_id: body.script_id,
        status: 0,
      },
      ...mockNodes,
    ];
    return jsonResponse({ id });
  }

  if (pathname === '/api/plan/page' && method === 'GET') {
    const elms: PlanPageElm[] = mockPlans.map((plan) => ({
      plan_info: plan,
      nodes: (mockPlanNodes[plan.id] ?? []).map((binding) => {
        const node = mockNodes.find((n) => n.id === binding.node_id);
        return {
          id: binding.node_id,
          usage: binding.usage,
          name: node?.name ?? null,
          typ: node?.node_type ?? null,
          status: node?.status ?? null,
        };
      }),
    }));
    return jsonResponse(paginate(elms, page, size));
  }

  if (pathname === '/api/plan/create' && method === 'POST') {
    const body = JSON.parse(String(init.body)) as {
      name: string;
      total: number;
      nodes: Array<{ id: number; usage: number | null }>;
    };
    const id = (mockPlans[0]?.id ?? 0) + 1;
    mockPlans = [{ id, name: body.name, total: body.total }, ...mockPlans];
    mockPlanNodes[id] = body.nodes.map((n) => ({ node_id: n.id, usage: n.usage }));
    return jsonResponse({ id });
  }

  if (pathname === '/api/plan/subscribe' && method === 'POST') {
    const body = JSON.parse(String(init.body)) as { uid: number | null; pid: number };
    const uid = body.uid ?? 1;
    const list = mockUserPlans[uid] ?? [];
    if (!list.includes(body.pid)) {
      mockUserPlans[uid] = [body.pid, ...list];
    }
    return jsonResponse({ success: true });
  }

  if (pathname === '/api/plan/user/page' && method === 'GET') {
    const uid = Number(url.searchParams.get('uid') ?? 1);
    const ids = mockUserPlans[uid] ?? [];
    const plans = mockPlans.filter((p) => ids.includes(p.id));
    return jsonResponse(paginate(plans, page, size));
  }

  if (pathname === '/api/plan/node/page' && method === 'GET') {
    const pid = Number(url.searchParams.get('pid') ?? 0);
    const bindings = mockPlanNodes[pid] ?? [];
    const nodes = bindings
      .map((b) => mockNodes.find((n) => n.id === b.node_id))
      .filter((n): n is NodeItem => Boolean(n));
    return jsonResponse(paginate(nodes, page, size));
  }

  if (pathname === '/api/user/page' && method === 'GET') {
    return jsonResponse(paginate(mockUsers, page, size));
  }

  if (pathname === '/api/user/create' && method === 'POST') {
    const body = JSON.parse(String(init.body)) as { name: string };
    const id = (mockUsers[0]?.id ?? 0) + 1;
    mockUsers = [{ id, name: body.name }, ...mockUsers];
    return jsonResponse({ id });
  }

  if (pathname === '/api/ssh/key/page' && method === 'GET') {
    return jsonResponse(paginate(mockKeys, page, size));
  }

  if (pathname === '/api/ssh/key/create' && method === 'POST') {
    const body = JSON.parse(String(init.body)) as { comment: string };
    const id = (mockKeys[0]?.id ?? 0) + 1;
    const pub_key = `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMockKey${id} ${body.comment}`;
    mockKeys = [{ id, pub_key }, ...mockKeys];
    return jsonResponse({ id, pub_key });
  }

  if (pathname === '/api/script/page' && method === 'GET') {
    return jsonResponse(paginate(mockScripts, page, size));
  }

  if (pathname === '/api/script/create' && method === 'POST') {
    const body = JSON.parse(String(init.body)) as {
      name: string;
      typ?: ScriptType;
      type?: ScriptType;
      script: string;
    };
    const id = (mockScripts[0]?.id ?? 0) + 1;
    const typ: ScriptType = body.typ ?? body.type ?? 0;
    mockScripts = [{ id, typ, name: body.name, script: body.script }, ...mockScripts];
    return jsonResponse({ id });
  }

  if (pathname === '/api/script/update' && method === 'POST') {
    const body = JSON.parse(String(init.body)) as {
      id: number;
      name: string;
      typ?: ScriptType;
      type?: ScriptType;
      script: string;
    };
    const typ: ScriptType = body.typ ?? body.type ?? 0;
    mockScripts = mockScripts.map((item) =>
      item.id === body.id ? { ...item, name: body.name, typ, script: body.script } : item,
    );
    return jsonResponse({ id: body.id });
  }

  return null;
}
