const clients = new Map();

function addClient(tenantId, res) {
  clients.set(tenantId, res);
}

function removeClient(tenantId) {
  clients.delete(tenantId);
}

function sendEvent(tenantId, event, data) {
  const res = clients.get(tenantId);
  if (res) {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }
}

module.exports = {
  addClient,
  removeClient,
  sendEvent,
};
