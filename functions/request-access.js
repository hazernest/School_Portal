// Simple wrapper: accept a request and return a ticket.
exports.handler = async(event) => {
    try {
        if (event.httpMethod !== 'POST') {
            return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
        }
        const payload = JSON.parse(event.body || '{}');
        const ticketId = 'TKT-' + Math.floor(Math.random() * 90000 + 10000);
        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Access request received', ticketId, payload })
        };
    } catch (err) {
        return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
};