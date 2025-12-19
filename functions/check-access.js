exports.handler = async(event) => {
    try {
        if (event.httpMethod !== 'POST') {
            return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
        }

        const body = JSON.parse(event.body || '{}');
        const signedIn = Boolean(body.signedIn);
        const role = body.role || '';

        // Demo logic: allow access if signedIn and role is present.
        const allowed = signedIn && !!role;
        return {
            statusCode: 200,
            body: JSON.stringify({ allowed, role, reason: allowed ? 'ok' : 'missing sign-in or role' })
        };
    } catch (err) {
        return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
};