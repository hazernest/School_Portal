exports.handler = async(event) => {
    // Simple demo serverless function for Netlify
    try {
        if (event.httpMethod !== 'POST') {
            return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
        }
        const payload = JSON.parse(event.body || '{}');
        // In a real app you'd persist to a DB and send notifications
        const ticketId = 'TKT-' + Math.floor(Math.random() * 90000 + 10000);
        const response = {
            message: 'Request received',
            ticketId,
            payload
        };
        return { statusCode: 200, body: JSON.stringify(response) };
    } catch (err) {
        return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
};