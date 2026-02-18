import axios from 'axios';
import querystring from 'querystring';

const AUTH_URL = 'https://login.procore.com/oauth/authorize';
const TOKEN_URL = 'https://login.procore.com/oauth/token';

function getAuthUrl(state: string, redirectUri: string): string {
  const params = querystring.stringify({
    response_type: 'code',
    client_id: process.env.PROCORE_CLIENT_ID,
    redirect_uri: redirectUri,
    state,
  });
  return `${AUTH_URL}?${params}`;
}

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

async function exchangeCodeForToken(code: string, redirectUri: string): Promise<TokenResponse> {
  const data = querystring.stringify({
    grant_type: 'authorization_code',
    client_id: process.env.PROCORE_CLIENT_ID,
    client_secret: process.env.PROCORE_CLIENT_SECRET,
    code,
    redirect_uri: redirectUri,
  });

  const resp = await axios.post(TOKEN_URL, data, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  return resp.data;
}

export { getAuthUrl, exchangeCodeForToken };
