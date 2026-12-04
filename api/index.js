const { handleRequest } = require('../backend/server');

async function handleApiRequest(request, response) {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  const route = url.searchParams.get('__animo_path');
  if (route !== null) {
    url.searchParams.delete('__animo_path');
    request.url = `${route.startsWith('/') ? route : `/api/${route}`}${url.search}`;
  }
  return handleRequest(request, response);
}

module.exports = handleApiRequest;
module.exports.config = {
  api: {
    bodyParser: {
      sizeLimit: '4.4mb'
    }
  }
};
