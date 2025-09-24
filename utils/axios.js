const axios = require("axios");

const headers = {
  "Content-Type": "application/json",
};

async function getRequest(url, token) {
  headers.Authorization = `Bearer ${token}`;
  const res = await axios.get(url, { headers });
  return res;
}

async function postRequest(url,token, data ) {
  headers.Authorization = `Bearer ${token}`;
  const res = await axios.post(url, data, { headers });
  return res;
}

module.exports = { getRequest,postRequest };
