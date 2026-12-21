const secret = process.env.JWT_SECRET;
if (!secret) throw new Error('JWT_SECRET não definido no .env.test');

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error('GEMINI_API_KEY não definido no .env.test');

export const TEST_JWT_SECRET = secret;
export const TEST_API_KEY = apiKey;
