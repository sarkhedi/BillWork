const API_BASE = 'http://localhost:5000/api';

const getHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`
});

const isOfflineMode = () => {
  return localStorage.getItem('offlineMode') === 'true';
};

const getLocalUsers = () => {
  try {
    return JSON.parse(localStorage.getItem('localUsers') || '[]');
  } catch {
    return [];
  }
};

const saveLocalUser = (user) => {
  const users = getLocalUsers();
  users.push(user);
  localStorage.setItem('localUsers', JSON.stringify(users));
};

const getLocalClients = () => {
  try {
    return JSON.parse(localStorage.getItem('localClients') || '[]');
  } catch {
    return [];
  };
};

const saveLocalClient = (client) => {
  const clients = getLocalClients();
  clients.push(client);
  localStorage.setItem('localClients', JSON.stringify(clients));
};

const updateLocalClient = (id, data) => {
  const clients = getLocalClients().map(c => c.id === id ? { ...c, ...data } : c);
  localStorage.setItem('localClients', JSON.stringify(clients));
};

const deleteLocalClient = (id) => {
  const clients = getLocalClients().filter(c => c.id !== id);
  localStorage.setItem('localClients', JSON.stringify(clients));
};

const isLocalUser = () => {
  const token = localStorage.getItem('token');
  return token && token.startsWith('local_');
};

const getLocalInvoices = () => {
  try {
    return JSON.parse(localStorage.getItem('localInvoices') || '[]');
  } catch {
    return [];
  };
};

const saveLocalInvoice = (invoice) => {
  const invoices = getLocalInvoices();
  invoices.push(invoice);
  localStorage.setItem('localInvoices', JSON.stringify(invoices));
};

const updateLocalInvoice = (id, data) => {
  const invoices = getLocalInvoices().map(i => i.id === id ? { ...i, ...data } : i);
  localStorage.setItem('localInvoices', JSON.stringify(invoices));
};

const deleteLocalInvoice = (id) => {
  const invoices = getLocalInvoices().filter(i => i.id !== id);
  localStorage.setItem('localInvoices', JSON.stringify(invoices));
};

export const api = {
  auth: {
    signup: async (data) => {
      try {
        const res = await fetch(`${API_BASE}/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        return await res.json();
      } catch (error) {
        if (data.role === 'BUSINESS_OWNER' && data.workspaceName) {
          const localUser = {
            id: 'local_' + Date.now(),
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            role: data.role,
            workspace: {
              id: 'ws_' + Date.now(),
              name: data.workspaceName,
              inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase()
            },
            isLocal: true
          };
          saveLocalUser(localUser);
          return {
            token: 'local_' + localUser.id,
            user: localUser
          };
        }
        if (data.role === 'TEAM_MEMBER' && data.inviteCode) {
          const users = getLocalUsers();
          const owner = users.find(u => u.workspace?.inviteCode === data.inviteCode);
          if (owner) {
            const localUser = {
              id: 'local_' + Date.now(),
              email: data.email,
              firstName: data.firstName,
              lastName: data.lastName,
              role: data.role,
              workspace: owner.workspace,
              isLocal: true
            };
            saveLocalUser(localUser);
            return {
              token: 'local_' + localUser.id,
              user: localUser
            };
          }
        }
        throw error;
      }
    },

    login: async (data) => {
      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        return await res.json();
      } catch (error) {
        const users = getLocalUsers();
        const localUser = users.find(u => u.email === data.email);
        if (localUser) {
          return {
            token: 'local_' + localUser.id,
            user: localUser
          };
        }
        throw error;
      }
    },

    socialLogin: (data) => fetch(`${API_BASE}/auth/social-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

    forgotPassword: (data) => fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(res => res.json()),

    me: () => fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders()
    }).then(res => res.json()),

    upgrade: (data) => fetch(`${API_BASE}/auth/upgrade`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(res => res.json())
  },

  workspace: {
    get: () => fetch(`${API_BASE}/workspace`, { headers: getHeaders() }).then(res => res.json()),
    update: (data) => fetch(`${API_BASE}/workspace`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(res => res.json()),
    getInviteCode: () => fetch(`${API_BASE}/workspace/invite-code`, { headers: getHeaders() }).then(res => res.json())
  },

  clients: {
    list: async () => {
      if (isLocalUser()) {
        return getLocalClients();
      }
      return fetch(`${API_BASE}/clients`, { headers: getHeaders() }).then(res => res.json());
    },
    get: async (id) => {
      if (isLocalUser()) {
        const client = getLocalClients().find(c => c.id === id);
        return client || { error: 'Client not found' };
      }
      return fetch(`${API_BASE}/clients/${id}`, { headers: getHeaders() }).then(res => res.json());
    },
    create: async (data) => {
      if (isLocalUser()) {
        const newClient = { id: 'client_' + Date.now(), ...data, createdAt: new Date().toISOString() };
        saveLocalClient(newClient);
        return newClient;
      }
      return fetch(`${API_BASE}/clients`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
      }).then(res => res.json());
    },
    update: async (id, data) => {
      if (isLocalUser()) {
        updateLocalClient(id, data);
        return { id, ...data };
      }
      return fetch(`${API_BASE}/clients/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
      }).then(res => res.json());
    },
    delete: async (id) => {
      if (isLocalUser()) {
        deleteLocalClient(id);
        return { success: true };
      }
      return fetch(`${API_BASE}/clients/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      }).then(res => res.json());
    }
  },

  invoices: {
    list: async (params = {}) => {
      if (isLocalUser()) {
        const invoices = getLocalInvoices();
        if (params.status) {
          return invoices.filter(i => i.status === params.status);
        }
        return invoices;
      }
      const query = new URLSearchParams(params).toString();
      return fetch(`${API_BASE}/invoices${query ? `?${query}` : ''}`, { headers: getHeaders() }).then(res => res.json());
    },
    get: async (id) => {
      if (isLocalUser()) {
        const invoice = getLocalInvoices().find(i => i.id === id);
        return invoice || { error: 'Invoice not found' };
      }
      return fetch(`${API_BASE}/invoices/${id}`, { headers: getHeaders() }).then(res => res.json());
    },
    create: async (data) => {
      if (isLocalUser()) {
        const newInvoice = { id: 'inv_' + Date.now(), ...data, createdAt: new Date().toISOString() };
        saveLocalInvoice(newInvoice);
        return newInvoice;
      }
      return fetch(`${API_BASE}/invoices`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
      }).then(res => res.json());
    },
    update: async (id, data) => {
      if (isLocalUser()) {
        updateLocalInvoice(id, data);
        return { id, ...data };
      }
      return fetch(`${API_BASE}/invoices/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
      }).then(res => res.json());
    },
    updateStatus: async (id, status) => {
      if (isLocalUser()) {
        updateLocalInvoice(id, { status });
        return { id, status };
      }
      return fetch(`${API_BASE}/invoices/${id}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status })
      }).then(res => res.json());
    },
    delete: async (id) => {
      if (isLocalUser()) {
        deleteLocalInvoice(id);
        return { success: true };
      }
      return fetch(`${API_BASE}/invoices/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      }).then(res => res.json());
    }
  },

  team: {
    list: () => fetch(`${API_BASE}/team`, { headers: getHeaders() }).then(res => res.json()),
    invite: (data) => fetch(`${API_BASE}/team/invite`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    }).then(res => res.json()),
    remove: (id) => fetch(`${API_BASE}/team/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    }).then(res => res.json())
  },

  dashboard: {
    get: () => fetch(`${API_BASE}/dashboard`, { headers: getHeaders() }).then(res => res.json())
  }
};
