exports.handler = async(event) => {
    // Demo read endpoint returning sample tickets
    const sample = [
        { ticketId: 'TKT-10001', name: 'Alice', role: 'Student', status: 'open' },
        { ticketId: 'TKT-10002', name: 'Mr. Reyes', role: 'Teacher', status: 'approved' }
    ];
    return { statusCode: 200, body: JSON.stringify(sample) };
};